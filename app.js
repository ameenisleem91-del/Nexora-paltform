
"use strict";

/* =====================================================
   NEXORA TECHNOLOGIES
   Global Market Intelligence
   Market Data: Bybit Spot
   Analysis: RSI / EMA / MACD
   NXR: Server-connected token data
   No automated trading or withdrawals
===================================================== */

const CONFIG = {
  API: "https://api.bybit.com",
  NEWS_API: "/api/news",
  NEXORA_API: "/api/nexora",
  REFRESH_INTERVAL: 15000,
  NEWS_REFRESH_INTERVAL: 300000,
  CANDLE_LIMIT: 200
};

const ASSETS = [
  { symbol: "BTCUSDT", name: "Bitcoin", short: "BTC" },
  { symbol: "ETHUSDT", name: "Ethereum", short: "ETH" },
  { symbol: "SOLUSDT", name: "Solana", short: "SOL" }
];

const INTERVALS = [
  { value: "1", label: "1m" },
  { value: "5", label: "5m" },
  { value: "15", label: "15m" },
  { value: "30", label: "30m" },
  { value: "60", label: "1H" },
  { value: "240", label: "4H" },
  { value: "D", label: "1D" },
  { value: "W", label: "1W" }
];

const TEXT = {
  ar: {
    private: "نسخة خاصة",
    heroTitle: "رؤية أوضح للأسواق العالمية",
    heroSubtitle: "منصة ذكية لمراقبة الأسواق وتحليل البيانات واكتشاف الفرص.",
    refresh: "تحديث البيانات",
    connecting: "جاري الاتصال...",
    connected: "متصل بالبيانات",
    disconnected: "تعذر الاتصال",
    marketTitle: "الأسواق الآن",
    chartTitle: "الرسم البياني والتحليل",
    selectAsset: "اختر الأصل",
    currentPrice: "السعر الحالي",
    marketType: "نوع السوق",
    watchlistTitle: "قائمة المراقبة",
    asset: "الأصل",
    price: "السعر",
    change: "التغيير",
    volume: "حجم التداول",
    marketStatus: "الحالة",
    disclaimerTitle: "إخلاء المسؤولية",
    disclaimer: "NEXORA منصة معلومات وتحليل ومراقبة للأسواق. البيانات والتحليلات ليست توصية استثمارية أو ضماناً للنتائج. قرارات التداول مسؤولية المستخدم.",
    analysisTitle: "التحليل الفني",
    signalsTitle: "إشارات السوق",
    newsTitle: "آخر أخبار الأسواق الرقمية",
    loading: "جاري تحميل البيانات...",
    unavailable: "البيانات غير متاحة حالياً",
    live: "مباشر",
    bullish: "اتجاه إيجابي",
    bearish: "اتجاه سلبي",
    neutral: "محايد",
    buySignal: "زخم صاعد",
    sellSignal: "زخم هابط",
    noSignal: "لا توجد إشارة واضحة",
    support: "الدعم التقريبي",
    resistance: "المقاومة التقريبية",
    rsi: "مؤشر RSI",
    ema: "المتوسطات المتحركة",
    macd: "مؤشر MACD",
    updated: "آخر تحديث",
    newsUnavailable: "الأخبار غير متاحة حالياً",
    readMore: "اقرأ الخبر",
    spot: "سوق فوري",
    noDescription: "لا يوجد وصف متاح",
    disclaimerShort: "تحليلات آلية مبنية على بيانات تاريخية، وليست توصية تداول.",
    nexoraComing: "قريباً",
    nexoraBuy: "عملة NEXORA",
    market: "السوق",
    positive: "إيجابي",
    negative: "سلبي",
    priceChange: "تغير السعر",
    tokenUnavailable: "بيانات NXR غير متاحة",
    marketUnavailable: "بيانات السوق غير متاحة"
  },

  en: {
    private: "Private Version",
    heroTitle: "A Clearer View of Global Markets",
    heroSubtitle: "An intelligent platform for market monitoring, data analysis and opportunity discovery.",
    refresh: "Refresh Data",
    connecting: "Connecting...",
    connected: "Market data connected",
    disconnected: "Connection unavailable",
    marketTitle: "Markets Now",
    chartTitle: "Chart & Analytics",
    selectAsset: "Select Asset",
    currentPrice: "Current Price",
    marketType: "Market Type",
    watchlistTitle: "Watchlist",
    asset: "Asset",
    price: "Price",
    change: "Change",
    volume: "Trading Volume",
    marketStatus: "Status",
    disclaimerTitle: "Disclaimer",
    disclaimer: "NEXORA is a market information, analysis and monitoring platform. Data and analysis are not investment advice or a guarantee of results. Trading decisions remain the user's responsibility.",
    analysisTitle: "Technical Analysis",
    signalsTitle: "Market Signals",
    newsTitle: "Latest Digital Asset News",
    loading: "Loading data...",
    unavailable: "Data currently unavailable",
    live: "Live",
    bullish: "Positive trend",
    bearish: "Negative trend",
    neutral: "Neutral",
    buySignal: "Bullish momentum",
    sellSignal: "Bearish momentum",
    noSignal: "No clear signal",
    support: "Estimated support",
    resistance: "Estimated resistance",
    rsi: "RSI",
    ema: "Moving averages",
    macd: "MACD",
    updated: "Last updated",
    newsUnavailable: "News currently unavailable",
    readMore: "Read article",
    spot: "Spot Market",
    noDescription: "No description available",
    disclaimerShort: "Automated analysis based on historical data, not a trading recommendation.",
    nexoraComing: "Coming Soon",
    nexoraBuy: "NEXORA Token",
    market: "Market",
    positive: "Positive",
    negative: "Negative",
    priceChange: "Price Change",
    tokenUnavailable: "NXR data unavailable",
    marketUnavailable: "Market data unavailable"
  }
};

