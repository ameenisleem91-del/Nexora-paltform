
"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 3000;
const USER = process.env.APP_USERNAME;
const PASS = process.env.APP_PASSWORD;

if (!USER || !PASS) {
  console.error("Missing APP_USERNAME or APP_PASSWORD.");
  process.exit(1);
}

if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  console.error("Invalid PORT.");
  process.exit(1);
}

const ROOT = __dirname;

const FILES = {
  "/": {
    file: "index.html",
    type: "text/html; charset=utf-8"
  },
  "/index.html": {
    file: "index.html",
    type: "text/html; charset=utf-8"
  },
  "/style.css": {
    file: "style.css",
    type: "text/css; charset=utf-8"
  },
  "/app.js": {
    file: "app.js",
    type: "application/javascript; charset=utf-8"
  }
};

const NEWS_FEEDS = [
  {
    name: "CoinDesk",
    url: "https://www.coindesk.com/arc/outboundfeeds/rss/?outputType=xml"
  },
  {
    name: "Cointelegraph",
    url: "https://cointelegraph.com/rss"
  },
  {
    name: "The Block",
    url: "https://www.theblock.co/rss.xml"
  }
];

const translationCache = new Map();

let newsCache = {
  data: [],
  updatedAt: null,
  sourcesAvailable: 0
};

let newsRefreshPromise = null;

const NEWS_CACHE_MS = 60000;
const MAX_NEWS_ITEMS = 40;
const MAX_TRANSLATIONS = 1000;

