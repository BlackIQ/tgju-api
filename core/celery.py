# Libs
from celery import Celery  # Celery

# Application
from core.logging import setup_logging  # Core: Logging
from core.settings import settings  # Core: Settings

# Logging setup
setup_logging()

# Celery setup
celery = Celery(
    "tgju",
    broker=settings.rabbitmq_url,
    backend=settings.redis_url,
)

# Config Celery
celery.conf.update(
    task_serializer="json",
    result_serializer="json",
    accept_content=["json"],
    timezone="UTC",
    enable_utc=True,
    imports=("tasks.price", "tasks.request"),
    broker_connection_retry_on_startup=True,
    result_expires=3600,
    task_time_limit=120,
    worker_prefetch_multiplier=1,
    worker_hijack_root_logger=False,
)

# Config Beat
celery.conf.beat_schedule = {
    "update-prices-every-15-seconds": {
        "task": "tgju.update_prices",
        "schedule": 15.0,
    },
}
