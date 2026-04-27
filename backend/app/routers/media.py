import asyncio
import uuid
from pathlib import Path
from functools import partial

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, BackgroundTasks
from fastapi.responses import FileResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from ..dependencies import get_db, verify_auth
from ..models.media import Media
from ..models.place import Place
from ..schemas.media import DownloadRequest, DownloadJobStatus, MediaOut
from ..services import downloader
from ..database import AsyncSessionLocal

router = APIRouter(prefix="/api/media", tags=["media"], dependencies=[Depends(verify_auth)])

MEDIA_BASE = Path(__file__).parent.parent.parent / "media"


@router.post("/download", response_model=DownloadJobStatus, status_code=202)
async def start_download(
    data: DownloadRequest,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
):
    # Verify place exists
    result = await db.execute(select(Place).where(Place.id == data.place_id))
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Place not found")

    job_id = str(uuid.uuid4())
    output_dir = MEDIA_BASE / "downloads" / str(data.place_id)
    downloader.init_job(job_id, data.place_id)

    async def run():
        loop = asyncio.get_event_loop()
        await loop.run_in_executor(
            None,
            partial(downloader.run_download, job_id, data.url, data.place_id, output_dir),
        )
        # Persist completed media to DB
        job = downloader.get_job(job_id)
        if job and job["status"] == "completed" and job["local_path"]:
            async with AsyncSessionLocal() as session:
                media = Media(
                    place_id=data.place_id,
                    type="download",
                    source_url=data.url,
                    platform=job.get("platform"),
                    local_path=Path(job["local_path"]).relative_to(MEDIA_BASE).as_posix(),
                    thumbnail_path=(
                        Path(job["thumbnail_path"]).relative_to(MEDIA_BASE).as_posix()
                        if job.get("thumbnail_path")
                        else None
                    ),
                    title=job.get("title"),
                    caption=job.get("caption"),
                    file_size_bytes=job.get("file_size_bytes"),
                )
                session.add(media)
                await session.commit()
                await session.refresh(media)
                downloader.set_media_id(job_id, media.id)

    background_tasks.add_task(run)
    return downloader.get_job(job_id)


@router.get("/jobs/{job_id}", response_model=DownloadJobStatus)
async def poll_job(job_id: str):
    job = downloader.get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@router.post("/upload", response_model=MediaOut, status_code=201)
async def upload_media(
    place_id: int = Form(...),
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Place).where(Place.id == place_id))
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Place not found")

    upload_dir = MEDIA_BASE / "uploads" / str(place_id)
    upload_dir.mkdir(parents=True, exist_ok=True)

    # Sanitise filename — use original name but strip path traversal characters
    safe_name = Path(file.filename).name if file.filename else "upload"
    dest = upload_dir / safe_name

    # Avoid clobbering: append a counter if file exists
    counter = 1
    while dest.exists():
        dest = upload_dir / f"{dest.stem}_{counter}{dest.suffix}"
        counter += 1

    contents = await file.read()
    dest.write_bytes(contents)

    media = Media(
        place_id=place_id,
        type="upload",
        local_path=dest.relative_to(MEDIA_BASE).as_posix(),
        title=safe_name,
        file_size_bytes=len(contents),
    )
    db.add(media)
    await db.flush()
    await db.refresh(media)
    return media


@router.get("/{media_id}", response_model=MediaOut)
async def get_media(media_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Media).where(Media.id == media_id))
    media = result.scalar_one_or_none()
    if not media:
        raise HTTPException(status_code=404, detail="Media not found")
    return media


@router.delete("/{media_id}", status_code=204)
async def delete_media(media_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Media).where(Media.id == media_id))
    media = result.scalar_one_or_none()
    if not media:
        raise HTTPException(status_code=404, detail="Media not found")
    # Delete the file from disk
    full_path = MEDIA_BASE / media.local_path
    if full_path.exists():
        full_path.unlink()
    if media.thumbnail_path:
        thumb = MEDIA_BASE / media.thumbnail_path
        if thumb.exists():
            thumb.unlink()
    await db.delete(media)


@router.get("/file/{media_id}")
async def serve_file(media_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Media).where(Media.id == media_id))
    media = result.scalar_one_or_none()
    if not media:
        raise HTTPException(status_code=404, detail="Media not found")
    full_path = MEDIA_BASE / media.local_path.replace("\\", "/")
    if not full_path.exists():
        raise HTTPException(status_code=404, detail="File not found on disk")
    return FileResponse(str(full_path))


@router.get("/thumbnail/{media_id}")
async def serve_thumbnail(media_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Media).where(Media.id == media_id))
    media = result.scalar_one_or_none()
    if not media or not media.thumbnail_path:
        raise HTTPException(status_code=404, detail="Thumbnail not found")
    full_path = MEDIA_BASE / media.thumbnail_path.replace("\\", "/")
    if not full_path.exists():
        raise HTTPException(status_code=404, detail="Thumbnail file not found on disk")
    return FileResponse(str(full_path))
