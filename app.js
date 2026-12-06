
"use strict";

/* =========================================
   NEXORA TECHNOLOGIES
   Global Market Intelligence
   Public market data and analysis only
========================================= */

const API = "https://api.bybit.com";
const NEWS_API = "/api/news";
const TRANSLATE_API = "/api/translate";

const ASSETS = [
  { symbol: "BTCUSDT", name: "Bitcoin", short: "BTC" },
  { symbol: "ETHUSDT", name: "Ethereum", short: "ETH" },
  { symbol: "SOLUSDT", name: "Solana", short: "SOL" }
];

const state = {
  language: localStorage.getItem("nexora_language") || "ar",
  marketFilter: "all",
  chartSymbol: "BTCUSDT",
  chartInterval: "60",
  tickers: {},
  chart: null,
  candleSeries: null,
  platformBusy: false,
  chartBusy: false,
  newsBusy: false,
  lastUpdated: null
};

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
    disclaimerShort: "تحليلات آلية مبنية على بيانات تاريخية، وليست توصية تداول."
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
    disclaimerShort: "Automated analysis based on historical data, not a trading recommendation."
  }
};

function t(key) {
  return TEXT[state.language]?.[key] || TEXT.en[key] || key;
}

function formatNumber(value, maximum = 2) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "--";

  return new Intl.NumberFormat(
    state.language === "ar" ? "en-US" : "en-US",
    {
      minimumFractionDigits: 0,
      maximumFractionDigits: maximum
    }
  ).format(number);
}

function formatPrice(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "--";

  const digits = number >= 1000 ? 2 : number >= 1 ? 4 : 7;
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

function setStatus(message, connected = null) {
  const element = document.getElementById("connectionStatus");
  if (!element) return;

  const label = element.querySelector("span:last-child");
  if (label) label.textContent = message;

  const dot = element.querySelector(".status-dot");
  if (dot) {
    dot.style.background = connected === true
      ? "var(--green)"
      : connected === false
        ? "var(--red)"
        : "var(--muted)";
  }
}

function applyLanguage() {
  document.documentElement.lang = state.language;
  document.documentElement.dir = state.language === "ar" ? "rtl" : "ltr";

  document.querySelectorAll("[data-i18n]").forEach(element => {
    const key = element.dataset.i18n;
    if (TEXT[state.language][key]) {
      element.textContent = t(key);
    }
  });

  const button = document.getElementById("languageToggle");
  if (button) {
    button.textContent = state.language === "ar" ? "English" : "العربية";
  }

  setStatus(
    state.lastUpdated ? t("connected") : t("connecting"),
    state.lastUpdated ? true : null
  );

  renderMarket();
  renderWatchlist();
  renderAnalysis();
  renderSignals();
  renderNews();
  updateChartSummary();
}

function safeElement(tag, className, content) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (content !== undefined) element.textContent = content;
  return element;
}

/* =========================================
   BYBIT PUBLIC API
========================================= */

