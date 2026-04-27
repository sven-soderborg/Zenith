# Import all models here so SQLAlchemy registers them with Base.metadata.
# This is required for create_all() and Alembic autogenerate to discover every table.
from .place import Place
from .trip import Trip
from .tag import Tag
from .media import Media
from .webpage import WebPage
from .associations import place_trips, place_tags

__all__ = ["Place", "Trip", "Tag", "Media", "WebPage", "place_trips", "place_tags"]
