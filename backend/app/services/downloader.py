"""yt-dlp integration.

Jobs are tracked in an in-memory dict for the lifetime of the server process.
This is intentional — downloads are transient operations and the completed Media
record is what gets persisted to the database.
"""
from pathlib import Path
from typing import Any

import yt_dlp
from ..config import settings

# job_id -> status dict
_jobs: dict[str, dict[str, Any]] = {}


def init_job(job_id: str, place_id: int) -> None:
    _jobs[job_id] = {
        "job_id": job_id,
        "status": "queued",
        "progress_pct": 0.0,
        "title": None,
        "caption": None,
        "error": None,
        "local_path": None,
        "thumbnail_path": None,
        "platform": None,
        "file_size_bytes": None,
        "media_id": None,
        "place_id": place_id,
    }


def get_job(job_id: str) -> dict[str, Any] | None:
    return _jobs.get(job_id)


def set_media_id(job_id: str, media_id: int) -> None:
    if job_id in _jobs:
        _jobs[job_id]["media_id"] = media_id


def run_download(job_id: str, url: str, place_id: int, output_dir: Path) -> None:
    """Synchronous — must be called via run_in_executor, never directly in async context."""
    output_dir.mkdir(parents=True, exist_ok=True)
    job = _jobs[job_id]
    job["status"] = "downloading"

    def progress_hook(d: dict) -> None:
        if d["status"] == "downloading":
            raw = d.get("_percent_str", "0%").strip().replace("%", "")
            try:
                job["progress_pct"] = float(raw)
            except ValueError:
                pass
        elif d["status"] == "finished":
            filename = d.get("filename", "")
            # Ignore thumbnail files — only track the actual media file
            if not filename.lower().endswith((".jpg", ".jpeg", ".webp", ".png")):
                job["local_path"] = filename
                job["file_size_bytes"] = d.get("total_bytes") or d.get("total_bytes_estimate")

    ydl_opts = {
        "format": "bestvideo[ext=mp4]+bestaudio[ext=m4a]/bestvideo+bestaudio/best",
        "outtmpl": str(output_dir / "%(id)s.%(ext)s"),
        "merge_output_format": "mp4",
        "progress_hooks": [progress_hook],
        "quiet": True,
        "no_warnings": True,
        "writethumbnail": True,
        "postprocessors": [{"key": "FFmpegThumbnailsConvertor", "format": "jpg"}],
        "extractor_args": {"youtube": {"player_client": ["web"]}},
        "js_runtimes": {"node": {}},
    }

    if settings.ytdlp_cookies_from_browser:
        ydl_opts["cookiesfrombrowser"] = (settings.ytdlp_cookies_from_browser,)
    elif settings.ytdlp_cookies_file:
        ydl_opts["cookiefile"] = settings.ytdlp_cookies_file

    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=True)
            info = ydl.sanitize_info(info)

            # After ffmpeg merging, the final file is always {id}.mp4.
            # The progress hook tracks temp stream files which are deleted after merging,
            # so we derive the final path from the info dict instead.
            final_path = output_dir / f"{info['id']}.mp4"
            if not final_path.exists():
                # No merge happened (e.g. pre-merged download) — fall back to hook value
                final_path = Path(job["local_path"]) if job["local_path"] else None

            if final_path and final_path.exists():
                job["local_path"] = str(final_path)
                job["file_size_bytes"] = final_path.stat().st_size

                # Locate thumbnail written alongside the video
                for ext in (".jpg", ".webp", ".png"):
                    thumb = final_path.with_suffix(ext)
                    if thumb.exists():
                        job["thumbnail_path"] = str(thumb)
                        break

            job.update(
                {
                    "status": "completed",
                    "progress_pct": 100.0,
                    "title": info.get("title"),
                    "caption": info.get("description") or None,
                    "platform": (info.get("extractor_key") or "").lower() or None,
                }
            )
    except Exception as exc:
        job.update({"status": "failed", "error": str(exc)})
