import asyncio
import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.ext.asyncio import AsyncSession

from ..dependencies import get_db, verify_auth
from ..models.webpage import WebPage
from ..schemas.webpage import WebPageCreate, WebPageOut
from ..services.web_fetcher import fetch_and_save

router = APIRouter(
    prefix="/api/webpages",
    tags=["webpages"],
    dependencies=[Depends(verify_auth)],
)

WEB_DIR = Path(__file__).parent.parent.parent / "web"
WEB_DIR.mkdir(exist_ok=True)


@router.post("/", response_model=WebPageOut)
async def save_webpage(data: WebPageCreate, db: AsyncSession = Depends(get_db)):
    filename = f"{uuid.uuid4().hex}.html"
    dest = WEB_DIR / filename
    try:
        loop = asyncio.get_event_loop()
        title = await loop.run_in_executor(None, fetch_and_save, data.url, dest)
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Could not fetch URL: {exc}")

    page = WebPage(place_id=data.place_id, url=data.url, title=title, filename=filename)
    db.add(page)
    await db.commit()
    await db.refresh(page)
    return page


@router.get("/file/{page_id}", include_in_schema=False)
async def serve_webpage(page_id: int, db: AsyncSession = Depends(get_db)):
    page = await db.get(WebPage, page_id)
    if not page:
        raise HTTPException(status_code=404, detail="Article not found")
    path = WEB_DIR / page.filename
    if not path.exists():
        raise HTTPException(status_code=404, detail="File not found on disk")
    return FileResponse(str(path), media_type="text/html")


@router.delete("/{page_id}", status_code=204)
async def delete_webpage(page_id: int, db: AsyncSession = Depends(get_db)):
    page = await db.get(WebPage, page_id)
    if not page:
        raise HTTPException(status_code=404, detail="Article not found")
    (WEB_DIR / page.filename).unlink(missing_ok=True)
    await db.delete(page)
    await db.commit()
