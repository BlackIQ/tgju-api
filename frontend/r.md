# TGJU Scraper v3.4.0 — Concurrency Overhaul

This release focuses on improving **TGJU Scraper's concurrency, performance and infrastructure efficiency**. It introduces optimizations across the API, database, caching, and background task processing layers.

### What's new

- Integrated `tenacity` to improve scraping reliability with automatic retries.
- Replaced Python's standard `json` library with `orjson` for faster JSON serialization and deserialization.
- Updated FastAPI from `0.165.1` to `0.165.2`.
- Enabled multi-worker **Uvicorn** execution to take advantage of multiple CPU cores.
- Fixed **PostgreSQL** session management issues and optimized database settings.
- Introduced shared **Redis** infrastructure across application services.
- Enabled multi-core execution for **Celery** workers.
- Increased **Redis** cache key TTL from 60 to 90 seconds.
- Reduced the **scraping** job interval from 60 to 30 seconds for more frequent data updates.

### What's next?

With this release, TGJU Scraper takes another step toward becoming a faster, more efficient, and more reliable data collection platform.
