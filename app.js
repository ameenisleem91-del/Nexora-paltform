
const API = "https://api.bybit.com";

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
    maximumFractionDigits: n < 1 ? 6 : 2
  });
};

async function getResult(path) {
  const response = await fetch(API + path);
  if (!response.ok) throw new Error("HTTP " + response.status);
  const json = await response.json();
  if (json.retCode !== 0) {
    throw new Error(json.retMsg || "Bybit API error");
  }
  return json.result;
}

async function getTickers(category) {
  const result = await getResult(
    "/v5/market/tickers?category=" + category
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
  return {symbol, name, market, category, type};
}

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
      gold.symbol, "Gold — الذهب", "commodities", "linear",
      "TradFi Perpetual"
    ));
  }

  if (silver) {
    found.push(makeAsset(
      silver.symbol, "Silver — الفضة", "commodities", "linear",
      "TradFi Perpetual"
    ));
  }

  let qqqList = await getInstruments("spot", "xstocks");

  if (!qqqList.length) {
    const allSpot = await getInstruments("spot");
    qqqList = allSpot.filter(x =>
      /QQQ/i.test([
        x.symbol, x.baseCoin, x.displayName, x.underlyingTicker
      ].join(" "))
    );
  }

  const qqq = qqqList.find(x =>
    /QQQ/i.test([
      x.symbol, x.baseCoin, x.displayName, x.underlyingTicker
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

  if (!line.length) return {value:0, signal:0};

  return {
    value: line[line.length - 1],
    signal: ema(line, 9)
  };
}

async function analyze(asset) {
  const path =
    "/v5/market/kline?category=" + asset.category +
    "&symbol=" + encodeURIComponent(asset.symbol) +
    "&interval=60&limit=101";

  const result = await getResult(path);
  const raw = result.list || [];
  const candles = raw.slice(1).reverse();

  const closes = candles.map(c => Number(c[4]));
  const highs = candles.map(c => Number(c[2]));
  const lows = candles.map(c => Number(c[3]));

  if (closes.length < 60) {
    throw new Error("بيانات غير كافية للتحليل");
  }

  const price = closes[closes.length - 1];
  const ema20 = ema(closes, 20);
  const ema50 = ema(closes, 50);
  const rsiValue = calculateRSI(closes);
  const macdValue = calculateMACD(closes);

  const resistance = Math.max(...highs.slice(-20));
  const support = Math.min(...lows.slice(-20));

  let score = 50;

  if (price > ema20) score += 10;
  else score -= 10;

  if (price > ema50) score += 10;
  else score -= 10;

  if (rsiValue > 50 && rsiValue < 70) score += 10;
  else if (rsiValue < 30) score += 5;
  else if (rsiValue >= 70) score -= 10;

  if (macdValue.value > macdValue.signal) score += 10;
  else score -= 10;

  score = Math.max(0, Math.min(100, score));

  let outlook = "محايد";
  if (score >= 65) outlook = "إيجابي";
  if (score < 40) outlook = "سلبي";

  return {
    price, ema20, ema50, rsiValue, macdValue,
    support, resistance, score, outlook
  };
}

function visibleAssets() {
  if (activeMarket === "all") return assets;
  return assets.filter(x => x.market === activeMarket);
}

function renderWatchlist() {
  watchlist.innerHTML = assets.map(asset => `
    <tr>
      <td>${asset.name}</td>
      <td>${asset.symbol}</td>
      <td>${asset.type}</td>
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

async function renderCards() {
  const list = visibleAssets();

  if (!list.length) {
    marketEl.innerHTML =
      '<article class="coin"><strong>لا توجد أدوات متاحة في هذا التصنيف حالياً</strong></article>';
    return;
  }

  marketEl.innerHTML = "";

  const results = await Promise.all(list.map(async asset => {
    try {
      const tickers = await getTickers(asset.category);
      const ticker = tickers.find(x => x.symbol === asset.symbol);

      if (!ticker) {
        return {asset, error:"لا توجد بيانات سعر حالياً"};
      }

      let analysis = null;
      try {
        analysis = await analyze(asset);
      } catch (error) {
        console.warn("Analysis unavailable:", asset.symbol, error);
      }

      return {asset, ticker, analysis};
    } catch (error) {
      return {asset, error:"تعذر جلب بيانات الأداة"};
    }
  }));

  marketEl.innerHTML = results.map(item => {
    const asset = item.asset;

    if (item.error) {
      return `
        <article class="coin">
          <small>${asset.name}</small>
          <h3>${asset.symbol}</h3>
          <p>${item.error}</p>
          <p>نوع السوق: ${asset.type}</p>
        </article>`;
    }

    const ticker = item.ticker;
    const price = Number(ticker.lastPrice);
    const change = Number(ticker.price24hPcnt || 0) * 100;
    const a = item.analysis;

    return `
      <article class="coin">
        <small>${asset.name}</small>
        <h3>${asset.symbol}</h3>
        <p><strong>$${fmt(price)}</strong></p>
        <p>تغير 24 ساعة: ${change.toFixed(2)}%</p>
        <p>نوع السوق: ${asset.type}</p>
        ${
          a ? `
            <hr>
            <strong>التحليل الفني — إطار الساعة</strong>
            <p>RSI (14): ${a.rsiValue.toFixed(2)}</p>
            <p>EMA 20: $${fmt(a.ema20)}</p>
            <p>EMA 50: $${fmt(a.ema50)}</p>
            <p>MACD: ${a.macdValue.value.toFixed(5)}</p>
            <p>الدعم التقريبي: $${fmt(a.support)}</p>
            <p>المقاومة التقريبية: $${fmt(a.resistance)}</p>
            <p class="metric">التقييم الفني: ${a.score}/100 — ${a.outlook}</p>
          ` : `<p>التحليل الفني غير متاح حالياً</p>`
        }
        <button type="button" class="open-chart" data-symbol="${asset.symbol}">
          عرض الشارت
        </button>
      </article>`;
  }).join("");

  marketEl.querySelectorAll(".open-chart").forEach(button => {
    button.addEventListener("click", () => {
      selectedSymbol = button.dataset.symbol;
      symbolSelect.value = selectedSymbol;
      loadChart();
      document.querySelector(".chart-panel").scrollIntoView({
        behavior:"smooth", block:"start"
      });
    });
  });
}

function initializeChart() {
  const container = document.getElementById("nexoraChart");

  if (!window.LightweightCharts) {
    chartStatus.textContent = "تعذر تحميل مكتبة الرسم البياني";
    return;
  }

  chart = LightweightCharts.createChart(container, {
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
    rightPriceScale:{borderColor:"rgba(148,163,184,.18)"},
    timeScale:{
      borderColor:"rgba(148,163,184,.18)",
      timeVisible:true,
      secondsVisible:false
    },
    crosshair:{mode:LightweightCharts.CrosshairMode.Normal},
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
      "/v5/market/kline?category=" + asset.category +
      "&symbol=" + encodeURIComponent(asset.symbol) +
      "&interval=" + interval + "&limit=300";

    const result = await getResult(path);
    const raw = result.list || [];

    const data = raw.map(c => ({
      time:Math.floor(Number(c[0]) / 1000),
      open:Number(c[1]),
      high:Number(c[2]),
      low:Number(c[3]),
      close:Number(c[4])
    })).sort((a,b) => a.time - b.time);

    if (!data.length) throw new Error("No chart data");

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

async function loadPlatform() {
  statusEl.textContent = "جارٍ اكتشاف الأسواق وجلب البيانات...";
  refreshBtn.disabled = true;

  try {
    const tradFiAssets = await discoverTradFi();
    assets = [...cryptoAssets, ...tradFiAssets];

    renderSymbolOptions();
    renderWatchlist();
    await renderCards();

    statusEl.textContent =
      "تم تحديث البيانات والأدوات المتاحة من Bybit";

    updatedEl.textContent =
      "آخر تحديث: " + new Date().toLocaleTimeString("ar");

    const missingMetals = !tradFiAssets.some(x => x.market === "commodities");
    const missingIndex = !tradFiAssets.some(x => x.market === "indices");

    const notes = [];
    if (missingMetals) notes.push("لم يتم العثور على أدوات الذهب والفضة في استجابة Bybit.");
    if (missingIndex) notes.push("لم يتم العثور على أداة QQQ المرتبطة بنا Nasdaq 100.");
    if (!notes.length) notes.push("تم اكتشاف الأدوات الإضافية من قائمة Bybit.");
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

document.querySelectorAll("[data-market]").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-market]").forEach(b =>
      b.classList.remove("active")
    );
    button.classList.add("active");
    activeMarket = button.dataset.market;
    renderCards();
  });
});

document.querySelectorAll("[data-interval]").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-interval]").forEach(b =>
      b.classList.remove("active")
    );
    button.classList.add("active");
    interval = button.dataset.interval;
    loadChart();
  });
});

symbolSelect.addEventListener("change", loadChart);
document.getElementById("chartRefresh").addEventListener("click", loadChart);
refreshBtn.addEventListener("click", loadPlatform);

initializeChart();
loadPlatform();
