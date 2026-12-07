
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT || 3000);
const APP_USERNAME = process.env.APP_USERNAME;
const APP_PASSWORD = process.env.APP_PASSWORD;
const ROOT = __dirname;
const NEWS_CACHE_MS = 5 * 60 * 1000;
const MAX_BODY_BYTES = 1024 * 1024;

if (!APP_USERNAME || !APP_PASSWORD) {
  console.error('Startup blocked: set APP_USERNAME and APP_PASSWORD environment variables.');
  process.exit(1);
}
if (APP_PASSWORD.length < 12) {
  console.error('Startup blocked: APP_PASSWORD must be at least 12 characters.');
  process.exit(1);
}

let newsCache = { at: 0, data: [] };
const authAttempts = new Map();

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml'
};

function secureEqual(a, b) {
  const aa = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  return aa.length === bb.length && crypto.timingSafeEqual(aa, bb);
}

function send(res, status, body, type = 'application/json; charset=utf-8', extra = {}) {
  res.writeHead(status, {
    'Content-Type': type,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'X-Frame-Options': 'DENY',
    'Content-Security-Policy': "default-src 'self'; script-src 'self' https://unpkg.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self' https://api.bybit.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
    ...extra
  });
  res.end(body);
}

function json(res, status, value) {
  send(res, status, JSON.stringify(value), 'application/json; charset=utf-8');
}

function isAuthorized(req, res) {
  const ip = req.socket.remoteAddress || 'unknown';
  const record = authAttempts.get(ip) || { count: 0, until: 0 };
  const now = Date.now();

  if (record.until > now && record.count >= 12) {
    json(res, 429, {
      success: false,
      error: 'Too many authentication attempts. Try again later.'
    });
    return false;
  }

  const header = req.headers.authorization || '';
  let username = '';
  let password = '';

  if (header.startsWith('Basic ')) {
    try {
      const decoded = Buffer.from(header.slice(6), 'base64').toString('utf8');
      const split = decoded.indexOf(':');

      if (split >= 0) {
        username = decoded.slice(0, split);
        password = decoded.slice(split + 1);
      }
    } catch (_) {}
  }

  const valid =
    secureEqual(username, APP_USERNAME) &&
    secureEqual(password, APP_PASSWORD);

  if (!valid) {
    const next = record.until > now
      ? record
      : { count: 0, until: now + 10 * 60 * 1000 };

    next.count += 1;
    authAttempts.set(ip, next);

    send(res, 401, 'Authentication required', 'text/plain; charset=utf-8', {
      'WWW-Authenticate': 'Basic realm="NEXORA Private Platform", charset="UTF-8"'
    });

    return false;
  }

  authAttempts.delete(ip);
  return true;
}

function stripCDATA(value) {
  return String(value || '')
    .replace(/^<!\[CDATA\[|\]\]>$/g, '')
    .trim();
}

function decodeXML(value) {
  return stripCDATA(value)
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");
}

function tagValue(block, tag) {
  const match = block.match(
    new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i')
  );

  return match
    ? decodeXML(match[1].replace(/<[^>]+>/g, ''))
    : '';
}

function parseFeed(xml, source) {
  const blocks = [
    ...xml.matchAll(/<(item|entry)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/gi)
  ];

  return blocks.map(match => {
    const block = match[2];
    const title = tagValue(block, 'title');

    let link = tagValue(block, 'link');

    if (!link) {
      const href = block.match(/<link[^>]+href=["']([^"']+)["']/i);
      if (href) link = href[1];
    }

    const pubDate =
      tagValue(block, 'pubDate') ||
      tagValue(block, 'published') ||
      tagValue(block, 'updated');

    return { title, link, pubDate, source };
  }).filter(item =>
    item.title && /^https?:\/\//i.test(item.link)
  );
}

async function fetchFeed(url, source) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'NEXORA-Private-Platform/1.0',
        'Accept': 'application/rss+xml, application/atom+xml, application/xml, text/xml'
      }
    });

    if (!response.ok) {
      throw new Error(`${source} returned ${response.status}`);
    }

    const xml = await response.text();

    if (xml.length > 2_000_000) {
      throw new Error(`${source} feed too large`);
    }

    return parseFeed(xml, source);
  } finally {
    clearTimeout(timer);
  }
}

