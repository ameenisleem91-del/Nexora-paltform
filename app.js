
"use strict";

(() => {
  const CONFIG = {
    API: "https://api.bybit.com",
    NEWS_API: "/api/news",
    REFRESH_INTERVAL: 15000,
    NEWS_REFRESH_INTERVAL: 300000,
    CANDLE_LIMIT: 200
  };

  const TEXT = {
    ar: {
      private:"privet ameen isleem  ", overview:"نظرة عامة", markets:"الأسواق", charts:"الرسوم البيانية",
      intelligence:"التحليلات الذكية", news:"أخبار السوق", sidebarNote:"بيانات سوق عامة وتحليلات مساعدة لاتخاذ القرار.",
      workspace:"مساحة العمل", connecting:"جارٍ الاتصال", connected:"متصل ببيانات السوق", disconnected:"تعذر الاتصال بالسوق",
      heroEyebrow:"مركز استخبارات الأسواق العالمية", welcome:"مرحباً بك في",
      heroText:"رؤية أوضح للأسواق. بيانات مباشرة، مؤشرات فنية، ومتابعة منظمة في مساحة عمل واحدة.",
      spotOnly:"بيانات العملات الرقمية الفورية · Spot فقط", updated:"آخر تحديث", liveOverview:"نظرة مباشرة",
      marketSnapshot:"ملخص السوق", marketSource:"المصدر: Bybit Public Spot API", marketChart:"مخطط السوق",
      technicalView:"التحليل الفني", chartLoading:"جارٍ تحميل الرسم البياني…", chartDisclaimer:"الرسم البياني لأغراض المعلومات والتحليل فقط.",
      refreshChart:"تحديث الرسم ↗", trackedAssets:"الأصول المتابعة", watchlist:"قائمة المراقبة",
      asset:"الأصل", price:"السعر", change24:"24 ساعة", updatesEvery:"تحديث تلقائي كل 15 ثانية",
      decisionSupport:"دعم القرار", intelligenceTitle:"التحليلات والإشارات", indicators:"RSI · EMA · MACD · Support / Resistance",
      technicalIndicators:"المؤشرات الفنية", indicatorSummary:"ملخص المؤشرات", analysisLoading:"بانتظار بيانات كافية للتحليل…",
      marketRead:"قراءة السوق", signals:"الإشارات الحالية", signalsLoading:"جارٍ تجهيز الإشارات…",
      aroundTheMarket:"حول السوق", latestNews:"آخر الأخبار", newsDisclaimer:"مصادر خارجية · للمتابعة فقط",
      newsLoading:"جارٍ تحميل الأخبار…", nxrTitle:"رؤية مستقبلية",
      nxrText:"قسم NXR قيد التطوير. لن يتم عرض سعر أو بيانات للرمز قبل توفر مصدر رسمي موثوق.",
      comingSoon:"قريباً", footerNote:"بيانات عامة للتحليل فقط · لا ينفذ النظام عمليات تداول أو سحب أموال.",
      volume:"حجم التداول 24س", rsi:"مؤشر RSI", ema:"اتجاه EMA", macd:"مؤشر MACD",
      support:"الدعم التقريبي", resistance:"المقاومة التقريبية", bullish:"إيجابي", bearish:"سلبي",
      neutral:"محايد", overbought:"تشبع شرائي", oversold:"تشبع بيعي", uptrend:"اتجاه صاعد",
      downtrend:"اتجاه هابط", mixed:"متداخل", buyPressure:"زخم إيجابي", sellPressure:"زخم سلبي",
      noNews:"لا تتوفر أخبار حالياً.", newsError:"تعذر تحميل الأخبار حالياً.",
      noData:"لا توجد بيانات كافية.", unavailable:"غير متاح", chartUnavailable:"تعذر تحميل مكتبة الرسم البياني.",
      loading:"جارٍ التحميل", priceUnavailable:"السعر غير متاح", analysisOnly:"تحليل معلوماتي وليس توصية استثمارية"
    },
    en: {
      private:"Private platform", overview:"Overview", markets:"Markets", charts:"Charts",
      intelligence:"Intelligence", news:"Market news", sidebarNote:"Public market data and analytical tools to support decisions.",
      workspace:"Workspace", connecting:"Connecting", connected:"Market data connected", disconnected:"Market connection unavailable",
      heroEyebrow:"Global Market Intelligence", welcome:"Welcome to",
      heroText:"A clearer view of the markets. Live data, technical indicators, and organized monitoring in one workspace.",
      spotOnly:"Cryptocurrency market data · Spot only", updated:"Last update", liveOverview:"LIVE OVERVIEW",
      marketSnapshot:"Market snapshot", marketSource:"Source: Bybit Public Spot API", marketChart:"MARKET CHART",
      technicalView:"Technical analysis", chartLoading:"Loading chart…", chartDisclaimer:"Chart is provided for information and analysis only.",
      refreshChart:"Refresh chart ↗", trackedAssets:"TRACKED ASSETS", watchlist:"Watchlist",
      asset:"Asset", price:"Price", change24:"24H", updatesEvery:"Auto-refresh every 15 seconds",
      decisionSupport:"DECISION SUPPORT", intelligenceTitle:"Analysis & signals", indicators:"RSI · EMA · MACD · Support / Resistance",
      technicalIndicators:"TECHNICAL INDICATORS", indicatorSummary:"Indicator summary", analysisLoading:"Waiting for sufficient market data…",
      marketRead:"MARKET READ", signals:"Current signals", signalsLoading:"Preparing signals…",
      aroundTheMarket:"AROUND THE MARKET", latestNews:"Latest news", newsDisclaimer:"External sources · for monitoring",
      newsLoading:"Loading news…", nxrTitle:"A future vision",
      nxrText:"The NXR section is under development. No token price or data will be displayed until an official, trusted source is available.",
      comingSoon:"COMING SOON", footerNote:"Public data for analysis only · No trading or withdrawals are executed by this platform.",
      volume:"24H turnover", rsi:"RSI", ema:"EMA trend", macd:"MACD",
      support:"Approx. support", resistance:"Approx. resistance", bullish:"Bullish", bearish:"Bearish",
      neutral:"Neutral", overbought:"Overbought", oversold:"Oversold", uptrend:"Uptrend",
      downtrend:"Downtrend", mixed:"Mixed", buyPressure:"Positive momentum", sellPressure:"Negative momentum",
      noNews:"No news available at the moment.", newsError:"News could not be loaded.", noData:"Insufficient data.",
      unavailable:"Unavailable", chartUnavailable:"Chart library unavailable.", loading:"Loading",
      priceUnavailable:"Price unavailable", analysisOnly:"Informational analysis, not investment advice"
    }
  };

  const ASSETS = [
    { symbol:"BTCUSDT", name:"Bitcoin", short:"BTC", icon:"₿" },
    { symbol:"ETHUSDT", name:"Ethereum", short:"ETH", icon:"◆" },
    { symbol:"SOLUSDT", name:"Solana", short:"SOL", icon:"◎" }
  ];

  const state = {
    language: (() => {
      try {
        return localStorage.getItem("nexora-language") === "en" ? "en" : "ar";
      } catch (_) {
        return "ar";
      }
    })(),
    tickers: new Map(),
    candles: [],
    chart: null,
    candleSeries: null,
    chartRequest: 0,
    chartBusy: false,
    lastAnalysis: null,
    timer: null,
    newsTimer: null,
    resizeObserver: null
  };

  const $ = id => document.getElementById(id);
  const t = key => TEXT[state.language][key] || key;

  const number = (value, digits = 2) => {
    const n = Number(value);
    if (!Number.isFinite(n)) return "—";

    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: digits
    }).format(n);
  };

  const money = value => {
    const n = Number(value);
    if (!Number.isFinite(n)) return "—";

    const digits = n >= 1000 ? 2 : n >= 1 ? 4 : 6;
    return "$" + number(n, digits);
  };

  const signedPercent = value => {
    const n = Number(value);
    if (!Number.isFinite(n)) return "—";

    return (n > 0 ? "+" : "") + number(n, 2) + "%";
  };

  const setStatus = (mode, message) => {
    const root = $("connectionStatus");
    if (!root) return;

    const dot = root.querySelector(".status-dot");
    if (dot) dot.className = "status-dot " + mode;

    const label = root.querySelector("span:last-child");
    if (label) label.textContent = message;
  };

  const setUpdated = () => {
    if ($("lastUpdated")) {
      $("lastUpdated").textContent = new Date().toLocaleTimeString(
        state.language === "ar" ? "ar-PS" : "en-US",
        {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit"
        }
      );
    }
  };

  function applyLanguage() {
    document.documentElement.lang = state.language;
    document.documentElement.dir = state.language === "ar" ? "rtl" : "ltr";
    document.body.dir = document.documentElement.dir;

    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.getAttribute("data-i18n");
      if (TEXT[state.language][key]) {
        el.textContent = TEXT[state.language][key];
      }
    });

    if ($("languageToggle")) {
      $("languageToggle").textContent =
        state.language === "ar" ? "EN" : "ع";
    }

    setStatus(
      state.tickers.size ? "online" : "",
      state.tickers.size ? t("connected") : t("connecting")
    );

    renderAll();
  }

  async function fetchJSON(url, options = {}, timeout = 12000) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        cache: "no-store"
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload?.error || `HTTP ${response.status}`);
      }

      return payload;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  async function loadTickers() {
    const payload = await fetchJSON(
      `${CONFIG.API}/v5/market/tickers?category=spot`,
      {},
      10000
    );

    if (
      payload.retCode !== 0 ||
      !Array.isArray(payload.result?.list)
    ) {
      throw new Error("Bybit ticker response invalid");
    }

    const next = new Map();

    for (const asset of ASSETS) {
      const row = payload.result.list.find(
        item => item.symbol === asset.symbol
      );

      if (row) next.set(asset.symbol, row);
    }

    if (next.size === 0) {
      throw new Error("No supported tickers returned");
    }

    state.tickers = next;

    renderMarket();
    renderWatchlist();

    setStatus("online", t("connected"));
    setUpdated();

    return next.size;
  }

  function renderMarket() {
    const grid = $("marketGrid");
    if (!grid) return;

    grid.innerHTML = ASSETS
      .filter(asset => state.tickers.has(asset.symbol))
      .map(asset => {
        const item = state.tickers.get(asset.symbol);
        const change = Number(item.price24hPcnt) * 100;
        const cls = change >= 0
          ? "change-positive"
          : "change-negative";

        return `
          <article class="market-card">
            <div class="asset-top">
              <div class="asset-identity">
                <span class="coin-icon">${asset.icon}</span>
                <div class="asset-name">
                  <strong>${asset.name}</strong>
                  <small>${asset.short} / USDT</small>
                </div>
              </div>
              <span class="asset-tag">SPOT</span>
            </div>

            <div class="asset-price">${money(item.lastPrice)}</div>

            <div class="asset-bottom">
              <span>${t("volume")}</span>
              <b class="${cls}">${signedPercent(change)}</b>
            </div>
          </article>
        `;
      })
      .join("") || `<div class="loading-card">${t("noData")}</div>`;

    updateChartHeader();
  }

  function renderWatchlist() {
    const body = $("watchlistBody");
    if (!body) return;

    body.innerHTML = ASSETS
      .filter(asset => state.tickers.has(asset.symbol))
      .map(asset => {
        const item = state.tickers.get(asset.symbol);
        const change = Number(item.price24hPcnt) * 100;

        return `
          <tr>
            <td>
              <span class="watch-symbol">
                <i>${asset.icon}</i>${asset.short}
              </span>
            </td>
            <td>${money(item.lastPrice)}</td>
            <td class="${change >= 0 ? "change-positive" : "change-negative"}">
              ${signedPercent(change)}
            </td>
          </tr>
        `;
      })
      .join("") || `<tr><td colspan="3">${t("noData")}</td></tr>`;
  }

  function calculateEMA(values, period) {
    if (!Array.isArray(values) || values.length < period) {
      return null;
    }

    const k = 2 / (period + 1);

    let ema = values
      .slice(0, period)
      .reduce((a, b) => a + b, 0) / period;

    for (let i = period; i < values.length; i++) {
      ema = values[i] * k + ema * (1 - k);
    }

    return ema;
  }

  function calculateRSI(values, period = 14) {
    if (!Array.isArray(values) || values.length <= period) {
      return null;
    }

    let gains = 0;
    let losses = 0;

    for (let i = 1; i <= period; i++) {
      const diff = values[i] - values[i - 1];

      if (diff > 0) gains += diff;
      else losses -= diff;
    }

    let avgGain = gains / period;
    let avgLoss = losses / period;

    for (let i = period + 1; i < values.length; i++) {
      const diff = values[i] - values[i - 1];

      avgGain = (
        avgGain * (period - 1) + Math.max(diff, 0)
      ) / period;

      avgLoss = (
        avgLoss * (period - 1) + Math.max(-diff, 0)
      ) / period;
    }

    if (avgGain === 0 && avgLoss === 0) return 50;
    if (avgLoss === 0) return 100;
    if (avgGain === 0) return 0;

    const rs = avgGain / avgLoss;
    return 100 - (100 / (1 + rs));
  }

  function calculateMACD(values) {
    if (!Array.isArray(values) || values.length < 35) {
      return null;
    }

    const ema = (arr, period) => {
      const out = Array(arr.length).fill(null);

      if (arr.length < period) return out;

      const k = 2 / (period + 1);

      let current = arr
        .slice(0, period)
        .reduce((a, b) => a + b, 0) / period;

      out[period - 1] = current;

      for (let i = period; i < arr.length; i++) {
        current = arr[i] * k + current * (1 - k);
        out[i] = current;
      }

      return out;
    };

    const fast = ema(values, 12);
    const slow = ema(values, 26);

    const line = values.map((_, i) => {
      if (fast[i] == null || slow[i] == null) return null;
      return fast[i] - slow[i];
    });

    const valid = line.filter(value => value != null);

    if (valid.length < 9) return null;

    const signalValid = ema(valid, 9);

    const macd = valid[valid.length - 1];
    const signal = signalValid[signalValid.length - 1];

    return {
      macd,
      signal,
      histogram: macd - signal
    };
  }

  function analyze(candles) {
    if (!candles || candles.length < 50) return null;

    const closes = candles.map(c => c.close);
    const current = closes[closes.length - 1];

    const rsi = calculateRSI(closes);
    const ema20 = calculateEMA(closes, 20);
    const ema50 = calculateEMA(closes, 50);
    const macd = calculateMACD(closes);

    if (
      rsi == null ||
      ema20 == null ||
      ema50 == null ||
      macd == null
    ) {
      return null;
    }

    const sample = candles.slice(-50);
    const support = Math.min(...sample.map(c => c.low));
    const resistance = Math.max(...sample.map(c => c.high));

    return {
      current,
      rsi,
      ema20,
      ema50,
      macd,
      support,
      resistance
    };
  }

  function renderAnalysis() {
    const grid = $("analysisGrid");
    const signals = $("signalsGrid");

    if (!grid || !signals) return;

    const a = state.lastAnalysis;

    if (!a) {
      grid.innerHTML = `<div class="empty-state">${t("noData")}</div>`;
      signals.innerHTML = `<div class="empty-state">${t("noData")}</div>`;
      return;
    }

    const rsiLabel = a.rsi >= 70
      ? t("overbought")
      : a.rsi <= 30
        ? t("oversold")
        : t("neutral");

    const emaLabel =
      a.current > a.ema20 && a.ema20 > a.ema50
        ? t("uptrend")
        : a.current < a.ema20 && a.ema20 < a.ema50
          ? t("downtrend")
          : t("mixed");

    const macdLabel = a.macd.histogram > 0
      ? t("buyPressure")
      : a.macd.histogram < 0
        ? t("sellPressure")
        : t("neutral");

    grid.innerHTML = [
      [t("rsi"), number(a.rsi, 1), rsiLabel],
      [t("ema"), emaLabel, `${money(a.ema20)} / ${money(a.ema50)}`],
      [t("macd"), number(a.macd.histogram, 5), macdLabel],
      [t("support"), money(a.support), t("analysisOnly")],
      [t("resistance"), money(a.resistance), t("analysisOnly")]
    ].map(([label, value, note]) => `
      <div class="metric-card">
        <span>${label}</span>
        <strong>${value}</strong>
        <small>${note}</small>
      </div>
    `).join("");

    const items = [
      [
        t("rsi"),
        rsiLabel,
        a.rsi >= 70
          ? "signal-bear"
          : a.rsi <= 30
            ? "signal-bull"
            : "signal-neutral"
      ],
      [
        t("ema"),
        emaLabel,
        emaLabel === t("uptrend")
          ? "signal-bull"
          : emaLabel === t("downtrend")
            ? "signal-bear"
            : "signal-neutral"
      ],
      [
        t("macd"),
        macdLabel,
        a.macd.histogram > 0
          ? "signal-bull"
          : a.macd.histogram < 0
            ? "signal-bear"
            : "signal-neutral"
      ]
    ];

    signals.innerHTML = items.map(([label, value, cls]) => `
      <div class="signal-item">
        <span>${label}</span>
        <b class="${cls}">${value}</b>
      </div>
    `).join("");
  }

  function updateChartHeader() {
    const symbol = $("assetSelect")?.value || "BTCUSDT";
    const asset = ASSETS.find(a => a.symbol === symbol) || ASSETS[0];
    const ticker = state.tickers.get(symbol);

    if ($("chartAssetName")) {
      $("chartAssetName").textContent = `${asset.short} / USDT`;
    }

    if ($("chartMarketType")) {
      $("chartMarketType").textContent = "SPOT MARKET";
    }

    if ($("chartCurrentPrice")) {
      $("chartCurrentPrice").textContent =
        ticker ? money(ticker.lastPrice) : "—";
    }

    if ($("chartPriceChange")) {
      const change = ticker
        ? Number(ticker.price24hPcnt) * 100
        : NaN;

      $("chartPriceChange").textContent =
        Number.isFinite(change) ? signedPercent(change) : "—";

      $("chartPriceChange").className =
        change >= 0 ? "change-positive" : "change-negative";
    }
  }

  function createChart() {
    const container = $("chartContainer");

    if (!container || !window.LightweightCharts) {
      if (container) {
        container.innerHTML =
          `<div class="chart-placeholder">${t("chartUnavailable")}</div>`;
      }
      return false;
    }

    if (state.chart) state.chart.remove();

    if (state.resizeObserver) {
      state.resizeObserver.disconnect();
      state.resizeObserver = null;
    }

    container.innerHTML = "";

    state.chart = LightweightCharts.createChart(container, {
      width: container.clientWidth,
      height: container.clientHeight,

      layout: {
        background: {
          type: "solid",
          color: "#101827"
        },
        textColor: "#899bb3",
        fontFamily: "Inter, sans-serif"
      },

      grid: {
        vertLines: { color: "rgba(151,177,214,.07)" },
        horzLines: { color: "rgba(151,177,214,.07)" }
      },

      rightPriceScale: {
        borderColor: "rgba(151,177,214,.14)"
      },

      timeScale: {
        borderColor: "rgba(151,177,214,.14)",
        timeVisible: true,
        secondsVisible: false
      },

      crosshair: {
        mode: LightweightCharts.CrosshairMode.Normal
      }
    });

    state.candleSeries = state.chart.addCandlestickSeries({
      upColor: "#31d6a0",
      downColor: "#ff6f83",
      borderUpColor: "#31d6a0",
      borderDownColor: "#ff6f83",
      wickUpColor: "#31d6a0",
      wickDownColor: "#ff6f83"
    });

    if (window.ResizeObserver) {
      state.resizeObserver = new ResizeObserver(() => {
        if (state.chart && container.clientWidth) {
          state.chart.applyOptions({
            width: container.clientWidth,
            height: container.clientHeight
          });
        }
      });

      state.resizeObserver.observe(container);
    }

    return true;
  }

  async function loadChart() {
    const symbol = $("assetSelect")?.value || "BTCUSDT";
    const interval = $("timeframeSelect")?.value || "15";
    const requestId = ++state.chartRequest;

    updateChartHeader();

    const container = $("chartContainer");

    if (!state.chart && !createChart()) return;

    try {
      const url =
        `${CONFIG.API}/v5/market/kline?category=spot` +
        `&symbol=${encodeURIComponent(symbol)}` +
        `&interval=${encodeURIComponent(interval)}` +
        `&limit=${CONFIG.CANDLE_LIMIT}`;

      const payload = await fetchJSON(url, {}, 12000);

      if (requestId !== state.chartRequest) return;

      if (
        payload.retCode !== 0 ||
        !Array.isArray(payload.result?.list)
      ) {
        throw new Error("Kline response invalid");
      }

      const rows = payload.result.list.slice().reverse();

      const candles = rows.map(row => ({
        time: Math.floor(Number(row[0]) / 1000),
        open: Number(row[1]),
        high: Number(row[2]),
        low: Number(row[3]),
        close: Number(row[4])
      })).filter(c =>
        Number.isFinite(c.time) &&
        [c.open, c.high, c.low, c.close].every(Number.isFinite)
      );

      if (!candles.length) {
        throw new Error("No candles");
      }

      state.candles = candles.length > 1
        ? candles.slice(0, -1)
        : candles;

      state.candleSeries.setData(candles);
      state.chart.timeScale().fitContent();

      state.lastAnalysis = analyze(state.candles);

      renderAnalysis();

      if (container) {
        container.dataset.loaded = "true";
      }
    } catch (error) {
      if (requestId !== state.chartRequest) return;

      console.warn("NEXORA chart:", error.message);

      state.lastAnalysis = null;
      renderAnalysis();

      if (container && !container.dataset.loaded) {
        container.innerHTML =
          `<div class="chart-placeholder">${t("noData")}</div>`;
      }
    }
  }

  async function loadNews() {
    const target = $("newsGrid");
    if (!target) return;

    try {
      const payload = await fetchJSON(CONFIG.NEWS_API, {}, 14000);
      const items = Array.isArray(payload.data) ? payload.data : [];

      if (!items.length) {
        target.innerHTML = `<div class="empty-state">${t("noNews")}</div>`;
        return;
      }

      target.innerHTML = items.slice(0, 8).map(item => {
        const title = escapeHTML(item.title || "");
        const link = safeURL(item.link);
        const source = escapeHTML(item.source || "News");

        const date = item.pubDate
          ? new Date(item.pubDate).toLocaleDateString(
              state.language === "ar" ? "ar-PS" : "en-US"
            )
          : "";

        return `
          <article class="news-item">
            <a href="${link}" target="_blank" rel="noopener noreferrer">
              ${title}
            </a>
            <div class="news-meta">
              <span class="news-source">${source}</span>
              <span>${date}</span>
            </div>
          </article>
        `;
      }).join("");
    } catch (error) {
      console.warn("NEXORA news:", error.message);
      target.innerHTML = `<div class="empty-state">${t("newsError")}</div>`;
    }
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, ch => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[ch]));
  }

  function safeURL(value) {
    try {
      const url = new URL(value);

      return ["https:", "http:"].includes(url.protocol)
        ? escapeHTML(url.href)
        : "#";
    } catch (_) {
      return "#";
    }
  }

  async function refreshPlatform() {
    try {
      await loadTickers();
    } catch (error) {
      console.warn("NEXORA market:", error.message);
      setStatus("offline", t("disconnected"));
    }
  }

  function initializeControls() {
    $("languageToggle")?.addEventListener("click", () => {
      state.language = state.language === "ar" ? "en" : "ar";

      try {
        localStorage.setItem("nexora-language", state.language);
      } catch (_) {}

      applyLanguage();
    });

    $("refreshBtn")?.addEventListener("click", () => {
      refreshPlatform();
      loadChart();
      loadNews();
    });

    $("chartRefresh")?.addEventListener("click", loadChart);
    $("assetSelect")?.addEventListener("change", loadChart);
    $("timeframeSelect")?.addEventListener("change", loadChart);

    document.querySelectorAll(".nav-link").forEach(link => {
      link.addEventListener("click", () => {
        document.querySelectorAll(".nav-link").forEach(item => {
          item.classList.remove("active");
        });

        link.classList.add("active");
      });
    });
  }

  function renderAll() {
    renderMarket();
    renderWatchlist();
    renderAnalysis();
    updateChartHeader();
  }

  async function initialize() {
    applyLanguage();
    initializeControls();

    await Promise.allSettled([
      refreshPlatform(),
      loadChart(),
      loadNews()
    ]);

    state.timer = setInterval(
      refreshPlatform,
      CONFIG.REFRESH_INTERVAL
    );

    state.newsTimer = setInterval(
      loadNews,
      CONFIG.NEWS_REFRESH_INTERVAL
    );
  }

  document.addEventListener(
    "DOMContentLoaded",
    initialize,
    { once: true }
  );
})();
