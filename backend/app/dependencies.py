from typing import AsyncGenerator
from fastapi import Request, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from itsdangerous import URLSafeTimedSerializer, BadSignature
from .database import AsyncSessionLocal
from .config import settings

_serializer = URLSafeTimedSerializer(settings.secret_key)

COOKIE_MAX_AGE = 86400 * 30  # 30 days


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise


def is_authenticated(request: Request) -> bool:
    """Returns True if auth is disabled or the session cookie is valid."""
    if not settings.require_auth:
        return True
    token = request.cookies.get("session")
    if not token:
        return False
    try:
        _serializer.loads(token, max_age=COOKIE_MAX_AGE)
        return True
    except BadSignature:
        return False


def make_session_token() -> str:
    return _serializer.dumps("authenticated")


async def verify_auth(request: Request) -> None:
    """FastAPI dependency — raises 401 if not authenticated."""
    if not is_authenticated(request):
        raise HTTPException(status_code=401, detail="Authentication required")
