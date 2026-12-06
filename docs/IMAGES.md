Web images live under `images/web/` on the build machine and are deployed as Cloudflare Worker static assets.

They are redistributable Wikimedia / public-domain photos. Captions on each article page include source, licence, and Commons link.

Binary image upload through the GitHub MCP text-file tools is not supported in this pass; keep images in `/workspace/altaimobi-markets/images/web` and re-deploy with the Worker assets pipeline (`npm run build && npm run manifest` + assets upload session).