async function apiGet(path) {
  const response = await fetch(API + path, {
    headers: { "Accept": "application/json" },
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
  const result = await apiGet("/v5/market/tickers?category=spot");

  const list = result.list || [];
  const found = {};

  list.forEach(item => {
    if (ASSETS.some(asset => asset.symbol === item.symbol)) {
      found[item.symbol] = item;
    }
  });

  state.tickers = found;

  if (!ASSETS.every(asset => found[asset.symbol])) {
    throw new Error("Some market tickers are missing");
  }

  state.lastUpdated = new Date();
}

async function getCandles(symbol, interval, limit = 200) {
  const query = new URLSearchParams({
    category: "spot",
    symbol,
    interval,
    limit: String(limit)
  });

  const result = await apiGet("/v5/market/kline?" + query.toString());

  const candles = (result.list || [])
    .map(item => ({
      time: Math.floor(Number(item[0]) / 1000),
      open: Number(item[1]),
      high: Number(item[2]),
      low: Number(item[3]),
      close: Number(item[4]),
      volume: Number(item[5])
    }))
    .filter(item =>
      Number.isFinite(item.time) &&
      Number.isFinite(item.open) &&
      Number.isFinite(item.high) &&
      Number.isFinite(item.low) &&
      Number.isFinite(item.close)
    )
    .sort((a, b) => a.time - b.time);

  // Exclude the latest potentially incomplete candle from analysis.
  return candles.length > 1 ? candles.slice(0, -1) : candles;
}

/* =========================================
   TECHNICAL INDICATORS
========================================= */

function calculateEMA(values, period) {
  if (values.length < period) return [];

  const multiplier = 2 / (period + 1);
  let previous = values
    .slice(0, period)
    .reduce((sum, value) => sum + value, 0) / period;

  const output = Array(period - 1).fill(null);
  output.push(previous);

  for (let i = period; i < values.length; i++) {
    previous = (values[i] - previous) * multiplier + previous;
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

    averageGain = ((averageGain * (period - 1)) + gain) / period;
    averageLoss = ((averageLoss * (period - 1)) + loss) / period;
  }

  if (averageLoss === 0) return 100;

  const rs = averageGain / averageLoss;
  return 100 - (100 / (1 + rs));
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

  const closes = candles.map(candle => candle.close);
  const ema20 = calculateEMA(closes, 20);
  const ema50 = calculateEMA(closes, 50);
  const rsi = calculateRSI(closes, 14);
  const macd = calculateMACD(closes);

  const lastPrice = closes[closes.length - 1];
  const lastEMA20 = ema20[ema20.length - 1];
  const lastEMA50 = ema50[ema50.length - 1];

  const recent = candles.slice(-20);
  const support = Math.min(...recent.map(item => item.low));
  const resistance = Math.max(...recent.map(item => item.high));

  let score = 0;

  if (lastPrice > lastEMA20) score++;
  else score--;

  if (lastEMA20 > lastEMA50) score++;
  else score--;

  if (rsi !== null && rsi > 50 && rsi < 70) score++;
  else if (rsi !== null && rsi < 50 && rsi > 30) score--;

  if (macd) score += macd.bullish ? 1 : -1;

  let trend = "neutral";
  if (score >= 2) trend = "bullish";
  if (score <= -2) trend = "bearish";

  return {
    price: lastPrice,
    ema20: lastEMA20,
    ema50: lastEMA50,
    rsi,
    macd,
    support,
    resistance,
    score,
    trend
  };
}

function trendLabel(trend) {
  if (trend === "bullish") return t("bullish");
  if (trend === "bearish") return t("bearish");
  return t("neutral");
}

/* =========================================
   MARKET CARDS
========================================= */

function renderMarket() {
  const container = document.getElementById("market");
  if (!container) return;

  container.replaceChildren();

  const assets = ASSETS.filter(asset => {
    if (state.marketFilter === "all") return true;
    return state.marketFilter === "crypto";
  });

  assets.forEach(asset => {
    const ticker = state.tickers[asset.symbol];
    const card = safeElement("article", "market-card");

    const name = safeElement("span", "", asset.name.toUpperCase());
    const symbol = safeElement("strong", "", asset.short);

    const price = safeElement(
      "p",
      "",
      ticker ? formatPrice(ticker.lastPrice) : t("loading")
    );

    const change = safeElement(
      "p",
      ticker
        ? Number(ticker.price24hPcnt) >= 0 ? "positive" : "negative"
        : "",
      ticker ? formatPercent(Number(ticker.price24hPcnt) * 100) : "--"
    );

    card.append(name, symbol, price, change);
    container.appendChild(card);
  });
}

/* =========================================
   WATCHLIST
========================================= */

function renderWatchlist() {
  const body = document.getElementById("watchlist");
  if (!body) return;

  body.replaceChildren();

  ASSETS.forEach(asset => {
    const ticker = state.tickers[asset.symbol];
    const row = document.createElement("tr");

    const values = [
      asset.name + " (" + asset.short + ")",
      ticker ? formatPrice(ticker.lastPrice) : "--",
      ticker ? formatPercent(Number(ticker.price24hPcnt) * 100) : "--",
      ticker ? formatVolume(ticker.turnover24h) : "--",
      ticker ? t("live") : t("unavailable")
    ];

    values.forEach((value, index) => {
      const cell = document.createElement("td");
      cell.textContent = value;

      if (index === 2 && ticker) {
        cell.className = Number(ticker.price24hPcnt) >= 0
          ? "positive"
          : "negative";
      }

      row.appendChild(cell);
    });

    body.appendChild(row);
  });
}

/* =========================================
   ANALYSIS PANELS
========================================= */

function createPanel(title, className) {
  const panel = safeElement("section", className);
  const heading = safeElement("h2", "", title);
  panel.appendChild(heading);
  return panel;
}

function renderAnalysis() {
  const area = document.getElementById("analysisArea");
  if (!area) return;

  let panel = area.querySelector("#nexoraAnalysisPanel");

  if (!panel) {
    panel = createPanel(t("analysisTitle"), "analysis-panel");
    panel.id = "nexoraAnalysisPanel";
    area.appendChild(panel);
  }

  panel.replaceChildren();
  panel.appendChild(safeElement("h2", "", t("analysisTitle")));

  const ticker = state.tickers[state.chartSymbol];

  if (!ticker) {
    panel.appendChild(safeElement("p", "muted-text", t("unavailable")));
    return;
  }

  const current = safeElement(
    "p",
    "",
    ASSETS.find(item => item.symbol === state.chartSymbol)?.name || state.chartSymbol
  );

  const price = safeElement("p", "", t("currentPrice") + ": " + formatPrice(ticker.lastPrice));
  const change = safeElement(
    "p",
    Number(ticker.price24hPcnt) >= 0 ? "positive" : "negative",
    t("change") + ": " + formatPercent(Number(ticker.price24hPcnt) * 100)
  );

  panel.append(current, price, change);

  const details = safeElement(
    "p",
    "muted-text",
    t("disclaimerShort")
  );

  panel.appendChild(details);
}

function renderSignals(analysis = null) {
  const area = document.getElementById("analysisArea");
  if (!area) return;

  let panel = area.querySelector("#nexoraSignalsPanel");

  if (!panel) {
    panel = createPanel(t("signalsTitle"), "analysis-panel");
    panel.id = "nexoraSignalsPanel";
    area.appendChild(panel);
  }

  panel.replaceChildren();
  panel.appendChild(safeElement("h2", "", t("signalsTitle")));

  if (!analysis) {
    panel.appendChild(safeElement("p", "muted-text", t("loading")));
    return;
  }

  const label = trendLabel(analysis.trend);
  const trendClass = analysis.trend === "bullish"
    ? "positive"
    : analysis.trend === "bearish"
      ? "negative"
      : "muted-text";

  panel.appendChild(safeElement("p", trendClass, label));
  panel.appendChild(safeElement("p", "", t("rsi") + ": " +
    (analysis.rsi === null ? "--" : analysis.rsi.toFixed(2))));
  panel.appendChild(safeElement("p", "", t("support") + ": " + formatPrice(analysis.support)));
  panel.appendChild(safeElement("p", "", t("resistance") + ": " + formatPrice(analysis.resistance)));
  panel.appendChild(safeElement("p", "muted-text", t("disclaimerShort")));
}

/* =========================================
   CHART
========================================= */

function updateChartSummary() {
  const ticker = state.tickers[state.chartSymbol];

  const price = document.getElementById("chartPrice");
  const type = document.getElementById("chartMarketType");

  if (price) {
    price.textContent = ticker ? formatPrice(ticker.lastPrice) : "--";
  }

  if (type) {
    type.textContent = t("spot");
  }
}

function setChartStatus(message) {
  const element = document.getElementById("chartStatus");
  if (element) element.textContent = message;
}

function initializeChart() {
  const container = document.getElementById("nexoraChart");

  if (!container || !window.LightweightCharts) {
    if (container) {
      container.textContent = "Chart library unavailable";
    }
    return false;
  }

  if (state.chart) return true;

  container.replaceChildren();

  const chartOptions = {
    width: container.clientWidth || 600,
    height: container.clientHeight || 380,
    layout: {
      background: { color: "#0b1322" },
      textColor: "#a8b7ce"
    },
    grid: {
      vertLines: { color: "rgba(148,171,207,0.08)" },
      horzLines: { color: "rgba(148,171,207,0.08)" }
    },
    rightPriceScale: {
      borderColor: "rgba(148,171,207,0.15)"
    },
    timeScale: {
      borderColor: "rgba(148,171,207,0.15)",
      timeVisible: true,
      secondsVisible: false
    },
    crosshair: {
      mode: 0
    }
  };

  state.chart = LightweightCharts.createChart(container, chartOptions);

  const candleOptions = {
    upColor: "#24d69a",
    downColor: "#ff657c",
    borderUpColor: "#24d69a",
    borderDownColor: "#ff657c",
    wickUpColor: "#24d69a",
    wickDownColor: "#ff657c"
  };

  if (typeof state.chart.addCandlestickSeries === "function") {
    state.candleSeries = state.chart.addCandlestickSeries(candleOptions);
  } else if (
    typeof state.chart.addSeries === "function" &&
    LightweightCharts.CandlestickSeries
  ) {
    state.candleSeries = state.chart.addSeries(
      LightweightCharts.CandlestickSeries,
      candleOptions
    );
  }

  if (!state.candleSeries) {
    setChartStatus("Candlestick chart unavailable");
    return false;
  }

  if (typeof ResizeObserver !== "undefined") {
    const observer = new ResizeObserver(entries => {
      const width = entries[0]?.contentRect?.width;
      if (width && state.chart) {
        state.chart.applyOptions({ width });
      }
    });
    observer.observe(container);
  }

  return true;
}

async function loadChart() {
  if (state.chartBusy) return;
  state.chartBusy = true;

  try {
    setChartStatus(t("loading"));

    const candles = await getCandles(
      state.chartSymbol,
      state.chartInterval,
      200
    );

    if (!candles.length) {
      throw new Error("No candle data");
    }

    if (!initializeChart()) {
      throw new Error("Chart initialization failed");
    }

    state.candleSeries.setData(candles);

    if (state.chart.timeScale) {
      state.chart.timeScale().fitContent();
    }

    const analysis = calculateAnalysis(candles);
    renderSignals(analysis);
    renderAnalysis();

    setChartStatus(t("updated") + ": " + new Date().toLocaleTimeString());
  } catch (error) {
    console.error("NEXORA chart error:", error);
    setChartStatus(t("unavailable"));
    renderSignals(null);
  } finally {
    state.chartBusy = false;
  }
}

/* =========================================
   NEWS
========================================= */

let newsItems = [];

function renderNews() {
  const area = document.getElementById("analysisArea");
  if (!area) return;

  let panel = area.querySelector("#nexoraNewsPanel");

  if (!panel) {
    panel = createPanel(t("newsTitle"), "news-panel");
    panel.id = "nexoraNewsPanel";
    area.appendChild(panel);
  }

  panel.replaceChildren();
  panel.appendChild(safeElement("h2", "", t("newsTitle")));

  if (!newsItems.length) {
    panel.appendChild(safeElement("p", "muted-text", t("newsUnavailable")));
    return;
  }

  newsItems.slice(0, 12).forEach(item => {
    const article = safeElement("article", "news-item");

    const link = document.createElement("a");
    link.href = item.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = item.displayTitle || item.title;

    const source = safeElement(
      "p",
      "muted-text",
      item.source || "News"
    );

    article.append(link, source);

    if (item.description) {
      article.appendChild(
        safeElement("p", "muted-text", item.displayDescription || item.description)
      );
    }

    panel.appendChild(article);
  });
}

async function translateNews(items) {
  if (state.language !== "ar") return items;

  const selected = items.slice(0, 12);
  const texts = selected.map(item => item.title);

  try {
    const response = await fetch(TRANSLATE_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        texts,
        from: "en",
        to: "ar"
      }),
      signal: AbortSignal.timeout(15000)
    });

    if (!response.ok) throw new Error("Translation unavailable");

    const result = await response.json();

    if (result.success && Array.isArray(result.data)) {
      selected.forEach((item, index) => {
        item.displayTitle = result.data[index] || item.title;
      });
    }
  } catch (error) {
    console.warn("NEXORA translation:", error.message);
  }

  return items;
}

