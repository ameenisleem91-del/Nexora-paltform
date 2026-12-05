# NEXORA private prototype deployment

Add `server.js` and `package.json` to the repository root alongside `index.html`, `style.css`, and `app.js`.

Render Web Service settings:
- Runtime: Node
- Build Command: `npm install`
- Start Command: `npm start`

Set these environment variables in Render (never commit credentials):
- `APP_USERNAME`: choose a private username
- `APP_PASSWORD`: choose a long unique password

The server requires HTTP Basic Authentication before serving any app file. Render's Web Service URL uses HTTPS. This is a basic access gate for a private prototype, not a substitute for a production identity system, rate limiting, audit logging, or security review. Do not use a reused password.
