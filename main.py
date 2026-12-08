# Libs
import logging  # Logging
import tomllib  # TOML
from contextlib import asynccontextmanager  # Context
from pathlib import Path  # Path

from fastapi import FastAPI  # FastAPI
from fastapi.middleware.cors import CORSMiddleware  # FastAPI CORS

# Application
from core.cache import redis  # Core: Cache
from core.database import engine  # Core: Database
from core.logging import setup_logging  # Core: Logging
from dependencies.request import RequestMiddleware  # Dependencies: Request
from routers import health, price  # Routers

setup_logging()

logger = logging.getLogger(__name__)


def read_version() -> str:
    pyproject = Path(__file__).with_name("pyproject.toml")

    with pyproject.open("rb") as file:
        return tomllib.load(file)["project"]["version"]


VERSION: str = read_version()


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting TGJU API v%s", VERSION)

    await redis.ping()

    try:
        yield
    finally:
        await redis.aclose()
        await engine.dispose()
        logger.info("TGJU API stopped")


# FastAPI instance
app: FastAPI = FastAPI(
    title="TGJU Scrapper API",
    version=VERSION,
    summary="An API to scrap TGJU website data and share it with you using FastAPI.",
    contact={
        "name": "Amirhossein Mohammadi",
        "url": "https://amirhossein.info",
        "email": "hi@amirhossein.info",
    },
    openapi_tags=[
        {"name": "Health", "description": "TGJU scrapper endpoints for liveness"},
        {"name": "Price", "description": "TGJU scrapper endpoints for Gold & Currency"},
    ],
    lifespan=lifespan,
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=[
        "https://tgju.amirhossein.info",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request Log Middleware
app.add_middleware(RequestMiddleware)

# Frontend is here!
app.frontend("/", directory="frontend/dist")

# Routers
app.include_router(health.router, prefix="/api")
app.include_router(price.router, prefix="/api")
