# Libs
import json  # JSON
import logging  # Logging

import httpx  # HTTPX
from redis.asyncio import Redis  # Redis

# Application
from scrap.tgju import (
    get_currency_prices,
    get_gold_prices,
)  # Scrapper: TGJU

logger = logging.getLogger(__name__)


async def currency(client: httpx.AsyncClient, redis: Redis):
    data = await get_currency_prices(client)

    prices = json.dumps(
        [item.model_dump(mode="json") for item in data],
        ensure_ascii=False,
    )

    await redis.set("tgju:currency", prices, ex=60 * 5)

    logger.info("Cached %d currency prices", len(data))


async def gold(client: httpx.AsyncClient, redis: Redis):
    data = await get_gold_prices(client)

    prices = json.dumps(
        [item.model_dump(mode="json") for item in data],
        ensure_ascii=False,
    )

    await redis.set("tgju:gold", prices, ex=60 * 5)

    logger.info("Cached %d gold prices", sum(len(item.prices) for item in data))
