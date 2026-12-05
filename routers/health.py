# Libs
from fastapi import APIRouter  # FastAPI

# Router
router = APIRouter(
    prefix="/health",
    tags=["Health"],
)


@router.get("/live")
async def live():
    return {"live": True}
