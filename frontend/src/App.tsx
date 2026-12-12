import { useEffect, useState } from "react";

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

const SAMPLE_JSON = `[
  {
    "title": "دلار",
    "price": "1,872,000",
    "key": "price_dollar_rl",
    "status": "low",
    "low_price": "1,868,800",
    "high_price": "1,892,000"
  },
  {
    "title": "یورو",
    "price": "2,133,000",
    "key": "price_eur",
    "status": "low",
    "low_price": "2,129,600",
    "high_price": "2,156,300"
  },
  {
    "title": "دینار کویت",
    "price": "6,051,300",
    "key": "price_kwd",
    "status": "low",
    "low_price": "6,024,800",
    "high_price": "6,097,600"
  }
]`;

function Icon({
  name,
  size = 20,
  className = "",
}: {
  name: string;
  size?: number;
  className?: string;
}) {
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
    className,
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
    case "star":
      return (
        <svg {...common}>
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      );

    case "tag":
      return (
        <svg {...common}>
          <path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82Z" />
          <circle cx="7" cy="7" r="1" />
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

    if (persianIndex !== -1) return String(persianIndex);
    return String(arabicDigits.indexOf(digit));
  });
}

function getStatusLabel(status?: string | null) {
  if (status === "low") return "کاهش";
  if (status === "high") return "افزایش";
  return "";
}

function getStatusClass(status?: string | null) {
  if (status === "low") return "text-red-600";
  if (status === "high") return "text-green-600";
  return "text-slate-500";
}

