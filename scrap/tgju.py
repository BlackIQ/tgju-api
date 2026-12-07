# Libs
import httpx  # HTTPX
from bs4 import BeautifulSoup  # Beautiful Soup
from tenacity import (
    retry,
    stop_after_attempt,
    wait_exponential,
    retry_if_exception_type,
)  # Tenacity

# Application
from schemas.price import PriceItem, PriceCategory  # Schemas: Price

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 "
        "(Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 "
        "(KHTML, like Gecko) "
        "Chrome/138.0 Safari/537.36"
    ),
}

CURRENCY_URL = "https://www.tgju.org/currency"
GOLD_URL = "https://www.tgju.org/gold-chart"


def create_client() -> httpx.AsyncClient:
    return httpx.AsyncClient(
        headers=HEADERS,
        follow_redirects=True,
        timeout=httpx.Timeout(
            30.0,
            connect=5.0,
        ),
        limits=httpx.Limits(
            max_connections=10,
            max_keepalive_connections=5,
            keepalive_expiry=30.0,
        ),
    )


@retry(
    stop=stop_after_attempt(3),
    wait=wait_exponential(multiplier=1, min=1, max=8),
    retry=retry_if_exception_type((httpx.HTTPError, httpx.TimeoutException)),
    reraise=True,
)
async def _get_soup(client: httpx.AsyncClient, url: str) -> BeautifulSoup:
    response = await client.get(url)
    response.raise_for_status()

    return BeautifulSoup(response.text, "html.parser")


def get_price_status(row) -> str | None:
    status = row.select_one("td.nf span")

    if not status:
        return None

    classes = status.get("class", [])

    for item in classes:
        if item in ["low", "high"]:
            return item

    return None


def get_price_range(row) -> tuple[str | None, str | None]:
    cells = row.find_all("td")

    if len(cells) < 4:
        return None, None

    low_price = cells[2].get_text(strip=True)
    high_price = cells[3].get_text(strip=True)

    return low_price, high_price


def parse_price_row(row) -> PriceItem:
    title = row.find("th").get_text(strip=True)
    price = row.find("td", class_="nf").get_text(strip=True)

    low_price, high_price = get_price_range(row)

    link = row.select_one("td.chart-td a")

    if not link or not link.get("href"):
        raise ValueError(f"Price row has no profile link: {title}")

    key = link["href"].rstrip("/").split("/")[-1]

    return PriceItem(
        title=title,
        price=price,
        key=key,
        status=get_price_status(row),
        low_price=low_price,
        high_price=high_price,
    )


def get_price_rows(table):
    return table.select("tbody > tr:not(.market-cat-title-tr)")


async def get_currency_prices(client: httpx.AsyncClient) -> list[PriceItem]:
    soup = await _get_soup(client, CURRENCY_URL)

    return [
        parse_price_row(row)
        for table in soup.select("table.market-table")
        for row in get_price_rows(table)
    ]


async def get_gold_prices(client: httpx.AsyncClient) -> list[PriceCategory]:
    soup = await _get_soup(client, GOLD_URL)

    categories: list[PriceCategory] = []

    for table in soup.select("table.market-table"):
        category_title = table.find("th").get_text(strip=True)

        prices = [
            parse_price_row(row)
            for row in get_price_rows(table)
        ]

        categories.append(
            PriceCategory(
                title=category_title,
                prices=prices,
            ),
        )

    return categories
