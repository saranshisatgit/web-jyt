# jaalyantra.com on Oracle (Melbourne)

The marketing site runs on an Oracle Always Free Ampere box instead of Vercel.

- **Box:** `jyt-web-mel`, OCI profile `CELIA`, region `ap-melbourne-1`,
  VM.Standard.A1.Flex 1 OCPU / 6 GB, Ubuntu 24.04 arm64. SSH is open only to
  allow-listed /32 addresses (security list `jyt-web-sl`).
- **Way in:** Cloudflare tunnel `jyt-web-mel` (`d7f04da2-…`), hostnames
  `www.jaalyantra.com` and `web-origin.jaalyantra.com` (test address). No inbound
  web ports. The apex `jaalyantra.com` redirects to www at Cloudflare.
- **Deploys:** every merge to `main` builds and signs `ghcr.io/saranshisatgit/web-jyt:latest-arm64`
  (`.github/workflows/build-origin-arm64.yml`). The box checks every 2 minutes
  (`web-auto-deploy.timer`), verifies the cosign signature, switches, waits for
  `/api/health`, and puts the old image back if the new one is unhealthy.

## Files on the box (`/opt/web`)

| File | From |
|---|---|
| `compose.yml`, `cloudflared.yml`, `auto-deploy.sh` | this folder |
| `.env` | by hand, root-only: `TURNSTILE_SECRET_KEY=…` (+ `WEB_IMAGE=` pinned by the deployer) |
| `tunnel-credentials.json` | by hand, from `~/.cloudflared/d7f04da2-….json` on the laptop that created the tunnel |
| `ntfy.env` | optional `NTFY_TOPIC=` for phone alerts |

## Commands

```bash
sudo /opt/web/auto-deploy.sh check                 # pinned image, containers, health
sudo /opt/web/auto-deploy.sh deploy <image-ref>    # deploy a specific signed image
tail -50 /opt/web/deploy.log
```

## Rollback to Vercel

The Vercel project `web-jyt` is kept. Point `www` back at it in Cloudflare DNS
(CNAME `www` → the Vercel target, DNS only) and the site is served by Vercel again.
