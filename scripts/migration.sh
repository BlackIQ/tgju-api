#!/usr/bin/env bash

set -e

exec uv run alembic upgrade head
