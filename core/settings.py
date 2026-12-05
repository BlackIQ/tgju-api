# Libs
from pydantic_settings import BaseSettings, SettingsConfigDict  # Pydantic Settings


# Settings class
class Settings(BaseSettings):
    # PostgreSQL
    postgresql_url: str = ""

    # Redis
    redis_url: str = ""

    # RabbitMQ
    rabbitmq_url: str = ""

    # Logging
    log_level: str = "INFO"

    model_config = SettingsConfigDict(env_file=".env")


# Settings
settings = Settings()
