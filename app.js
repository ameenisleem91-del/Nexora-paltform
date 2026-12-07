"use strict";

/* =========================================
   NEXORA TECHNOLOGIES
   Global Market Intelligence
   Public market data and analysis only
   + NEXORA TOKEN NXR
========================================= */

const API = "https://api.bybit.com";
const NEWS_API = "/api/news";
const TRANSLATE_API = "/api/translate";
const NEXORA_API = "/api/nexora";

const ASSETS = [
  { symbol: "BTCUSDT", name: "Bitcoin", short: "BTC" },
  { symbol: "ETHUSDT", name: "Ethereum", short: "ETH" },
  { symbol: "SOLUSDT", name: "Solana", short: "SOL" }
];

// NEXORA - عملتك، بتنجاب من السيرفر
let NEXORA_DATA = null;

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
    disclaimerShort: "تحليلات آلية مبنية على بيانات تاريخية، وليست توصية تداول.",
    nexoraComing: "قريباً",
    nexoraBuy: "اشتري NEXORA"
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
    nexoraBuy: "Buy NEXORA"
  }
};

function t(key) { return TEXT[state.language]?.[key] || TEXT.en[key] || key; }
function formatNumber(value, maximum = 2) { const number = Number(value); if (!Number.isFinite(number)) return "--"; return new Intl.NumberFormat("en-US", { minimumFractionDigits: 0, maximumFractionDigits: maximum }).format(number); }
function formatPrice(value) { const number = Number(value); if (!Number.isFinite(number)) return "--"; const digits = number >= 1000 ? 2 : number >= 1 ? 4 : 7; return "$" + formatNumber(number, digits); }
function formatPercent(value) { const number = Number(value); if (!Number.isFinite(number)) return "--"; return (number > 0 ? "+" : "") + number.toFixed(2) + "%"; }
function formatVolume(value) { const number = Number(value); if (!Number.isFinite(number)) return "--"; if (number >= 1e9) return "$" + (number / 1e9).toFixed(2) + "B"; if (number >= 1e6) return "$" + (number / 1e6).toFixed(2) + "M"; if (number >= 1e3) return "$" + (number / 1e3).toFixed(2) + "K"; return "$" + number.toFixed(2); }
function setStatus(message, connected = null) { const element = document.getElementById("connectionStatus"); if (!element) return; const label = element.querySelector("span:last-child"); if (label) label.textContent = message; const dot = element.querySelector(".status-dot"); if (dot) { dot.style.background = connected === true ? "var(--green)" : connected === false ? "var(--red)" : "var(--muted)"; } }
function applyLanguage() {
  document.documentElement.lang = state.language;
  document.documentElement.dir = state.language === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach(element => { const key = element.dataset.i18n; if (TEXT[state.language][key]) { element.textContent = t(key); } });
  const button = document.getElementById("languageToggle"); if (button) { button.textContent = state.language === "ar" ? "English" : "العربية"; }
  setStatus(state.lastUpdated ? t("connected") : t("connecting"), state.lastUpdated ? true : null);
  renderMarket(); renderWatchlist(); renderAnalysis(); renderSignals(); renderNews(); updateChartSummary();
}
function safeElement(tag, className, content) { const element = document.createElement(tag); if (className) element.className = className; if (content !== undefined) element.textContent = content; return element; }

/* ===== NEXORA TOKEN ===== */
async function loadNexora() {
  try {
    const res = await fetch(NEXORA_API, { cache: "no-store", signal: AbortSignal.timeout(10000) });
    if (!res.ok) return;
    const json = await res.json();
    if (json.success && json.data) { NEXORA_DATA = json.data; renderMarket(); renderWatchlist(); }
  } catch (e) { console.warn("NEXORA:", e.message); }
}

/* ===== BYBIT ===== */
async function apiGet(path) {
  const response = await fetch(API + path, { headers: { "Accept": "application/json" }, cache: "no-store", signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error("Bybit HTTP " + response.status);
  const result = await response.json(); if (result.retCode !== 0) throw new Error(result.retMsg || "Bybit API error"); return result.result;
}
async function loadTickers() {
  const result = await apiGet("/v5/market/tickers?category=spot");
  const list = result.list || []; const found = {};
  list.forEach(item => { if (ASSETS.some(asset => asset.symbol === item.symbol)) { found[item.symbol] = item; } });
  state.tickers = found; if (!ASSETS.every(asset => found[asset.symbol])) throw new Error("Some market tickers are missing"); state.lastUpdated = new Date();
}
async function getCandles(symbol, interval, limit = 200) {
  const query = new URLSearchParams({ category: "spot", symbol, interval, limit: String(limit) });
  const result = await apiGet("/v5/market/kline?" + query.toString());
  const candles = (result.list || []).map(item => ({ time: Math.floor(Number(item[0]) / 1000), open: Number(item[1]), high: Number(item[2]), low: Number(item[3]), close: Number(item[4]), volume: Number(item[5]) })).filter(item => Number.isFinite(item.time) && Number.isFinite(item.open) && Number.isFinite(item.high) && Number.isFinite(item.low) && Number.isFinite(item.close)).sort((a, b) => a.time - b.time);
  return candles.length > 1 ? candles.slice(0, -1) : candles;
}
function calculateEMA(values, period) { if (values.length < period) return []; const multiplier = 2 / (period + 1); let previous = values.slice(0, period).reduce((sum, value) => sum + value, 0) / period; const output = Array(period - 1).fill(null); output.push(previous); for (let i = period; i < values.length; i++) { previous = (values[i] - previous) * multiplier + previous; output.push(previous); } return output; }
function calculateRSI(values, period = 14) { if (values.length <= period) return null; let gains = 0; let losses = 0; for (let i = 1; i <= period; i++) { const change = values[i] - values[i - 1]; if (change > 0) gains += change; else losses -= change; } let averageGain = gains / period; let averageLoss = losses / period; for (let i = period + 1; i < values.length; i++) { const change = values[i] - values[i - 1]; const gain = Math.max(change, 0); const loss = Math.max(-change, 0); averageGain = ((averageGain * (period - 1)) + gain) / period; averageLoss = ((averageLoss * (period - 1)) + loss) / period; } if (averageLoss === 0) return 100; const rs = averageGain / averageLoss; return 100 - (100 / (1 + rs)); }
function calculateMACD(values) { const fast = calculateEMA(values, 12); const slow = calculateEMA(values, 26); if (!fast.length || !slow.length) return null; const line = []; for (let i = 0; i < values.length; i++) { if (fast[i] !== null && slow[i] !== null) { line.push(fast[i] - slow[i]); } } if (line.length < 9) return null; const signal = calculateEMA(line, 9); const lastLine = line[line.length - 1]; const lastSignal = signal[signal.length - 1]; return { value: lastLine, signal: lastSignal, bullish: lastLine > lastSignal }; }
function calculateAnalysis(candles) { if (!candles || candles.length < 55) return null; const closes = candles.map(candle => candle.close); const ema20 = calculateEMA(closes,
