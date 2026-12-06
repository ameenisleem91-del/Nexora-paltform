
const API = "https://api.bybit.com";
const NEWS_API = "https://min-api.cryptocompare.com/data/v2/news/?lang=EN";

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

  return json.result;
}

async function getTickers(category) {
  const result = await getResult(
    "/v5/market/tickers?category=" + encodeURIComponent(category)
  );
  return result.list || [];
}

async function getInstruments(category, symbolType) {
  let path = "/v5/market/instruments-info?category=" +
    encodeURIComponent(category) + "&limit=1000";

  if (symbolType) {
    path += "&symbolType=" + encodeURIComponent(symbolType);
  }

  try {
    const result = await getResult(path);
    return result.list || [];
  } catch (error) {
    console.warn("Instrument discovery:", category, symbolType, error);
    return [];
  }
}

function makeAsset(symbol, name, market, category, type) {
  return {symbol,name,market,category,type};
}

/* اكتشاف الأدوات الإضافية إن كانت متاحة فعلاً على Bybit */

async function discoverTradFi() {
  const found = [];

  const commodities = await getInstruments("linear", "commodity");

  const gold = commodities.find(x =>
    x.baseCoin === "XAU" || x.symbol === "XAUUSDT"
  );

  const silver = commodities.find(x =>
    x.baseCoin === "XAG" || x.symbol === "XAGUSDT"
  );

  if (gold) {
    found.push(makeAsset(
      gold.symbol,
      "Gold — الذهب",
      "commodities",
      "linear",
      "TradFi Perpetual"
    ));
  }

  if (silver) {
    found.push(makeAsset(
      silver.symbol,
      "Silver — الفضة",
      "commodities",
      "linear",
      "TradFi Perpetual"
    ));
  }

  let qqqList = await getInstruments("spot", "xstocks");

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

/* المؤشرات الفنية */

function ema(values, period) {
  if (!values.length) return 0;

  const k = 2 / (period + 1);
  let result = values[0];

  for (let i = 1; i < values.length; i++) {
    result = values[i] * k + result * (1 - k);
  }

  return result;
}

function calculateRSI(values, period = 14) {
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
    const slice = values.slice(0, i + 1);
    line.push(ema(slice, 12) - ema(slice, 26));
  }

  if (!line.length) {
    return {value:0,signal:0};
  }

  return {
    value:line[line.length - 1],
    signal:ema(line, 9)
  };
}

function calculateATR(candles, period = 14) {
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

  return ema(ranges, period);
}

/* جلب الشموع من Bybit */

async function getCandles(asset, timeframe) {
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

  // استبعاد الشمعة الأخيرة لأنها قد لا تكون أغلقت بعد
  if (candles.length > 1) candles.pop();

  return candles;
}

/* تحليل إطار زمني واحد */

