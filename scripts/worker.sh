#!/bin/sh

set -e

exec uv run celery -A core.celery:celery worker \
  --loglevel=INFO \
  --concurrency=1 \
  --prefetch-multiplier=1 \
  --max-memory-per-child=150000
