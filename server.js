const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const USER = process.env.APP_USERNAME;
const PASS = process.env.APP_PASSWORD;

if (!USER || !PASS) {
  console.error("Missing APP_USERNAME or APP_PASSWORD environment variables.");
  process.exit(1);
}

const types = {".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"application/javascript; charset=utf-8",".json":"application/json; charset=utf-8"};

http.createServer((req,res) => {
  const auth = req.headers.authorization || "";
  const encoded = auth.startsWith("Basic ") ? auth.slice(6) : "";
  let decoded = "";
  try { decoded = Buffer.from(encoded, "base64").toString("utf8"); } catch {}
  if (decoded !== `${USER}:${PASS}`) {
    res.writeHead(401, {"WWW-Authenticate": 'Basic realm="NEXORA Private", charset="UTF-8"', "Cache-Control":"no-store"});
    return res.end("Authentication required");
  }

  let pathname = "/";
  try { pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname); } catch {}
  if (pathname === "/") pathname = "/index.html";
  const filename = path.basename(pathname);
  const allowed = new Set(["index.html","style.css","app.js"]);
  if (!allowed.has(filename)) {
    res.writeHead(404, {"Cache-Control":"no-store"});
    return res.end("Not found");
  }
  const full = path.join(__dirname, filename);
  fs.readFile(full, (err,data) => {
    if (err) { res.writeHead(404); return res.end("Not found"); }
    res.writeHead(200, {"Content-Type":types[path.extname(full)] || "application/octet-stream", "Cache-Control":"no-store", "X-Content-Type-Options":"nosniff", "X-Frame-Options":"DENY", "Referrer-Policy":"no-referrer"});
    res.end(data);
  });
}).listen(PORT, "0.0.0.0", () => console.log(`NEXORA private app listening on ${PORT}`));
