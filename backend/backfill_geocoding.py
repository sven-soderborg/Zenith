"""
One-time script to backfill country / country_code for places that have coordinates
but are missing geocoding data (e.g. added before the columns existed, or added
faster than the reverse-geocode could complete).

Run from the backend directory with the venv active:
    python backfill_geocoding.py
"""

import sqlite3
import time
import urllib.request
import urllib.parse
import json
from pathlib import Path

DB_PATH = Path(__file__).parent / "app.db"


def reverse_geocode(lat, lon):
    params = urllib.parse.urlencode({"lat": lat, "lon": lon, "format": "json", "accept-language": "en"})
    url = f"https://nominatim.openstreetmap.org/reverse?{params}"
    req = urllib.request.Request(url, headers={"User-Agent": "Zenith/1.0", "Accept-Language": "en"})
    with urllib.request.urlopen(req, timeout=10) as resp:
        data = json.loads(resp.read())
    a = data.get("address", {})
    country = a.get("country") or None
    country_code = (a.get("country_code") or "").upper() or None
    return country, country_code


def main():
    con = sqlite3.connect(DB_PATH)
    cur = con.cursor()

    rows = cur.execute(
        "SELECT id, name, latitude, longitude FROM places WHERE latitude IS NOT NULL AND longitude IS NOT NULL"
    ).fetchall()

    if not rows:
        print("No places need backfilling.")
        return

    print(f"Found {len(rows)} place(s) to backfill:\n")

    for place_id, name, lat, lon in rows:
        print(f"  [{place_id}] {name} ({lat}, {lon}) ... ", end="", flush=True)
        try:
            country, country_code = reverse_geocode(lat, lon)
            cur.execute(
                "UPDATE places SET country = ?, country_code = ? WHERE id = ?",
                (country, country_code, place_id),
            )
            con.commit()
            print(f"{country} ({country_code})")
        except Exception as e:
            print(f"FAILED: {e}")
        time.sleep(1.1)  # Nominatim rate limit: max 1 req/sec

    print("\nDone.")
    con.close()


if __name__ == "__main__":
    main()