async function loadNews() {
  if (state.newsBusy) return;
  state.newsBusy = true;

  try {
    const response = await fetch(NEWS_API, {
      cache: "no-store",
      signal: AbortSignal.timeout(15000)
    });

    if (!response.ok) throw new Error("News HTTP " + response.status);

    const result = await response.json();

    if (!result.success || !Array.isArray(result.data)) {
      throw new Error("Invalid news response");
    }

    newsItems = result.data.map(item => ({
      ...item,
      displayTitle: item.title,
      displayDescription: item.description
    }));

    await translateNews(newsItems);
    renderNews();
  } catch (error) {
    console.error("NEXORA news:", error);
    if (!newsItems.length) renderNews();
  } finally {
    state.newsBusy = false;
  }
}

/* =========================================
   PLATFORM REFRESH
========================================= */

async function loadPlatform() {
  if (state.platformBusy) return;
  state.platformBusy = true;

  setStatus(t("connecting"));

  try {
    await loadTickers();

    renderMarket();
    renderWatchlist();
    renderAnalysis();
    updateChartSummary();

    setStatus(t("connected"), true);

    await loadChart();
  } catch (error) {
    console.error("NEXORA market error:", error);
    setStatus(t("disconnected"), false);
  } finally {
    state.platformBusy = false;
  }
}