/* =====================================================
   STATE
===================================================== */

const state = {
  language: localStorage.getItem("nexora_language") || "ar",
  chartSymbol: "BTCUSDT",
  chartInterval: "60",
  tickers: {},
  candles: [],
  analysis: null,
  chart: null,
  candleSeries: null,
  chartInitialized: false,
  lastUpdated: null,
  news: [],
  nexora: null,
  platformBusy: false,
  chartBusy: false,
  newsBusy: false
};

/* =====================================================
   HELPERS
===================================================== */

function t(key) {
  return TEXT[state.language]?.[key] || TEXT.en[key] || key;
}

function element(id) {
  return document.getElementById(id);
}

function formatNumber(value, maximum = 2) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "--";

  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: maximum
  }).format(number);
}

function formatPrice(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "--";

  const digits =
    number >= 1000 ? 2 :
    number >= 1 ? 4 : 7;

  return "$" + formatNumber(number, digits);
}

function formatPercent(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "--";

  return (number > 0 ? "+" : "") + number.toFixed(2) + "%";
}

function formatVolume(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "--";

  if (number >= 1e9) return "$" + (number / 1e9).toFixed(2) + "B";
  if (number >= 1e6) return "$" + (number / 1e6).toFixed(2) + "M";
  if (number >= 1e3) return "$" + (number / 1e3).toFixed(2) + "K";

  return "$" + number.toFixed(2);
}

function safeElement(tag, className, content) {
  const node = document.createElement(tag);

  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;

  return node;
}

function setStatus(message, connected = null) {
  const container = element("connectionStatus");
  if (!container) return;

  const label = container.querySelector("span:last-child");
  const dot = container.querySelector(".status-dot");

  if (label) label.textContent = message;

  if (dot) {
    dot.style.background =
      connected === true ? "var(--green)" :
      connected === false ? "var(--red)" :
      "var(--muted)";
  }
}

function setText(id, value) {
  const node = element(id);
  if (node) node.textContent = value;
}

function setHTML(id, content) {
  const node = element(id);
  if (node) node.innerHTML = content;
}

function safeDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "--";
  return date.toLocaleString(state.language === "ar" ? "ar" : "en");
}

/* =====================================================
   LANGUAGE
===================================================== */

function applyLanguage() {
  document.documentElement.lang = state.language;
  document.documentElement.dir =
    state.language === "ar" ? "rtl" : "ltr";

  document.querySelectorAll("[data-i18n]").forEach(node => {
    const key = node.dataset.i18n;

    if (TEXT[state.language][key]) {
      node.textContent = t(key);
    }
  });

  const button = element("languageToggle");

  if (button) {
    button.textContent =
      state.language === "ar" ? "English" : "العربية";
  }

  renderAll();
}

function toggleLanguage() {
  state.language = state.language === "ar" ? "en" : "ar";

  try {
    localStorage.setItem("nexora_language", state.language);
  } catch (error) {
    console.warn("Language storage unavailable");
  }

  applyLanguage();
}

/* =====================================================
   BYBIT API
===================================================== */

