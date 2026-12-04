#!/bin/sh

set -e

exec uv run alembic upgrade head
