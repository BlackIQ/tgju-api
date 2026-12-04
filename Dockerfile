# Use a minimal Python base image
FROM python:3.14-alpine

# UV
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/

# Set the working directory inside the container
WORKDIR /app

# Copy dependencies file
COPY pyproject.toml uv.lock ./

# Install dependencies
RUN uv sync --locked

# Copy the code into the container
COPY . .

RUN chmod +x /app/entrypoint.sh /app/migration.sh
