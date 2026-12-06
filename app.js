
const symbols = ["BTCUSDT", "ETHUSDT", "SOLUSDT"];

const market = document.getElementById("market");
const statusEl = document.getElementById("status");
const updated = document.getElementById("updated");
const refresh = document.getElementById("refresh");

const fmt = n => Number(n).toLocaleString("en-US", {
  maximumFractionDigits: n < 1 ? 5 : 2
});

async function getJSON(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error("HTTP " + r.status);
  const j = await r.json();
  if (j.retCode !== 0) throw new Error(j.retMsg || "API error");
  return j.result.list;
}

function ema(values, period) {
  const k = 2 / (period + 1);
  let result = values[0];
  for (let i = 1; i < values.length; i++) {
    result = values[i] * k + result * (1 - k);
  }
  return result;
}

function rsi(values) {
  let gains = 0, losses = 0;
  for (let i = values.length - 14; i < values.length; i++) {
    const change = values[i] - values[i - 1];
    if (change > 0) gains += change;
    else losses -= change;
  }
  if (losses === 0) return 100;
  return 100 - 100 / (1 + gains / losses);
}

function macd(values) {
  const line = [];
  for (let i = 25; i < values.length; i++) {
    const slice = values.slice(0, i + 1);
    line.push(ema(slice, 12) - ema(slice, 26));
  }
  const signal = ema(line, 9);
  return {
    value: line[line.length - 1],
    signal
  };
}

async function analyze(symbol) {
  const url =
    "https://api.bybit.com/v5/market/kline?category=spot&symbol=" +
    symbol + "&interval=60&limit=101";

  const raw = await getJSON(url);

  // استبعاد الشمعة الحالية غير المكتملة
  const candles = raw.slice(1).reverse();

  const closes = candles.map(c => Number(c[4]));
  const highs = candles.map(c => Number(c[2]));
  const lows = candles.map(c => Number(c[3]));

  if (closes.length < 60) throw new Error("بيانات غير كافية");

  const price = closes[closes.length - 1];
  const ema20 = ema(closes, 20);
  const ema50 = ema(closes, 50);
  const rsiValue = rsi(closes);
  const macdValue = macd(closes);

  const recentHighs = highs.slice(-20);
  const recentLows = lows.slice(-20);
  const resistance = Math.max(...recentHighs);
  const support = Math.min(...recentLows);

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
    price, ema20, ema50, rsiValue,
    macdValue, support, resistance, score, outlook
  };
}

async function load() {
  statusEl.textContent = "جارٍ جلب البيانات والتحليل...";
  refresh.disabled = true;

  try {
    const tickers = await getJSON(
      "https://api.bybit.com/v5/market/tickers?category=spot"
    );

    const rows = tickers.filter(x => symbols.includes(x.symbol));

    const cards = await Promise.all(symbols.map(async symbol => {
      const ticker = rows.find(x => x.symbol === symbol);

      if (!ticker) {
        return `<article class="coin"><strong>${symbol}</strong><p>البيانات غير متاحة</p></article>`;
      }

      const price = Number(ticker.lastPrice);
      const change = Number(ticker.price24hPcnt) * 100;

      try {
        const a = await analyze(symbol);

        return `
          <article class="coin" style="margin-bottom:14px;padding:16px">
            <small>${symbol.replace("USDT", "")} / USDT — Bybit Spot</small>
            <h2>$${fmt(price)}</h2>
            <p>تغير 24 ساعة: ${change.toFixed(2)}%</p>
            <hr>
            <strong>التحليل الفني — إطار الساعة</strong>
            <p>RSI (14): ${a.rsiValue.toFixed(2)}</p>
            <p>EMA 20: $${fmt(a.ema20)}</p>
            <p>EMA 50: $${fmt(a.ema50)}</p>
            <p>MACD: ${a.macdValue.value.toFixed(5)}</p>
            <p>خط الإشارة: ${a.macdValue.signal.toFixed(5)}</p>
            <p>الدعم التقريبي: $${fmt(a.support)}</p>
            <p>المقاومة التقريبية: $${fmt(a.resistance)}</p>
            <hr>
            <strong>التقييم الفني: ${a.score}/100</strong>
            <p>الاتجاه: ${a.outlook}</p>
          </article>`;
      } catch (e) {
        return `
          <article class="coin" style="margin-bottom:14px;padding:16px">
            <strong>${symbol} — $${fmt(price)}</strong>
            <p>تغير 24 ساعة: ${change.toFixed(2)}%</p>
            <p>تعذر إكمال التحليل الفني لهذه العملة</p>
          </article>`;
      }
    }));

    market.innerHTML = cards.join("");
    statusEl.textContent = "تم تحديث بيانات السوق والتحليل";
    updated.textContent =
      "آخر تحديث: " + new Date().toLocaleTimeString("ar");

  } catch (e) {
    statusEl.textContent = "تعذر الاتصال — حاول التحديث لاحقاً";
    console.error(e);
  } finally {
    refresh.disabled = false;
  }
}

refresh.addEventListener("click", load);
load();