function App() {
  const [repoStats, setRepoStats] = useState<{
    stars: number | null;
    version: string | null;
    language: string | null;
    license: string | null;
  }>({ stars: null, version: null, language: null, license: null });

  useEffect(() => {
    const loadStats = async () => {
      const [repoRes, releaseRes] = await Promise.allSettled([
        fetch("https://api.github.com/repos/BlackIQ/tgju-api").then((r) =>
          r.json(),
        ),
        fetch(
          "https://api.github.com/repos/BlackIQ/tgju-api/releases/latest",
        ).then((r) => r.json()),
      ]);

      const repo = repoRes.status === "fulfilled" ? repoRes.value : null;
      const release =
        releaseRes.status === "fulfilled" ? releaseRes.value : null;

      setRepoStats({
        stars:
          typeof repo?.stargazers_count === "number"
            ? repo.stargazers_count
            : null,
        version: release?.tag_name ?? null,
        language: repo?.language ?? null,
        license: repo?.license?.spdx_id ?? null,
      });
    };

    void loadStats();
  }, []);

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
        fetch(`${API_URL}/api/price/currency`).then((r) => {
          if (!r.ok) throw new Error("Currency API request failed");
          return r.json() as Promise<PriceItem[]>;
        }),
        fetch(`${API_URL}/api/price/gold`).then((r) => {
          if (!r.ok) throw new Error("Gold API request failed");
          return r.json() as Promise<PriceCategory[]>;
        }),
      ]);

      if (!active) return;

      const updates: Partial<LivePrices> = {};

      if (currencyResult.status === "fulfilled") {
        const currencies = currencyResult.value;
        updates.dollar =
          currencies.find((i) => i.key === "price_dollar_rl") ?? null;
        updates.euro = currencies.find((i) => i.key === "price_eur") ?? null;
      }

      if (goldResult.status === "fulfilled") {
        const categories = goldResult.value;
        const goldItems = categories.flatMap((c) => c.prices ?? []);
        updates.gold = goldItems.find((i) => i.key === "geram18") ?? null;
      }

      const hasData = Object.values(updates).some(
        (i) => i !== null && i !== undefined,
      );

      setPrices((prev) => ({ ...prev, ...updates }));
      setApiAvailable(hasData);
      setLoading(false);

      if (hasData) setLastUpdated(new Date());
    }

    void fetchPrices();
    const interval = window.setInterval(() => void fetchPrices(), 60_000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  const liveItems = [
    { label: "دلار آمریکا", symbol: "USD", item: prices.dollar, icon: "$" },
    { label: "یورو", symbol: "EUR", item: prices.euro, icon: "€" },
    { label: "طلای ۱۸ عیار", symbol: "GOLD", item: prices.gold, icon: "gold" },
  ];

  const endpoints = [
    {
      title: "وضعیت سرویس",
      desc: "بررسی وضعیت فعال بودن API",
      endpoint: "/api/health/live",
      docs: DOCS.health,
      icon: <Icon name="activity" size={22} />,
      iconClass: "bg-blue-50 text-blue-600",
    },
    {
      title: "قیمت ارزها",
      desc: "دریافت قیمت دلار، یورو و سایر ارزها",
      endpoint: "/api/price/currency",
      docs: DOCS.currency,
      icon: <span dir="ltr">$</span>,
      iconClass: "bg-green-50 text-green-600",
    },
    {
      title: "قیمت طلا",
      desc: "دریافت قیمت طلا و دسته‌بندی‌های مرتبط",
      endpoint: "/api/price/gold",
      docs: DOCS.gold,
      icon: <Icon name="gold" size={23} />,
      iconClass: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900 antialiased">
      {/* Header */}
      <header className="sticky top-0 z-50 h-[76px] bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="mx-auto max-w-7xl h-full px-6 flex items-center justify-between gap-8">
          <a href="/" className="shrink-0" aria-label="TGJU Scrapper صفحه اصلی">
            <span
              className="text-xl font-extrabold tracking-tight text-slate-900"
              dir="ltr"
            >
              TGJU <span className="text-blue-600">Scrapper</span>
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-8 text-[13px] font-medium text-slate-500">
            <a
              href="#features"
              className="hover:text-blue-600 transition-colors"
            >
              ویژگی‌ها
            </a>
            <a
              href="#endpoints"
              className="hover:text-blue-600 transition-colors"
            >
              سرویس‌ها
            </a>
            <a href="#about" className="hover:text-blue-600 transition-colors">
              درباره پروژه
            </a>
          </nav>

          <a
            href={DOCS.swagger}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-[13px] font-bold text-blue-600 hover:text-blue-700 transition-colors"
          >
            مستندات API
            <Icon name="external" size={15} />
          </a>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative py-24 bg-gradient-to-b from-blue-50/40 to-white">
          <div className="mx-auto max-w-7xl px-6 grid lg:grid-cols-2 items-center gap-16">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-blue-200 bg-blue-50 text-xs font-semibold text-blue-700">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                وب‌سرویس قیمت ارز و طلا
              </div>

              <h1 className="mt-7 text-4xl md:text-5xl font-extrabold leading-[1.55] tracking-tight text-slate-900">
                قیمت‌های بازار،
                <br />
                <span className="text-blue-600">در دسترس برنامه‌های شما.</span>
              </h1>

              <p className="mt-5 max-w-lg text-[15px] leading-9 text-slate-500">
                با یک API ساده و خروجی JSON، اطلاعات قیمت ارز و طلا را دریافت
                کنید و در اپلیکیشن‌ها، وب‌سایت‌ها و ربات‌های خود به کار ببرید.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={DOCS.swagger}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 h-12 px-5 rounded-lg bg-blue-600 text-white text-[13px] font-bold hover:bg-blue-700 transition-all hover:-translate-y-0.5"
                >
                  مشاهده مستندات
                  <Icon name="arrow" size={17} />
                </a>
                <a
                  href="https://github.com/BlackIQ/tgju-api"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 h-12 px-5 rounded-lg bg-white border border-slate-200 text-slate-700 text-[13px] font-bold hover:bg-slate-50 transition-all hover:-translate-y-0.5"
                >
                  <Icon name="github" size={18} />
                  مشاهده در GitHub
                </a>
              </div>

              <div className="mt-8 flex flex-wrap gap-5 text-[11px] text-slate-500">
                {["REST API", "خروجی JSON", "مستندات OpenAPI"].map((t) => (
                  <span key={t} className="inline-flex items-center gap-1.5">
                    <Icon name="check" size={15} className="text-green-600" />
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Live panel */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5">
              <div className="flex items-center justify-between gap-3 pb-5 border-b border-slate-100">
                <div>
                  <span
                    className="block text-[10px] font-bold tracking-widest text-slate-400 text-right"
                    dir="ltr"
                  >
                    LIVE DATA
                  </span>
                  <h2 className="mt-1 text-[17px] font-bold text-slate-900">
                    قیمت‌های بازار
                  </h2>
                </div>

                <div
                  className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-full text-[10px] font-semibold whitespace-nowrap ${
                    apiAvailable === false
                      ? "bg-red-50 text-red-700"
                      : "bg-green-50 text-green-700"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      apiAvailable === false ? "bg-red-500" : "bg-green-500"
                    }`}
                  />
                  {loading
                    ? "در حال دریافت"
                    : apiAvailable
                      ? "متصل"
                      : "عدم دسترسی"}
                </div>
              </div>

              <div>
                {liveItems.map(({ label, symbol, item, icon }) => (
                  <div
                    key={symbol}
                    className="min-h-[82px] flex items-center justify-between gap-3 border-b border-slate-100 last:border-0"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 grid place-items-center rounded-xl bg-blue-50 text-blue-600 font-extrabold text-[15px]"
                        dir="ltr"
                      >
                        {icon === "gold" ? (
                          <Icon name="gold" size={21} />
                        ) : (
                          icon
                        )}
                      </div>
                      <div>
                        <strong className="block text-[13px] font-bold text-slate-700">
                          {label}
                        </strong>
                        <span
                          className="block mt-0.5 text-[10px] text-slate-400 text-right"
                          dir="ltr"
                        >
                          {symbol}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 min-w-[100px]">
                      {loading && !item ? (
                        <span className="w-24 h-4 rounded bg-slate-100 animate-pulse" />
                      ) : (
                        <>
                          <strong
                            className="text-base font-extrabold text-slate-900 tabular-nums"
                            dir="ltr"
                          >
                            {item ? formatPrice(item.price) : "—"}
                          </strong>
                          {item?.status && (
                            <span
                              className={`text-[10px] ${getStatusClass(
                                item.status,
                              )}`}
                            >
                              {getStatusLabel(item.status)}
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-between gap-2 pt-4 border-t border-slate-100 text-[10px] text-slate-400">
                <span>
                  {lastUpdated
                    ? `آخرین دریافت: ${lastUpdated.toLocaleTimeString("fa-IR")}`
                    : "در انتظار دریافت اطلاعات"}
                </span>
                <span className="text-slate-600">قیمت‌ها به ریال</span>
              </div>

              {apiAvailable === false && (
                <div className="mt-3 flex items-center gap-2 p-2.5 rounded-lg bg-red-50 text-red-700 text-[11px]">
                  <Icon name="alert" size={16} />
                  دریافت اطلاعات از API با مشکل مواجه شد.
                </div>
              )}

              <div className="mt-3 flex items-center gap-1.5 text-[10px] text-slate-400">
                <Icon name="refresh" size={14} />
                به‌روزرسانی خودکار هر ۶۰ ثانیه
              </div>
            </div>
          </div>
        </section>

        {/* JSON Example */}
        <section className="py-20 bg-slate-50 border-y border-slate-100">
          <div className="mx-auto max-w-7xl px-6">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-[11px] font-extrabold tracking-widest text-blue-600">
                نمونه خروجی
              </span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
                خروجی JSON ساده و خوانا
              </h2>
              <p className="mt-3 text-sm text-slate-500 leading-8">
                ساختار پاسخ‌ها کاملاً واضح و قابل استفاده در هر زبان
                برنامه‌نویسی است.
              </p>
            </div>

            <div className="grid lg:grid-cols-5 gap-10 items-center">
              <div className="lg:col-span-2 space-y-6">
                <div className="flex gap-4">
                  <div className="w-11 h-11 shrink-0 grid place-items-center rounded-xl bg-blue-50 text-blue-600">
                    <Icon name="code" size={22} />
                  </div>
                  <div>
                    <h3 className="text-[15px] font-bold text-slate-900">
                      ساختار استاندارد
                    </h3>
                    <p className="mt-1.5 text-[12px] leading-7 text-slate-500">
                      هر آیتم شامل عنوان، قیمت، کلید یکتا، وضعیت و بازه قیمتی
                      است.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-11 h-11 shrink-0 grid place-items-center rounded-xl bg-green-50 text-green-600">
                    <Icon name="check" size={22} />
                  </div>
                  <div>
                    <h3 className="text-[15px] font-bold text-slate-900">
                      آماده استفاده
                    </h3>
                    <p className="mt-1.5 text-[12px] leading-7 text-slate-500">
                      می‌توانید مستقیماً خروجی را در برنامه خود deserialize
                      کنید.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-11 h-11 shrink-0 grid place-items-center rounded-xl bg-amber-50 text-amber-600">
                    <Icon name="database" size={22} />
                  </div>
                  <div>
                    <h3 className="text-[15px] font-bold text-slate-900">
                      کلیدهای پایدار
                    </h3>
                    <p className="mt-1.5 text-[12px] leading-7 text-slate-500">
                      هر ارز یا کالا دارای یک key یکتا و ثابت است.
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-3">
                <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 shadow-2xl shadow-slate-900/20">
                  <div
                    className="flex items-center gap-2 px-4 py-3 border-b border-slate-800 bg-slate-950"
                    dir="ltr"
                  >
                    <span className="w-3 h-3 rounded-full bg-red-500" />
                    <span className="w-3 h-3 rounded-full bg-yellow-500" />
                    <span className="w-3 h-3 rounded-full bg-green-500" />
                    <span className="ms-3 text-[11px] font-mono text-slate-400">
                      GET /api/price/currency
                    </span>
                  </div>
                  <pre
                    className="p-5 text-[12px] leading-6 font-mono text-slate-300 overflow-x-auto"
                    dir="ltr"
                  >
                    {SAMPLE_JSON}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="py-24 bg-white">
          <div className="mx-auto max-w-7xl px-6">
            <div className="max-w-2xl mx-auto mb-14 text-center">
              <span className="text-[11px] font-extrabold tracking-widest text-blue-600">
                ویژگی‌ها
              </span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
                دریافت اطلاعات، بدون پیچیدگی اضافه
              </h2>
              <p className="mt-3 text-sm text-slate-500 leading-8">
                یک رابط ساده برای دسترسی به اطلاعات قیمت و استفاده در پروژه‌های
                نرم‌افزاری.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-5">
              {[
                {
                  icon: "code",
                  title: "REST API",
                  desc: "دسترسی به اطلاعات از طریق درخواست‌های HTTP و endpointهای مشخص.",
                },
                {
                  icon: "database",
                  title: "خروجی JSON",
                  desc: "ساختار ساده و قابل استفاده در زبان‌ها و فریم‌ورک‌های مختلف برنامه‌نویسی.",
                },
                {
                  icon: "book",
                  title: "مستندات API",
                  desc: "دسترسی به مستندات Swagger و ReDoc برای بررسی endpointها و ساختار پاسخ‌ها.",
                },
              ].map((f) => (
                <article
                  key={f.title}
                  className="p-7 rounded-xl border border-slate-200 bg-white transition-all hover:border-blue-200 hover:-translate-y-1"
                >
                  <div className="w-11 h-11 grid place-items-center rounded-xl bg-blue-50 text-blue-600">
                    <Icon name={f.icon} size={22} />
                  </div>
                  <h3 className="mt-5 text-[15px] font-bold text-slate-900">
                    {f.title}
                  </h3>
                  <p className="mt-2 text-[12px] leading-7 text-slate-500">
                    {f.desc}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Endpoints */}
        <section
          id="endpoints"
          className="py-24 bg-slate-50 border-y border-slate-100"
        >
          <div className="mx-auto max-w-7xl px-6">
            <div className="max-w-2xl mx-auto mb-14 text-center">
              <span className="text-[11px] font-extrabold tracking-widest text-blue-600">
                مستندات سرویس‌ها
              </span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
                سرویس‌های در دسترس
              </h2>
              <p className="mt-3 text-sm text-slate-500 leading-8">
                مستندات هر سرویس را مستقیماً در Swagger یا ReDoc مشاهده کنید.
              </p>
            </div>

            <div className="space-y-3.5">
              {endpoints.map((ep) => (
                <article
                  key={ep.title}
                  className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 p-6 rounded-xl border border-slate-200 bg-white hover:border-blue-200 transition-colors"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div
                      className={`w-12 h-12 shrink-0 grid place-items-center rounded-xl font-extrabold text-lg ${ep.iconClass}`}
                    >
                      {ep.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-3">
                        <h3 className="text-sm font-bold text-slate-800">
                          {ep.title}
                        </h3>
                        <span className="px-2 py-0.5 rounded bg-green-50 text-green-700 font-mono text-[10px] font-bold">
                          GET
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-500">
                        {ep.desc}
                      </p>
                      <code
                        className="inline-block mt-1 text-[11px] font-mono text-slate-500"
                        dir="ltr"
                      >
                        {ep.endpoint}
                      </code>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 ps-16 md:ps-0 md:shrink-0">
                    <a
                      href={ep.docs.swagger}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-md border border-slate-200 bg-white text-[11px] font-semibold text-slate-600 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-colors"
                    >
                      Swagger
                      <Icon name="external" size={14} />
                    </a>
                    <a
                      href={ep.docs.redoc}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-md border border-slate-200 bg-white text-[11px] font-semibold text-slate-600 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-colors"
                    >
                      ReDoc
                      <Icon name="external" size={14} />
                    </a>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-6 flex items-center gap-3 flex-wrap p-4 rounded-lg border border-blue-200 bg-blue-50">
              <Icon name="book" size={19} className="text-blue-600 shrink-0" />
              <p className="flex-1 text-[11px] leading-7 text-slate-600">
                برای مشاهده جزئیات درخواست‌ها، پارامترها و نمونه پاسخ‌ها،
                مستندات کامل API را بررسی کنید.
              </p>
              <a
                href={DOCS.swagger}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[11px] font-bold text-blue-700 whitespace-nowrap"
              >
                مشاهده مستندات
                <Icon name="external" size={14} />
              </a>
            </div>
          </div>
        </section>

        {/* About */}
        <section id="about" className="py-24 bg-white">
          <div className="mx-auto max-w-5xl px-6 grid lg:grid-cols-[1.3fr_1fr] gap-14 items-center">
            <div>
              <span className="text-[11px] font-extrabold tracking-widest text-blue-600">
                درباره پروژه
              </span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
                درباره TGJU Scrapper
              </h2>
              <p className="mt-5 text-sm leading-8 text-slate-500">
                TGJU Scrapper یک وب‌سرویس برای دریافت و ارائه اطلاعات قیمت ارز،
                طلا و سایر داده‌های بازار در قالب JSON است. این پروژه با FastAPI
                توسعه داده شده و دسترسی ساده به اطلاعات بازار را برای
                توسعه‌دهندگان فراهم می‌کند.
              </p>
              <a
                href="https://github.com/BlackIQ/tgju-api"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors"
              >
                مشاهده سورس پروژه در GitHub
                <Icon name="external" size={15} />
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 pt-8 pb-5">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-wrap items-center justify-between gap-5 pb-6">
            <a href="/" aria-label="TGJU Scrapper">
              <span
                className="text-[17px] font-extrabold text-slate-900"
                dir="ltr"
              >
                TGJU <span className="text-blue-600">Scrapper</span>
              </span>
            </a>

            <p className="text-[11px] text-slate-500">
              توسعه داده شده توسط{" "}
              <a
                href="https://amirhossein.info"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-slate-700"
              >
                امیرحسین محمدی
              </a>
            </p>

            <a
              href="https://github.com/BlackIQ/tgju-api"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-500 hover:text-blue-600 transition-colors"
              aria-label="GitHub repository"
            >
              <Icon name="github" size={20} />
            </a>
          </div>

          <div className="flex flex-col sm:flex-row justify-between gap-2 pt-4 border-t border-slate-200 text-[10px] text-slate-400">
            <span>© {new Date().getFullYear()} TGJU Scrapper</span>
            <span>وب‌سرویس قیمت ارز و طلا</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
