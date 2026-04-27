from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from ..dependencies import get_db, verify_auth
from ..models.trip import Trip
from ..models.place import Place
from ..schemas.trip import TripCreate, TripUpdate, TripOut

router = APIRouter(prefix="/api/trips", tags=["trips"], dependencies=[Depends(verify_auth)])


@router.get("/", response_model=list[TripOut])
async def list_trips(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Trip).order_by(Trip.created_at.desc()))
    return result.scalars().all()


@router.post("/", response_model=TripOut, status_code=201)
async def create_trip(data: TripCreate, db: AsyncSession = Depends(get_db)):
    trip = Trip(**data.model_dump())
    db.add(trip)
    await db.flush()
    await db.refresh(trip)
    return trip


@router.get("/{trip_id}", response_model=TripOut)
async def get_trip(trip_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Trip).where(Trip.id == trip_id))
    trip = result.scalar_one_or_none()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
    return trip


@router.patch("/{trip_id}", response_model=TripOut)
async def update_trip(trip_id: int, data: TripUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Trip).where(Trip.id == trip_id))
    trip = result.scalar_one_or_none()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(trip, field, value)
    await db.flush()
    await db.refresh(trip)
    return trip


@router.delete("/{trip_id}", status_code=204)
async def delete_trip(trip_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Trip).where(Trip.id == trip_id))
    trip = result.scalar_one_or_none()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
    await db.delete(trip)


@router.post("/{trip_id}/places/{place_id}", status_code=204)
async def add_place_to_trip(trip_id: int, place_id: int, db: AsyncSession = Depends(get_db)):
    trip_result = await db.execute(
        select(Trip).options(selectinload(Trip.places)).where(Trip.id == trip_id)
    )
    trip = trip_result.scalar_one_or_none()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")

    place_result = await db.execute(select(Place).where(Place.id == place_id))
    place = place_result.scalar_one_or_none()
    if not place:
        raise HTTPException(status_code=404, detail="Place not found")

    if place not in trip.places:
        trip.places.append(place)
        await db.flush()


@router.delete("/{trip_id}/places/{place_id}", status_code=204)
async def remove_place_from_trip(
    trip_id: int, place_id: int, db: AsyncSession = Depends(get_db)
):
    trip_result = await db.execute(
        select(Trip).options(selectinload(Trip.places)).where(Trip.id == trip_id)
    )
    trip = trip_result.scalar_one_or_none()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")

    trip.places = [p for p in trip.places if p.id != place_id]
    await db.flush()
