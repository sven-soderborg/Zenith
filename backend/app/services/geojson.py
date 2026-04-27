"""Build a GeoJSON FeatureCollection from Place ORM objects."""


def build_geojson(places: list) -> dict:
    """
    Returns a GeoJSON FeatureCollection.

    Note: GeoJSON coordinates are [longitude, latitude] — the reverse of what
    most people expect. This is per the GeoJSON spec (RFC 7946).
    """
    features = []
    for place in places:
        feature = {
            "type": "Feature",
            "geometry": {
                "type": "Point",
                "coordinates": [place.longitude, place.latitude],
            },
            "properties": {
                "id": place.id,
                "name": place.name,
                "description": place.description,
                "visited": place.visited,
                "visited_at": place.visited_at.isoformat() if place.visited_at else None,
                "trips": [{"id": t.id, "name": t.name} for t in place.trips],
                "tags": [{"id": t.id, "name": t.name, "color": t.color} for t in place.tags],
                "media_count": len(place.media),
                "created_at": place.created_at.isoformat(),
            },
        }
        features.append(feature)

    return {"type": "FeatureCollection", "features": features}
