
"use strict";

/* =========================================================
   NEXORA TECHNOLOGIES
   Private Global Market Intelligence Platform
   Owner: Ameen Sleem

   Server:
   - Private authentication
   - Static file delivery
   - Investing.com RSS integration
   - News caching
   - Health endpoint
   - No automated trading
   - No withdrawals
========================================================= */

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const CONFIG = {
  PORT: Number(process.env.PORT) || 3000,

  ROOT: __dirname,

  USERNAME: process.env.APP_USERNAME || "",
  PASSWORD: process.env.APP_PASSWORD || "",

  // Add an official RSS feed URL supplied by Investing.com.
  INVESTING_RSS_URL:
    process.env.INVESTING_RSS_URL || "",

  NEWS_CACHE_MS: 5 * 60 * 1000,
  NEWS_TIMEOUT_MS: 12000,

  MAX_NEWS_ITEMS: 40,
  MAX_RSS_BYTES: 2 * 1024 * 1024
};

/* =========================================================
   MIME TYPES
========================================================= */

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8"
};

/* =========================================================
   STATE
========================================================= */

let newsCache = {
  data: [],
  updatedAt: 0,
  error: null
};

let newsLoading = null;

/* =========================================================
   SECURITY CONFIGURATION
========================================================= */

if (!CONFIG.USERNAME || !CONFIG.PASSWORD) {
  console.error(
    "[NEXORA] Missing APP_USERNAME or APP_PASSWORD."
  );

  process.exit(1);
}

if (CONFIG.PASSWORD.length < 12) {
  console.error(
    "[NEXORA] APP_PASSWORD must contain at least 12 characters."
  );

  process.exit(1);
}

/* =========================================================
   RESPONSE HELPERS
========================================================= */

function sendJSON(res, statusCode, payload) {
  const body = JSON.stringify(payload);

  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  });

  res.end(body);
}

function sendText(res, statusCode, message) {
  res.writeHead(statusCode, {
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  });

  res.end(message);
}

/* =========================================================
   AUTHENTICATION
========================================================= */

function safeCompare(a, b) {
  const first = Buffer.from(String(a));
  const second = Buffer.from(String(b));

  if (first.length !== second.length) {
    return false;
  }

  return crypto.timingSafeEqual(first, second);
}

function authenticate(req, res) {
  const authorization = req.headers.authorization || "";

  if (!authorization.startsWith("Basic ")) {
    requestAuthentication(res);
    return false;
  }

  let decoded;

  try {
    decoded = Buffer.from(
      authorization.slice(6),
      "base64"
    ).toString("utf8");
  } catch {
    requestAuthentication(res);
    return false;
  }

  const separator = decoded.indexOf(":");

  if (separator < 0) {
    requestAuthentication(res);
    return false;
  }

  const username = decoded.slice(0, separator);
  const password = decoded.slice(separator + 1);

  const valid =
    safeCompare(username, CONFIG.USERNAME) &&
    safeCompare(password, CONFIG.PASSWORD);

  if (!valid) {
    requestAuthentication(res);
    return false;
  }

  return true;
}

function requestAuthentication(res) {
  res.writeHead(401, {
    "WWW-Authenticate": 'Basic realm="NEXORA Private Platform"',
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "no-store"
  });

  res.end("Authentication required.");
}

/* =========================================================
   INPUT AND XML UTILITIES
========================================================= */

function decodeXML(value) {
  return String(value || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) =>
      String.fromCodePoint(Number(code))
    )
    .replace(/&#x([0-9a-f]+);/gi, (_, code) =>
      String.fromCodePoint(parseInt(code, 16))
    )
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function getXMLTag(block, tagName) {
  const escaped = tagName.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );

  const expression = new RegExp(
    `<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escaped}\\s*>`,
    "i"
  );

  const match = block.match(expression);

  return match ? decodeXML(match[1]) : "";
}

function getXMLLink(block) {
  const atomLink = block.match(
    /<link\b[^>]*href=["']([^"']+)["'][^>]*\/?>/i
  );

  if (atomLink) {
    return decodeXML(atomLink[1]);
  }

  return getXMLTag(block, "link");
}

function safeExternalURL(value) {
  try {
    const url = new URL(value);

    if (
      url.protocol !== "https:" &&
      url.protocol !== "http:"
    ) {
      return "";
    }

    return url.toString();

  } catch {
    return "";
  }
}

/* =========================================================
   NEWS CATEGORY DETECTION
========================================================= */

function classifyNews(title, description) {
  const text = `${title} ${description}`.toLowerCase();

  const keywords = {
    crypto: [
      "bitcoin",
      "ethereum",
      "crypto",
      "cryptocurrency",
      "blockchain",
      "btc",
      "eth",
      "binance",
      "cryptocurrencies"
    ],

    forex: [
      "forex",
      "currency",
      "currencies",
      "exchange rate",
      "dollar",
      "euro",
      "yen",
      "pound sterling"
    ],

    commodities: [
      "gold",
      "silver",
      "oil",
      "crude",
      "commodities",
      "natural gas",
      "copper",
      "platinum"
    ],

    stocks: [
      "stock",
      "stocks",
      "shares",
      "nasdaq",
      "s&p 500",
      "dow jones",
      "equities",
      "earnings",
      "wall street"
    ]
  };

  for (const [category, terms] of Object.entries(keywords)) {
    if (terms.some(term => text.includes(term))) {
      return category;
    }
  }

  return "economy";
}

