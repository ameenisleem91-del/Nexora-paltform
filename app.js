
"use strict";

/* =========================================================
   NEXORA TECHNOLOGIES
   Global Market Intelligence Platform
   Private Edition - Ameen Sleem

   Market Data : Bybit Public Spot
   News        : Server RSS Provider
   Indicators  : RSI / EMA / MACD
   Trading     : No automated trading
   Withdrawals : Not supported
========================================================= */

(() => {
  const CONFIG = {
    API: "https://api.bybit.com",
    NEWS_API: "/api/news",

    REFRESH_INTERVAL: 15000,
    NEWS_REFRESH_INTERVAL: 300000,

    CATEGORY: "spot",
    INTERVAL: "60",
    CANDLE_LIMIT: 100,

    SYMBOLS: [
      "BTCUSDT",
      "ETHUSDT",
      "SOLUSDT",
      "BNBUSDT",
      "XRPUSDT",
      "DOGEUSDT",
      "ADAUSDT",
      "LINKUSDT"
    ],

    FEATURED: [
      "BTCUSDT",
      "ETHUSDT",
      "SOLUSDT"
    ]
  };

  const state = {
    language: "ar",
    tickers: [],
    candles: [],
    news: [],
    activeNewsCategory: "all",
    activeSymbol: "BTCUSDT",
    chart: null,
    candleSeries: null,
    refreshTimer: null,
    newsTimer: null,
    loadingMarket: false,
    loadingNews: false,
    chartInitialized: false
  };

  const TRANSLATIONS = {
    ar: {
      navigation: "القائمة الرئيسية",
      overview: "نظرة عامة",
      markets: "الأسواق",
      analysis: "التحليل الفني",
      news: "الأخبار",
      platformOwner: "تطوير وإدارة المنصة",
      dashboardTitle: "مركز استخبارات الأسواق",
      connecting: "جاري الاتصال",
      connected: "متصل",
      disconnected: "غير متصل",
      refresh: "تحديث",
      marketOverview: "نظرة عامة على الأسواق",
      marketOverviewDesc: "متابعة وتحليل بيانات الأسواق المالية العالمية",
      lastUpdate: "آخر تحديث",
      marketStatus: "حالة السوق",
      marketWatch: "مراقبة الأسواق",
      marketWatchDesc: "بيانات السوق المتاحة من Bybit Spot",
      watchlist: "قائمة المراقبة",
      publicData: "بيانات عامة",
      asset: "الأصل",
      price: "السعر",
      change24h: "التغير 24 ساعة",
      volume: "حجم التداول",
      status: "الحالة",
      loading: "جاري تحميل البيانات...",
      loadingChart: "جاري تحميل الرسم البياني...",
      technicalAnalysis: "التحليل الفني",
      technicalDesc: "مؤشرات فنية ومستويات دعم ومقاومة",
      priceChart: "الرسم البياني",
      chartSource: "المصدر: Bybit Spot",
      chartInterval: "الإطار الزمني: ساعة واحدة",
      technicalIndicators: "المؤشرات الفنية",
      automatedAnalysis: "تحليل آلي",
      analysisScore: "درجة التحليل",
      support: "الدعم",
      resistance: "المقاومة",
      analysisDisclaimer: "المؤشرات أدوات تحليلية وليست توصيات استثمارية.",
      financialNews: "الأخبار المالية العالمية",
      financialNewsDesc: "متابعة التطورات الاقتصادية والأسواق العالمية",
      allNews: "جميع الأخبار",
      cryptoNews: "العملات الرقمية",
      forexNews: "الفوركس",
      economyNews: "الاقتصاد",
      commoditiesNews: "السلع والذهب",
      stocksNews: "الأسهم",
      latestNews: "آخر الأخبار",
      loadingNews: "جاري تحميل الأخبار...",
      newsAttribution: "الأخبار والمحتوى من Investing.com وفق شروط المصدر.",
      monitoringOnly: "منصة مراقبة وتحليل فقط",
      noNews: "لا توجد أخبار متاحة حاليًا",
      newsUnavailable: "مصدر الأخبار غير متاح حاليًا",
      bullish: "إشارات إيجابية",
      bearish: "إشارات سلبية",
      neutral: "إشارات محايدة",
      buyPressure: "زخم صاعد",
      sellPressure: "زخم هابط",
      marketUnavailable: "بيانات السوق غير متاحة",
      online: "متصل",
      offline: "غير متصل",
      available: "متاح",
      unavailable: "غير متاح",
      chartUnavailable: "مكتبة الرسم البياني غير متاحة",
      noData: "لا توجد بيانات كافية",
      volumeUnavailable: "غير متاح",
      sourceError: "تعذر الاتصال بمصدر الأخبار",
      allMarkets: "السوق متاح",
      marketUp: "اتجاه إيجابي",
      marketDown: "اتجاه سلبي"
    },

    en: {
      navigation: "MAIN MENU",
      overview: "Overview",
      markets: "Markets",
      analysis: "Technical Analysis",
      news: "News",
      platformOwner: "Platform Management",
      dashboardTitle: "Global Market Intelligence",
      connecting: "Connecting",
      connected: "Connected",
      disconnected: "Disconnected",
      refresh: "Refresh",
      marketOverview: "Global Market Overview",
      marketOverviewDesc: "Monitor and analyze global financial markets",
      lastUpdate: "Last Update",
      marketStatus: "Market Status",
      marketWatch: "Market Watch",
      marketWatchDesc: "Available Bybit Spot market data",
      watchlist: "Watchlist",
      publicData: "Public Data",
      asset: "Asset",
      price: "Price",
      change24h: "24H Change",
      volume: "Trading Volume",
      status: "Status",
      loading: "Loading market data...",
      loadingChart: "Loading chart...",
      technicalAnalysis: "Technical Analysis",
      technicalDesc: "Technical indicators, support and resistance",
      priceChart: "Price Chart",
      chartSource: "Source: Bybit Spot",
      chartInterval: "Timeframe: 1 Hour",
      technicalIndicators: "Technical Indicators",
      automatedAnalysis: "Automated Analysis",
      analysisScore: "Analysis Score",
      support: "Support",
      resistance: "Resistance",
      analysisDisclaimer: "Indicators are analytical tools, not investment recommendations.",
      financialNews: "Global Financial News",
      financialNewsDesc: "Monitor global economic and market developments",
      allNews: "All News",
      cryptoNews: "Cryptocurrency",
      forexNews: "Forex",
      economyNews: "Economy",
      commoditiesNews: "Commodities & Gold",
      stocksNews: "Stocks",
      latestNews: "Latest News",
      loadingNews: "Loading news...",
      newsAttribution: "News and content from Investing.com subject to source terms.",
      monitoringOnly: "Market monitoring and analysis only",
      noNews: "No news currently available",
      newsUnavailable: "News provider is currently unavailable",
      bullish: "Positive Signals",
      bearish: "Negative Signals",
      neutral: "Neutral Signals",
      buyPressure: "Bullish Momentum",
      sellPressure: "Bearish Momentum",
      marketUnavailable: "Market data unavailable",
      online: "Connected",
      offline: "Disconnected",
      available: "Available",
      unavailable: "Unavailable",
      chartUnavailable: "Chart library unavailable",
      noData: "Insufficient data",
      volumeUnavailable: "Unavailable",
      sourceError: "Unable to connect to news provider",
      allMarkets: "Market Available",
      marketUp: "Positive Trend",
      marketDown: "Negative Trend"
    }
  };

  const $ = (selector, parent = document) =>
    parent.querySelector(selector);

  const $$ = (selector, parent = document) =>
    [...parent.querySelectorAll(selector)];

  /* =========================================================
     UTILITIES
  ========================================================= */

  function t(key) {
    return TRANSLATIONS[state.language]?.[key] || key;
  }

  function formatNumber(value, decimals = 2) {
    const number = Number(value);

    if (!Number.isFinite(number)) return "--";

    return new Intl.NumberFormat(
      state.language === "ar" ? "en-US" : "en-US",
      {
        minimumFractionDigits: 0,
        maximumFractionDigits: decimals
      }
    ).format(number);
  }

  function formatPrice(value) {
    const number = Number(value);

    if (!Number.isFinite(number)) return "--";

    let decimals = 2;

    if (number < 1) decimals = 5;
    if (number < 0.01) decimals = 7;
    if (number >= 1000) decimals = 2;

    return formatNumber(number, decimals);
  }

  function formatVolume(value) {
    const number = Number(value);

    if (!Number.isFinite(number)) return "--";

    if (number >= 1e9) {
      return `${formatNumber(number / 1e9, 2)}B`;
    }

    if (number >= 1e6) {
      return `${formatNumber(number / 1e6, 2)}M`;
    }

    if (number >= 1e3) {
      return `${formatNumber(number / 1e3, 2)}K`;
    }

    return formatNumber(number, 2);
  }

  function formatTime(date = new Date()) {
    return date.toLocaleTimeString(
      state.language === "ar" ? "ar" : "en-US",
      {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      }
    );
  }

  function escapeHTML(value) {
    return String(value ?? "").replace(
      /[&<>"']/g,
      character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
      })[character]
    );
  }

  async function fetchJSON(url, options = {}) {
    const response = await fetch(url, {
      ...options,
      headers: {
        Accept: "application/json",
        ...(options.headers || {})
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return response.json();
  }

  /* =========================================================
     LANGUAGE
  ========================================================= */

  function applyLanguage() {
    const html = document.documentElement;

    html.lang = state.language;
    html.dir = state.language === "ar" ? "rtl" : "ltr";

    $$("[data-i18n]").forEach(element => {
      const key = element.dataset.i18n;

      if (TRANSLATIONS[state.language][key]) {
        element.textContent = t(key);
      }
    });

    const languageButton = $("#languageBtn");

    if (languageButton) {
      languageButton.textContent =
        state.language === "ar" ? "EN" : "AR";
    }

    renderAll();
    renderNews();
    renderAnalysis();
  }

  function toggleLanguage() {
    state.language =
      state.language === "ar" ? "en" : "ar";

    applyLanguage();
  }

  /* =========================================================
     CONNECTION STATUS
  ========================================================= */

  function setConnectionStatus(connected) {
    const status = $("#connectionStatus");
    const container = $(".connection-status");

    if (status) {
      status.textContent = connected
        ? t("connected")
        : t("disconnected");
    }

    if (container) {
      container.classList.toggle("offline", !connected);
    }
  }

  /* =========================================================
     BYBIT MARKET DATA
  ========================================================= */

  async function fetchTickers() {
    const url =
      `${CONFIG.API}/v5/market/tickers?category=${CONFIG.CATEGORY}`;

    const payload = await fetchJSON(url);

    if (
      payload.retCode !== 0 ||
      !Array.isArray(payload.result?.list)
    ) {
      throw new Error(
        payload.retMsg || "Invalid Bybit response"
      );
    }

    return payload.result.list;
  }

  function getTicker(symbol) {
    return state.tickers.find(
      ticker => ticker.symbol === symbol
    );
  }

  async function refreshPlatform() {
    if (state.loadingMarket) return;

    state.loadingMarket = true;

    try {
      const tickers = await fetchTickers();

      state.tickers = tickers.filter(ticker =>
        CONFIG.SYMBOLS.includes(ticker.symbol)
      );

      renderAll();
      setConnectionStatus(true);

      const lastUpdated = $("#lastUpdated");

      if (lastUpdated) {
        lastUpdated.textContent = formatTime();
      }

    } catch (error) {
      console.error("[NEXORA] Market error:", error);
      setConnectionStatus(false);

    } finally {
      state.loadingMarket = false;
    }
  }

  /* =========================================================
     MARKET OVERVIEW
  ========================================================= */

  function renderFeaturedMarkets() {
    CONFIG.FEATURED.forEach(symbol => {
      const ticker = getTicker(symbol);

      const priceElement = $(`#price-${symbol}`);
      const changeElement = $(`#change-${symbol}`);

      if (!ticker) {
        if (priceElement) priceElement.textContent = "--";
        if (changeElement) changeElement.textContent = "--";
        return;
      }

      const price = Number(ticker.lastPrice);
      const change = Number(ticker.price24hPcnt) * 100;

      if (priceElement) {
        priceElement.textContent = formatPrice(price);
      }

      if (changeElement) {
        changeElement.textContent =
          `${change >= 0 ? "+" : ""}${formatNumber(change, 2)}%`;

        changeElement.className =
          `market-change ${
            change > 0 ? "positive" :
            change < 0 ? "negative" : "neutral"
          }`;
      }
    });

    renderMarketSentiment();
  }

  function renderMarketSentiment() {
    const element = $("#marketSentiment");
    const description = $("#marketSentimentDesc");

    if (!element || !description) return;

    const available = CONFIG.FEATURED
      .map(symbol => getTicker(symbol))
      .filter(Boolean);

    if (!available.length) {
      element.textContent = "--";
      description.textContent = t("marketUnavailable");
      return;
    }

    const positive = available.filter(
      ticker => Number(ticker.price24hPcnt) > 0
    ).length;

    const negative = available.filter(
      ticker => Number(ticker.price24hPcnt) < 0
    ).length;

    if (positive > negative) {
      element.textContent = t("bullish");
      description.textContent = t("marketUp");
    } else if (negative > positive) {
      element.textContent = t("bearish");
      description.textContent = t("marketDown");
    } else {
      element.textContent = t("neutral");
      description.textContent = t("allMarkets");
    }
  }

  /* =========================================================
     WATCHLIST TABLE
  ========================================================= */

  function renderWatchlist() {
    const container = $("#watchlist");

    if (!container) return;

    if (!state.tickers.length) {
      container.innerHTML = `
        <tr>
          <td colspan="5" class="empty-state">
            ${escapeHTML(t("marketUnavailable"))}
          </td>
        </tr>
      `;
      return;
    }

    container.innerHTML = CONFIG.SYMBOLS
      .map(symbol => getTicker(symbol))
      .filter(Boolean)
      .map(ticker => {
        const symbol = ticker.symbol;
        const change = Number(ticker.price24hPcnt) * 100;
        const price = Number(ticker.lastPrice);
        const volume = Number(ticker.turnover24h);

        const changeClass =
          change > 0 ? "positive-text" :
          change < 0 ? "negative-text" :
          "neutral-text";

        const asset = symbol.replace("USDT", "");

        return `
          <tr>
            <td>
              <div class="asset-name">
                ${escapeHTML(asset)}
                <small>${escapeHTML(symbol)}</small>
              </div>
            </td>

            <td class="price-cell">
              ${escapeHTML(formatPrice(price))}
            </td>

            <td class="${changeClass}">
              ${change >= 0 ? "+" : ""}${escapeHTML(formatNumber(change, 2))}%
            </td>

            <td class="price-cell">
              ${escapeHTML(formatVolume(volume))}
            </td>

            <td>
              <span class="table-status">
                ${escapeHTML(t("available"))}
              </span>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function renderAll() {
    renderFeaturedMarkets();
    renderWatchlist();
  }

  /* =========================================================
     TECHNICAL INDICATORS
  ========================================================= */

  function calculateEMA(values, period) {
    if (values.length < period) return null;

    const multiplier = 2 / (period + 1);

    let ema = values
      .slice(0, period)
      .reduce((sum, value) => sum + value, 0) / period;

    for (let i = period; i < values.length; i++) {
      ema =
        (values[i] - ema) * multiplier + ema;
    }

    return ema;
  }

  function calculateRSI(values, period = 14) {
    if (values.length <= period) return null;

    let gains = 0;
    let losses = 0;

    for (let i = 1; i <= period; i++) {
      const difference = values[i] - values[i - 1];

      if (difference > 0) gains += difference;
      else losses += Math.abs(difference);
    }

    let averageGain = gains / period;
    let averageLoss = losses / period;

    for (let i = period + 1; i < values.length; i++) {
      const difference = values[i] - values[i - 1];

      const gain = Math.max(difference, 0);
      const loss = Math.max(-difference, 0);

      averageGain =
        (averageGain * (period - 1) + gain) / period;

      averageLoss =
        (averageLoss * (period - 1) + loss) / period;
    }

    if (averageLoss === 0) return 100;

    const rs = averageGain / averageLoss;

    return 100 - (100 / (1 + rs));
  }

  function calculateMACD(values) {
    if (values.length < 35) return null;

    const fast = 12;
    const slow = 26;
    const signalPeriod = 9;

    const macdLine = [];

    for (let i = slow - 1; i < values.length; i++) {
      const subset = values.slice(0, i + 1);

      const fastEMA = calculateEMA(subset, fast);
      const slowEMA = calculateEMA(subset, slow);

      if (fastEMA !== null && slowEMA !== null) {
        macdLine.push(fastEMA - slowEMA);
      }
    }

    if (macdLine.length < signalPeriod) return null;

    const signal = calculateEMA(macdLine, signalPeriod);

    const macd = macdLine[macdLine.length - 1];

    return {
      macd,
      signal,
      histogram: signal === null ? null : macd - signal
    };
  }

  function calculateSupportResistance(candles) {
    if (candles.length < 10) {
      return { support: null, resistance: null };
    }

    const recent = candles.slice(-30);

    const lows = recent.map(candle => candle.low);
    const highs = recent.map(candle => candle.high);

    return {
      support: Math.min(...lows),
      resistance: Math.max(...highs)
    };
  }

  function calculateAnalysis(candles) {
    if (!candles || candles.length < 50) return null;

    const closes = candles.map(candle => candle.close);

    const rsi = calculateRSI(closes, 14);
    const ema20 = calculateEMA(closes, 20);
    const ema50 = calculateEMA(closes, 50);
    const macd = calculateMACD(closes);

    const levels = calculateSupportResistance(candles);

    if (
      rsi === null ||
      ema20 === null ||
      ema50 === null ||
      !macd
    ) {
      return null;
    }

    const currentPrice = closes[closes.length - 1];

    let score = 50;

    if (currentPrice > ema20) score += 10;
    else score -= 10;

    if (ema20 > ema50) score += 15;
    else score -= 15;

    if (macd.histogram > 0) score += 10;
    else if (macd.histogram < 0) score -= 10;

    if (rsi > 50 && rsi < 70) score += 10;
    else if (rsi < 50 && rsi > 30) score -= 10;

    if (rsi >= 70) score -= 5;
    if (rsi <= 30) score += 5;

    score = Math.max(0, Math.min(100, score));

    let signal = "neutral";

    if (score >= 65) signal = "bullish";
    if (score <= 35) signal = "bearish";

    return {
      rsi,
      ema20,
      ema50,
      macd,
      support: levels.support,
      resistance: levels.resistance,
      score,
      signal
    };
  }

  function renderAnalysis() {
    const analysis = calculateAnalysis(state.candles);

    if (!analysis) {
      const ids = [
        "analysisScore",
        "analysisSignal",
        "rsiValue",
        "ema20Value",
        "ema50Value",
        "macdValue",
        "supportValue",
        "resistanceValue"
      ];

      ids.forEach(id => {
        const element = $(`#${id}`);
        if (element) {
          element.textContent =
            id === "analysisSignal" ? t("noData") : "--";
        }
      });

      return;
    }

    $("#analysisScore").textContent =
      `${analysis.score}/100`;

    $("#analysisSignal").textContent =
      analysis.signal === "bullish"
        ? t("bullish")
        : analysis.signal === "bearish"
          ? t("bearish")
          : t("neutral");

    $("#rsiValue").textContent =
      formatNumber(analysis.rsi, 2);

    $("#ema20Value").textContent =
      formatPrice(analysis.ema20);

    $("#ema50Value").textContent =
      formatPrice(analysis.ema50);

    $("#macdValue").textContent =
      formatNumber(analysis.macd.macd, 4);

    $("#supportValue").textContent =
      formatPrice(analysis.support);

    $("#resistanceValue").textContent =
      formatPrice(analysis.resistance);

    const signalElement = $("#analysisSignal");

    if (signalElement) {
      signalElement.style.color =
        analysis.signal === "bullish"
          ? "var(--green)"
          : analysis.signal === "bearish"
            ? "var(--red)"
            : "var(--muted)";
    }
  }

  /* =========================================================
     CHART
  ========================================================= */

  function initializeChart() {
    const container = $("#chartContainer");

    if (!container) return false;

    if (!window.LightweightCharts) {
      showChartError(t("chartUnavailable"));
      return false;
    }

    try {
      container.innerHTML = "";

      state.chart = LightweightCharts.createChart(
        container,
        {
          width: container.clientWidth,
          height: container.clientHeight,

          layout: {
            background: {
              color: "#0d1726"
            },
            textColor: "#94a5bf",
            fontFamily: "Inter, sans-serif"
          },

          grid: {
            vertLines: {
              color: "rgba(151,174,211,0.07)"
            },
            horzLines: {
              color: "rgba(151,174,211,0.07)"
            }
          },

          rightPriceScale: {
            borderColor: "rgba(151,174,211,0.15)"
          },

          timeScale: {
            borderColor: "rgba(151,174,211,0.15)",
            timeVisible: true,
            secondsVisible: false
          },

          crosshair: {
            mode: 0
          },

          handleScroll: true,
          handleScale: true
        }
      );

      state.candleSeries =
        state.chart.addCandlestickSeries({
          upColor: "#21c995",
          downColor: "#f06c7a",
          borderUpColor: "#21c995",
          borderDownColor: "#f06c7a",
          wickUpColor: "#21c995",
          wickDownColor: "#f06c7a"
        });

      state.chartInitialized = true;

      if (typeof ResizeObserver !== "undefined") {
        const observer = new ResizeObserver(() => {
          if (!state.chart || !container.clientWidth) return;

          state.chart.applyOptions({
            width: container.clientWidth,
            height: container.clientHeight
          });
        });

        observer.observe(container);
      }

      return true;

    } catch (error) {
      console.error("[NEXORA] Chart initialization:", error);
      showChartError(t("chartUnavailable"));
      return false;
    }
  }

  function showChartError(message) {
    const container = $("#chartContainer");

    if (!container) return;

    container.innerHTML = `
      <div class="empty-state error-state">
        ${escapeHTML(message)}
      </div>
    `;
  }

  async function loadChart(symbol = state.activeSymbol) {
    state.activeSymbol = symbol;

    const chartSymbol = $("#chartSymbol");

    if (chartSymbol) {
      chartSymbol.textContent = symbol;
    }

    const loading = $("#chartLoading");

    if (loading) {
      loading.style.display = "grid";
      loading.textContent = t("loadingChart");
    }

    try {
      const url =
        `${CONFIG.API}/v5/market/kline` +
        `?category=${CONFIG.CATEGORY}` +
        `&symbol=${encodeURIComponent(symbol)}` +
        `&interval=${CONFIG.INTERVAL}` +
        `&limit=${CONFIG.CANDLE_LIMIT}`;

      const payload = await fetchJSON(url);

      if (
        payload.retCode !== 0 ||
        !Array.isArray(payload.result?.list)
      ) {
        throw new Error(
          payload.retMsg || "Invalid kline response"
        );
      }

      const candles = payload.result.list
        .map(item => ({
          time: Math.floor(Number(item[0]) / 1000),
          open: Number(item[1]),
          high: Number(item[2]),
          low: Number(item[3]),
          close: Number(item[4])
        }))
        .filter(candle =>
          Number.isFinite(candle.time) &&
          Number.isFinite(candle.open) &&
          Number.isFinite(candle.high) &&
          Number.isFinite(candle.low) &&
          Number.isFinite(candle.close)
        )
        .sort((a, b) => a.time - b.time);

      state.candles = candles;

      if (!state.chartInitialized) {
        if (!initializeChart()) return;
      }

      state.candleSeries.setData(candles);

      state.chart.timeScale().fitContent();

      renderAnalysis();

      if (loading) {
        loading.style.display = "none";
      }

    } catch (error) {
      console.error("[NEXORA] Chart error:", error);

      if (loading) {
        loading.style.display = "grid";
        loading.textContent = t("marketUnavailable");
      }
    }
  }

  /* =========================================================
     NEWS
     Expected server response:
     {
       "status": "ok",
       "data": [
         {
           "title": "...",
           "url": "https://...",
           "description": "...",
           "publishedAt": "...",
           "category": "crypto",
           "source": "Investing.com"
         }
       ]
     }
  ========================================================= */

  async function loadNews() {
    if (state.loadingNews) return;

    state.loadingNews = true;

    const container = $("#newsList");

    try {
      const payload = await fetchJSON(CONFIG.NEWS_API, {
        cache: "no-store"
      });

      if (
        payload.status !== "ok" ||
        !Array.isArray(payload.data)
      ) {
        throw new Error(
          payload.message || "News data unavailable"
        );
      }

      state.news = payload.data
        .filter(item =>
          item &&
          typeof item.title === "string" &&
          typeof item.url === "string" &&
          /^https?:\/\//i.test(item.url)
        )
        .map(item => ({
          title: item.title,
          url: item.url,
          description: item.description || "",
          publishedAt: item.publishedAt || "",
          category: normalizeNewsCategory(item.category),
          source: item.source || "Investing.com"
        }));

      renderNews();

      const updated = $("#newsUpdated");

      if (updated) {
        updated.textContent = formatTime();
      }

    } catch (error) {
      console.error("[NEXORA] News error:", error);

      if (container) {
        container.innerHTML = `
          <div class="empty-state">
            ${escapeHTML(t("newsUnavailable"))}
          </div>
        `;
      }

    } finally {
      state.loadingNews = false;
    }
  }

  function normalizeNewsCategory(category) {
    const value = String(category || "").toLowerCase();

    const aliases = {
      crypto: "crypto",
      cryptocurrency: "crypto",
      forex: "forex",
      currency: "forex",
      economy: "economy",
      economic: "economy",
      commodities: "commodities",
      gold: "commodities",
      stocks: "stocks",
      shares: "stocks"
    };

    return aliases[value] || "economy";
  }

  function formatNewsDate(value) {
    if (!value) return "--";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "--";
    }

    return date.toLocaleString(
      state.language === "ar" ? "ar" : "en-US",
      {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }
    );
  }

  function getNewsCategoryLabel(category) {
    const labels = {
      crypto: "cryptoNews",
      forex: "forexNews",
      economy: "economyNews",
      commodities: "commoditiesNews",
      stocks: "stocksNews"
    };

    return t(labels[category] || "economyNews");
  }

  function renderNews() {
    const container = $("#newsList");

    if (!container) return;

    const filtered = state.news.filter(item =>
      state.activeNewsCategory === "all" ||
      item.category === state.activeNewsCategory
    );

    if (!filtered.length) {
      container.innerHTML = `
        <div class="empty-state">
          ${escapeHTML(
            state.news.length
              ? t("noNews")
              : t("newsUnavailable")
          )}
        </div>
      `;
      return;
    }

    container.innerHTML = filtered
      .map(item => `
        <article class="news-item">

          <div class="news-time">
            ${escapeHTML(formatNewsDate(item.publishedAt))}
          </div>

          <div class="news-content">

            <span class="news-category">
              ${escapeHTML(getNewsCategoryLabel(item.category))}
              · ${escapeHTML(item.source)}
            </span>

            <a
              class="news-title"
              href="${escapeHTML(item.url)}"
              target="_blank"
              rel="noopener noreferrer"
            >
              ${escapeHTML(item.title)}
            </a>

            ${
              item.description
                ? `<p class="news-description">
                    ${escapeHTML(item.description)}
                  </p>`
                : ""
            }

          </div>

        </article>
      `)
      .join("");
  }

  function selectNewsCategory(category) {
    state.activeNewsCategory = category;

    $$(".news-filter").forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.category === category
      );
    });

    renderNews();
  }

  /* =========================================================
     USER INTERACTIONS
  ========================================================= */

  function setupLanguageButton() {
    $("#languageBtn")?.addEventListener(
      "click",
      toggleLanguage
    );
  }

  function setupRefreshButton() {
    $("#refreshBtn")?.addEventListener("click", async () => {
      const button = $("#refreshBtn");

      if (button) {
        button.disabled = true;
        button.style.opacity = "0.65";
      }

      await Promise.allSettled([
        refreshPlatform(),
        loadChart(),
        loadNews()
      ]);

      if (button) {
        button.disabled = false;
        button.style.opacity = "1";
      }
    });
  }

  function setupChartButtons() {
    $$(".chart-symbol").forEach(button => {
      button.addEventListener("click", async () => {
        const symbol = button.dataset.symbol;

        if (!symbol) return;

        $$(".chart-symbol").forEach(item =>
          item.classList.remove("active")
        );

        button.classList.add("active");

        await loadChart(symbol);
      });
    });
  }

  function setupNewsFilters() {
    $$(".news-filter").forEach(button => {
      button.addEventListener("click", () => {
        selectNewsCategory(button.dataset.category);
      });
    });
  }

  function setupNavigation() {
    $$(".nav-link").forEach(link => {
      link.addEventListener("click", () => {
        $$(".nav-link").forEach(item =>
          item.classList.remove("active")
        );

        link.classList.add("active");

        $("#sidebar")?.classList.remove("open");
      });
    });
  }

  function setupMobileMenu() {
    $("#mobileMenuBtn")?.addEventListener("click", () => {
      $("#sidebar")?.classList.toggle("open");
    });

    document.addEventListener("click", event => {
      const sidebar = $("#sidebar");
      const button = $("#mobileMenuBtn");

      if (!sidebar || !button) return;

      if (
        window.innerWidth <= 900 &&
        !sidebar.contains(event.target) &&
        !button.contains(event.target)
      ) {
        sidebar.classList.remove("open");
      }
    });
  }

  /* =========================================================
     AUTO REFRESH
  ========================================================= */

  function startAutoRefresh() {
    clearInterval(state.refreshTimer);
    clearInterval(state.newsTimer);

    state.refreshTimer = setInterval(() => {
      refreshPlatform();
    }, CONFIG.REFRESH_INTERVAL);

    state.newsTimer = setInterval(() => {
      loadNews();
    }, CONFIG.NEWS_REFRESH_INTERVAL);
  }

  /* =========================================================
     INITIALIZATION
  ========================================================= */

  async function initialize() {
    console.log(
      "%c NEXORA TECHNOLOGIES ",
      "background:#102d54;color:#8dbdff;font-size:16px;font-weight:bold;padding:8px;"
    );

    console.log(
      "Private Intelligence Platform | Ameen Sleem"
    );

    applyLanguage();

    setupLanguageButton();
    setupRefreshButton();
    setupChartButtons();
    setupNewsFilters();
    setupNavigation();
    setupMobileMenu();

    await Promise.allSettled([
      refreshPlatform(),
      loadChart(CONFIG.FEATURED[0]),
      loadNews()
    ]);

    startAutoRefresh();
  }

  document.addEventListener(
    "DOMContentLoaded",
    initialize,
    { once: true }
  );

})();
