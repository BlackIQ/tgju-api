# Deploy TGJU API

A self-contained deployment bundle for [TGJU API](../README.md). It pulls the prebuilt images from GitHub Container
Registry (`ghcr.io/blackiq/tgju-api` and `ghcr.io/blackiq/tgju-nginx`), so you don't need to clone or build anything
else. Copy this folder to your server and you are ready to go.

## What's inside

| File                 | Purpose                                                  |
|----------------------|----------------------------------------------------------|
| `docker-compose.yml` | API, Celery worker, Celery beat, migration job and Nginx |
| `.env.example`       | Template for the environment variables                   |
| `Makefile`           | Short commands for setup, deploy and day-to-day work     |

## Requirements

- Docker with the Compose plugin (`docker compose`)
- `make`
- A reachable **PostgreSQL**, **Redis** and **RabbitMQ**. They are **not** part of this compose file; you bring your own
  and point the app at them in `.env`.
- TLS certificates for Nginx

## Quick start

```shell
# 1. Create .env from the template and the docker network
make init

# 2. Fill in the values
nano .env

# 3. Put your TLS certificates in ./ssl
mkdir -p ssl

# 4. Pull images, run migrations and start everything
make deploy
```

Nginx listens on ports `80` and `443`.

## Configuration

All settings live in `.env`.

| Variable         | Required | Description                                                         |
|------------------|----------|---------------------------------------------------------------------|
| `TGJU_TAG`       | No       | Image tag to run. Defaults to `latest`                              |
| `POSTGRESQL_URL` | Yes      | Async PostgreSQL URL, `postgresql+asyncpg://user:pass@host:port/db` |
| `REDIS_URL`      | Yes      | Redis URL, used for price caching and as the Celery backend         |
| `RABBITMQ_URL`   | Yes      | RabbitMQ URL, used as the Celery broker                             |

The three URLs are required. `docker compose` stops with a clear error if any of them is missing.

> **Note:** the services run inside the `tgju-network` Docker network. `localhost` in a URL means the container itself,
> not your server. Use the hostname of the database container (if it is attached to the same network) or your server's
> address instead.

### Pinning a version

`latest` always follows the newest published image. For reproducible deployments, pin a specific tag:

```env
TGJU_TAG="sha-5e07226"
```

## Commands

Run `make` or `make help` to list them.

| Command        | Description                                                     |
|----------------|-----------------------------------------------------------------|
| `make init`    | First-time setup: creates `.env` and the `tgju-network` network |
| `make deploy`  | Pull images, run migrations and (re)start all services          |
| `make update`  | Alias of `deploy`                                               |
| `make pull`    | Pull the images for the configured tag                          |
| `make migrate` | Run database migrations only                                    |
| `make up`      | Start all services                                              |
| `make down`    | Stop and remove the containers                                  |
| `make restart` | Restart the services                                            |
| `make logs`    | Follow logs. Use `make logs s=api` for a single service         |
| `make ps`      | Show the status of the services                                 |

## Updating

1. If you pin a tag, change `TGJU_TAG` in `.env` to the new one. With `latest` you can skip this.
2. Run:

```shell
make update
```

This pulls the new images, runs the migrations and recreates only the containers whose image changed.

## Services

| Service     | Container        | Description                                |
|-------------|------------------|--------------------------------------------|
| `migrate`   | `tgju-migrate`   | One-shot job that runs database migrations |
| `api`       | `tgju-api`       | FastAPI application                        |
| `worker`    | `tgju-worker`    | Celery worker that scrapes the prices      |
| `beat`      | `tgju-beat`      | Celery beat scheduler                      |
| `webserver` | `tgju-webserver` | Nginx reverse proxy with TLS               |

`api`, `worker` and `beat` start only after `migrate` has finished successfully. `webserver` starts after `api` is
healthy.

## Troubleshooting

**`Missing ./ssl directory`**: create the `ssl` folder and put your certificates in it before running `make deploy`.

**`set POSTGRESQL_URL in .env`**: the variable is empty or missing in `.env`.

**Check the health of the stack:**

```shell
make ps
curl http://127.0.0.1/api/health/live
```

**Something fails to start:** read the logs of that service, for example `make logs s=migrate`.