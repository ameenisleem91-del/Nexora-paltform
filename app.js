
const API = "https://api.bybit.com";
const NEWS_API = "/api/news";
const TRANSLATE_API = "/api/translate";

/* =====================================
   NEXORA LANGUAGE SYSTEM
===================================== */

const translations = {
  ar: {
    private:"نسخة أولية خاصة",
    heroTitle:"رؤية أوضح للأسواق الرقمية",
    heroDescription:"لوحة متابعة لبيانات سوق Bybit Spot العامة. هذه المنصة للمراقبة والتحليل فقط، ولا تنفّذ صفقات.",
    refresh:"تحديث البيانات",
    connecting:"جارٍ الاتصال...",
    marketTitle:"السوق الآن",
    marketDescription:"أسعار فورية من واجهة Bybit العامة",
    waiting:"بانتظار البيانات",
    watchlistTitle:"قائمة المراقبة",
    watchlistDescription:"الأصول المتاحة للمراقبة والتحليل.",
    asset:"الأصل",
    pair:"الزوج",
    dataType:"نوع البيانات",
    status:"الحالة",
    monitoring:"مراقبة",
    importantNotice:"تنبيه مهم",
    disclaimer:"المعلومات لأغراض تقنية وتعليمية وليست توصية استثمارية. لا يوجد ربط بحسابك ولا مفاتيح API ولا تنفيذ أو سحب أموال. قد تتعذر البيانات إذا انقطع الاتصال بالخدمة.",
    analysisTitle:"تحليلات وإشارات التداول",
    analysisSubtitle:"تحليل فني متعدد الأطر — Spot فقط — تحديث دوري",
    newsTitle:"الأخبار العاجلة للعملات الرقمية",
    newsSubtitle:"مصادر الأخبار: CoinDesk وCointelegraph وThe Block — تحديث كل 60 ثانية",
    loading:"جارٍ التحميل...",
    noData:"لا توجد بيانات متاحة حالياً",
    noAssets:"لا توجد أدوات متاحة حالياً",
    loadingMarket:"جارٍ تحميل بيانات السوق...",
    loadingAnalysis:"جارٍ تحليل السوق...",
    loadingNews:"جارٍ جلب آخر الأخبار...",
    currentPrice:"السعر الحالي",
    change24:"تغير 24 ساعة",
    marketType:"نوع السوق",
    technicalAnalysis:"التحليل الفني — إطار الساعة",
    rsi:"مؤشر RSI (14)",
    ema20:"المتوسط EMA 20",
    ema50:"المتوسط EMA 50",
    macd:"مؤشر MACD",
    support:"الدعم",
    resistance:"المقاومة",
    technicalScore:"التقييم الفني",
    showChart:"عرض الشارت",
    chartUnavailable:"التحليل الفني غير متاح حالياً",
    buy:"شراء محتمل",
    wait:"انتظار",
    avoid:"تجنب حالياً",
    signal:"الإشارة",
    strength:"قوة التحليل",
    positiveFrames:"الأطر الإيجابية",
    hourlyRSI:"RSI الساعة",
    entry:"منطقة الدخول المرجعية",
    stop:"وقف الخسارة",
    target1:"الهدف الأول",
    target2:"الهدف الثاني",
    target3:"الهدف الثالث",
    riskReward:"العائد إلى المخاطرة النظري",
    noBuy:"لا توجد صفقة شراء مستوفية للشروط حالياً.",
    signalDisclaimer:"الإشارات آلية وتعليمية وليست توصية استثمارية أو ضماناً للربح. راجع السيولة والرسوم والانزلاق السعري قبل اتخاذ أي قرار.",
    analysisComplete:"اكتمل التحليل",
    analysisFailed:"تعذر تحديث التحليلات حالياً.",
    insufficient:"بيانات غير كافية",
    currentPriceUnavailable:"السعر الحالي غير متاح",
    conditionsIncomplete:"الشروط الفنية غير مكتملة",
    technicalWeak:"القراءة الفنية ضعيفة",
    buyReason:"تحققت شروط الاتجاه والزخم على عدة أطر",
    analysisFailedAsset:"تعذر إكمال التحليل حالياً",
    chartLoading:"جارٍ تحميل بيانات Bybit...",
    chartLibraryError:"تعذر تحميل مكتبة الرسم البياني",
    chartNoData:"لا توجد بيانات للشارت",
    chartLoaded:"تم تحميل",
    candles:"شمعة",
    chartUnavailableMessage:"بيانات الشارت غير متاحة لهذه الأداة أو الفترة حالياً.",
    discoverLoading:"جارٍ اكتشاف الأسواق وجلب البيانات...",
    updatedSuccess:"تم تحديث البيانات والأدوات المتاحة من Bybit",
    connectionFailed:"تعذر الاتصال ببيانات Bybit",
    connectionHint:"تحقق من الاتصال بالإنترنت وحاول التحديث لاحقاً.",
    noMetals:"لم يتم العثور على أدوات الذهب والفضة في استجابة Bybit.",
    noIndex:"لم يتم العثور على أداة QQQ المرتبطة بمؤشر Nasdaq 100.",
    toolsFound:"تم اكتشاف الأدوات الإضافية من قائمة Bybit.",
    newsFailed:"تعذر تحميل الأخبار من الخادم حالياً. حاول التحديث لاحقاً.",
    newsUnavailable:"خدمة الأخبار غير متاحة حالياً. بيانات الأسعار والتحليلات تعمل بصورة مستقلة.",
    noNews:"لا توجد أخبار متاحة",
    noTitle:"خبر بدون عنوان",
    unknownSource:"مصدر غير محدد",
    noPublishTime:"وقت النشر غير متاح",
    lastUpdate:"آخر تحديث",
    marketAnalysis:"جارٍ تحليل BTC وETH وSOL على أربعة أطر زمنية...",
    newsFetching:"جارٍ جلب آخر الأخبار...",
    marketNoData:"لا توجد بيانات سعر حالياً",
    spot:"فوري",
    gold:"الذهب",
    silver:"الفضة",
    nasdaq:"مؤشر ناسداك 100",
    tradfi:"عقود TradFi",
    monitoringStatus:"مراقبة",
    timeframe:"الأطر",
    minutes15:"15 دقيقة",
    hour:"ساعة",
    hours4:"4 ساعات",
    day:"يومي",
    translationUnavailable:"تعذرت الترجمة حالياً، يتم عرض النص الأصلي."
  },

  en: {
    private:"Private Prototype",
    heroTitle:"Clearer Insights Into Digital Markets",
    heroDescription:"A monitoring dashboard for public Bybit Spot market data. This platform is for monitoring and analysis only and does not execute trades.",
    refresh:"Refresh Data",
    connecting:"Connecting...",
    marketTitle:"Market Overview",
    marketDescription:"Live prices from the public Bybit API",
    waiting:"Waiting for data",
    watchlistTitle:"Watchlist",
    watchlistDescription:"Assets available for monitoring and analysis.",
    asset:"Asset",
    pair:"Trading Pair",
    dataType:"Data Type",
    status:"Status",
    monitoring:"Monitoring",
    importantNotice:"Important Notice",
    disclaimer:"Information is for technical and educational purposes only and is not investment advice. No account connection, API keys, trade execution, or withdrawals are enabled. Data may be unavailable if the service connection is interrupted.",
    analysisTitle:"Market Analysis & Trading Signals",
    analysisSubtitle:"Multi-timeframe technical analysis — Spot only — Periodic updates",
    newsTitle:"Breaking Cryptocurrency News",
    newsSubtitle:"Sources: CoinDesk, Cointelegraph and The Block — Updates every 60 seconds",
    loading:"Loading...",
    noData:"No data currently available",
    noAssets:"No instruments currently available",
    loadingMarket:"Loading market data...",
    loadingAnalysis:"Analyzing the market...",
    loadingNews:"Fetching the latest news...",
    currentPrice:"Current Price",
    change24:"24h Change",
    marketType:"Market Type",
    technicalAnalysis:"Technical Analysis — 1H",
    rsi:"RSI (14)",
    ema20:"EMA 20",
    ema50:"EMA 50",
    macd:"MACD",
    support:"Support",
    resistance:"Resistance",
    technicalScore:"Technical Score",
    showChart:"View Chart",
    chartUnavailable:"Technical analysis currently unavailable",
    buy:"Potential Buy",
    wait:"Wait",
    avoid:"Avoid for Now",
    signal:"Signal",
    strength:"Analysis Strength",
    positiveFrames:"Bullish Timeframes",
    hourlyRSI:"Hourly RSI",
    entry:"Reference Entry",
    stop:"Stop Loss",
    target1:"Target 1",
    target2:"Target 2",
    target3:"Target 3",
    riskReward:"Theoretical Risk/Reward",
    noBuy:"No buy setup currently meets all conditions.",
    signalDisclaimer:"Signals are automated and educational, not investment advice or a guarantee of profit. Review liquidity, fees and slippage before making any decision.",
    analysisComplete:"Analysis completed",
    analysisFailed:"Unable to update analysis at this time.",
    insufficient:"Insufficient data",
    currentPriceUnavailable:"Current price unavailable",
    conditionsIncomplete:"Technical conditions are incomplete",
    technicalWeak:"Technical reading is weak",
    buyReason:"Trend and momentum conditions are met across multiple timeframes",
    analysisFailedAsset:"Unable to complete analysis at this time",
    chartLoading:"Loading Bybit chart data...",
    chartLibraryError:"Unable to load chart library",
    chartNoData:"No chart data available",
    chartLoaded:"Loaded",
    candles:"candles",
    chartUnavailableMessage:"Chart data is unavailable for this instrument or timeframe.",
    discoverLoading:"Discovering markets and fetching data...",
    updatedSuccess:"Bybit data and available instruments updated",
    connectionFailed:"Unable to connect to Bybit data",
    connectionHint:"Check your internet connection and try again.",
    noMetals:"Gold and silver instruments were not found in the Bybit response.",
    noIndex:"The QQQ instrument linked to the Nasdaq 100 was not found.",
    toolsFound:"Additional instruments were discovered from Bybit.",
    newsFailed:"Unable to load news from the server. Please try again later.",
    newsUnavailable:"News service is currently unavailable. Prices and analysis operate independently.",
    noNews:"No news available",
    noTitle:"Untitled news item",
    unknownSource:"Unknown source",
    noPublishTime:"Publication time unavailable",
    lastUpdate:"Last updated",
    marketAnalysis:"Analyzing BTC, ETH and SOL across four timeframes...",
    newsFetching:"Fetching the latest news...",
    marketNoData:"No current price data",
    spot:"Spot",
    gold:"Gold",
    silver:"Silver",
    nasdaq:"Nasdaq 100",
    tradfi:"TradFi Perpetual",
    monitoringStatus:"Monitoring",
    timeframe:"Timeframes",
    minutes15:"15 minutes",
    hour:"1 hour",
    hours4:"4 hours",
    day:"Daily",
    translationUnavailable:"Translation unavailable. Showing original text."
  }
};

