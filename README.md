# Akhmad Ali Ernawan — CV

A three-page CV built as a single web page that looks like a Word document on paper sheets, with a scroll-triggered build-in animation and a design-tool "ghost cursor" layer.

**Live:** https://akhmadali1.github.io/PortofolioAlie/

## Files
- `index.html` — content and SEO metadata (meta tags, Open Graph, JSON-LD `ProfilePage`/`Person`)
- `style.css` — page design, responsive rules and the print stylesheet
- `script.js` — build-in animation and the cursor/selection FX layer (desktop with a mouse only; off with reduced motion)
- `fonts/` — self-hosted Carlito and JetBrains Mono (Latin subsets, WOFF2) with their SIL Open Font License texts
- `robots.txt`, `sitemap.xml`, `llms.txt` — search engine and AI/answer-engine discovery
- `.nojekyll` — serve files as-is on GitHub Pages

No framework, no build step.

## Editing notes
- **Cursor effects:** change `CURSOR_CONFIG` at the top of `script.js` (number of cursors, labels, colours, text cursors, `onTouch`).
- **After editing `style.css` or `script.js`:** bump `?v=` on both links in `index.html` (e.g. `v=4` → `v=5`) so visitors don't get a cached old file mixed with a new one.
- **Content Security Policy:** `index.html` allows only scripts, styles and fonts from this site (no third-party requests). Inline `<script>` code, `style="..."` attributes and `onclick=`-style handlers are blocked: put styles in `style.css` (as a class) and code in `script.js`. If you add another external service, add its domain to the CSP `<meta>` tag.
- **Reduce Motion:** visitors who turn on reduced motion (e.g. iOS Settings → Accessibility → Motion) get no animations, on purpose.

## Run locally
```sh
python3 -m http.server 3100
# open http://localhost:3100
```

## Print / PDF
Press Ctrl+P (Cmd+P on macOS) for a clean 3-page A4 CV; the effects layer and page backgrounds are hidden in print.

## Deploy
Push to `main`, then in the repository's Settings → Pages choose "Deploy from a branch", branch `main`, folder `/ (root)`.