/* =========================================
   USER CONTROLS
========================================= */

function setupControls() {
  const languageButton = document.getElementById("languageToggle");

  if (languageButton) {
    languageButton.addEventListener("click", () => {
      state.language = state.language === "ar" ? "en" : "ar";
      localStorage.setItem("nexora_language", state.language);

      applyLanguage();
      loadNews();
    });
  }

  const refreshButton = document.getElementById("refreshBtn");

  if (refreshButton) {
    refreshButton.addEventListener("click", async () => {
      await loadPlatform();
      await loadNews();
    });
  }

  const chartRefresh = document.getElementById("chartRefresh");

  if (chartRefresh) {
    chartRefresh.addEventListener("click", loadChart);
  }

  const symbolSelect = document.getElementById("chartSymbol");

  if (symbolSelect) {
    symbolSelect.addEventListener("change", () => {
      state.chartSymbol = symbolSelect.value;
      updateChartSummary();
      renderAnalysis();
      loadChart();
    });
  }

  document.querySelectorAll("[data-interval]").forEach(button => {
    button.addEventListener("click", () => {
      state.chartInterval = button.dataset.interval;

      document.querySelectorAll("[data-interval]").forEach(item => {
        item.classList.toggle("active", item === button);
      });

      loadChart();
    });
  });

  document.querySelectorAll("[data-market]").forEach(button => {
    button.addEventListener("click", () => {
      state.marketFilter = button.dataset.market;

      document.querySelectorAll("[data-market]").forEach(item => {
        item.classList.toggle("active", item === button);
      });

      renderMarket();
    });
  });
}

/* =========================================
   START
========================================= */

function startNexora() {
  applyLanguage();
  setupControls();

  loadPlatform();
  loadNews();

  // Refresh market data every 30 seconds.
  setInterval(loadPlatform, 30000);

  // Refresh news every 60 seconds.
  setInterval(loadNews, 60000);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startNexora);
} else {
  startNexora();
}
