from fastapi import APIRouter, Request, Response, HTTPException
from pydantic import BaseModel

from ..dependencies import is_authenticated, make_session_token, COOKIE_MAX_AGE
from ..config import settings

router = APIRouter(prefix="/api/auth", tags=["auth"])


class LoginRequest(BaseModel):
    password: str


@router.post("/login")
async def login(data: LoginRequest, response: Response):
    if data.password != settings.app_password:
        raise HTTPException(status_code=401, detail="Invalid password")
    token = make_session_token()
    response.set_cookie(
        "session",
        token,
        httponly=True,
        samesite="lax",
        max_age=COOKIE_MAX_AGE,
    )
    return {"status": "ok"}


@router.post("/logout")
async def logout(response: Response):
    response.delete_cookie("session")
    return {"status": "ok"}


@router.get("/status")
async def status(request: Request):
    return {
        "authenticated": is_authenticated(request),
        "require_auth": settings.require_auth,
    }
