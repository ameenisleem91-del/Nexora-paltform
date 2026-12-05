const symbols=["BTCUSDT","ETHUSDT","SOLUSDT"];
const market=document.getElementById("market"),statusEl=document.getElementById("status"),updated=document.getElementById("updated");
const fmt=n=>Number(n).toLocaleString("en-US",{maximumFractionDigits: n<1?5:2});
async function load(){statusEl.textContent="جارٍ جلب البيانات...";try{
 const url="https://api.bybit.com/v5/market/tickers?category=spot";
 const r=await fetch(url);if(!r.ok)throw new Error("HTTP "+r.status);
 const j=await r.json();if(j.retCode!==0)throw new Error(j.retMsg||"API error");
 const rows=j.result.list.filter(x=>symbols.includes(x.symbol));
 market.innerHTML= symbols.map(s=>{const x=rows.find(z=>z.symbol===s);return `<article class="coin"><small>${s.slice(0,-4)} / USDT</small><strong>${x?"$"+fmt(x.lastPrice):"غير متاح"}</strong><em>${x?"تغير 24 ساعة: "+(Number(x.price24hPcnt)*100).toFixed(2)+"%":"لم تصل بيانات لهذا الزوج"}</em></article>`}).join("");
 statusEl.textContent="تم جلب البيانات العامة";updated.textContent="آخر تحديث: "+new Date().toLocaleTimeString("ar");
 }catch(e){statusEl.textContent="تعذر الاتصال — جرّب التحديث لاحقاً";console.error(e)}}
document.getElementById("refresh").addEventListener("click",load);load();