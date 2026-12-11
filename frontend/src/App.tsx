import { useEffect, useState } from "react";

import "./App.css";

const API_URL = "https://tgju.amirhossein.info";

const DOCS = {
  swagger: `${API_URL}/docs`,
  redoc: `${API_URL}/redoc`,
  health: {
    swagger: `${API_URL}/docs#/Health/live_api_health_live_get`,
    redoc: `${API_URL}/redoc#tag/Health/operation/live_api_health_live_get`,
  },
  currency: {
    swagger: `${API_URL}/docs#/Price/currency_api_price_currency_get`,
    redoc: `${API_URL}/redoc#tag/Price/operation/currency_api_price_currency_get`,
  },
  gold: {
    swagger: `${API_URL}/docs#/Price/gold_api_price_gold_get`,
    redoc: `${API_URL}/redoc#tag/Price/operation/gold_api_price_gold_get`,
  },
};

type PriceItem = {
  title: string;
  price: string;
  key: string;
  status?: string | null;
  low_price?: string | null;
  high_price?: string | null;
};

type PriceCategory = {
  title: string;
  prices: PriceItem[];
};

type LivePrices = {
  dollar: PriceItem | null;
  euro: PriceItem | null;
  gold: PriceItem | null;
};

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (name) {
    case "arrow":
      return (
        <svg {...common}>
          <path d="M5 12h14" />
          <path d="m12 5 7 7-7 7" />
        </svg>
      );

    case "external":
      return (
        <svg {...common}>
          <path d="M14 3h7v7" />
          <path d="M10 14 21 3" />
          <path d="M21 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h6" />
        </svg>
      );

    case "code":
      return (
        <svg {...common}>
          <path d="m8 17-5-5 5-5" />
          <path d="m16 7 5 5-5 5" />
          <path d="m14 4-4 16" />
        </svg>
      );

    case "activity":
      return (
        <svg {...common}>
          <path d="M3 12h4l3-8 4 16 3-8h4" />
        </svg>
      );

    case "database":
      return (
        <svg {...common}>
          <ellipse cx="12" cy="5" rx="9" ry="3" />
          <path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5" />
          <path d="M3 12c0 1.7 4 3 9 3s9-1.3 9-3" />
        </svg>
      );

    case "book":
      return (
        <svg {...common}>
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
        </svg>
      );

    case "github":
      return (
        <svg {...common}>
          <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 6v-3.9a3.4 3.4 0 0 0-.9-2.7c3-.3 6.1-1.5 6.1-6.7a5.2 5.2 0 0 0-1.4-3.6 4.8 4.8 0 0 0-.1-3.6s-1.2-.4-3.9 1.4a13.4 13.4 0 0 0-7.1 0C5 1.1 3.8 1.5 3.8 1.5a4.8 4.8 0 0 0-.1 3.6 5.2 5.2 0 0 0-1.4 3.6c0 5.2 3.1 6.4 6.1 6.7a3.4 3.4 0 0 0-.9 2.7V22" />
        </svg>
      );

    case "refresh":
      return (
        <svg {...common}>
          <path d="M20 7v5h-5" />
          <path d="M4 17v-5h5" />
          <path d="M5.6 9a7 7 0 0 1 11.6-2L20 12" />
          <path d="M4 12l2.8 5a7 7 0 0 0 11.6-2" />
        </svg>
      );

    case "check":
      return (
        <svg {...common}>
          <path d="m5 12 4 4L19 6" />
        </svg>
      );

    case "alert":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8v4" />
          <path d="M12 16h.01" />
        </svg>
      );

    case "gold":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="6.2" />
          <path d="M12 8v8" />
          <path d="M9.5 10h5" />
          <path d="M9.5 14h5" />
        </svg>
      );

    default:
      return null;
  }
}

function formatPrice(value?: string | null) {
  if (!value) return "—";

  return value.replace(/[۰-۹٠-٩]/g, (digit) => {
    const persianDigits = "۰۱۲۳۴۵۶۷۸۹";
    const arabicDigits = "٠١٢٣٤٥٦٧٨٩";

    const persianIndex = persianDigits.indexOf(digit);

    if (persianIndex !== -1) {
      return String(persianIndex);
    }

    return String(arabicDigits.indexOf(digit));
  });
}

