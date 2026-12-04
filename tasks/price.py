# Libs
import asyncio  # AsyncIO

from redis.asyncio import Redis  # Redis

# Application
from core.celery import celery  # Core: Celery
from core.settings import settings  # Core: Settings
from scrap.tgju import create_client  # Scrap: TGJU
from services.price import currency, gold  # Services: TGJU


async def update_prices_async():
    redis = Redis.from_url(
        settings.redis_url,
        decode_responses=True,
    )

    try:
        async with create_client() as client:
            await asyncio.gather(
                currency(client, redis),
                gold(client, redis),
            )
    finally:
        await redis.aclose()


@celery.task(name="tgju.update_prices")
def update_prices():
    asyncio.run(update_prices_async())
