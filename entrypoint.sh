#!/bin/sh

set -e

exec uv run uvicorn main:app --host 0.0.0.0 --port 8000 --workers 2 --loop uvloop
