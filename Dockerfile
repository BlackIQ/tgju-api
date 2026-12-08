# Frontend Builder

# Node
FROM node:24-trixie-slim AS frontend-builder

WORKDIR /frontend

# Dependencies
COPY frontend/package.json frontend/package-lock.json ./

# Install dependencies
RUN npm ci

# Application
COPY frontend/ ./

# Build
RUN npm run build

# Python Application

# Python
FROM python:3.13-slim-trixie

# Switch Debian repository
RUN sed -i \
    's|deb.debian.org/debian|ftp.tr.debian.org/debian|g' \
    /etc/apt/sources.list.d/debian.sources

# Install libs
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl procps \
    && rm -rf /var/lib/apt/lists/*

# UV
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/

# Working directory
WORKDIR /app

# Dependencies
COPY pyproject.toml uv.lock ./

# Install dependencies
RUN uv sync --locked --no-dev

# Application
COPY . .

# Frontend build artifacts
COPY --from=frontend-builder /frontend/dist ./frontend/dist

# Permission
RUN chmod +x scripts/*.sh entrypoint.sh

# Non root user
RUN useradd --create-home --uid 1000 --shell /usr/sbin/nologin appuser \
    && chown -R appuser:appuser /app

USER appuser

# Environment
ENV UV_NO_SYNC=1
ENV UV_OFFLINE=1
