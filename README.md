# Cupdin Website

Marketing site and legal pages for **Cupdin**, a cafe-visit social app.

Static HTML, no build step — visual system matches the app's own design tokens
(`CafeSocial/src/theme/tokens.ts`: cream `#FAF5EE`, ink `#2B211A`,
terracotta `#A94A22` / `#C1592A`; Bricolage Grotesque titles + Manrope, self-hosted in `fonts/`, set up in `fonts.css`).
App screenshots are in `screens/`.

## Pages

| File | Purpose |
|---|---|
| `index.html` | Landing page |
| `privacy.html` | Privacy Policy |
| `terms.html` | Terms & Conditions |

## Local preview

No build tooling required — open `index.html` directly in a browser, or serve
the folder:

```bash
npx serve .
```

## Deploying

Any static host works (GitHub Pages, Netlify, Vercel, Cloudflare Pages). For
GitHub Pages: push to a repo, enable Pages on the `main` branch root, and
`index.html` will serve at the repo's Pages URL automatically.

## Before publishing

- The files in `badges/` are Apple's and Google's official store badges: don't redraw or recolour them.
- Do not add visit, cafe or rating counts to the site.
