from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from fastapi.responses import FileResponse
import json

from ..dependencies import verify_auth

router = APIRouter(prefix="/api/styles", tags=["styles"], dependencies=[Depends(verify_auth)])

STYLES_DIR = Path(__file__).parent.parent.parent / "styles"
STYLES_DIR.mkdir(exist_ok=True)


@router.get("/")
async def list_styles():
    files = sorted(STYLES_DIR.glob("*.json"))
    return [{"name": f.stem, "filename": f.name, "url": f"/api/styles/{f.name}"} for f in files]


@router.get("/{filename}")
async def serve_style(filename: str):
    # Prevent path traversal
    path = STYLES_DIR / Path(filename).name
    if not path.exists() or path.suffix != ".json":
        raise HTTPException(status_code=404, detail="Style not found")
    return FileResponse(str(path), media_type="application/json")


@router.post("/")
async def upload_style(file: UploadFile = File(...)):
    if not file.filename or not file.filename.endswith(".json"):
        raise HTTPException(status_code=400, detail="File must be a .json")
    contents = await file.read()
    # Validate it's parseable JSON
    try:
        json.loads(contents)
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid JSON")
    safe_name = Path(file.filename).name
    dest = STYLES_DIR / safe_name
    dest.write_bytes(contents)
    return {"name": dest.stem, "filename": dest.name, "url": f"/api/styles/{dest.name}"}


@router.delete("/{filename}", status_code=204)
async def delete_style(filename: str):
    path = STYLES_DIR / Path(filename).name
    if not path.exists():
        raise HTTPException(status_code=404, detail="Style not found")
    path.unlink()
