# Cupdin Website

Marketing site and legal pages for **Cupdin**, a cafe-visit social app.

Static HTML, CSS and JavaScript with no build step and no libraries. Colours are the app's own
(`CafeSocial-1.5/src/theme/tokens.ts`); Bricolage Grotesque headlines and titles with Manrope body text,
self-hosted in `fonts/` and set up in `fonts.css`.

## Pages

| File | Purpose |
|---|---|
| `index.html` | Home page. Forwards `?ref=` invite links first |
| `home.css`, `home.js` | Styles and behaviour for the home page only |
| `scroll.css`, `scroll.js` | Scroll motion on the home page. Delete their two lines in `index.html` to remove it |
| `privacy.html` | Privacy Policy |
| `terms.html` | Terms & Conditions |
| `404.html` | Forwards profile links (`cupdin.com/<id>`) |
| `get/` | Sends visitors to their app store |

Never add a page or folder whose name is just 5 or 6 letters or digits: it would hide a profile link.

## Assets

| Folder | Contents |
|---|---|
| `screens/` | App screenshots |
| `cards/` | The seven share cards |
| `brand/` | Wordmarks |
| `badges/` | Official store badges |
| `fonts/` | Self-hosted fonts and their licence |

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
