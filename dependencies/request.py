# Libs
import asyncio  # AsyncIO
import logging  # Logging
import time  # Time
import uuid  # UUID

from fastapi import Request  # FastAPI
from starlette.middleware.base import BaseHTTPMiddleware  # Starlette
from starlette.responses import Response  # Starlette

# Application
from core.celery import celery  # Core: Celery

# Logger
logger = logging.getLogger(__name__)


# The Request Middleware
class RequestMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next) -> Response:
        start_time = time.perf_counter()

        request_id_header = request.headers.get("X-Request-ID")

        try:
            request_id = (
                uuid.UUID(request_id_header)
                if request_id_header
                else uuid.uuid4()
            )
        except ValueError:
            request_id = uuid.uuid4()

        method = request.method
        endpoint = request.url.path

        ip_address = request.headers.get("X-Real-IP")
        user_agent = request.headers.get("User-Agent")
        client_id = request.headers.get("X-Client-ID")

        request.state.request_id = request_id

        status_code = 500
        error = None
        response: Response | None = None

        try:
            response = await call_next(request)
            status_code = response.status_code

            return response

        except Exception as exc:
            error = f"{type(exc).__name__}: {exc}"
            raise

        finally:
            response_time = (time.perf_counter() - start_time) * 1000

            if not endpoint.startswith("/api/health/"):
                payload = {
                    "request_id": str(request_id),
                    "method": method,
                    "endpoint": endpoint,
                    "ip_address": ip_address,
                    "user_agent": user_agent,
                    "client_id": client_id,
                    "status_code": status_code,
                    "response_time": response_time,
                    "error": error,
                }

                try:
                    await asyncio.to_thread(
                        celery.send_task,
                        "tgju.log_request",
                        kwargs={"payload": payload},
                    )
                except Exception:
                    logger.exception(
                        "Failed to dispatch request log: %s",
                        request_id,
                    )

            if status_code >= 500:
                logger.error(
                    "%s %s -> %s [%s]",
                    method,
                    endpoint,
                    status_code,
                    request_id,
                )

            if response is not None:
                response.headers["X-Request-ID"] = str(request_id)
