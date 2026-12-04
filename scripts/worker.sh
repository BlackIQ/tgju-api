#!/usr/bin/env bash

set -e

exec uv run celery -A core.celery:celery worker --loglevel=INFO
