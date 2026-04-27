"""Junction tables for many-to-many relationships."""
from sqlalchemy import Table, Column, Integer, ForeignKey
from ..database import Base

place_trips = Table(
    "place_trips",
    Base.metadata,
    Column("place_id", Integer, ForeignKey("places.id", ondelete="CASCADE"), primary_key=True),
    Column("trip_id", Integer, ForeignKey("trips.id", ondelete="CASCADE"), primary_key=True),
)

place_tags = Table(
    "place_tags",
    Base.metadata,
    Column("place_id", Integer, ForeignKey("places.id", ondelete="CASCADE"), primary_key=True),
    Column("tag_id", Integer, ForeignKey("tags.id", ondelete="CASCADE"), primary_key=True),
)
