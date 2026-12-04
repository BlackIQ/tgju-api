# Libs
from fastapi import FastAPI  # FastAPI
from fastapi.middleware.cors import CORSMiddleware  # FastAPI CORS

# Application
from dependencies.request import RequestMiddleware  # Dependencies: Request
from routers import price  # Routers: Price

# FastAPI instance
app: FastAPI = FastAPI(
    title="TGJU Scrapper API",
    version="2.0.0",
    summary="An API to scrap TGJU website data and share it with you using FastAPI.",
    contact={
        "name": "Amirhossein Mohammadi",
        "url": "https://amirhossein.info",
        "email": "hi@amirhossein.info",
    },
    openapi_tags=[
        {"name": "Price", "description": "TGJU scrapper endpoints for Gold & Currency"},
    ],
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
# app.add_middleware(RequestMiddleware)

# Routers
app.include_router(price.router, prefix="/api")
