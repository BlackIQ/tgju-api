# Libs
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession  # SQLAlchemy Async

# Application
from core.settings import settings  # Core: Settings

# Create Engine
engine = create_async_engine(
    settings.postgresql_url,
    pool_pre_ping=True,
)

# Create Session
session = async_sessionmaker(
    bind=engine,
    autocommit=False,
    autoflush=False,
    expire_on_commit=False,
    class_=AsyncSession
)