function decodeXML(value) {
  return String(value || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => {
      const code = Number(n);
      return code >= 0 && code <= 1114111
        ? String.fromCodePoint(code)
        : "";
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => {
      const code = parseInt(n, 16);
      return code >= 0 && code <= 1114111
        ? String.fromCodePoint(code)
        : "";
    });
}

function cleanText(value) {
  return decodeXML(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getTag(xml, tag) {
  const regex = new RegExp(
    "<(?:[a-z0-9_-]+:)?" + tag +
    "\\b[^>]*>([\\s\\S]*?)<\\/(?:[a-z0-9_-]+:)?" +
    tag + "\\s*>",
    "i"
  );

  const match = xml.match(regex);
  return match ? match[1].trim() : "";
}

function parseFeed(xml, source) {
  const items = xml.match(/<item\b[^>]*>[\s\S]*?<\/item>/gi) || [];

  return items.map(item => {
    const title = cleanText(getTag(item, "title"));

    const description = cleanText(
      getTag(item, "description") ||
      getTag(item, "encoded")
    );

    const rawLink = cleanText(getTag(item, "link"));

    const rawDate =
      getTag(item, "pubDate") ||
      getTag(item, "date");

    let url = "";

    try {
      const parsed = new URL(rawLink);

      if (
        parsed.protocol === "https:" &&
        parsed.hostname &&
        !parsed.username &&
        !parsed.password
      ) {
        url = parsed.href;
      }
    } catch {}

    const published = Date.parse(cleanText(rawDate));

    if (!title || !url) return null;

    return {
      title: title.slice(0, 350),
      description: description.slice(0, 400),
      source,
      url,
      published_on: Number.isFinite(published)
        ? Math.floor(published / 1000)
        : 0
    };
  }).filter(Boolean);
}

async function getNewsFeed(feed) {
  const response = await fetch(feed.url, {
    headers: {
      "Accept": "application/rss+xml, application/xml, text/xml",
      "User-Agent": "Mozilla/5.0 NEXORA-News/1.0"
    },
    signal: AbortSignal.timeout(12000)
  });

  if (!response.ok) {
    throw new Error(feed.name + " HTTP " + response.status);
  }

  const xml = await response.text();

  if (
    !xml.includes("<rss") &&
    !xml.includes("<feed")
  ) {
    throw new Error(feed.name + " invalid RSS");
  }

  return parseFeed(xml, feed.name);
}

async function refreshNews() {
  const results = await Promise.allSettled(
    NEWS_FEEDS.map(getNewsFeed)
  );

  const news = [];

  results.forEach((result, index) => {
    if (result.status === "fulfilled") {
      news.push(...result.value);
    } else {
      console.error(
        NEWS_FEEDS[index].name,
        result.reason?.message || "Feed unavailable"
      );
    }
  });

  const unique = new Map();

  news.forEach(item => {
    const key = item.url || item.title;
    if (!unique.has(key)) {
      unique.set(key, item);
    }
  });

  const data = [...unique.values()]
    .sort((a, b) => b.published_on - a.published_on)
    .slice(0, MAX_NEWS_ITEMS);

  const successfulFeeds = results.filter(
    result => result.status === "fulfilled"
  ).length;

  if (successfulFeeds > 0) {
    newsCache = {
      data,
      updatedAt: new Date().toISOString(),
      sourcesAvailable: successfulFeeds
    };
  }

  return {
    ...newsCache,
    successfulFeeds
  };
}

async function loadNews() {
  if (
    newsCache.updatedAt &&
    Date.now() - Date.parse(newsCache.updatedAt) < NEWS_CACHE_MS
  ) {
    return newsCache;
  }

  if (newsRefreshPromise) {
    return newsRefreshPromise;
  }

  newsRefreshPromise = refreshNews();

  try {
    return await newsRefreshPromise;
  } finally {
    newsRefreshPromise = null;
  }
}

/* =========================================
   TRANSLATION
========================================= */

function decodeTranslation(value) {
  return String(value || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

async function translateText(text, from, to) {
  const original = String(text || "").trim();

  if (!original || from === to) return original;

  if (original.length > 450) {
    throw new Error("Text too long");
  }

  const cacheKey = from + ":" + to + ":" + original;

  if (translationCache.has(cacheKey)) {
    return translationCache.get(cacheKey);
  }

  const params = new URLSearchParams({
    q: original,
    langpair: from + "|" + to
  });

  const response = await fetch(
    "https://api.mymemory.translated.net/get?" + params.toString(),
    {
      headers: {
        "Accept": "application/json",
        "User-Agent": "NEXORA-Translation/1.0"
      },
      signal: AbortSignal.timeout(10000)
    }
  );

  if (!response.ok) {
    throw new Error("Translation HTTP " + response.status);
  }

  const result = await response.json();

  const translated =
    result.responseData &&
    result.responseData.translatedText;

  if (
    !translated ||
    result.responseStatus !== 200
  ) {
    throw new Error("Translation unavailable");
  }

  const finalText = decodeTranslation(translated);

  if (translationCache.size >= MAX_TRANSLATIONS) {
    const firstKey = translationCache.keys().next().value;
    translationCache.delete(firstKey);
  }

  translationCache.set(cacheKey, finalText);

  return finalText;
}

async function translateTexts(texts, from, to) {
  const output = [];

  for (const text of texts) {
    try {
      output.push(await translateText(text, from, to));
    } catch (error) {
      console.error("Translation error:", error.message);
      output.push(String(text || ""));
    }
  }

  return output;
}

/* =========================================
   REQUEST HELPERS
========================================= */

function readRequestBody(req, maxBytes = 25000) {
  return new Promise((resolve, reject) => {
    let body = "";
    let size = 0;
    let settled = false;

    req.on("data", chunk => {
      if (settled) return;

      size += chunk.length;

      if (size > maxBytes) {
        settled = true;
        reject(new Error("Request too large"));
        return;
      }

      body += chunk.toString("utf8");
    });

    req.on("end", () => {
      if (settled) return;

      try {
        resolve(JSON.parse(body || "{}"));
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });

    req.on("error", error => {
      if (!settled) reject(error);
    });
  });
}

function sendJSON(res, status, data) {
  if (res.destroyed || res.writableEnded) return;

  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  });

  res.end(JSON.stringify(data));
}

function authenticate(req) {
  const auth = req.headers.authorization || "";

  if (!auth.startsWith("Basic ")) return false;

  try {
    const encoded = auth.slice(6);
    const decoded = Buffer.from(encoded, "base64").toString("utf8");

    const separator = decoded.indexOf(":");

    if (separator < 0) return false;

    const username = decoded.slice(0, separator);
    const password = decoded.slice(separator + 1);

    return username === USER && password === PASS;
  } catch {
    return false;
  }
}

function sendUnauthorized(res) {
  res.writeHead(401, {
    "WWW-Authenticate": 'Basic realm="NEXORA Private", charset="UTF-8"',
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  });

  res.end("Authentication required");
}

/* =========================================
   API ROUTES
========================================= */

async function handleNews(res) {
  try {
    const result = await loadNews();

    if (!result.sourcesAvailable) {
      throw new Error("All news sources unavailable");
    }

    return sendJSON(res, 200, {
      success: true,
      source: "NEXORA Public RSS",
      sourcesAvailable: result.sourcesAvailable,
      updatedAt: result.updatedAt,
      data: result.data
    });
  } catch (error) {
    console.error("NEXORA news error:", error.message);

    return sendJSON(res, 502, {
      success: false,
      message: "News sources temporarily unavailable",
      data: newsCache.data
    });
  }
}

async function handleTranslation(req, res) {
  try {
    const body = await readRequestBody(req);

    const texts = body.texts;
    const from = body.from;
    const to = body.to;

    if (
      !Array.isArray(texts) ||
      texts.length > 20 ||
      !["en", "ar"].includes(from) ||
      !["en", "ar"].includes(to) ||
      texts.some(
        value =>
          typeof value !== "string" ||
          value.length > 450
      )
    ) {
      return sendJSON(res, 400, {
        success: false,
        message: "Invalid translation request"
      });
    }

    const translated = await translateTexts(texts, from, to);

    return sendJSON(res, 200, {
      success: true,
      from,
      to,
      data: translated
    });
  } catch (error) {
    console.error("NEXORA translation error:", error.message);

    return sendJSON(res, 502, {
      success: false,
      message: "Translation service temporarily unavailable"
    });
  }
}

/* =========================================
   SERVER
========================================= */

const server = http.createServer(async (req, res) => {
  if (!authenticate(req)) {
    return sendUnauthorized(res);
  }

  let pathname;

  try {
    pathname = new URL(
      req.url,
      "http://localhost"
    ).pathname;
  } catch {
    return sendJSON(res, 400, {
      success: false,
      message: "Invalid URL"
    });
  }

  if (pathname === "/api/news") {
    if (req.method !== "GET") {
      return sendJSON(res, 405, {
        success: false,
        message: "Method not allowed"
      });
    }

    return handleNews(res);
  }

  if (pathname === "/api/translate") {
    if (req.method !== "POST") {
      return sendJSON(res, 405, {
        success: false,
        message: "Method not allowed"
      });
    }

    return handleTranslation(req, res);
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    return sendJSON(res, 405, {
      success: false,
      message: "Method not allowed"
    });
  }

  const file = FILES[pathname];

  if (!file) {
    res.writeHead(404, {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff"
    });

    return res.end("Not found");
  }

  const fullPath = path.join(ROOT, file.file);

  fs.readFile(fullPath, (error, data) => {
    if (error) {
      console.error("NEXORA file error:", error.message);

      res.writeHead(404, {
        "Cache-Control": "no-store"
      });

      return res.end("Not found");
    }

    res.writeHead(200, {
      "Content-Type": file.type,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "no-referrer",
      "Content-Security-Policy":
        "default-src 'self' https: data:; " +
        "script-src 'self' https://unpkg.com; " +
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
        "font-src 'self' https://fonts.gstatic.com data:; " +
        "img-src 'self' https: data:; " +
        "connect-src 'self' https://api.bybit.com https://api.mymemory.translated.net; " +
        "object-src 'none'; " +
        "base-uri 'self'; " +
        "frame-ancestors 'none'"
    });

    if (req.method === "HEAD") {
      return res.end();
    }

    res.end(data);
  });
});

server.requestTimeout = 20000;
server.headersTimeout = 25000;
server.keepAliveTimeout = 5000;

server.listen(PORT, "0.0.0.0", () => {
  console.log("NEXORA Technologies server running on port " + PORT);
});

server.on("error", error => {
  console.error("NEXORA server error:", error);
  process.exit(1);
});
