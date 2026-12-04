# Application
from core.database import session  # Core: Database


# Get DB
async def get_db():
    async with session() as db:
        try:
            yield db
        except Exception:
            await db.rollback()
            raise
