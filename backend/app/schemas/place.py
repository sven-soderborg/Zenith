from datetime import datetime
from pydantic import BaseModel, ConfigDict
from .tag import TagOut
from .trip import TripOut
from .media import MediaOut
from .webpage import WebPageOut


class PlaceCreate(BaseModel):
    name: str
    description: str | None = None
    latitude: float
    longitude: float
    social_links: list[str] = []
    country: str | None = None
    country_code: str | None = None


class PlaceUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    latitude: float | None = None
    longitude: float | None = None
    visited: bool | None = None
    visited_at: datetime | None = None
    social_links: list[str] | None = None
    country: str | None = None
    country_code: str | None = None
    best_months: list[int] | None = None
    best_time_notes: str | None = None


class PlaceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    description: str | None
    latitude: float
    longitude: float
    social_links: list[str] = []
    country: str | None
    country_code: str | None
    visited: bool
    visited_at: datetime | None
    best_months: list[int] | None = None
    best_time_notes: str | None = None
    created_at: datetime
    updated_at: datetime
    trips: list[TripOut] = []
    tags: list[TagOut] = []
    media: list[MediaOut] = []
    web_pages: list[WebPageOut] = []