/* =========================================================
   INVESTING.COM RSS CONFIGURATION
========================================================= */

function getInvestingFeedURL() {
  if (!CONFIG.INVESTING_RSS_URL) {
    return null;
  }

  try {
    const url = new URL(CONFIG.INVESTING_RSS_URL);

    const hostname = url.hostname.toLowerCase();

    const isInvestingDomain =
      hostname === "investing.com" ||
      hostname.endsWith(".investing.com");

    if (
      url.protocol !== "https:" ||
      !isInvestingDomain
    ) {
      throw new Error(
        "RSS URL must use HTTPS and an Investing.com domain."
      );
    }

    return url.toString();

  } catch (error) {
    throw new Error(
      `Invalid Investing RSS configuration: ${error.message}`
    );
  }
}

/* =========================================================
   RSS FETCH
========================================================= */

async function fetchRSS() {
  const feedURL = getInvestingFeedURL();

  if (!feedURL) {
    throw new Error(
      "Investing.com RSS feed URL has not been configured."
    );
  }

  const controller = new AbortController();

  const timeout = setTimeout(
    () => controller.abort(),
    CONFIG.NEWS_TIMEOUT_MS
  );

  try {
    const response = await fetch(feedURL, {
      method: "GET",
      redirect: "error",
      signal: controller.signal,
      headers: {
        "Accept": "application/rss+xml, application/xml, text/xml",
        "User-Agent": "NEXORA-Private-Platform/1.0"
      }
    });

    if (!response.ok) {
      throw new Error(
        `Investing RSS returned HTTP ${response.status}`
      );
    }

    const contentLength = Number(
      response.headers.get("content-length") || 0
    );

    if (
      contentLength > CONFIG.MAX_RSS_BYTES
    ) {
      throw new Error("RSS response exceeds size limit.");
    }

    const reader = response.body.getReader();

    const chunks = [];
    let totalBytes = 0;

    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      totalBytes += value.byteLength;

      if (totalBytes > CONFIG.MAX_RSS_BYTES) {
        await reader.cancel();
        throw new Error("RSS response exceeds size limit.");
      }

      chunks.push(value);
    }

    const combined = new Uint8Array(totalBytes);

    let offset = 0;

    for (const chunk of chunks) {
      combined.set(chunk, offset);
      offset += chunk.byteLength;
    }

    return new TextDecoder("utf-8").decode(combined);

  } finally {
    clearTimeout(timeout);
  }
}

/* =========================================================
   RSS PARSER
========================================================= */

function parseRSS(xml) {
  if (
    typeof xml !== "string" ||
    !xml.trim()
  ) {
    throw new Error("Empty RSS response.");
  }

  const items = [];

  const rssBlocks = xml.match(
    /<item(?:\s[^>]*)?>[\s\S]*?<\/item\s*>/gi
  ) || [];

  const atomBlocks = xml.match(
    /<entry(?:\s[^>]*)?>[\s\S]*?<\/entry\s*>/gi
  ) || [];

  const blocks = rssBlocks.length
    ? rssBlocks
    : atomBlocks;

  for (const block of blocks.slice(0, CONFIG.MAX_NEWS_ITEMS)) {
    const title = getXMLTag(block, "title");

    const description =
      getXMLTag(block, "description") ||
      getXMLTag(block, "summary") ||
      getXMLTag(block, "content");

    const link = safeExternalURL(getXMLLink(block));

    const publishedAt =
      getXMLTag(block, "pubDate") ||
      getXMLTag(block, "published") ||
      getXMLTag(block, "updated");

    if (!title || !link) continue;

    const category = classifyNews(
      title,
      description
    );

    items.push({
      title,
      url: link,
      description: description.slice(0, 500),
      publishedAt,
      category,
      source: "Investing.com"
    });
  }

  return items;
}

/* =========================================================
   NEWS CACHE
========================================================= */

async function getNews() {
  const now = Date.now();

  const cacheIsValid =
    newsCache.updatedAt > 0 &&
    now - newsCache.updatedAt < CONFIG.NEWS_CACHE_MS;

  if (cacheIsValid) {
    return newsCache.data;
  }

  if (newsLoading) {
    return newsLoading;
  }

  newsLoading = (async () => {
    try {
      const xml = await fetchRSS();
      const data = parseRSS(xml);

      newsCache = {
        data,
        updatedAt: Date.now(),
        error: null
      };

      console.log(
        `[NEXORA] News updated: ${data.length} items`
      );

      return data;

    } catch (error) {
      newsCache.error = error.message;

      console.error(
        "[NEXORA] News provider error:",
        error.message
      );

      if (newsCache.data.length > 0) {
        return newsCache.data;
      }

      throw error;

    } finally {
      newsLoading = null;
    }
  })();

  return newsLoading;
}

