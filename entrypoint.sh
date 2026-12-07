#!/bin/sh

set -e

exec uv run fastapi run --host 0.0.0.0 --port 8000 --workers 2
