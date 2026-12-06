
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const USER = process.env.APP_USERNAME;
const PASS = process.env.APP_PASSWORD;

if (!USER || !PASS) {
  console.error("Missing APP_USERNAME or APP_PASSWORD.");
  process.exit(1);
}

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8"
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

function decodeXML(value) {
  return String(value || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) =>
      String.fromCodePoint(Number(n))
    )
    .replace(/&#x([0-9a-f]+);/gi, (_, n) =>
      String.fromCodePoint(parseInt(n, 16))
    );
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
      if (parsed.protocol === "https:") {
        url = parsed.href;
      }
    } catch {}

    const published = Date.parse(cleanText(rawDate));

    if (!title || !url) return null;

    return {
      title,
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

  if (!xml.includes("<rss") && !xml.includes("<feed")) {
    throw new Error(feed.name + " invalid RSS");
  }

  return parseFeed(xml, feed.name);
}

async function loadNews() {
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
        result.reason.message
      );
    }
  });

  const unique = new Map();

  news.forEach(item => {
    const key = item.url || item.title;
    if (!unique.has(key)) unique.set(key, item);
  });

  return {
    data: [...unique.values()]
      .sort((a, b) => b.published_on - a.published_on)
      .slice(0, 40),
    successfulFeeds: results.filter(
      x => x.status === "fulfilled"
    ).length
  };
}

const server = http.createServer(async (req, res) => {
  const auth = req.headers.authorization || "";
  const encoded = auth.startsWith("Basic ") ? auth.slice(6) : "";

  let decoded = "";

  try {
    decoded = Buffer.from(encoded, "base64").toString("utf8");
  } catch {}

  if (decoded !== `${USER}:${PASS}`) {
    res.writeHead(401, {
      "WWW-Authenticate": 'Basic realm="NEXORA Private", charset="UTF-8"',
      "Cache-Control": "no-store"
    });
    return res.end("Authentication required");
  }

  let pathname = "/";

  try {
    pathname = decodeURIComponent(
      new URL(req.url, "http://localhost").pathname
    );
  } catch {}

  if (pathname === "/api/news" && req.method === "GET") {
    try {
      const result = await loadNews();

      if (!result.successfulFeeds) {
        throw new Error("All news sources unavailable");
      }

      res.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff"
      });

      return res.end(JSON.stringify({
        success: true,
        source: "NEXORA Public RSS",
        sourcesAvailable: result.successfulFeeds,
        updatedAt: new Date().toISOString(),
        data: result.data
      }));

    } catch (error) {
      console.error("NEXORA news error:", error);

      res.writeHead(502, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store"
      });

      return res.end(JSON.stringify({
        success: false,
        message: "News sources temporarily unavailable"
      }));
    }
  }

  if (pathname === "/") pathname = "/index.html";

  const filename = path.basename(pathname);

  const allowed = new Set([
    "index.html",
    "style.css",
    "app.js"
  ]);

  if (!allowed.has(filename)) {
    res.writeHead(404, {
      "Cache-Control": "no-store"
    });
    return res.end("Not found");
  }

  const full = path.join(__dirname, filename);

  fs.readFile(full, (err, data) => {
    if (err) {
      res.writeHead(404);
      return res.end("Not found");
    }

    res.writeHead(200, {
      "Content-Type": types[path.extname(full)] ||
        "application/octet-stream",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "no-referrer"
    });

    res.end(data);
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log("NEXORA server running on port " + PORT);
});
