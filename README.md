# Altaimobi Markets

English **Markets & Insights** site for Altaimobi.

- Live hostname: `https://markets.altaimobile.com`
- Cloudflare Worker: `altaimobi-markets` (static assets + small router)
- Account / zone: `db8b413c2b97496302d355c1c0b4c894` / `altaimobile.com` (`d3bc237d5d7a776949c3e0afa7b8e506`)

Separate from:

- `ai.altaimobile.com` (Altaimobi今日早报 / `JH0N-SN0W.github.io`)
- `ads.altaimobile.com`, `shop.altaimobile.com`
- `ai1`–`ai100` science sites (`altaimobi-science-sites`)

## Local

```bash
npm run build
npm run preview   # or: python3 -m http.server 8792 --directory dist
```

## Content rules

- English notes on finance, markets, policy, and AI-business.
- Every article links a primary/official source that was fetched.
- Images: redistributable only (Wikimedia / public domain), stored in-repo under `images/web/`, with source + licence in the caption.
- No ads, no fake heat/read counts, no copied third-party branding.
- Disclaimer: collected notes, not investment advice.

## Deploy (Cloudflare Worker static assets)

1. `npm run build && npm run manifest`
2. `POST /accounts/.../workers/scripts/altaimobi-markets/assets-upload-session` with the SHA-256[:32] manifest of `dist/`
3. Upload missing hashes to `/accounts/.../workers/assets/upload?base64=true` with the upload JWT
4. `PUT /accounts/.../workers/scripts/altaimobi-markets` with `metadata.assets.jwt`, binding `{ type: "assets", name: "ASSETS" }`, `assets.config.run_worker_first = true`, and `worker/src/index.js`
5. `PUT /accounts/.../workers/domains` for `markets.altaimobile.com` (proxied AAAA `100::` is created automatically)

Do **not** modify DNS for `ai` / `ads` / `shop` / apex / `ai1`–`ai100`.
