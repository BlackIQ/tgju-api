#!/bin/sh

set -e

APP="docker compose -p tgju-api -f compose.app.yml"
CELERY="docker compose -p tgju-celery -f compose.celery.yml"

echo "Building application image..."
docker build -t tgju-api:deploy .

echo "Running migrations..."
$APP run --rm --no-deps migrate

echo "Updating API..."
$APP up -d --no-deps --force-recreate api

echo "Updating Celery..."
$CELERY up -d --no-deps --force-recreate worker beat

echo "Deployment complete."
