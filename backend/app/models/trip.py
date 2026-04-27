from datetime import datetime, date
from sqlalchemy import String, DateTime, Text, Date, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship
from ..database import Base
from .associations import place_trips


class Trip(Base):
    __tablename__ = "trips"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    start_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    end_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    places: Mapped[list["Place"]] = relationship(  # noqa: F821
        "Place", secondary=place_trips, back_populates="trips", lazy="selectin"
    )
