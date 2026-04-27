from datetime import datetime
from pydantic import BaseModel, ConfigDict


class DownloadRequest(BaseModel):
    place_id: int
    url: str


class DownloadJobStatus(BaseModel):
    job_id: str
    status: str  # queued | downloading | completed | failed
    progress_pct: float
    title: str | None
    error: str | None
    media_id: int | None
    place_id: int


class MediaOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    place_id: int
    type: str
    source_url: str | None
    platform: str | None
    local_path: str
    thumbnail_path: str | None
    title: str | None
    caption: str | None
    file_size_bytes: int | None
    created_at: datetime
