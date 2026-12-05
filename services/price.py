# Libs
import json  # JSON

import httpx  # HTTPX
from redis.asyncio import Redis  # Redis

# Application
from scrap.tgju import (
    get_currency_prices,
    get_gold_prices,
)  # Scrapper: TGJU


async def currency(client: httpx.AsyncClient, redis: Redis):
    data = await get_currency_prices(client)

    prices = json.dumps(
        [item.model_dump(mode="json") for item in data],
        ensure_ascii=False,
    )

    await redis.set("tgju:currency", prices, ex=60)


async def gold(client: httpx.AsyncClient, redis: Redis):
    data = await get_gold_prices(client)

    prices = json.dumps(
        [item.model_dump(mode="json") for item in data],
        ensure_ascii=False,
    )

    await redis.set("tgju:gold", prices, ex=60)
