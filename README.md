# TGJU API

An API to scrap [tgju.org](https://www.tgju.org) and share it with you written in **FastAPI**.

## Docs

As this is a **FastAPI** application, you can check out both Swagger and Redoc documentations.

- [Open Redoc](https://tgju.amirhossein.info/redoc).
- [Open Swagger](https://tgju.amirhossein.info/docs).

## Example

Each item has a schema like this:

```json
{
  "title": "دینار کویت",
  "price": "6,045,600",
  "key": "price_kwd",
  "status": "low",
  "low_price": "6,024,800",
  "high_price": "6,097,600"
}
```

- **title**: Name of item
- **price**: Price of course
- **key**: Slug of the item
- **status**: Is it low or high (Issue: https://github.com/BlackIQ/tgju-api/issues/1)
- **low_price**: Lowest price (Issue: https://github.com/BlackIQ/tgju-api/issues/1)
- **high_price**: Highest price (Issue: https://github.com/BlackIQ/tgju-api/issues/1)

Currently this app only supports **Currency** and **Gold**. So, checkout examples

### Gold

```json
[
  {
    "title": "قیمت طلا",
    "prices": [
      {
        "title": "طلای 18 عیار / 750",
        "price": "180,523,000",
        "key": "geram18",
        "status": "low",
        "low_price": "178,690,000",
        "high_price": "182,568,000"
      },
      {
        "title": "طلای 18 عیار / 740",
        "price": "178,116,000",
        "key": "gold_740k",
        "status": "low",
        "low_price": "176,308,000",
        "high_price": "180,134,000"
      },
      {
        "title": "طلای ۲۴ عیار",
        "price": "240,695,000",
        "key": "geram24",
        "status": "low",
        "low_price": "238,251,000",
        "high_price": "243,422,000"
      },
      {
        "title": "طلای دست دوم",
        "price": "178,116,050",
        "key": "gold_mini_size",
        "status": "low",
        "low_price": "176,307,540",
        "high_price": "180,134,120"
      }
    ]
  }
]
```

### Currency

```json
[
  {
    "title": "دلار",
    "price": "1,872,000",
    "key": "price_dollar_rl",
    "status": "low",
    "low_price": "1,868,800",
    "high_price": "1,892,000"
  },
  {
    "title": "یورو",
    "price": "2,133,000",
    "key": "price_eur",
    "status": "low",
    "low_price": "2,129,600",
    "high_price": "2,156,300"
  },
  {
    "title": "درهم امارات",
    "price": "511,680",
    "key": "price_aed",
    "status": "low",
    "low_price": "510,860",
    "high_price": "520,240"
  },
  {
    "title": "دینار کویت",
    "price": "6,051,300",
    "key": "price_kwd",
    "status": "low",
    "low_price": "6,024,800",
    "high_price": "6,097,600"
  },
  {
    "title": "روبل روسیه",
    "price": "23,960",
    "key": "price_rub",
    "status": "low",
    "low_price": "23,920",
    "high_price": "24,220"
  }
]
```

## API behavior

- Prices are scraped every **30 seconds** and cached in Redis for **90 seconds**.
- If the cache is missing or expired, `/api/price/currency` and `/api/price/gold` respond with **503** instead of
  serving stale data.
- Every response includes an **`X-Request-ID`** header; the same ID is stored with the request log.
- Liveness probe: **`GET /api/health/live`** → `{"live": true}`.

## Environment

The three URLs are **required**. The app refuses to start without them.

| Variable         | Required | Description                                          |
|------------------|----------|------------------------------------------------------|
| `POSTGRESQL_URL` | Yes      | Async PostgreSQL URL (`postgresql+asyncpg://...`)    |
| `REDIS_URL`      | Yes      | Redis URL, used for price caching and Celery backend |
| `RABBITMQ_URL`   | Yes      | RabbitMQ URL, used as the Celery broker              |

## How to run

The images are published to the GitHub Container Registry, so you don't need to build anything:

- `ghcr.io/blackiq/tgju-api`
- `ghcr.io/blackiq/tgju-nginx`

Everything you need to deploy is in the [`examples`](./examples) folder: a `docker-compose.yml` (API, Celery worker,
Celery beat, migrations and Nginx), a `.env.example` and a `Makefile`. Copy that folder to your server and run:

```shell
cd examples
make init        # creates .env and the tgju-network docker network
nano .env        # fill in the values
make deploy      # pulls images, runs migrations and starts everything
```

You need your own PostgreSQL, Redis and RabbitMQ, and TLS certificates in `examples/ssl`.

To update, change `TGJU_TAG` in `docker-compose.yaml` (if you pin a version) and run `make update`.

See the [deployment guide](./examples/README.md) for all the commands, configuration options and troubleshooting.

## Local development

I consume that you cloned the repository. Sync dependencies:

```shell
uv sync
```

Then copy the example environment file and change the variables:

```shell
cp .env.example .env
```

### Application

Only the API:

```shell
uv run fastapi run
```

### Celery

For Celery, you need to open 2 sessions like TMUX and run worker + beat.

Worker:

```shell
uv run celery -A core.celery:celery worker --loglevel=INFO
```

Beat:

```shell
uv run celery -A core.celery:celery beat --loglevel=INFO
```