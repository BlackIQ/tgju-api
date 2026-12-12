import { useEffect, useState } from "react";

import profileImg from "./assets/profile.png";

const API_URL = "";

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
    strokeWidth: 1.6,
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
  if (status === "low") return "text-rose-400";
  if (status === "high") return "text-emerald-400";
  return "text-neutral-500";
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
      icon: <Icon name="activity" size={18} />,
    },
    {
      title: "قیمت ارزها",
      desc: "دریافت قیمت دلار، یورو و سایر ارزها",
      endpoint: "/api/price/currency",
      docs: DOCS.currency,
      icon: (
        <span dir="ltr" className="font-mono">
          $
        </span>
      ),
    },
    {
      title: "قیمت طلا",
      desc: "دریافت قیمت طلا و دسته‌بندی‌های مرتبط",
      endpoint: "/api/price/gold",
      docs: DOCS.gold,
      icon: <Icon name="gold" size={18} />,
    },
  ];

  return (
    <div className="min-h-screen bg-black text-white antialiased">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-black/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <a href="/" dir="ltr" aria-label="TGJU Scrapper صفحه اصلی">
            <span className="text-[15px] font-bold tracking-tight">
              TGJU<span className="text-neutral-500"> Scrapper</span>
            </span>
          </a>

          <nav className="hidden items-center gap-8 text-[13px] md:flex">
            <a
              href="#features"
              className="text-neutral-400 transition-colors hover:text-white"
            >
              ویژگی‌ها
            </a>
            <a
              href="#endpoints"
              className="text-neutral-400 transition-colors hover:text-white"
            >
              سرویس‌ها
            </a>
            <a
              href="#about"
              className="text-neutral-400 transition-colors hover:text-white"
            >
              درباره
            </a>
          </nav>

          <a
            href={DOCS.swagger}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-white transition-colors hover:text-neutral-300"
          >
            مستندات
            <Icon name="external" size={13} />
          </a>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative isolate overflow-hidden py-28 lg:py-32">
          <div className="pointer-events-none absolute inset-0 -z-10">
            <div
              className="absolute inset-0 opacity-[0.05]"
              style={{
                backgroundImage:
                  "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
                backgroundSize: "72px 72px",
                maskImage:
                  "radial-gradient(ellipse 70% 65% at 50% 0%, #000 20%, transparent 80%)",
                WebkitMaskImage:
                  "radial-gradient(ellipse 70% 65% at 50% 0%, #000 20%, transparent 80%)",
              }}
            />
            <div className="absolute left-1/2 top-0 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-white/[0.015] blur-3xl" />
          </div>

          <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 lg:grid-cols-2">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.02] px-3 py-1.5">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                </span>
                <span className="text-[10px] font-medium text-neutral-400">
                  اطلاعات زنده بازار ایران
                </span>
              </div>

              <h1 className="mt-8 text-5xl font-bold leading-[1.15] tracking-tight md:text-6xl lg:text-[64px]">
                قیمت‌های بازار،
                <br />
                <span className="text-neutral-600">
                  در دسترس برنامه‌های شما.
                </span>
              </h1>

              <p className="mt-8 max-w-lg text-base leading-loose text-neutral-400">
                با یک API ساده و خروجی JSON، اطلاعات قیمت ارز و طلا را دریافت
                کنید و در اپلیکیشن‌ها، وب‌سایت‌ها و ربات‌های خود به کار ببرید.
              </p>

              <div className="mt-10 flex flex-wrap gap-3">
                <a
                  href={DOCS.swagger}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white px-6 text-[13px] font-semibold text-black transition-colors hover:bg-neutral-200"
                >
                  مشاهده مستندات
                </a>
                <a
                  href="https://github.com/BlackIQ/tgju-api"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/15 px-6 text-[13px] font-medium text-white transition-colors hover:border-white/30 hover:bg-white/5"
                >
                  <Icon name="github" size={16} />
                  گیت‌هاب
                </a>
              </div>
            </div>

            {/* Live panel */}
            <div className="relative">
              <div className="pointer-events-none absolute -inset-4 rounded-[2rem] bg-white/[0.02] blur-2xl" />
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-neutral-950/80 backdrop-blur-sm">
                <div className="flex items-center justify-between border-b border-white/[0.06] p-5">
                  <div>
                    <h2 className="mt-1.5 text-sm font-semibold">
                      قیمت‌های بازار
                    </h2>
                  </div>

                  <div
                    className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[10px] font-medium ${
                      apiAvailable === false
                        ? "border-rose-500/30 bg-rose-500/10 text-rose-400"
                        : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        apiAvailable === false
                          ? "bg-rose-400"
                          : "bg-emerald-400"
                      } ${loading ? "animate-pulse" : ""}`}
                    />
                    {loading ? "…" : apiAvailable ? "Live" : "Offline"}
                  </div>
                </div>

                <div className="p-2">
                  {liveItems.map(({ label, symbol, item, icon }) => (
                    <div
                      key={symbol}
                      className="flex items-center justify-between gap-3 border-b border-white/[0.04] px-3 py-4 last:border-0"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="grid h-9 w-9 place-items-center rounded-lg border border-white/[0.06] bg-white/[0.03] font-mono text-sm font-medium text-neutral-200"
                          dir="ltr"
                        >
                          {icon === "gold" ? (
                            <Icon name="gold" size={17} />
                          ) : (
                            icon
                          )}
                        </div>
                        <div>
                          <div className="text-[13px] font-medium">{label}</div>
                          <div
                            className="font-mono text-[10px] text-neutral-500"
                            dir="ltr"
                          >
                            {symbol}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-0.5">
                        {loading && !item ? (
                          <span className="h-4 w-24 animate-pulse rounded bg-white/5" />
                        ) : (
                          <>
                            <div
                              className="font-mono text-base font-semibold tabular-nums"
                              dir="ltr"
                            >
                              {item ? formatPrice(item.price) : "—"}
                            </div>
                            {item?.status && (
                              <div
                                className={`text-[10px] font-medium ${getStatusClass(item.status)}`}
                              >
                                {getStatusLabel(item.status)}
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between border-t border-white/[0.06] px-5 py-3 text-[10px] text-neutral-500">
                  <span>
                    {lastUpdated
                      ? lastUpdated.toLocaleTimeString("fa-IR")
                      : "در انتظار…"}
                  </span>
                  <span className="font-mono uppercase tracking-wider">
                    IRR
                  </span>
                </div>

                {apiAvailable === false && (
                  <div className="mx-3 mb-3 flex items-center gap-2 rounded-md border border-rose-500/20 bg-rose-500/10 p-2.5 text-[11px] text-rose-400">
                    <Icon name="alert" size={14} />
                    دریافت اطلاعات با مشکل مواجه شد
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* JSON Example */}
        <section className="border-t border-white/[0.06] py-24">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-16 max-w-2xl">
              <h2 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
                خروجی JSON ساده و خوانا
              </h2>
              <p className="mt-4 text-sm leading-8 text-neutral-400">
                ساختار پاسخ‌ها کاملاً واضح و قابل استفاده در هر زبان
                برنامه‌نویسی است.
              </p>
            </div>

            <div className="grid items-start gap-12 lg:grid-cols-5">
              <div className="space-y-7 lg:col-span-2">
                {[
                  {
                    icon: "code",
                    title: "ساختار استاندارد",
                    desc: "هر آیتم شامل عنوان، قیمت، کلید یکتا، وضعیت و بازه قیمتی است.",
                  },
                  {
                    icon: "check",
                    title: "آماده استفاده",
                    desc: "می‌توانید مستقیماً خروجی را در برنامه خود deserialize کنید.",
                  },
                  {
                    icon: "database",
                    title: "کلیدهای پایدار",
                    desc: "هر ارز یا کالا دارای یک key یکتا و ثابت است.",
                  },
                ].map((f) => (
                  <div key={f.title} className="flex gap-4">
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.02] text-neutral-300">
                      <Icon name={f.icon} size={16} />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold">{f.title}</h3>
                      <p className="mt-1.5 text-[12px] leading-7 text-neutral-500">
                        {f.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-3">
                <div className="overflow-hidden rounded-xl border border-white/10 bg-neutral-950">
                  <div
                    className="flex items-center gap-2 border-b border-white/[0.08] bg-white/[0.02] px-4 py-3"
                    dir="ltr"
                  >
                    <span className="h-2.5 w-2.5 rounded-full bg-neutral-700" />
                    <span className="h-2.5 w-2.5 rounded-full bg-neutral-700" />
                    <span className="h-2.5 w-2.5 rounded-full bg-neutral-700" />
                    <span className="ms-3 font-mono text-[10px] text-neutral-500">
                      GET /api/price/currency
                    </span>
                  </div>
                  <pre
                    className="overflow-x-auto p-5 font-mono text-[12px] leading-6 text-neutral-300"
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
        <section id="features" className="border-t border-white/[0.06] py-24">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-16 max-w-2xl">
              <h2 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
                دریافت اطلاعات، بدون پیچیدگی اضافه
              </h2>
              <p className="mt-4 text-sm leading-8 text-neutral-400">
                یک رابط ساده برای دسترسی به اطلاعات قیمت و استفاده در پروژه‌های
                نرم‌افزاری.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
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
                  className="group rounded-xl border border-white/[0.08] bg-white/[0.02] p-8 transition-colors hover:border-white/20 hover:bg-white/[0.04]"
                >
                  <div className="grid h-10 w-10 place-items-center rounded-lg border border-white/10 bg-black text-neutral-300 transition-colors group-hover:text-white">
                    <Icon name={f.icon} size={18} />
                  </div>
                  <h3 className="mt-6 text-base font-semibold">{f.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-neutral-500">
                    {f.desc}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Endpoints */}
        <section id="endpoints" className="border-t border-white/[0.06] py-24">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-16 max-w-2xl">
              <h2 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
                سرویس‌های در دسترس
              </h2>
              <p className="mt-4 text-sm leading-8 text-neutral-400">
                مستندات هر سرویس را مستقیماً در Swagger یا ReDoc مشاهده کنید.
              </p>
            </div>

            <div className="divide-y divide-white/[0.06] overflow-hidden rounded-xl border border-white/[0.08]">
              {endpoints.map((ep) => (
                <article
                  key={ep.title}
                  className="flex flex-col gap-4 px-6 py-5 transition-colors hover:bg-white/[0.02] md:flex-row md:items-center md:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.02] text-neutral-300">
                      {ep.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-sm font-semibold">{ep.title}</h3>
                        <span className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[9px] font-medium tracking-wider text-neutral-400">
                          GET
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-neutral-500">
                        {ep.desc}
                      </p>
                      <code
                        className="mt-1.5 inline-block font-mono text-[11px] text-neutral-400"
                        dir="ltr"
                      >
                        {ep.endpoint}
                      </code>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 ps-14 md:shrink-0 md:ps-0">
                    <a
                      href={ep.docs.swagger}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md border border-white/10 px-3 text-[11px] font-medium text-neutral-400 transition-colors hover:border-white/25 hover:bg-white/5 hover:text-white md:flex-initial"
                    >
                      Swagger
                      <Icon name="external" size={12} />
                    </a>
                    <a
                      href={ep.docs.redoc}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md border border-white/10 px-3 text-[11px] font-medium text-neutral-400 transition-colors hover:border-white/25 hover:bg-white/5 hover:text-white md:flex-initial"
                    >
                      ReDoc
                      <Icon name="external" size={12} />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* About */}
        <section id="about" className="border-t border-white/[0.06] py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-16 px-6 lg:grid-cols-2 lg:gap-24">
            {/* Project information */}
            <div>
              <h2 className="mt-5 text-3xl font-bold tracking-tight md:text-4xl">
                درباره TGJU Scrapper
              </h2>

              <p className="mt-6 text-sm leading-8 text-neutral-400">
                TGJU Scrapper یک وب‌سرویس برای دریافت و ارائه اطلاعات قیمت ارز،
                طلا و سایر داده‌های بازار در قالب JSON است. این پروژه با FastAPI
                توسعه داده شده و با هدف فراهم کردن دسترسی ساده، سریع و قابل
                اعتماد به اطلاعات بازار، برای استفاده در اپلیکیشن‌ها و سرویس‌های
                نرم‌افزاری طراحی شده است.
              </p>

              <a
                href="https://github.com/BlackIQ/tgju-api"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex items-center gap-2 text-[13px] font-medium text-white transition-colors hover:text-neutral-400"
              >
                مشاهده سورس پروژه
                <Icon name="external" size={13} />
              </a>
            </div>

            {/* Developer information */}
            <div className="relative">
              <div className="absolute inset-0 rounded-2xl bg-white/[0.015] blur-2xl" />
              <div className="relative rounded-2xl border border-white/[0.08] bg-white/[0.015] p-7 sm:p-9">
                <div className="flex items-center gap-5">
                  <img
                    src={profileImg}
                    alt="امیرحسین محمدی"
                    className="h-24 w-24 shrink-0 rounded-xl object-cover sm:h-28 sm:w-28"
                  />

                  <div className="min-w-0">
                    <span className="text-[9px] text-neutral-600">
                      توسعه‌دهنده TGJU Scrapper
                    </span>

                    <h3 className="mt-2 text-xl font-bold tracking-tight text-white">
                      امیرحسین محمدی
                    </h3>

                    <p className="mt-2 text-[11px] leading-6 text-neutral-500">
                      توسعه‌دهنده نرم‌افزار
                      <span className="mx-1.5 text-neutral-700">·</span>
                      با تمرکز بر بک‌اند و زیرساخت
                    </p>
                  </div>
                </div>

                <div className="my-7 h-px bg-white/[0.06]" />

                {/* <p className="text-[13px] leading-8 text-neutral-400">
                  سرویس‌های جالبی درست 
                </p> */}

                <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
                  <a
                    href="https://github.com/BlackIQ"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[12px] font-medium text-neutral-400 transition-colors hover:text-white"
                  >
                    <Icon name="github" size={15} />
                    گیت‌هاب
                  </a>

                  <a
                    href="https://amirhossein.info"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[12px] font-medium text-neutral-400 transition-colors hover:text-white"
                  >
                    <Icon name="external" size={14} />
                    amirhossein.info
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/[0.06]">
        <div className="mx-auto max-w-7xl px-6 py-10">
          <div className="flex flex-wrap items-center justify-between gap-6 pb-8">
            <a href="/" dir="ltr" aria-label="TGJU Scrapper">
              <span className="text-sm font-semibold">
                TGJU<span className="text-neutral-500"> Scrapper</span>
              </span>
            </a>

            <p className="text-[11px] text-neutral-500">
              توسعه داده شده توسط{" "}
              <a
                href="https://amirhossein.info"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-white transition-colors hover:text-neutral-300"
              >
                امیرحسین محمدی
              </a>
            </p>

            <a
              href="https://github.com/BlackIQ/tgju-api"
              target="_blank"
              rel="noopener noreferrer"
              className="text-neutral-500 transition-colors hover:text-white"
              aria-label="GitHub repository"
            >
              <Icon name="github" size={18} />
            </a>
          </div>

          <div className="flex flex-col justify-between gap-2 border-t border-white/[0.06] pt-6 text-[10px] text-neutral-600 sm:flex-row">
            <span className="font-mono" dir="ltr">
              © {new Date().getFullYear()} TGJU Scrapper
            </span>
            <span>وب‌سرویس قیمت ارز و طلا</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
