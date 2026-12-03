# Application
from base.schema import BaseSchema  # Base: Schema


class PriceItem(BaseSchema):
    title: str
    price: str
    key: str
    status: str | None = None
    low_price: str | None = None
    high_price: str | None = None


class PriceCategory(BaseSchema):
    title: str
    prices: list[PriceItem]
