# Use a minimal Python base image
FROM python:3.13-slim-trixie

# Switch Debian repository
RUN sed -i \
    's|deb.debian.org/debian|ftp.tr.debian.org/debian|g' \
    /etc/apt/sources.list.d/debian.sources

# Install libs
RUN apt-get update -y \
    && apt-get install -y --no-install-recommends curl procps \
    && rm -rf /var/lib/apt/lists/*

# UV
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/

# Set the working directory inside the container
WORKDIR /app

# Copy dependencies file
COPY pyproject.toml uv.lock ./

# Install dependencies
RUN uv sync --locked --no-dev

# Copy the code into the container
COPY . .

# Permission
RUN chmod +x scripts/*.sh

# Non root user
RUN useradd --create-home --uid 1000 --shell /usr/sbin/nologin appuser
RUN chown -R appuser:appuser /app

USER appuser

# Some env stuff
ENV UV_NO_SYNC=1
ENV UV_OFFLINE=1
