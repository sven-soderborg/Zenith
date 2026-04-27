from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import JSONResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from ..dependencies import get_db, verify_auth
from ..models.place import Place
from ..models.trip import Trip
from ..models.tag import Tag
from ..models.media import Media
from ..schemas.place import PlaceCreate, PlaceUpdate, PlaceOut
from ..services.geojson import build_geojson

router = APIRouter(prefix="/api/places", tags=["places"], dependencies=[Depends(verify_auth)])


@router.get("/export/geojson", include_in_schema=True)
async def export_geojson(db: AsyncSession = Depends(get_db)):
    """Export all places as a GeoJSON FeatureCollection (importable into QGIS)."""
    result = await db.execute(
        select(Place).options(
            selectinload(Place.trips),
            selectinload(Place.tags),
            selectinload(Place.media),
        )
    )
    places = result.scalars().all()
    return JSONResponse(
        content=build_geojson(places),
        headers={"Content-Disposition": "attachment; filename=zenith-places.geojson"},
    )


@router.get("/", response_model=list[PlaceOut])
async def list_places(
    trip_id: int | None = None,
    tag_id: int | None = None,
    visited: bool | None = None,
    db: AsyncSession = Depends(get_db),
):
    query = select(Place).options(
        selectinload(Place.trips),
        selectinload(Place.tags),
        selectinload(Place.media),
    )
    if visited is not None:
        query = query.where(Place.visited == visited)
    if trip_id is not None:
        query = query.join(Place.trips).where(Trip.id == trip_id)
    if tag_id is not None:
        query = query.join(Place.tags).where(Tag.id == tag_id)
    result = await db.execute(query)
    return result.scalars().all()


@router.post("/", response_model=PlaceOut, status_code=201)
async def create_place(data: PlaceCreate, db: AsyncSession = Depends(get_db)):
    place = Place(**data.model_dump())
    db.add(place)
    await db.flush()
    await db.refresh(place)
    return place


@router.get("/{place_id}", response_model=PlaceOut)
async def get_place(place_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Place)
        .options(
            selectinload(Place.trips),
            selectinload(Place.tags),
            selectinload(Place.media),
        )
        .where(Place.id == place_id)
    )
    place = result.scalar_one_or_none()
    if not place:
        raise HTTPException(status_code=404, detail="Place not found")
    return place


@router.patch("/{place_id}", response_model=PlaceOut)
async def update_place(place_id: int, data: PlaceUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Place).where(Place.id == place_id))
    place = result.scalar_one_or_none()
    if not place:
        raise HTTPException(status_code=404, detail="Place not found")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(place, field, value)
    await db.flush()
    # Re-fetch with relationships loaded
    await db.refresh(place)
    return await get_place(place_id, db)


MEDIA_BASE = Path(__file__).parent.parent.parent / "media"


@router.delete("/{place_id}", status_code=204)
async def delete_place(
    place_id: int,
    delete_files: bool = True,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Place).where(Place.id == place_id))
    place = result.scalar_one_or_none()
    if not place:
        raise HTTPException(status_code=404, detail="Place not found")

    if delete_files:
        # Collect file paths before the cascade wipes the DB records
        media_result = await db.execute(select(Media).where(Media.place_id == place_id))
        media_items = media_result.scalars().all()
        paths_to_delete = []
        for m in media_items:
            paths_to_delete.append(MEDIA_BASE / m.local_path)
            if m.thumbnail_path:
                paths_to_delete.append(MEDIA_BASE / m.thumbnail_path)

    await db.delete(place)
    await db.flush()

    if delete_files:
        for path in paths_to_delete:
            if path.exists():
                path.unlink()


@router.post("/{place_id}/tags/{tag_id}", status_code=204)
async def attach_tag(place_id: int, tag_id: int, db: AsyncSession = Depends(get_db)):
    place_result = await db.execute(
        select(Place).options(selectinload(Place.tags)).where(Place.id == place_id)
    )
    place = place_result.scalar_one_or_none()
    if not place:
        raise HTTPException(status_code=404, detail="Place not found")

    tag_result = await db.execute(select(Tag).where(Tag.id == tag_id))
    tag = tag_result.scalar_one_or_none()
    if not tag:
        raise HTTPException(status_code=404, detail="Tag not found")

    if tag not in place.tags:
        place.tags.append(tag)
        await db.flush()


@router.delete("/{place_id}/tags/{tag_id}", status_code=204)
async def detach_tag(place_id: int, tag_id: int, db: AsyncSession = Depends(get_db)):
    place_result = await db.execute(
        select(Place).options(selectinload(Place.tags)).where(Place.id == place_id)
    )
    place = place_result.scalar_one_or_none()
    if not place:
        raise HTTPException(status_code=404, detail="Place not found")

    place.tags = [t for t in place.tags if t.id != tag_id]
    await db.flush()
