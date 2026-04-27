from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from .database import engine, Base
from .config import settings
from .routers import places, trips, tags, media, auth, styles, webpages


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create all tables on startup (use Alembic for migrations once schema stabilises)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    # Ensure media directories exist
    base = Path(__file__).parent.parent / "media"
    (base / "downloads").mkdir(parents=True, exist_ok=True)
    (base / "uploads").mkdir(parents=True, exist_ok=True)

    # Ensure web article directory exists
    (Path(__file__).parent.parent / "web").mkdir(parents=True, exist_ok=True)

    yield


app = FastAPI(title="Zenith", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- API routers (must be registered before the catch-all SPA route) ---
app.include_router(auth.router)
app.include_router(places.router)
app.include_router(trips.router)
app.include_router(tags.router)
app.include_router(media.router)
app.include_router(styles.router)
app.include_router(webpages.router)


# --- Serve built React app in production mode ---
FRONTEND_DIST = Path(__file__).parent.parent.parent / "frontend" / "dist"

if FRONTEND_DIST.exists():
    app.mount(
        "/assets",
        StaticFiles(directory=FRONTEND_DIST / "assets"),
        name="assets",
    )

    @app.get("/{full_path:path}", include_in_schema=False)
    async def serve_spa(full_path: str):
        return FileResponse(FRONTEND_DIST / "index.html")