function getStatusLabel(status?: string | null) {
  if (status === "low") return "کاهش";
  if (status === "high") return "افزایش";

  return "";
}

function getStatusClass(status?: string | null) {
  if (status === "low") return "status-low";
  if (status === "high") return "status-high";

  return "status-neutral";
}

function App() {
  const [prices, setPrices] = useState<LivePrices>({
    dollar: null,
    euro: null,
    gold: null,
  });

  const [loading, setLoading] = useState(true);
  const [apiAvailable, setApiAvailable] = useState<boolean | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  useEffect(() => {
    let active = true;

    async function fetchPrices() {
      const [currencyResult, goldResult] = await Promise.allSettled([
        fetch(`${API_URL}/api/price/currency`).then((response) => {
          if (!response.ok) {
            throw new Error("Currency API request failed");
          }

          return response.json() as Promise<PriceItem[]>;
        }),

        fetch(`${API_URL}/api/price/gold`).then((response) => {
          if (!response.ok) {
            throw new Error("Gold API request failed");
          }

          return response.json() as Promise<PriceCategory[]>;
        }),
      ]);

      if (!active) return;

      const updates: Partial<LivePrices> = {};

      if (currencyResult.status === "fulfilled") {
        const currencies = currencyResult.value;

        updates.dollar =
          currencies.find((item) => item.key === "price_dollar_rl") ?? null;

        updates.euro =
          currencies.find((item) => item.key === "price_eur") ?? null;
      }

      if (goldResult.status === "fulfilled") {
        const categories = goldResult.value;
        const goldItems = categories.flatMap(
          (category) => category.prices ?? [],
        );

        updates.gold = goldItems.find((item) => item.key === "geram18") ?? null;
      }

      const hasData = Object.values(updates).some(
        (item) => item !== null && item !== undefined,
      );

      setPrices((previous) => ({
        ...previous,
        ...updates,
      }));

      setApiAvailable(hasData);
      setLoading(false);

      if (hasData) {
        setLastUpdated(new Date());
      }
    }

    void fetchPrices();

    const interval = window.setInterval(() => {
      void fetchPrices();
    }, 60_000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  const liveItems = [
    {
      label: "دلار آمریکا",
      symbol: "USD",
      item: prices.dollar,
      icon: "$",
    },
    {
      label: "یورو",
      symbol: "EUR",
      item: prices.euro,
      icon: "€",
    },
    {
      label: "طلای ۱۸ عیار",
      symbol: "GOLD",
      item: prices.gold,
      icon: "gold",
    },
  ];

  return (
    <div className="site-shell">
      <header className="header">
        <div className="container header-inner">
          <a className="brand" href="/" aria-label="TGJU API صفحه اصلی">
            <span className="brand-mark">
              <Icon name="activity" size={23} />
            </span>

            <span className="brand-name">
              TGJU <span>API</span>
            </span>
          </a>

          <nav className="navigation">
            <a href="#features">ویژگی‌ها</a>
            <a href="#endpoints">سرویس‌ها</a>
            <a href="#about">درباره پروژه</a>
          </nav>

          <a
            className="header-link"
            href={DOCS.swagger}
            target="_blank"
            rel="noopener noreferrer"
          >
            مستندات API
            <Icon name="external" size={15} />
          </a>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-content">
              <div className="eyebrow">
                <span className="eyebrow-dot" />
                وب‌سرویس قیمت ارز و طلا
              </div>

              <h1>
                قیمت‌های بازار،
                <br />
                <span>در دسترس برنامه‌های شما.</span>
              </h1>

              <p className="hero-description">
                با یک API ساده و خروجی JSON، اطلاعات قیمت ارز و طلا را دریافت
                کنید و در اپلیکیشن‌ها، وب‌سایت‌ها و ربات‌های خود به کار ببرید.
              </p>

              <div className="hero-actions">
                <a
                  href={DOCS.swagger}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="button button-primary"
                >
                  مشاهده مستندات
                  <Icon name="arrow" size={17} />
                </a>

                <a
                  href="https://github.com/BlackIQ/tgju-api"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="button button-secondary"
                >
                  <Icon name="github" size={18} />
                  مشاهده در GitHub
                </a>
              </div>

              <div className="hero-meta">
                <span>
                  <Icon name="check" size={15} />
                  REST API
                </span>

                <span>
                  <Icon name="check" size={15} />
                  خروجی JSON
                </span>

                <span>
                  <Icon name="check" size={15} />
                  مستندات OpenAPI
                </span>
              </div>
            </div>

            <div className="live-panel">
              <div className="live-panel-header">
                <div>
                  <span className="panel-overline">داده‌های زنده</span>
                  <h2>قیمت‌های بازار</h2>
                </div>

                <div
                  className={`connection-status ${
                    apiAvailable === false ? "offline" : ""
                  }`}
                >
                  <span />
                  {loading
                    ? "در حال دریافت"
                    : apiAvailable
                      ? "متصل"
                      : "عدم دسترسی"}
                </div>
              </div>

              <div className="live-list">
                {liveItems.map(({ label, symbol, item, icon }) => (
                  <div className="live-item" key={symbol}>
                    <div className="live-item-info">
                      <div className="asset-icon">
                        {icon === "gold" ? (
                          <Icon name="gold" size={21} />
                        ) : (
                          icon
                        )}
                      </div>

                      <div>
                        <strong>{label}</strong>
                        <span>{symbol}</span>
                      </div>
                    </div>

                    <div className="live-item-price">
                      {loading && !item ? (
                        <span className="loading-placeholder" />
                      ) : (
                        <>
                          <strong>
                            {item ? formatPrice(item.price) : "—"}
                          </strong>

                          {item?.status && (
                            <span className={getStatusClass(item.status)}>
                              {getStatusLabel(item.status)}
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="live-panel-footer">
                <span>
                  {lastUpdated
                    ? `آخرین دریافت: ${lastUpdated.toLocaleTimeString("fa-IR")}`
                    : "در انتظار دریافت اطلاعات"}
                </span>

                <span className="rial-label">قیمت‌ها به ریال</span>
              </div>

              {apiAvailable === false && (
                <div className="api-error">
                  <Icon name="alert" size={16} />
                  دریافت اطلاعات از API با مشکل مواجه شد.
                </div>
              )}

              <div className="auto-refresh">
                <Icon name="refresh" size={14} />
                به‌روزرسانی خودکار هر ۶۰ ثانیه
              </div>
            </div>
          </div>
        </section>

        <section className="features-section" id="features">
          <div className="container">
            <div className="section-heading">
              <span className="section-label">ویژگی‌ها</span>
              <h2>دریافت اطلاعات، بدون پیچیدگی اضافه</h2>
              <p>
                یک رابط ساده برای دسترسی به اطلاعات قیمت و استفاده در پروژه‌های
                نرم‌افزاری.
              </p>
            </div>

            <div className="features-grid">
              <article className="feature-card">
                <div className="feature-icon">
                  <Icon name="code" size={22} />
                </div>

                <h3>REST API</h3>

                <p>
                  دسترسی به اطلاعات از طریق درخواست‌های HTTP و endpointهای مشخص.
                </p>
              </article>

              <article className="feature-card">
                <div className="feature-icon">
                  <Icon name="database" size={22} />
                </div>

                <h3>خروجی JSON</h3>

                <p>
                  ساختار ساده و قابل استفاده در زبان‌ها و فریم‌ورک‌های مختلف
                  برنامه‌نویسی.
                </p>
              </article>

              <article className="feature-card">
                <div className="feature-icon">
                  <Icon name="book" size={22} />
                </div>

                <h3>مستندات API</h3>

                <p>
                  دسترسی به مستندات Swagger و ReDoc برای بررسی endpointها و
                  ساختار پاسخ‌ها.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="endpoints-section" id="endpoints">
          <div className="container">
            <div className="section-heading">
              <span className="section-label">مستندات سرویس‌ها</span>
              <h2>سرویس‌های در دسترس</h2>
              <p>
                مستندات هر سرویس را مستقیماً در Swagger یا ReDoc مشاهده کنید.
              </p>
            </div>

            <div className="endpoint-list">
              <article className="endpoint-card">
                <div className="endpoint-main">
                  <div className="endpoint-icon health-icon">
                    <Icon name="activity" size={22} />
                  </div>

                  <div className="endpoint-info">
                    <div className="endpoint-title-row">
                      <h3>وضعیت سرویس</h3>
                      <span className="method-badge">GET</span>
                    </div>

                    <p>بررسی وضعیت فعال بودن API</p>

                    <code>/api/health/live</code>
                  </div>
                </div>

                <div className="endpoint-actions">
                  <a
                    href={DOCS.health.swagger}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Swagger
                    <Icon name="external" size={14} />
                  </a>

                  <a
                    href={DOCS.health.redoc}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    ReDoc
                    <Icon name="external" size={14} />
                  </a>
                </div>
              </article>

              <article className="endpoint-card">
                <div className="endpoint-main">
                  <div className="endpoint-icon currency-icon">
                    <span>$</span>
                  </div>

                  <div className="endpoint-info">
                    <div className="endpoint-title-row">
                      <h3>قیمت ارزها</h3>
                      <span className="method-badge">GET</span>
                    </div>

                    <p>دریافت قیمت دلار، یورو و سایر ارزها</p>

                    <code>/api/price/currency</code>
                  </div>
                </div>

                <div className="endpoint-actions">
                  <a
                    href={DOCS.currency.swagger}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Swagger
                    <Icon name="external" size={14} />
                  </a>

                  <a
                    href={DOCS.currency.redoc}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    ReDoc
                    <Icon name="external" size={14} />
                  </a>
                </div>
              </article>

              <article className="endpoint-card">
                <div className="endpoint-main">
                  <div className="endpoint-icon gold-icon">
                    <Icon name="gold" size={23} />
                  </div>

                  <div className="endpoint-info">
                    <div className="endpoint-title-row">
                      <h3>قیمت طلا</h3>
                      <span className="method-badge">GET</span>
                    </div>

                    <p>دریافت قیمت طلا و دسته‌بندی‌های مرتبط</p>

                    <code>/api/price/gold</code>
                  </div>
                </div>

                <div className="endpoint-actions">
                  <a
                    href={DOCS.gold.swagger}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Swagger
                    <Icon name="external" size={14} />
                  </a>

                  <a
                    href={DOCS.gold.redoc}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    ReDoc
                    <Icon name="external" size={14} />
                  </a>
                </div>
              </article>
            </div>

            <div className="docs-note">
              <Icon name="book" size={19} />

              <p>
                برای مشاهده جزئیات درخواست‌ها، پارامترها و نمونه پاسخ‌ها،
                مستندات کامل API را بررسی کنید.
              </p>

              <a href={DOCS.swagger} target="_blank" rel="noopener noreferrer">
                مشاهده مستندات
                <Icon name="external" size={14} />
              </a>
            </div>
          </div>
        </section>

        <section className="about-section" id="about">
          <div className="container about-content">
            <div>
              <span className="section-label">درباره پروژه</span>
              <h2>درباره TGJU API</h2>

              <p>
                TGJU API یک وب‌سرویس برای دریافت و ارائه اطلاعات قیمت ارز، طلا و
                سایر داده‌های بازار در قالب JSON است. این پروژه با FastAPI توسعه
                داده شده و دسترسی ساده به اطلاعات بازار را برای توسعه‌دهندگان
                فراهم می‌کند.
              </p>

              <a
                className="text-link"
                href="https://github.com/BlackIQ/tgju-api"
                target="_blank"
                rel="noopener noreferrer"
              >
                مشاهده سورس پروژه در GitHub
                <Icon name="external" size={15} />
              </a>
            </div>

            <div className="about-side">
              <div className="about-stat">
                <span>فناوری سمت سرور</span>
                <strong>FastAPI</strong>
              </div>

              <div className="about-stat">
                <span>قالب پاسخ</span>
                <strong>JSON</strong>
              </div>

              <div className="about-stat">
                <span>معماری API</span>
                <strong>REST</strong>
              </div>

              <div className="about-stat">
                <span>استاندارد مستندات</span>
                <strong>OpenAPI</strong>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <a className="brand footer-brand" href="/">
            <span className="brand-mark">
              <Icon name="activity" size={21} />
            </span>

            <span className="brand-name">
              TGJU <span>API</span>
            </span>
          </a>

          <p>
            توسعه داده شده توسط{" "}
            <a
              href="https://amirhossein.info"
              target="_blank"
              rel="noopener noreferrer"
            >
              Amirhossein Mohammadi
            </a>
          </p>

          <a
            className="footer-github"
            href="https://github.com/BlackIQ/tgju-api"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub repository"
          >
            <Icon name="github" size={20} />
          </a>
        </div>

        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} TGJU API</span>
          <span>وب‌سرویس قیمت ارز و طلا</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