/* =========================================================
   NEWS API
========================================================= */

async function handleNews(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return sendJSON(res, 405, {
      status: "error",
      message: "Method not allowed."
    });
  }

  try {
    const data = await getNews();

    return sendJSON(res, 200, {
      status: "ok",
      provider: "Investing.com",
      updatedAt: newsCache.updatedAt,
      cached: Date.now() - newsCache.updatedAt <
        CONFIG.NEWS_CACHE_MS,
      data
    });

  } catch (error) {
    return sendJSON(res, 503, {
      status: "unavailable",
      provider: "Investing.com",
      message: error.message,
      data: []
    });
  }
}

/* =========================================================
   HEALTH API
========================================================= */

function handleHealth(res) {
  return sendJSON(res, 200, {
    status: "ok",
    platform: "NEXORA TECHNOLOGIES",
    edition: "Private",
    owner: "Ameen Sleem",
    marketProvider: "Bybit Public Spot",
    newsProvider: "Investing.com RSS",
    newsConfigured: Boolean(CONFIG.INVESTING_RSS_URL),
    timestamp: new Date().toISOString()
  });
}

/* =========================================================
   STATIC FILE SERVER
========================================================= */

function serveStatic(req, res, pathname) {
  const routes = {
    "/": "index.html",
    "/index.html": "index.html",
    "/style.css": "style.css",
    "/app.js": "app.js"
  };

  const relativePath =
    routes[pathname] ||
    pathname.replace(/^\/+/, "");

  const filePath = path.resolve(
    CONFIG.ROOT,
    relativePath
  );

  const rootPath = path.resolve(CONFIG.ROOT);

  if (
    filePath !== rootPath &&
    !filePath.startsWith(rootPath + path.sep)
  ) {
    return sendText(res, 403, "Forbidden");
  }

  fs.stat(filePath, (statError, stats) => {
    if (
      statError ||
      !stats.isFile()
    ) {
      return sendText(res, 404, "Not Found");
    }

    const extension = path.extname(filePath).toLowerCase();

    const contentType =
      MIME_TYPES[extension] ||
      "application/octet-stream";

    res.writeHead(200, {
      "Content-Type": contentType,
      "Content-Length": stats.size,
      "Cache-Control":
        extension === ".html"
          ? "no-store"
          : "public, max-age=300",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "X-Frame-Options": "SAMEORIGIN"
    });

    if (req.method === "HEAD") {
      return res.end();
    }

    const stream = fs.createReadStream(filePath);

    stream.on("error", error => {
      console.error("[NEXORA] File stream error:", error);
      if (!res.headersSent) {
        sendText(res, 500, "Internal Server Error");
      } else {
        res.destroy();
      }
    });

    stream.pipe(res);
  });
}

/* =========================================================
   MAIN SERVER
========================================================= */

const server = http.createServer(async (req, res) => {
  let parsedURL;

  try {
    parsedURL = new URL(
      req.url,
      `http://${req.headers.host || "localhost"}`
    );
  } catch {
    return sendText(res, 400, "Bad Request");
  }

  const pathname = decodeURIComponent(
    parsedURL.pathname
  );

  if (
    req.method !== "GET" &&
    req.method !== "HEAD"
  ) {
    res.setHeader("Allow", "GET, HEAD");
    return sendText(res, 405, "Method Not Allowed");
  }

  if (!authenticate(req, res)) {
    return;
  }

  if (pathname === "/api/health") {
    return handleHealth(res);
  }

  if (pathname === "/api/news") {
    if (req.method === "HEAD") {
      res.writeHead(200, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store"
      });
      return res.end();
    }

    return handleNews(req, res);
  }

  if (pathname === "/api/nexora") {
    return sendJSON(res, 200, {
      status: "ok",
      platform: "NEXORA TECHNOLOGIES",
      owner: "Ameen Sleem",
      version: "1.0.0",
      edition: "Private"
    });
  }

  return serveStatic(req, res, pathname);
});

/* =========================================================
   SERVER START
========================================================= */

server.listen(CONFIG.PORT, "0.0.0.0", () => {
  console.log("----------------------------------------");
  console.log(" NEXORA TECHNOLOGIES");
  console.log(" Private Intelligence Platform");
  console.log("----------------------------------------");
  console.log(` Server running on port ${CONFIG.PORT}`);
  console.log(" Owner: Ameen Sleem");
  console.log(" Market: Bybit Public Spot");
  console.log(" News: Investing.com RSS");
  console.log(
    ` RSS configured: ${Boolean(CONFIG.INVESTING_RSS_URL)}`
  );
  console.log("----------------------------------------");
});

server.on("error", error => {
  console.error("[NEXORA] Server error:", error);
  process.exit(1);
});

process.on("SIGTERM", () => {
  console.log("[NEXORA] Shutting down...");
  server.close(() => process.exit(0));
});

process.on("SIGINT", () => {
  console.log("[NEXORA] Shutting down...");
  server.close(() => process.exit(0));
});