async function getNews() {
  if (
    Date.now() - newsCache.at < NEWS_CACHE_MS &&
    newsCache.data.length
  ) {
    return newsCache.data;
  }

  const feeds = [
    ['https://www.coindesk.com/arc/outboundfeeds/rss/', 'CoinDesk'],
    ['https://cointelegraph.com/rss', 'Cointelegraph'],
    ['https://www.theblock.co/rss.xml', 'The Block']
  ];

  const results = await Promise.allSettled(
    feeds.map(([url, name]) => fetchFeed(url, name))
  );

  const data = results.flatMap(result =>
    result.status === 'fulfilled' ? result.value : []
  );

  data.sort((a, b) =>
    new Date(b.pubDate || 0) - new Date(a.pubDate || 0)
  );

  if (data.length) {
    newsCache = {
      at: Date.now(),
      data: data.slice(0, 30)
    };
  }

  return newsCache.data;
}

function serveStatic(req, res, pathname) {
  const routes = {
    '/': 'index.html',
    '/index.html': 'index.html',
    '/style.css': 'style.css',
    '/app.js': 'app.js'
  };

  const filename = routes[pathname];

  if (!filename) {
    return json(res, 404, {
      success: false,
      error: 'Not found'
    });
  }

  const fullPath = path.join(ROOT, filename);

  fs.readFile(fullPath, (error, content) => {
    if (error) {
      return json(res, 500, {
        success: false,
        error: 'Unable to read application file'
      });
    }

    send(
      res,
      200,
      content,
      MIME[path.extname(fullPath)] || 'application/octet-stream',
      {
        'Cache-Control': filename.endsWith('.html')
          ? 'no-store'
          : 'public, max-age=300'
      }
    );
  });
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    let size = 0;

    req.on('data', chunk => {
      size += chunk.length;

      if (size > MAX_BODY_BYTES) {
        reject(new Error('Request body too large'));
        req.destroy();
        return;
      }

      body += chunk.toString('utf8');
    });

    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(
    req.url,
    `http://${req.headers.host || 'localhost'}`
  );

  // Frontend assets are public so the protected homepage can load them.
  if (
    req.method === 'GET' &&
    ['/style.css', '/app.js'].includes(url.pathname)
  ) {
    return serveStatic(req, res, url.pathname);
  }

  // Protect homepage and private API routes.
  if (!isAuthorized(req, res)) return;

  if (req.method === 'GET' && url.pathname === '/api/health') {
    return json(res, 200, {
      success: true,
      platform: 'NEXORA Technologies',
      mode: 'private',
      marketData: 'Bybit Spot public API',
      automatedTrading: false,
      withdrawals: false
    });
  }

  if (req.method === 'GET' && url.pathname === '/api/news') {
    try {
      const data = await getNews();

      return json(res, 200, {
        success: true,
        data,
        cachedAt: newsCache.at || null
      });
    } catch (error) {
      return json(res, 502, {
        success: false,
        error: 'News feeds are temporarily unavailable',
        data: newsCache.data
      });
    }
  }

  if (req.method === 'POST' && url.pathname === '/api/translate') {
    try {
      const raw = await readBody(req);
      const input = JSON.parse(raw || '{}');

      if (
        !Array.isArray(input.texts) ||
        !['ar', 'en'].includes(input.from) ||
        !['ar', 'en'].includes(input.to)
      ) {
        return json(res, 400, {
          success: false,
          error: 'Invalid translation request'
        });
      }

      return json(res, 501, {
        success: false,
        error: 'Dynamic translation is not enabled in this private build'
      });
    } catch (_) {
      return json(res, 400, {
        success: false,
        error: 'Invalid request body'
      });
    }
  }

  if (
    req.method === 'GET' &&
    (url.pathname === '/' || url.pathname === '/index.html')
  ) {
    return serveStatic(req, res, url.pathname);
  }

  return json(res, 405, {
    success: false,
    error: 'Method not allowed'
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`NEXORA private platform listening on port ${PORT}`);
});

server.on('error', error => {
  console.error('Server error:', error.message);
  process.exitCode = 1;
});
