#!/bin/sh

set -e

COMPOSE_APP="docker compose -p tgju-api"

echo "Pulling application images..."
COMPOSE_APP pull

echo "Running database migrations..."
COMPOSE_APP run --rm --no-deps migrate

echo "Updating API..."
COMPOSE_APP up -d --no-deps --force-recreate api

echo "Updating Nginx..."
COMPOSE_APP up -d --no-deps --force-recreate webserver

echo "Updating Celery..."
COMPOSE_APP up -d --no-deps --force-recreate worker beat

echo "Deployment complete."