let currentLanguage = localStorage.getItem("nexora_language") || "ar";

if (!["ar","en"].includes(currentLanguage)) {
  currentLanguage = "ar";
}

function t(key) {
  return translations[currentLanguage][key] ||
    translations.ar[key] ||
    key;
}

function applyLanguage() {
  document.documentElement.lang = currentLanguage;
  document.documentElement.dir =
    currentLanguage === "ar" ? "rtl" : "ltr";

  document.body.dir =
    currentLanguage === "ar" ? "rtl" : "ltr";

  document.querySelectorAll("[data-i18n]").forEach(element => {
    const key = element.dataset.i18n;
    if (translations[currentLanguage][key]) {
      element.textContent = t(key);
    }
  });

  const button = document.getElementById("languageToggle");

  if (button) {
    button.textContent =
      currentLanguage === "ar" ? "English" : "العربية";
  }

  localStorage.setItem("nexora_language",currentLanguage);

  document.dispatchEvent(
    new CustomEvent("nexora-language-changed", {
      detail:{language:currentLanguage}
    })
  );
}

function toggleLanguage() {
  currentLanguage = currentLanguage === "ar" ? "en" : "ar";
  applyLanguage();

  renderWatchlist();
  renderCards();
  renderTradingSignals();
  loadNexoraNews();
}