async function analyzeTimeframe(asset, timeframe) {
  const candles = await getCandles(asset, timeframe);

  if (candles.length < 60) {
    throw new Error("بيانات غير كافية");
  }

  const closes = candles.map(c => c.close);
  const highs = candles.map(c => c.high);
  const lows = candles.map(c => c.low);

  const price = closes[closes.length - 1];
  const ema20 = ema(closes, 20);
  const ema50 = ema(closes, 50);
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

/* التحليل متعدد الأطر وإشارات Spot */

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
    throw new Error("السعر الحالي غير متاح");
  }

  const price = safeNumber(ticker.lastPrice);
  const atr = hourly.atr;
  const rsi = hourly.rsiValue;

  let signal = "انتظار";
  let reason = "الشروط الفنية غير مكتملة";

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
      signal = "شراء محتمل";
      reason = "تحققت شروط الاتجاه والزخم على عدة أطر";
    }
  }

  if (averageScore < 40) {
    signal = "تجنب حالياً";
    reason = "القراءة الفنية ضعيفة";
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

/* الأصول وقائمة المراقبة */

function visibleAssets() {
  if (activeMarket === "all") return assets;

  return assets.filter(x => x.market === activeMarket);
}

function renderWatchlist() {
  watchlist.innerHTML = assets.map(asset => `
    <tr>
      <td>${escapeHTML(asset.name)}</td>
      <td>${escapeHTML(asset.symbol)}</td>
      <td>${escapeHTML(asset.type)}</td>
      <td><span class="ok">مراقبة</span></td>
    </tr>
  `).join("");
}

function renderSymbolOptions() {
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

/* بطاقات السوق */

async function renderCards() {
  const list = visibleAssets();

  if (!list.length) {
    marketEl.innerHTML =
      '<article class="coin"><strong>لا توجد أدوات متاحة حالياً</strong></article>';
    return;
  }

  marketEl.innerHTML = "<p>جارٍ تحميل بيانات السوق...</p>";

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
      return {asset,error:"لا توجد بيانات سعر حالياً"};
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
          <p>${item.error}</p>
          <p>نوع السوق: ${escapeHTML(asset.type)}</p>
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
        <p>تغير 24 ساعة: ${change.toFixed(2)}%</p>
        <p>نوع السوق: ${escapeHTML(asset.type)}</p>

        ${
          a ? `
            <hr>
            <strong>التحليل الفني — إطار الساعة</strong>
            <p>RSI (14): ${a.rsiValue.toFixed(2)}</p>
            <p>EMA 20: $${fmt(a.ema20)}</p>
            <p>EMA 50: $${fmt(a.ema50)}</p>
            <p>MACD: ${fmt(a.macdValue.value)}</p>
            <p>الدعم: $${fmt(a.support)}</p>
            <p>المقاومة: $${fmt(a.resistance)}</p>
            <p class="metric">التقييم الفني: ${a.score}/100</p>
          ` : `<p>التحليل الفني غير متاح حالياً</p>`
        }

        <button type="button" class="open-chart"
          data-symbol="${escapeHTML(asset.symbol)}">
          عرض الشارت
        </button>
      </article>`;
  }).join("");

  marketEl.querySelectorAll(".open-chart").forEach(button => {
    button.addEventListener("click",() => {
      selectedSymbol = button.dataset.symbol;
      symbolSelect.value = selectedSymbol;
      loadChart();

      document.querySelector(".chart-panel")?.scrollIntoView({
        behavior:"smooth",
        block:"start"
      });
    });
  });
}

/* إنشاء لوحة التحليلات والأخبار */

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

    .nexora-news-item:last-child {
      border-bottom:0;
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
    <h2>تحليلات وإشارات التداول</h2>
    <div class="nexora-subtitle">
      تحليل فني متعدد الأطر — Spot فقط — تحديث دوري
    </div>
    <div id="nexoraSignalsStatus" class="nexora-subtitle">
      جارٍ تحليل السوق...
    </div>
    <div id="nexoraSignalsGrid" class="nexora-grid"></div>
    <p class="nexora-small">
      الإشارات آلية وتعليمية وليست توصية استثمارية أو ضماناً للربح.
      راجع السيولة والرسوم والانزلاق السعري قبل اتخاذ أي قرار.
    </p>
  `;

  const news = document.createElement("section");
  news.id = "nexoraNews";
  news.className = "nexora-extra";

  news.innerHTML = `
    <h2>الأخبار العاجلة للعملات الرقمية</h2>
    <div class="nexora-subtitle">
      مصدر الأخبار: CryptoCompare — تحديث كل 60 ثانية عند توفر الخدمة
    </div>
    <div id="nexoraNewsStatus" class="nexora-subtitle">
      جارٍ جلب الأخبار...
    </div>
    <div id="nexoraNewsList"></div>
  `;

  const chartPanel = document.querySelector(".chart-panel");

  if (chartPanel) {
    chartPanel.insertAdjacentElement("afterend",signals);
    signals.insertAdjacentElement("afterend",news);
  } else {
    document.body.appendChild(signals);
    document.body.appendChild(news);
  }
}

/* عرض إشارات التداول */

async function renderTradingSignals() {
  if (signalsBusy) return;

  signalsBusy = true;

  const status = document.getElementById("nexoraSignalsStatus");
  const grid = document.getElementById("nexoraSignalsGrid");

  if (!status || !grid) {
    signalsBusy = false;
    return;
  }

  status.textContent = "جارٍ تحليل BTC وETH وSOL على أربعة أطر زمنية...";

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
            error:"تعذر إكمال التحليل حالياً"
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

      const isBuy = item.signal === "شراء محتمل";
      const signalClass = isBuy ? "nexora-buy" :
        item.signal === "تجنب حالياً" ? "nexora-danger" : "nexora-wait";

      return `
        <article class="nexora-card">
          <h3>${escapeHTML(item.name)} — ${escapeHTML(item.symbol)}</h3>

          <p>السعر الحالي: <strong>$${fmt(item.price)}</strong></p>

          <p class="${signalClass}">
            الإشارة: ${escapeHTML(item.signal)}
          </p>

          <p>قوة التحليل: ${item.score}/100</p>
          <p>الأطر الإيجابية: ${item.bullishFrames}/4</p>
          <p>RSI الساعة: ${item.rsi.toFixed(2)}</p>

          <hr>

          ${
            isBuy ? `
              <p class="nexora-buy">منطقة الدخول المرجعية: $${fmt(item.entry)}</p>
              <p class="nexora-danger">وقف الخسارة: $${fmt(item.stop)}</p>
              <p>الهدف الأول: $${fmt(item.tp1)}</p>
              <p>الهدف الثاني: $${fmt(item.tp2)}</p>
              <p>الهدف الثالث: $${fmt(item.tp3)}</p>
              <p>العائد إلى المخاطرة النظري: ${item.riskReward}</p>
            ` : `
              <p>لا توجد صفقة شراء مستوفية للشروط حالياً.</p>
            `
          }

          <p class="nexora-small">${escapeHTML(item.reason)}</p>

          <p class="nexora-small">
            الأطر: 15m — 1h — 4h — 1D
          </p>
        </article>`;
    }).join("");

    status.textContent =
      "اكتمل التحليل: " + new Date().toLocaleTimeString("ar");

  } catch (error) {
    console.error(error);
    status.textContent = "تعذر تحديث التحليلات حالياً.";
  } finally {
    signalsBusy = false;
  }
}

