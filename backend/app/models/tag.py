from sqlalchemy import String, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship
from ..database import Base
from .associations import place_tags


class Tag(Base):
    __tablename__ = "tags"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False, unique=True)
    color: Mapped[str] = mapped_column(String(7), default="#6366f1")  # hex color

    places: Mapped[list["Place"]] = relationship(  # noqa: F821
        "Place", secondary=place_tags, back_populates="tags", lazy="selectin"
    )
