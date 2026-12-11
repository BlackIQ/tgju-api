#!/bin/sh

set -e

APP="docker compose -p tgju-api -f compose.app.yml"
CELERY="docker compose -p tgju-celery -f compose.celery.yml"

echo "Pulling application images..."
$APP pull

echo "Pulling Celery images..."
$CELERY pull

echo "Running database migrations..."
$APP run --rm --no-deps migrate

echo "Updating API..."
$APP up -d --no-deps --force-recreate api

echo "Updating Nginx..."
$APP up -d --no-deps --force-recreate webserver

echo "Updating Celery..."
$CELERY up -d --no-deps --force-recreate worker beat

echo "Deployment complete."