/* الأخبار */

async function loadNexoraNews() {
  if (newsBusy) return;

  newsBusy = true;

  const status = document.getElementById("nexoraNewsStatus");
  const list = document.getElementById("nexoraNewsList");

  if (!status || !list) {
    newsBusy = false;
    return;
  }

  status.textContent = "جارٍ جلب آخر الأخبار...";

  try {
    const response = await fetch(NEWS_API,{
      cache:"no-store"
    });

    if (!response.ok) {
      throw new Error("News HTTP " + response.status);
    }

    const json = await response.json();

    if (json.Type !== 100 || !Array.isArray(json.Data)) {
      throw new Error("News response unavailable");
    }

    const items = json.Data.slice(0,15);

    if (!items.length) {
      throw new Error("لا توجد أخبار متاحة");
    }

    list.innerHTML = items.map(item => {
      const title = escapeHTML(item.title || "خبر بدون عنوان");
      const source = escapeHTML(item.source || "مصدر غير محدد");
      const url = safeURL(item.url);
      const timestamp = safeNumber(item.published_on);

      const published = timestamp
        ? new Date(timestamp * 1000).toLocaleString("ar")
        : "وقت النشر غير متاح";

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
      "آخر تحديث: " + new Date().toLocaleTimeString("ar");

  } catch (error) {
    console.error("News error:",error);

    status.textContent =
      "تعذر تحميل الأخبار من المصدر حالياً. قد يكون السبب قيود الاتصال أو CORS.";

    list.innerHTML = `
      <p>
        الأسعار والتحليلات تعمل بصورة مستقلة عن خدمة الأخبار.
        سنحتاج إلى تمرير الأخبار عبر الخادم إذا استمر منع الاتصال.
      </p>`;
  } finally {
    newsBusy = false;
  }
}

/* الرسم البياني */

function initializeChart() {
  const container = document.getElementById("nexoraChart");

  if (!container) {
    console.error("Chart container not found");
    return;
  }

  if (!window.LightweightCharts) {
    chartStatus.textContent = "تعذر تحميل مكتبة الرسم البياني";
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
  if (chartBusy || !chart || !candleSeries) return;

  const asset = assets.find(x => x.symbol === symbolSelect.value);

  if (!asset) return;

  chartBusy = true;
  chartStatus.textContent = "جارٍ تحميل بيانات Bybit...";
  chartMarketType.textContent = asset.name + " — " + asset.type;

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
      throw new Error("No chart data");
    }

    candleSeries.setData(data);
    chart.timeScale().fitContent();

    const last = data[data.length - 1];
    chartPrice.textContent = "$" + fmt(last.close);

    chartStatus.textContent =
      "تم تحميل " + data.length + " شمعة | " +
      asset.symbol + " | " + asset.type;

  } catch (error) {
    chartStatus.textContent =
      "بيانات الشارت غير متاحة لهذه الأداة أو الفترة حالياً.";

    console.error(error);
  } finally {
    chartBusy = false;
  }
}

/* تحديث المنصة */

async function loadPlatform() {
  statusEl.textContent = "جارٍ اكتشاف الأسواق وجلب البيانات...";
  refreshBtn.disabled = true;

  try {
    const tradFiAssets = await discoverTradFi();

    assets = [...cryptoAssets,...tradFiAssets];

    renderSymbolOptions();
    renderWatchlist();

    await renderCards();
    await renderTradingSignals();

    statusEl.textContent =
      "تم تحديث البيانات والأدوات المتاحة من Bybit";

    updatedEl.textContent =
      "آخر تحديث: " + new Date().toLocaleTimeString("ar");

    const missingMetals =
      !tradFiAssets.some(x => x.market === "commodities");

    const missingIndex =
      !tradFiAssets.some(x => x.market === "indices");

    const notes = [];

    if (missingMetals) {
      notes.push("لم يتم العثور على أدوات الذهب والفضة في استجابة Bybit.");
    }

    if (missingIndex) {
      notes.push("لم يتم العثور على أداة QQQ المرتبطة بمؤشر Nasdaq 100.");
    }

    if (!notes.length) {
      notes.push("تم اكتشاف الأدوات الإضافية من قائمة Bybit.");
    }

    marketNote.textContent = notes.join(" ");

    await loadChart();

  } catch (error) {
    statusEl.textContent = "تعذر الاتصال ببيانات Bybit";

    marketNote.textContent =
      "تحقق من الاتصال بالإنترنت وحاول التحديث لاحقاً.";

    console.error(error);

  } finally {
    refreshBtn.disabled = false;
  }
}

/* أزرار تصنيف السوق */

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

/* أزرار الفترات الزمنية */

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

symbolSelect.addEventListener("change",loadChart);

document.getElementById("chartRefresh")
  .addEventListener("click",loadChart);

refreshBtn.addEventListener("click",loadPlatform);

/* تشغيل التطبيق */

addNexoraPanels();
initializeChart();
loadPlatform();
loadNexoraNews();

setInterval(loadNexoraNews,60 * 1000);
setInterval(renderTradingSignals,5 * 60 * 1000);
setInterval(loadPlatform,5 * 60 * 1000);
