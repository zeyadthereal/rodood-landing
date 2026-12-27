# Putting rodood.ai live

The site is plain files. There is no server code, database or secret key.

**rodood.ai is on Vercel today**, connected to the `zeyadthereal/rodood-landing` repository. `main` goes to www.rodood.ai. Other branches get a private preview.

## Vercel

1. When the Privacy and Terms text is approved, put it in `src/legal.ts` and set `published: true` and `draft: false`. Until then both pages are switched off.
2. Run `npm run build:preview`. If it changes `vercel.json`, commit that file too. It holds the security headers.
3. Push to `main`. If anything is missing, the build stops and the site that is already live stays up.
4. Open www.rodood.ai in both languages on a phone and tap "Book a demo".

**To undo:** in Vercel, open Deployments, pick the previous one and choose Instant Rollback.

# Cloudflare instead

Only needed if you move the site away from Vercel. The settings are in `wrangler.jsonc`.

## 1. Fill in what is missing

| File | What to fill in |
|---|---|
| `src/settings.ts` | WhatsApp number (digits only, with country code) |
| `src/legal.ts` | The approved Privacy and Terms text in both languages, then `published: true` and `draft: false` for each |

## 2. Build

```sh
npm ci
npm run build
```

The build stops and lists what is left if any placeholder or draft remains. When it passes, the site is in `dist/`.

## 3. Test

```sh
npx playwright install      # first time only
npm run build:preview
npm test                    # all three browsers, both languages
node tests/serve.mjs dist   # look at the final build on http://127.0.0.1:4400
```

Tap "Book a demo" in both languages, on a real phone, and check that it opens the right WhatsApp chat.

## 4. Deploy

```sh
npx wrangler login          # opens Cloudflare in your browser
npx wrangler deploy --dry-run
npx wrangler deploy
```

`wrangler.jsonc` already points at `dist/` and the 404 page. The first deploy gives a `workers.dev` address. Check the site there.

Always run `npm run build` just before deploying. Wrangler uploads whatever is in `dist/`.

## 5. Connect the domain

In the Cloudflare dashboard, open the `rodood-landing` Worker, go to its domain settings and add the custom domain. Cloudflare creates the DNS record and certificate. It must be the same address as `siteUrl`.

If the domain already has a site, its existing DNS record has to be removed first, which takes that site down. Note the old record before you change it.

Then turn off the `workers.dev` address so there is only one public copy.

## 6. Check it live

```sh
curl -sI https://YOUR-DOMAIN/ | grep -iE 'content-security|strict-transport|x-frame|x-robots'
curl -s  https://YOUR-DOMAIN/robots.txt
```

- The first command shows the security headers and **no** `x-robots-tag`.
- `robots.txt` says `Allow: /` and links to the sitemap.
- Open `/`, `/en/` and a wrong address. The wrong one shows the 404 page.
- Send yourself the link in an Instagram message and open it inside the app.

## Sharing a preview

```sh
npm run build:preview
npx wrangler deploy --name rodood-landing-preview --assets dist-preview
```

Search engines are told not to list a preview, but anyone with the link can open it. **Always include `--name`**, or the preview replaces the live site.

## Security headers

The build writes them to `dist/_headers`, so do not edit that file by hand. The rules are in `scripts/launch-gate.mjs`.

| Header | What it does |
|---|---|
| `Content-Security-Policy` | Only this site's own code, styles, fonts and images can load. The small inline script and style are allowed by hash, updated on every build |
| `Strict-Transport-Security` | Browsers use HTTPS only, for one year. Final build only. It does not cover subdomains |
| `X-Frame-Options`, `frame-ancestors` | Other sites cannot put this one in a frame |
| `X-Content-Type-Options`, `Referrer-Policy`, `Cross-Origin-Opener-Policy`, `Permissions-Policy` | Safe defaults. Camera, microphone and location are off |
| `Cache-Control` on `/_astro/*` | Files with a hash in their name are kept for a year. Pages are always checked for a newer version |

Leave these Cloudflare options **off** for this domain, because they add scripts to the page: Rocket Loader, Email Address Obfuscation, and automatic Web Analytics.

## Undo a bad deploy

```sh
npx wrangler rollback
```
