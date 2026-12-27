# rodood.ai landing page

Static Astro site. Arabic at `/`, English at `/en/`.

```sh
npm install
npm run build:preview
node tests/serve.mjs     # http://127.0.0.1:4400 and /en/
```

- `src/settings.ts`: WhatsApp number, price, email, site address
- `src/copy.ts`: all wording
- `src/legal.ts`: Privacy and Terms (drafts)
- `MOTION.md`: every animation, compared with the design
- `DEPLOY.md`: going live

`npm run dev` works while editing. `npm run build` is the final build and stops while a placeholder or draft remains. `npm test` checks the preview build in Chromium, Firefox and WebKit.
