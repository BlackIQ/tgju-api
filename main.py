# Libs
from contextlib import asynccontextmanager  # Context

from fastapi import FastAPI  # FastAPI
from fastapi.middleware.cors import CORSMiddleware  # FastAPI CORS

# Application
from core.cache import redis  # Core: Cache
from core.database import engine  # Core: Database
from dependencies.request import RequestMiddleware  # Dependencies: Request
from routers import health, price  # Routers


@asynccontextmanager
async def lifespan(app: FastAPI):
    await redis.ping()

    try:
        yield
    finally:
        await redis.aclose()
        await engine.dispose()


# FastAPI instance
app: FastAPI = FastAPI(
    title="TGJU Scrapper API",
    version="3.2.0",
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

# Routers
app.include_router(health.router, prefix="/api")
app.include_router(price.router, prefix="/api")
