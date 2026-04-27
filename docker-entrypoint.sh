#!/bin/sh
set -e
cd /app/backend
mkdir -p data
alembic upgrade head
exec uvicorn app.main:app --host 0.0.0.0 --port 8000
