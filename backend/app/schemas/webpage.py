from datetime import datetime
from pydantic import BaseModel, ConfigDict


class WebPageCreate(BaseModel):
    place_id: int
    url: str


class WebPageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    place_id: int
    url: str
    title: str | None
    filename: str
    created_at: datetime
