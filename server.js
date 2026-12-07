
"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = Number(process.env.PORT || 3000);
const HOST = "0.0.0.0";
const ROOT = __dirname;

const USERNAME = process.env.APP_USERNAME;
const PASSWORD = process.env.APP_PASSWORD;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".webp": "image/webp",
  ".txt": "text/plain; charset=utf-8"
};

if (!USERNAME || !PASSWORD || PASSWORD.length < 12) {
  console.error(
    "Configuration error: Set APP_USERNAME and APP_PASSWORD. Password must be at least 12 characters."
  );
  process.exit(1);
}

function safeEqual(a, b) {
  const first = Buffer.from(String(a));
  const second = Buffer.from(String(b));

  if (first.length !== second.length) return false;

  return crypto.timingSafeEqual(first, second);
}

function unauthorized(res) {
  res.writeHead(401, {
    "Content-Type": "text/plain; charset=utf-8",
    "WWW-Authenticate": 'Basic realm="NEXORA Private Platform"',
    "Cache-Control": "no-store"
  });

  res.end("Authentication required");
}

function isAuthenticated(req) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Basic ")) {
    return false;
  }

  try {
    const decoded = Buffer.from(
      header.slice(6),
      "base64"
    ).toString("utf8");

    const separator = decoded.indexOf(":");

    if (separator < 0) return false;

    const username = decoded.slice(0, separator);
    const password = decoded.slice(separator + 1);

    return (
      safeEqual(username, USERNAME) &&
      safeEqual(password, PASSWORD)
    );
  } catch {
    return false;
  }
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  });

  res.end(JSON.stringify(data));
}

function serveStatic(req, res) {
  let pathname;

  try {
    pathname = decodeURIComponent(
      new URL(req.url, `http://${req.headers.host || "localhost"}`).pathname
    );
  } catch {
    res.writeHead(400);
    return res.end("Bad Request");
  }

  if (pathname === "/") {
    pathname = "/index.html";
  }

  const requestedPath = path.normalize(
    path.join(ROOT, pathname)
  );

  if (
    !requestedPath.startsWith(ROOT + path.sep) &&
    requestedPath !== path.join(ROOT, "index.html")
  ) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.stat(requestedPath, (error, stats) => {
    if (error || !stats.isFile()) {
      res.writeHead(404, {
        "Content-Type": "text/plain; charset=utf-8"
      });

      return res.end("Not Found");
    }

    const extension = path.extname(requestedPath).toLowerCase();
    const contentType =
      MIME_TYPES[extension] || "application/octet-stream";

    res.writeHead(200, {
      "Content-Type": contentType,
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Cache-Control": extension === ".html"
        ? "no-cache"
        : "public, max-age=3600"
    });

    fs.createReadStream(requestedPath).pipe(res);
  });
}

const server = http.createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, {
      "Content-Type": "text/plain; charset=utf-8",
      "Allow": "GET, HEAD"
    });

    return res.end("Method Not Allowed");
  }

  if (!isAuthenticated(req)) {
    return unauthorized(res);
  }

  if (req.url === "/api/health") {
    return sendJson(res, 200, {
      status: "ok",
      platform: "NEXORA Technologies",
      mode: "private",
      marketData: "Bybit Public Spot",
      automatedTrading: false,
      withdrawals: false
    });
  }

  if (req.url === "/api/news") {
    return sendJson(res, 200, {
      status: "unavailable",
      message: "News provider is not configured."
    });
  }

  if (req.url === "/api/nexora") {
    return sendJson(res, 200, {
      token: "NXR",
      status: "coming_soon",
      price: null,
      message: "NXR data is not available yet."
    });
  }

  if (req.url === "/api/translate") {
    return sendJson(res, 501, {
      status: "not_implemented",
      message: "Use the built-in Arabic and English interface."
    });
  }

  return serveStatic(req, res);
});

server.listen(PORT, HOST, () => {
  console.log(`NEXORA Private Platform running on port ${PORT}`);
});
