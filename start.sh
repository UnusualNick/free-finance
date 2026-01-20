#!/bin/sh
set -e

# Always copy the latest frontend build to the static volume
if [ -d "/app/frontend/dist" ]; then
    echo "Syncing frontend build..."
    cp -r /app/frontend/dist/* /app/staticfiles/ 2>/dev/null || true
fi

echo "Applying migrations..."
uv run python manage.py migrate

echo "Collecting static files (Django)..."
uv run python manage.py collectstatic --noinput

echo "Starting Gunicorn..."
exec uv run gunicorn config.wsgi:application --bind 0.0.0.0:8000
