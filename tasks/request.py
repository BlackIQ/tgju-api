# Libs
import asyncio  # AsyncIO
import logging  # Logging
import uuid  # UUID

from sqlalchemy.exc import IntegrityError  # SQLAlchemy

# Application
from core.celery import celery  # Core: Celery
from core.database import engine, session  # Core: Database
from models.request import Request as RequestLog  # Model: Request

# Logger
logger = logging.getLogger(__name__)


async def _insert(payload: dict) -> None:
    payload = {**payload, "request_id": uuid.UUID(payload["request_id"])}

    try:
        async with session() as db:
            db.add(RequestLog(**payload))
            await db.commit()
    finally:
        await engine.dispose()


@celery.task(name="tgju.log_request", bind=True, max_retries=3)
def log_request(self, payload: dict) -> None:
    try:
        asyncio.run(_insert(payload))
    except IntegrityError:
        logger.debug("Duplicate request log skipped: %s", payload.get("request_id"))
    except Exception as exc:
        logger.warning("Request log insert failed, retrying: %s", exc)
        raise self.retry(exc=exc, countdown=5 * (2 ** self.request.retries))