const languageButton = document.getElementById("languageToggle");

if (languageButton) {
  languageButton.addEventListener("click",toggleLanguage);
}

applyLanguage();

/* =====================================
   MARKET DATA
===================================== */

const cryptoAssets = [
  {symbol:"BTCUSDT",name:"Bitcoin",market:"crypto",category:"spot",type:"Spot"},
  {symbol:"ETHUSDT",name:"Ethereum",market:"crypto",category:"spot",type:"Spot"},
  {symbol:"SOLUSDT",name:"Solana",market:"crypto",category:"spot",type:"Spot"}
];

let assets = [...cryptoAssets];
let activeMarket = "all";
let selectedSymbol = "BTCUSDT";
let interval = "60";
let chart = null;
let candleSeries = null;
let chartBusy = false;
let signalsBusy = false;
let newsBusy = false;

const marketEl = document.getElementById("market");
const statusEl = document.getElementById("status");
const updatedEl = document.getElementById("updated");
const refreshBtn = document.getElementById("refresh");
const symbolSelect = document.getElementById("chartSymbol");
const chartStatus = document.getElementById("chartStatus");
const chartPrice = document.getElementById("chartPrice");
const chartMarketType = document.getElementById("chartMarketType");
const watchlist = document.getElementById("watchlist");
const marketNote = document.getElementById("marketNote");

const fmt = value => {
  const n = Number(value);
  if (!Number.isFinite(n)) return "—";
  return n.toLocaleString("en-US", {
    maximumFractionDigits:n < 1 ? 6 : 2
  });
};

const safeNumber = value => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#39;"
  })[char]);
}