async function apiGet(path) {
  const response = await fetch(CONFIG.API + path, {
    headers: { Accept: "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(12000)
  });

  if (!response.ok) {
    throw new Error("Bybit HTTP " + response.status);
  }

  const result = await response.json();

  if (result.retCode !== 0) {
    throw new Error(result.retMsg || "Bybit API error");
  }

  return result.result;
}

async function loadTickers() {
  const result = await apiGet(
    "/v5/market/tickers?category=spot"
  );

  const found = {};

  (result.list || []).forEach(item => {
    if (ASSETS.some(asset => asset.symbol === item.symbol)) {
      found[item.symbol] = item;
    }
  });

  state.tickers = found;

  if (!ASSETS.every(asset => found[asset.symbol])) {
    throw new Error("Some tickers are missing");
  }

  state.lastUpdated = new Date();

  return found;
}

async function getCandles(symbol, interval, limit = CONFIG.CANDLE_LIMIT) {
  const query = new URLSearchParams({
    category: "spot",
    symbol,
    interval,
    limit: String(limit)
  });

  const result = await apiGet(
    "/v5/market/kline?" + query.toString()
  );

  return (result.list || [])
    .map(item => ({
      time: Math.floor(Number(item[0]) / 1000),
      open: Number(item[1]),
      high: Number(item[2]),
      low: Number(item[3]),
      close: Number(item[4]),
      volume: Number(item[5])
    }))
    .filter(c =>
      Number.isFinite(c.time) &&
      Number.isFinite(c.open) &&
      Number.isFinite(c.high) &&
      Number.isFinite(c.low) &&
      Number.isFinite(c.close)
    )
    .sort((a, b) => a.time - b.time)
    .slice(0, -1);
}

/* =====================================================
   TECHNICAL INDICATORS
===================================================== */

function calculateEMA(values, period) {
  if (values.length < period) return [];

  const multiplier = 2 / (period + 1);

  let previous = values
    .slice(0, period)
    .reduce((sum, value) => sum + value, 0) / period;

  const output = Array(period - 1).fill(null);
  output.push(previous);

  for (let i = period; i < values.length; i++) {
    previous =
      (values[i] - previous) * multiplier + previous;

    output.push(previous);
  }

  return output;
}

function calculateRSI(values, period = 14) {
  if (values.length <= period) return null;

  let gains = 0;
  let losses = 0;

  for (let i = 1; i <= period; i++) {
    const change = values[i] - values[i - 1];

    if (change > 0) gains += change;
    else losses -= change;
  }

  let averageGain = gains / period;
  let averageLoss = losses / period;

  for (let i = period + 1; i < values.length; i++) {
    const change = values[i] - values[i - 1];

    const gain = Math.max(change, 0);
    const loss = Math.max(-change, 0);

    averageGain =
      (averageGain * (period - 1) + gain) / period;

    averageLoss =
      (averageLoss * (period - 1) + loss) / period;
  }

  if (averageLoss === 0) return 100;

  const rs = averageGain / averageLoss;

  return 100 - 100 / (1 + rs);
}

function calculateMACD(values) {
  const fast = calculateEMA(values, 12);
  const slow = calculateEMA(values, 26);

  if (!fast.length || !slow.length) return null;

  const line = [];

  for (let i = 0; i < values.length; i++) {
    if (fast[i] !== null && slow[i] !== null) {
      line.push(fast[i] - slow[i]);
    }
  }

  if (line.length < 9) return null;

  const signal = calculateEMA(line, 9);

  const lastLine = line[line.length - 1];
  const lastSignal = signal[signal.length - 1];

  return {
    value: lastLine,
    signal: lastSignal,
    bullish: lastLine > lastSignal
  };
}

function calculateAnalysis(candles) {
  if (!candles || candles.length < 55) return null;

  const closes = candles.map(c => c.close);

  const ema20 = calculateEMA(closes, 20);
  const ema50 = calculateEMA(closes, 50);

  const rsi = calculateRSI(closes, 14);
  const macd = calculateMACD(closes);

  const last = closes[closes.length - 1];

  const currentEMA20 = ema20[ema20.length - 1];
  const currentEMA50 = ema50[ema50.length - 1];

  const support = Math.min(
    ...candles.slice(-20).map(c => c.low)
  );

  const resistance = Math.max(
    ...candles.slice(-20).map(c => c.high)
  );

  let score = 0;

  if (last > currentEMA20) score++;
  else score--;

  if (currentEMA20 > currentEMA50) score++;
  else score--;

  if (rsi > 50) score++;
  else score--;

  if (macd?.bullish) score++;
  else if (macd) score--;

  const trend =
    score >= 2 ? "bullish" :
    score <= -2 ? "bearish" :
    "neutral";

  let momentum = "noSignal";

  if (score >= 2) momentum = "buySignal";
  if (score <= -2) momentum = "sellSignal";

  return {
    rsi,
    ema20: currentEMA20,
    ema50: currentEMA50,
    macd,
    support,
    resistance,
    trend,
    momentum,
    score
  };
}

/* =====================================================
   MARKET RENDERING
===================================================== */

function renderMarket() {
  const container = element("marketGrid");
  if (!container) return;

  container.replaceChildren();

  ASSETS.forEach(asset => {
    const ticker = state.tickers[asset.symbol];
    if (!ticker) return;

    const price = Number(ticker.lastPrice);
    const change = Number(ticker.price24hPcnt) * 100;

    const card = safeElement("div", "market-card");
    const name = safeElement("div", "market-name", asset.name);
    const symbol = safeElement("span", "market-symbol", asset.short);
    const current = safeElement("div", "market-price", formatPrice(price));

    const percentage = safeElement(
      "div",
      "market-change " + (change >= 0 ? "positive" : "negative"),
      formatPercent(change)
    );

    card.append(name, symbol, current, percentage);

    card.addEventListener("click", () => {
      selectAsset(asset.symbol);
    });

    container.appendChild(card);
  });

  renderNexora();
}

function renderWatchlist() {
  const container = element("watchlistBody");
  if (!container) return;

  container.replaceChildren();

  ASSETS.forEach(asset => {
    const ticker = state.tickers[asset.symbol];
    if (!ticker) return;

    const row = safeElement("tr");

    const values = [
      asset.name + " (" + asset.short + ")",
      formatPrice(ticker.lastPrice),
      formatPercent(Number(ticker.price24hPcnt) * 100),
      formatVolume(ticker.turnover24h),
      t("live")
    ];

    values.forEach((value, index) => {
      const cell = safeElement("td", "", value);

      if (index === 2) {
        cell.className =
          Number(ticker.price24hPcnt) >= 0 ? "positive" : "negative";
      }

      row.appendChild(cell);
    });

    container.appendChild(row);
  });
}

/* =====================================================
   CHART
===================================================== */

function initializeChart() {
  const container = element("chartContainer");

  if (!container || !window.LightweightCharts) return false;

  if (state.chartInitialized) return true;

  try {
    state.chart = LightweightCharts.createChart(container, {
      width: container.clientWidth,
      height: 420,

      layout: {
        background: {
          color: "transparent"
        },
        textColor: "#aab4c5"
      },

      grid: {
        vertLines: { color: "rgba(120,140,170,0.08)" },
        horzLines: { color: "rgba(120,140,170,0.08)" }
      },

      rightPriceScale: {
        borderColor: "rgba(120,140,170,0.2)"
      },

      timeScale: {
        borderColor: "rgba(120,140,170,0.2)",
        timeVisible: true,
        secondsVisible: false
      },

      crosshair: {
        mode: 1
      }
    });

    if (typeof state.chart.addCandlestickSeries === "function") {
      state.candleSeries = state.chart.addCandlestickSeries({
        upColor: "#16c784",
        downColor: "#ea3943",
        borderUpColor: "#16c784",
        borderDownColor: "#ea3943",
        wickUpColor: "#16c784",
        wickDownColor: "#ea3943"
      });
    } else if (window.LightweightCharts.CandlestickSeries) {
      state.candleSeries = state.chart.addSeries(
        LightweightCharts.CandlestickSeries,
        {
          upColor: "#16c784",
          downColor: "#ea3943",
          borderUpColor: "#16c784",
          borderDownColor: "#ea3943",
          wickUpColor: "#16c784",
          wickDownColor: "#ea3943"
        }
      );
    } else {
      return false;
    }

    state.chartInitialized = true;

    window.addEventListener("resize", resizeChart);

    return true;

  } catch (error) {
    console.error("Chart initialization:", error);
    return false;
  }
}

function resizeChart() {
  const container = element("chartContainer");

  if (!container || !state.chart) return;

  state.chart.applyOptions({
    width: container.clientWidth
  });
}

async function loadChart() {
  if (state.chartBusy) return;

  state.chartBusy = true;

  try {
    const candles = await getCandles(
      state.chartSymbol,
      state.chartInterval
    );

    state.candles = candles;
    state.analysis = calculateAnalysis(candles);

    const initialized = initializeChart();

    if (initialized && state.candleSeries) {
      state.candleSeries.setData(candles);
      state.chart.timeScale().fitContent();
    }

    renderAnalysis();
    renderSignals();
    updateChartSummary();

  } catch (error) {
    console.error("Chart error:", error);
  } finally {
    state.chartBusy = false;
  }
}

function selectAsset(symbol) {
  if (!ASSETS.some(asset => asset.symbol === symbol)) return;

  state.chartSymbol = symbol;

  const select = element("assetSelect");
  if (select) select.value = symbol;

  loadChart();
}

function selectInterval(interval) {
  if (!INTERVALS.some(item => item.value === interval)) return;

  state.chartInterval = interval;
  loadChart();
}

/* =====================================================
   ANALYSIS RENDERING
===================================================== */

function renderAnalysis() {
  const container = element("analysisGrid");
  if (!container) return;

  container.replaceChildren();

  if (!state.analysis) {
    container.appendChild(
      safeElement("div", "analysis-empty", t("unavailable"))
    );
    return;
  }

  const data = state.analysis;

  const items = [
    [t("rsi"), formatNumber(data.rsi)],
    [t("ema") + " 20", formatPrice(data.ema20)],
    [t("ema") + " 50", formatPrice(data.ema50)],
    [t("macd"), data.macd ? formatNumber(data.macd.value, 5) : "--"],
    [t("support"), formatPrice(data.support)],
    [t("resistance"), formatPrice(data.resistance)]
  ];

  items.forEach(([label, value]) => {
    const card = safeElement("div", "analysis-card");
    card.append(
      safeElement("span", "analysis-label", label),
      safeElement("strong", "analysis-value", value)
    );

    container.appendChild(card);
  });
}

function renderSignals() {
  const container = element("signalsGrid");
  if (!container) return;

  container.replaceChildren();

  if (!state.analysis) {
    container.appendChild(
      safeElement("div", "signal-empty", t("unavailable"))
    );
    return;
  }

  const data = state.analysis;

  const trend = safeElement(
    "div",
    "signal-card " + data.trend,
    t(data.trend)
  );

  const momentum = safeElement(
    "div",
    "signal-card " + data.trend,
    t(data.momentum)
  );

  const rsiLabel =
    data.rsi >= 70 ? "RSI: Overbought" :
    data.rsi <= 30 ? "RSI: Oversold" :
    "RSI: " + formatNumber(data.rsi);

  container.append(
    trend,
    momentum,
    safeElement("div", "signal-card", rsiLabel)
  );
}

function updateChartSummary() {
  const ticker = state.tickers[state.chartSymbol];

  if (!ticker) return;

  setText("chartAssetName", state.chartSymbol);
  setText("chartCurrentPrice", formatPrice(ticker.lastPrice));

  setText(
    "chartPriceChange",
    formatPercent(Number(ticker.price24hPcnt) * 100)
  );

  setText("chartMarketType", t("spot"));
}

/* =====================================================
   NEWS
===================================================== */

async function loadNews() {
  if (state.newsBusy) return;

  state.newsBusy = true;

  try {
    const response = await fetch(CONFIG.NEWS_API, {
      cache: "no-store",
      signal: AbortSignal.timeout(12000)
    });

    if (!response.ok) throw new Error("News API error");

    const json = await response.json();

    state.news = Array.isArray(json)
      ? json
      : Array.isArray(json.data)
        ? json.data
        : Array.isArray(json.news)
          ? json.news
          : [];

    renderNews();

  } catch (error) {
    console.warn("News:", error.message);

    const container = element("newsGrid");

    if (container) {
      container.replaceChildren(
        safeElement("div", "news-empty", t("newsUnavailable"))
      );
    }

  } finally {
    state.newsBusy = false;
  }
}

function renderNews() {
  const container = element("newsGrid");
  if (!container) return;

  container.replaceChildren();

  if (!state.news.length) {
    container.appendChild(
      safeElement("div", "news-empty", t("newsUnavailable"))
    );
    return;
  }

  state.news.slice(0, 12).forEach(article => {
    const card = safeElement("article", "news-card");

    const title = article.title || article.name || "News";
    const description =
      article.description ||
      article.summary ||
      t("noDescription");

    const heading = safeElement("h3", "news-title", title);
    const paragraph = safeElement(
      "p",
      "news-description",
      description
    );

    card.append(heading, paragraph);

    const url = article.url || article.link;

    if (url) {
      try {
        const parsed = new URL(url);

        if (parsed.protocol === "https:" || parsed.protocol === "http:") {
          const link = safeElement("a", "news-link", t("readMore"));

          link.href = parsed.href;
          link.target = "_blank";
          link.rel = "noopener noreferrer";

          card.appendChild(link);
        }
      } catch (error) {
        console.warn("Invalid news URL");
      }
    }

    container.appendChild(card);
  });
}

/* =====================================================
   NEXORA TOKEN
===================================================== */

async function loadNexora() {
  try {
    const response = await fetch(CONFIG.NEXORA_API, {
      cache: "no-store",
      signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) throw new Error("NEXORA API error");

    const json = await response.json();

    if (json.success && json.data) {
      state.nexora = json.data;
      renderNexora();
    }

  } catch (error) {
    console.warn("NEXORA:", error.message);
  }
}

function renderNexora() {
  const data = state.nexora;

  if (!data) {
    setText("nexoraPrice", "--");
    setText("nexoraChange", "--");
    setText("nexoraStatus", t("nexoraComing"));
    return;
  }

  const price =
    data.price ??
    data.currentPrice ??
    data.usdPrice;

  const change =
    data.change24h ??
    data.priceChange24h ??
    data.change;

  setText("nexoraPrice", price != null ? formatPrice(price) : "--");

  setText(
    "nexoraChange",
    change != null ? formatPercent(change) : "--"
  );

  setText(
    "nexoraStatus",
    data.status || t("live")
  );
}

/* =====================================================
   REFRESH PLATFORM
===================================================== */

async function refreshPlatform() {
  if (state.platformBusy) return;

  state.platformBusy = true;

  setStatus(t("connecting"));

  const button = element("refreshButton");

  if (button) {
    button.disabled = true;
    button.textContent = t("connecting");
  }

  try {
    await loadTickers();

    renderMarket();
    renderWatchlist();

    setStatus(t("connected"), true);

    await loadChart();

    setText("lastUpdated", safeDate(state.lastUpdated));

  } catch (error) {
    console.error("Platform error:", error);
    setStatus(t("disconnected"), false);

  } finally {
    state.platformBusy = false;

    if (button) {
      button.disabled = false;
      button.textContent = t("refresh");
    }
  }
}

/* =====================================================
   RENDER ALL
===================================================== */

function renderAll() {
  renderMarket();
  renderWatchlist();
  renderAnalysis();
  renderSignals();
  renderNews();
  renderNexora();
  updateChartSummary();

  if (state.lastUpdated) {
    setText("lastUpdated", safeDate(state.lastUpdated));
    setStatus(t("connected"), true);
  } else {
    setStatus(t("connecting"));
  }
}

/* =====================================================
   EVENT LISTENERS
===================================================== */

function initializeControls() {
  const languageButton = element("languageToggle");
  const refreshButton = element("refreshButton");
  const assetSelect = element("assetSelect");
  const intervalSelect = element("intervalSelect");

  if (languageButton) {
    languageButton.addEventListener("click", toggleLanguage);
  }

  if (refreshButton) {
    refreshButton.addEventListener("click", refreshPlatform);
  }

  if (assetSelect) {
    assetSelect.addEventListener("change", event => {
      selectAsset(event.target.value);
    });
  }

  if (intervalSelect) {
    intervalSelect.addEventListener("change", event => {
      selectInterval(event.target.value);
    });
  }

  document.querySelectorAll("[data-interval]").forEach(button => {
    button.addEventListener("click", () => {
      selectInterval(button.dataset.interval);
    });
  });

  document.querySelectorAll("[data-symbol]").forEach(button => {
    button.addEventListener("click", () => {
      selectAsset(button.dataset.symbol);
    });
  });
}

/* =====================================================
   INITIALIZATION
===================================================== */

async function initializeNEXORA() {
  try {
    applyLanguage();
    initializeControls();

    await Promise.allSettled([
      refreshPlatform(),
      loadNews(),
      loadNexora()
    ]);

    setInterval(refreshPlatform, CONFIG.REFRESH_INTERVAL);
    setInterval(loadNews, CONFIG.NEWS_REFRESH_INTERVAL);
    setInterval(loadNexora, CONFIG.NEWS_REFRESH_INTERVAL);

  } catch (error) {
    console.error("NEXORA initialization:", error);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeNEXORA);
} else {
  initializeNEXORA();
}
