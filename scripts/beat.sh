#!/bin/sh

set -e

exec uv run celery -A core.celery:celery beat --loglevel=INFO