function safeURL(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

function localizedTime(date = new Date()) {
  return date.toLocaleTimeString(
    currentLanguage === "ar" ? "ar" : "en-US"
  );
}

function localizedDate(timestamp) {
  return new Date(timestamp * 1000).toLocaleString(
    currentLanguage === "ar" ? "ar" : "en-US"
  );
}

/* =====================================
   BYBIT API
===================================== */

async function getResult(path) {
  const response = await fetch(API + path, {
    cache:"no-store"
  });

  if (!response.ok) {
    throw new Error("HTTP " + response.status);
  }

  const json = await response.json();

  if (json.retCode !== 0) {
    throw new Error(json.retMsg || "Bybit API error");
  }

  return json.result || {};
}

async function getTickers(category) {
  const result = await getResult(
    "/v5/market/tickers?category=" + encodeURIComponent(category)
  );
  return result.list || [];
}

async function getInstruments(category,symbolType) {
  let path = "/v5/market/instruments-info?category=" +
    encodeURIComponent(category) + "&limit=1000";

  if (symbolType) {
    path += "&symbolType=" + encodeURIComponent(symbolType);
  }

  try {
    const result = await getResult(path);
    return result.list || [];
  } catch (error) {
    console.warn("Instrument discovery:",category,symbolType,error);
    return [];
  }
}

function makeAsset(symbol,name,market,category,type) {
  return {symbol,name,market,category,type};
}

/* =====================================
   ADDITIONAL INSTRUMENT DISCOVERY
===================================== */

async function discoverTradFi() {
  const found = [];

  const commodities = await getInstruments("linear","commodity");

  const gold = commodities.find(x =>
    x.baseCoin === "XAU" || x.symbol === "XAUUSDT"
  );

  const silver = commodities.find(x =>
    x.baseCoin === "XAG" || x.symbol === "XAGUSDT"
  );

  if (gold) {
    found.push(makeAsset(
      gold.symbol,
      t("gold"),
      "commodities",
      "linear",
      "TradFi Perpetual"
    ));
  }

  if (silver) {
    found.push(makeAsset(
      silver.symbol,
      t("silver"),
      "commodities",
      "linear",
      "TradFi Perpetual"
    ));
  }

  let qqqList = await getInstruments("spot","xstocks");

  if (!qqqList.length) {
    const allSpot = await getInstruments("spot");
    qqqList = allSpot.filter(x =>
      /QQQ/i.test([
        x.symbol,
        x.baseCoin,
        x.displayName,
        x.underlyingTicker
      ].join(" "))
    );
  }

  const qqq = qqqList.find(x =>
    /QQQ/i.test([
      x.symbol,
      x.baseCoin,
      x.displayName,
      x.underlyingTicker
    ].join(" "))
  );

  if (qqq) {
    found.push(makeAsset(
      qqq.symbol,
      "Nasdaq 100 — QQQ tracker",
      "indices",
      "spot",
      "xStocks"
    ));
  }

  return found;
}

/* =====================================
   TECHNICAL INDICATORS
===================================== */

function ema(values,period) {
  if (!values.length) return 0;

  const k = 2 / (period + 1);
  let result = values[0];

  for (let i = 1; i < values.length; i++) {
    result = values[i] * k + result * (1 - k);
  }

  return result;
}

function calculateRSI(values,period = 14) {
  if (values.length <= period) return 50;

  let gains = 0;
  let losses = 0;

  for (let i = values.length - period; i < values.length; i++) {
    const change = values[i] - values[i - 1];

    if (change > 0) gains += change;
    else losses -= change;
  }

  if (losses === 0) return gains === 0 ? 50 : 100;

  return 100 - 100 / (1 + gains / losses);
}

function calculateMACD(values) {
  const line = [];

  for (let i = 25; i < values.length; i++) {
    const slice = values.slice(0,i + 1);
    line.push(ema(slice,12) - ema(slice,26));
  }

  if (!line.length) {
    return {value:0,signal:0};
  }

  return {
    value:line[line.length - 1],
    signal:ema(line,9)
  };
}

function calculateATR(candles,period = 14) {
  if (candles.length <= period) return 0;

  const ranges = [];

  for (let i = 1; i < candles.length; i++) {
    const current = candles[i];
    const previous = candles[i - 1];

    const high = current.high;
    const low = current.low;
    const previousClose = previous.close;

    ranges.push(Math.max(
      high - low,
      Math.abs(high - previousClose),
      Math.abs(low - previousClose)
    ));
  }

  return ema(ranges,period);
}

/* =====================================
   CANDLES
===================================== */

async function getCandles(asset,timeframe) {
  const path =
    "/v5/market/kline?category=" + encodeURIComponent(asset.category) +
    "&symbol=" + encodeURIComponent(asset.symbol) +
    "&interval=" + encodeURIComponent(timeframe) +
    "&limit=150";

  const result = await getResult(path);
  const raw = result.list || [];

  const candles = raw.map(c => ({
    time:Number(c[0]),
    open:Number(c[1]),
    high:Number(c[2]),
    low:Number(c[3]),
    close:Number(c[4])
  })).sort((a,b) => a.time - b.time);

  if (candles.length > 1) candles.pop();

  return candles;
}

/* =====================================
   TIMEFRAME ANALYSIS
===================================== */

async function analyzeTimeframe(asset,timeframe) {
  const candles = await getCandles(asset,timeframe);

  if (candles.length < 60) {
    throw new Error(t("insufficient"));
  }

  const closes = candles.map(c => c.close);
  const highs = candles.map(c => c.high);
  const lows = candles.map(c => c.low);

  const price = closes[closes.length - 1];
  const ema20 = ema(closes,20);
  const ema50 = ema(closes,50);
  const rsiValue = calculateRSI(closes);
  const macdValue = calculateMACD(closes);
  const atr = calculateATR(candles);

  const resistance = Math.max(...highs.slice(-20));
  const support = Math.min(...lows.slice(-20));

  let score = 50;

  if (price > ema20) score += 10;
  else score -= 10;

  if (price > ema50) score += 10;
  else score -= 10;

  if (ema20 > ema50) score += 10;
  else score -= 10;

  if (rsiValue > 50 && rsiValue < 68) score += 10;
  else if (rsiValue >= 70) score -= 10;
  else if (rsiValue < 30) score += 5;

  if (macdValue.value > macdValue.signal) score += 10;
  else score -= 10;

  score = Math.max(0,Math.min(100,score));

  return {
    timeframe,
    price,
    ema20,
    ema50,
    rsiValue,
    macdValue,
    atr,
    support,
    resistance,
    score,
    bullish:
      price > ema20 &&
      ema20 > ema50 &&
      macdValue.value > macdValue.signal
  };
}

/* =====================================
   MULTI-TIMEFRAME ANALYSIS
===================================== */

async function analyze(asset) {
  const timeframes = ["15","60","240","D"];

  const analyses = await Promise.all(
    timeframes.map(tf => analyzeTimeframe(asset,tf))
  );

  const averageScore = Math.round(
    analyses.reduce((sum,item) => sum + item.score,0) /
    analyses.length
  );

  const bullishFrames = analyses.filter(x => x.bullish).length;
  const hourly = analyses.find(x => x.timeframe === "60");
  const daily = analyses.find(x => x.timeframe === "D");

  const tickerList = await getTickers(asset.category);
  const ticker = tickerList.find(x => x.symbol === asset.symbol);

  if (!ticker) {
    throw new Error(t("currentPriceUnavailable"));
  }

  const price = safeNumber(ticker.lastPrice);
  const atr = hourly.atr;
  const rsi = hourly.rsiValue;

  let signal = t("wait");
  let reason = t("conditionsIncomplete");

  const conditions = [
    averageScore >= 70,
    bullishFrames >= 3,
    rsi >= 50 && rsi <= 68,
    hourly.macdValue.value > hourly.macdValue.signal,
    hourly.price > hourly.ema20,
    daily.price > daily.ema50,
    atr > 0
  ];

  const buyAllowed = conditions.every(Boolean);

  let entry = null;
  let stop = null;
  let tp1 = null;
  let tp2 = null;
  let tp3 = null;
  let riskReward = null;

  if (buyAllowed) {
    entry = price;

    const supportStop = hourly.support - atr * 0.25;
    const volatilityStop = entry - atr * 1.5;

    stop = Math.min(supportStop,volatilityStop);

    const risk = entry - stop;

    if (risk > 0) {
      tp1 = entry + risk * 1.5;
      tp2 = entry + risk * 2.5;
      tp3 = entry + risk * 3.5;

      riskReward = "1 : 1.5 / 2.5 / 3.5";
      signal = t("buy");
      reason = t("buyReason");
    }
  }

  if (averageScore < 40) {
    signal = t("avoid");
    reason = t("technicalWeak");
  }

  return {
    symbol:asset.symbol,
    name:asset.name,
    price,
    score:averageScore,
    bullishFrames,
    rsi,
    hourly,
    daily,
    analyses,
    signal,
    reason,
    entry,
    stop,
    tp1,
    tp2,
    tp3,
    riskReward
  };
}

/* =====================================
   WATCHLIST
===================================== */

function visibleAssets() {
  if (activeMarket === "all") return assets;

  return assets.filter(x => x.market === activeMarket);
}

function renderWatchlist() {
  if (!watchlist) return;

  watchlist.innerHTML = assets.map(asset => `
    <tr>
      <td>${escapeHTML(asset.name)}</td>
      <td>${escapeHTML(asset.symbol)}</td>
      <td>${escapeHTML(asset.type)}</td>
      <td><span class="ok">${t("monitoring")}</span></td>
    </tr>
  `).join("");
}

function renderSymbolOptions() {
  if (!symbolSelect) return;

  const previous = selectedSymbol;
  symbolSelect.innerHTML = "";

  assets.forEach(asset => {
    const option = document.createElement("option");
    option.value = asset.symbol;
    option.textContent = asset.name + " — " + asset.symbol;
    symbolSelect.appendChild(option);
  });

  if (assets.some(x => x.symbol === previous)) {
    selectedSymbol = previous;
  } else {
    selectedSymbol = "BTCUSDT";
  }

  symbolSelect.value = selectedSymbol;
}

/* =====================================
   MARKET CARDS
===================================== */

async function renderCards() {
  if (!marketEl) return;

  const list = visibleAssets();

  if (!list.length) {
    marketEl.innerHTML =
      `<article class="coin"><strong>${t("noAssets")}</strong></article>`;
    return;
  }

  marketEl.innerHTML = `<p>${t("loadingMarket")}</p>`;

  const categories = [...new Set(list.map(x => x.category))];

  const tickerResults = await Promise.all(
    categories.map(async category => {
      try {
        return [category,await getTickers(category)];
      } catch {
        return [category,[]];
      }
    })
  );

  const tickerMap = new Map(tickerResults);

  const results = await Promise.all(list.map(async asset => {
    const tickers = tickerMap.get(asset.category) || [];
    const ticker = tickers.find(x => x.symbol === asset.symbol);

    if (!ticker) {
      return {asset,error:t("marketNoData")};
    }

    let analysis = null;

    try {
      analysis = await analyzeTimeframe(asset,"60");
    } catch (error) {
      console.warn("Analysis unavailable:",asset.symbol,error);
    }

    return {asset,ticker,analysis};
  }));

  marketEl.innerHTML = results.map(item => {
    const asset = item.asset;

    if (item.error) {
      return `
        <article class="coin">
          <small>${escapeHTML(asset.name)}</small>
          <h3>${escapeHTML(asset.symbol)}</h3>
          <p>${escapeHTML(item.error)}</p>
          <p>${t("marketType")}: ${escapeHTML(asset.type)}</p>
        </article>`;
    }

    const ticker = item.ticker;
    const price = safeNumber(ticker.lastPrice);
    const change = safeNumber(ticker.price24hPcnt) * 100;
    const a = item.analysis;

    return `
      <article class="coin">
        <small>${escapeHTML(asset.name)}</small>
        <h3>${escapeHTML(asset.symbol)}</h3>
        <p><strong>$${fmt(price)}</strong></p>
        <p>${t("change24")}: ${change.toFixed(2)}%</p>
        <p>${t("marketType")}: ${escapeHTML(asset.type)}</p>

        ${
          a ? `
            <hr>
            <strong>${t("technicalAnalysis")}</strong>
            <p>${t("rsi")}: ${a.rsiValue.toFixed(2)}</p>
            <p>${t("ema20")}: $${fmt(a.ema20)}</p>
            <p>${t("ema50")}: $${fmt(a.ema50)}</p>
            <p>${t("macd")}: ${fmt(a.macdValue.value)}</p>
            <p>${t("support")}: $${fmt(a.support)}</p>
            <p>${t("resistance")}: $${fmt(a.resistance)}</p>
            <p class="metric">${t("technicalScore")}: ${a.score}/100</p>
          ` : `<p>${t("chartUnavailable")}</p>`
        }

        <button type="button" class="open-chart"
          data-symbol="${escapeHTML(asset.symbol)}">
          ${t("showChart")}
        </button>
      </article>`;
  }).join("");

  marketEl.querySelectorAll(".open-chart").forEach(button => {
    button.addEventListener("click",() => {
      selectedSymbol = button.dataset.symbol;

      if (symbolSelect) {
        symbolSelect.value = selectedSymbol;
      }

      loadChart();

      document.querySelector(".chart-panel")?.scrollIntoView({
        behavior:"smooth",
        block:"start"
      });
    });
  });
}

/* =====================================
   TRANSLATION SERVICE
===================================== */

async function translateBatch(texts) {
  if (currentLanguage !== "ar" && currentLanguage !== "en") {
    return texts;
  }

  const from = currentLanguage === "ar" ? "en" : "en";
  const to = currentLanguage;

  try {
    const response = await fetch(TRANSLATE_API,{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({
        texts,
        from,
        to
      }),
      cache:"no-store"
    });

    const json = await response.json();

    if (!response.ok || !json.success ||
        !Array.isArray(json.data)) {
      throw new Error("Translation service unavailable");
    }

    return json.data;

  } catch (error) {
    console.warn("NEXORA translation:",error);
    return texts;
  }
}

/* =====================================
   ANALYSIS AND NEWS PANELS
===================================== */

function addNexoraPanels() {
  if (document.getElementById("nexoraSignals")) return;

  const style = document.createElement("style");

  style.textContent = `
    .nexora-extra {
      margin:24px 0;
      padding:20px;
      border:1px solid rgba(148,163,184,.18);
      border-radius:16px;
      background:#10182a;
      color:#e8eefb;
    }

    .nexora-extra h2 {
      margin:0 0 8px;
      font-size:21px;
    }

    .nexora-subtitle {
      color:#9aabc5;
      font-size:13px;
      margin-bottom:18px;
    }

    .nexora-grid {
      display:grid;
      grid-template-columns:repeat(auto-fit,minmax(230px,1fr));
      gap:14px;
    }

    .nexora-card {
      padding:16px;
      background:#172238;
      border:1px solid rgba(148,163,184,.14);
      border-radius:12px;
      min-width:0;
    }

    .nexora-card h3 {
      margin:0 0 12px;
      font-size:17px;
    }

    .nexora-card p {
      margin:8px 0;
      font-size:14px;
      color:#cbd5e1;
      overflow-wrap:anywhere;
    }

    .nexora-buy {
      color:#35d6a1!important;
      font-weight:bold;
    }

    .nexora-wait {
      color:#f6c76b!important;
      font-weight:bold;
    }

    .nexora-danger {
      color:#ff7188!important;
      font-weight:bold;
    }

    .nexora-news-item {
      padding:13px 0;
      border-bottom:1px solid rgba(148,163,184,.14);
    }

    .nexora-news-item a {
      color:#e8eefb;
      text-decoration:none;
      font-weight:600;
    }

    .nexora-news-item a:hover {
      color:#35d6a1;
    }

    .nexora-news-meta {
      margin-top:7px;
      color:#91a2bc;
      font-size:12px;
    }

    .nexora-small {
      font-size:12px!important;
      color:#91a2bc!important;
    }
  `;

  document.head.appendChild(style);

  const signals = document.createElement("section");
  signals.id = "nexoraSignals";
  signals.className = "nexora-extra";

  signals.innerHTML = `
    <h2>${t("analysisTitle")}</h2>
    <div class="nexora-subtitle">${t("analysisSubtitle")}</div>
    <div id="nexoraSignalsStatus" class="nexora-subtitle">${t("loadingAnalysis")}</div>
    <div id="nexoraSignalsGrid" class="nexora-grid"></div>
    <p class="nexora-small">${t("signalDisclaimer")}</p>
  `;

  const news = document.createElement("section");
  news.id = "nexoraNews";
  news.className = "nexora-extra";

  news.innerHTML = `
    <h2>${t("newsTitle")}</h2>
    <div class="nexora-subtitle">${t("newsSubtitle")}</div>
    <div id="nexoraNewsStatus" class="nexora-subtitle">${t("loadingNews")}</div>
    <div id="nexoraNewsList"></div>
  `;

  const chartPanel = document.querySelector(".chart-panel");

  if (chartPanel) {
    chartPanel.insertAdjacentElement("afterend",signals);
    signals.insertAdjacentElement("afterend",news);
  } else if (marketEl) {
    marketEl.insertAdjacentElement("afterend",signals);
    signals.insertAdjacentElement("afterend",news);
  } else {
    document.body.appendChild(signals);
    document.body.appendChild(news);
  }
}

/* =====================================
   TRADING SIGNALS
===================================== */

async function renderTradingSignals() {
  if (signalsBusy) return;

  signalsBusy = true;

  const status = document.getElementById("nexoraSignalsStatus");
  const grid = document.getElementById("nexoraSignalsGrid");

  if (!status || !grid) {
    signalsBusy = false;
    return;
  }

  status.textContent = t("marketAnalysis");

  try {
    const results = await Promise.all(
      cryptoAssets.map(async asset => {
        try {
          return await analyze(asset);
        } catch (error) {
          console.warn("Signal error:",asset.symbol,error);
          return {
            symbol:asset.symbol,
            name:asset.name,
            error:t("analysisFailedAsset")
          };
        }
      })
    );

    grid.innerHTML = results.map(item => {
      if (item.error) {
        return `
          <article class="nexora-card">
            <h3>${escapeHTML(item.name)}</h3>
            <p>${escapeHTML(item.error)}</p>
          </article>`;
      }

      const isBuy = item.signal === t("buy");
      const isAvoid = item.signal === t("avoid");

      const signalClass = isBuy ? "nexora-buy" :
        isAvoid ? "nexora-danger" : "nexora-wait";

      return `
        <article class="nexora-card">
          <h3>${escapeHTML(item.name)} — ${escapeHTML(item.symbol)}</h3>

          <p>${t("currentPrice")}: <strong>$${fmt(item.price)}</strong></p>

          <p class="${signalClass}">
            ${t("signal")}: ${escapeHTML(item.signal)}
          </p>

          <p>${t("strength")}: ${item.score}/100</p>
          <p>${t("positiveFrames")}: ${item.bullishFrames}/4</p>
          <p>${t("hourlyRSI")}: ${item.rsi.toFixed(2)}</p>

          <hr>

          ${
            isBuy ? `
              <p class="nexora-buy">${t("entry")}: $${fmt(item.entry)}</p>
              <p class="nexora-danger">${t("stop")}: $${fmt(item.stop)}</p>
              <p>${t("target1")}: $${fmt(item.tp1)}</p>
              <p>${t("target2")}: $${fmt(item.tp2)}</p>
              <p>${t("target3")}: $${fmt(item.tp3)}</p>
              <p>${t("riskReward")}: ${item.riskReward}</p>
            ` : `
              <p>${t("noBuy")}</p>
            `
          }

          <p class="nexora-small">${escapeHTML(item.reason)}</p>

          <p class="nexora-small">
            ${t("timeframe")}: 15m — 1h — 4h — 1D
          </p>
        </article>`;
    }).join("");

    status.textContent =
      t("analysisComplete") + ": " + localizedTime();

  } catch (error) {
    console.error(error);
    status.textContent = t("analysisFailed");
  } finally {
    signalsBusy = false;
  }
}

/* =====================================
   NEWS
===================================== */

async function loadNexoraNews() {
  if (newsBusy) return;

  newsBusy = true;

  const status = document.getElementById("nexoraNewsStatus");
  const list = document.getElementById("nexoraNewsList");

  if (!status || !list) {
    newsBusy = false;
    return;
  }

  status.textContent = t("newsFetching");

  try {
    const response = await fetch(NEWS_API,{
      cache:"no-store"
    });

    const json = await response.json();

    if (!response.ok || !json.success ||
        !Array.isArray(json.data)) {
      throw new Error("News response unavailable");
    }

    const items = json.data.slice(0,15);

    if (!items.length) {
      throw new Error(t("noNews"));
    }

    const originalTitles = items.map(item =>
      String(item.title || t("noTitle"))
    );

    let displayTitles = originalTitles;

    if (currentLanguage === "ar") {
      displayTitles = await translateBatch(originalTitles);
    }

    list.innerHTML = items.map((item,index) => {
      const title = escapeHTML(displayTitles[index] || originalTitles[index]);
      const source = escapeHTML(item.source || t("unknownSource"));
      const url = safeURL(item.url);
      const timestamp = safeNumber(item.published_on);

      const published = timestamp
        ? localizedDate(timestamp)
        : t("noPublishTime");

      const titleHTML = url
        ? `<a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${title}</a>`
        : `<span>${title}</span>`;

      return `
        <article class="nexora-news-item">
          ${titleHTML}
          <div class="nexora-news-meta">
            ${source} — ${published}
          </div>
        </article>`;
    }).join("");

    status.textContent =
      t("lastUpdate") + ": " + localizedTime();

  } catch (error) {
    console.error("News error:",error);

    status.textContent = t("newsFailed");

    list.innerHTML = `<p>${t("newsUnavailable")}</p>`;
  } finally {
    newsBusy = false;
  }
}

/* =====================================
   CHART
===================================== */

function initializeChart() {
  const container = document.getElementById("nexoraChart");

  if (!container || !window.LightweightCharts) {
    if (chartStatus) {
      chartStatus.textContent = t("chartLibraryError");
    }
    return;
  }

  chart = LightweightCharts.createChart(container,{
    autoSize:true,
    layout:{
      background:{type:"solid",color:"#10182a"},
      textColor:"#aab7ce",
      attributionLogo:true
    },
    grid:{
      vertLines:{color:"rgba(148,163,184,.07)"},
      horzLines:{color:"rgba(148,163,184,.07)"}
    },
    rightPriceScale:{
      borderColor:"rgba(148,163,184,.18)"
    },
    timeScale:{
      borderColor:"rgba(148,163,184,.18)",
      timeVisible:true,
      secondsVisible:false
    },
    crosshair:{
      mode:LightweightCharts.CrosshairMode.Normal
    },
    handleScroll:true,
    handleScale:true
  });

  candleSeries = chart.addSeries(
    LightweightCharts.CandlestickSeries,
    {
      upColor:"#35d6a1",
      downColor:"#ff7188",
      borderVisible:false,
      wickUpColor:"#35d6a1",
      wickDownColor:"#ff7188"
    }
  );
}

async function loadChart() {
  if (chartBusy || !chart || !candleSeries || !symbolSelect) return;

  const asset = assets.find(x => x.symbol === symbolSelect.value);

  if (!asset) return;

  chartBusy = true;

  if (chartStatus) chartStatus.textContent = t("chartLoading");
  if (chartMarketType) {
    chartMarketType.textContent = asset.name + " — " + asset.type;
  }

  try {
    const path =
      "/v5/market/kline?category=" + encodeURIComponent(asset.category) +
      "&symbol=" + encodeURIComponent(asset.symbol) +
      "&interval=" + encodeURIComponent(interval) +
      "&limit=300";

    const result = await getResult(path);
    const raw = result.list || [];

    const data = raw.map(c => ({
      time:Math.floor(Number(c[0]) / 1000),
      open:Number(c[1]),
      high:Number(c[2]),
      low:Number(c[3]),
      close:Number(c[4])
    })).sort((a,b) => a.time - b.time);

    if (!data.length) {
      throw new Error(t("chartNoData"));
    }

    candleSeries.setData(data);
    chart.timeScale().fitContent();

    const last = data[data.length - 1];

    if (chartPrice) {
      chartPrice.textContent = "$" + fmt(last.close);
    }

    if (chartStatus) {
      chartStatus.textContent =
        t("chartLoaded") + " " + data.length + " " +
        t("candles") + " | " + asset.symbol + " | " + asset.type;
    }

  } catch (error) {
    if (chartStatus) {
      chartStatus.textContent = t("chartUnavailableMessage");
    }
    console.error(error);
  } finally {
    chartBusy = false;
  }
}

/* =====================================
   PLATFORM UPDATE
===================================== */

async function loadPlatform() {
  if (statusEl) statusEl.textContent = t("discoverLoading");
  if (refreshBtn) refreshBtn.disabled = true;

  try {
    const tradFiAssets = await discoverTradFi();

    assets = [...cryptoAssets,...tradFiAssets];

    renderSymbolOptions();
    renderWatchlist();

    await renderCards();
    await renderTradingSignals();

    if (statusEl) {
      statusEl.textContent = t("updatedSuccess");
    }

    if (updatedEl) {
      updatedEl.textContent =
        t("lastUpdate") + ": " + localizedTime();
    }

    const missingMetals =
      !tradFiAssets.some(x => x.market === "commodities");

    const missingIndex =
      !tradFiAssets.some(x => x.market === "indices");

    const notes = [];

    if (missingMetals) notes.push(t("noMetals"));
    if (missingIndex) notes.push(t("noIndex"));

    if (!notes.length) notes.push(t("toolsFound"));

    if (marketNote) marketNote.textContent = notes.join(" ");

    await loadChart();

  } catch (error) {
    if (statusEl) statusEl.textContent = t("connectionFailed");

    if (marketNote) {
      marketNote.textContent = t("connectionHint");
    }

    console.error(error);

  } finally {
    if (refreshBtn) refreshBtn.disabled = false;
  }
}

/* =====================================
   MARKET FILTERS
===================================== */

document.querySelectorAll("[data-market]").forEach(button => {
  button.addEventListener("click",() => {
    document.querySelectorAll("[data-market]").forEach(b =>
      b.classList.remove("active")
    );

    button.classList.add("active");
    activeMarket = button.dataset.market;

    renderCards();
  });
});

/* =====================================
   CHART TIMEFRAME BUTTONS
===================================== */

document.querySelectorAll("[data-interval]").forEach(button => {
  button.addEventListener("click",() => {
    document.querySelectorAll("[data-interval]").forEach(b =>
      b.classList.remove("active")
    );

    button.classList.add("active");
    interval = button.dataset.interval;

    loadChart();
  });
});

if (symbolSelect) {
  symbolSelect.addEventListener("change",loadChart);
}

const chartRefreshButton = document.getElementById("chartRefresh");

if (chartRefreshButton) {
  chartRefreshButton.addEventListener("click",loadChart);
}

if (refreshBtn) {
  refreshBtn.addEventListener("click",loadPlatform);
}

/* =====================================
   LANGUAGE CHANGE REFRESH
===================================== */

document.addEventListener("nexora-language-changed",() => {
  addNexoraPanels();
  renderWatchlist();
  renderCards();
  renderTradingSignals();
  loadNexoraNews();

  if (marketNote && !marketNote.textContent) {
    marketNote.textContent = "";
  }
});

/* =====================================
   START
===================================== */

addNexoraPanels();
initializeChart();
loadPlatform();
loadNexoraNews();

setInterval(loadNexoraNews,60 * 1000);
setInterval(renderTradingSignals,5 * 60 * 1000);
setInterval(loadPlatform,5 * 60 * 1000);
