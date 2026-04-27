from datetime import datetime
from sqlalchemy import String, Float, Boolean, DateTime, Text, Integer, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from ..database import Base
from .associations import place_trips, place_tags


class Place(Base):
    __tablename__ = "places"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    latitude: Mapped[float] = mapped_column(Float, nullable=False)
    longitude: Mapped[float] = mapped_column(Float, nullable=False)
    social_links: Mapped[list] = mapped_column(JSON, default=list, nullable=True)
    country: Mapped[str | None] = mapped_column(String(100), nullable=True)
    country_code: Mapped[str | None] = mapped_column(String(4), nullable=True)
    visited: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    visited_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    best_months: Mapped[list | None] = mapped_column(JSON, nullable=True)
    best_time_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow
    )

    trips: Mapped[list["Trip"]] = relationship(  # noqa: F821
        "Trip", secondary=place_trips, back_populates="places", lazy="selectin"
    )
    tags: Mapped[list["Tag"]] = relationship(  # noqa: F821
        "Tag", secondary=place_tags, back_populates="places", lazy="selectin"
    )
    media: Mapped[list["Media"]] = relationship(  # noqa: F821
        "Media", back_populates="place", cascade="all, delete-orphan", lazy="selectin"
    )
    web_pages: Mapped[list["WebPage"]] = relationship(  # noqa: F821
        "WebPage", back_populates="place", cascade="all, delete-orphan", lazy="selectin"
    )
