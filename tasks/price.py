# Libs
import asyncio  # AsyncIO

# Application
from core.cache import redis  # Core: Cache
from core.celery import celery  # Core: Celery
from scrap.tgju import create_client  # Scrap: TGJU
from services.price import currency, gold  # Services: TGJU


async def update_prices_async():
    async with create_client() as client:
        await asyncio.gather(
            currency(client, redis),
            gold(client, redis),
        )


@celery.task(name="tgju.update_prices")
def update_prices():
    asyncio.run(update_prices_async())
