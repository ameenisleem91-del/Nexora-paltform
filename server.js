
const http = require("http");
const https = require("https");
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

let newsCache = null;
let newsCacheTime = 0;
let newsRequest = null;

const NEWS_URL =
  "https://min-api.cryptocompare.com/data/v2/news/?lang=EN";

function sendJSON(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  });
  res.end(JSON.stringify(data));
}

function fetchNews() {
  if (newsCache && Date.now() - newsCacheTime < 60000) {
    return Promise.resolve(newsCache);
  }

  if (newsRequest) return newsRequest;

  newsRequest = new Promise((resolve, reject) => {
    const request = https.get(NEWS_URL, {
      headers: {
        "User-Agent": "NEXORA-Intelligence/1.0",
        "Accept": "application/json"
      },
      timeout: 12000
    }, response => {
      let body = "";

      response.setEncoding("utf8");

      response.on("data", chunk => {
        body += chunk;

        if (body.length > 5 * 1024 * 1024) {
          request.destroy(new Error("News response too large"));
        }
      });

      response.on("end", () => {
        try {
          if (response.statusCode !== 200) {
            throw new Error("News source HTTP " + response.statusCode);
          }

          const json = JSON.parse(body);

          if (json.Type !== 100 || !Array.isArray(json.Data)) {
            throw new Error("Invalid news response");
          }

          newsCache = {
            Type: 100,
            Data: json.Data.slice(0, 30)
          };

          newsCacheTime = Date.now();

          resolve(newsCache);
        } catch (error) {
          reject(error);
        }
      });
    });

    request.on("timeout", () => {
      request.destroy(new Error("News request timed out"));
    });

    request.on("error", reject);
  });

  return newsRequest.finally(() => {
    newsRequest = null;
  });
}

http.createServer(async (req, res) => {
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

  // واجهة أخبار NEXORA
  if (pathname === "/api/news") {
    if (req.method !== "GET") {
      return sendJSON(res, 405, { error: "Method not allowed" });
    }

    try {
      const news = await fetchNews();
      return sendJSON(res, 200, news);
    } catch (error) {
      console.error("News API error:", error.message);

      if (newsCache) {
        return sendJSON(res, 200, {
          ...newsCache,
          stale: true
        });
      }

      return sendJSON(res, 502, {
        Type: 0,
        Data: [],
        error: "News service temporarily unavailable"
      });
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
    res.writeHead(404, { "Cache-Control": "no-store" });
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

}).listen(PORT, "0.0.0.0", () => {
  console.log(`NEXORA private app listening on ${PORT}`);
});
