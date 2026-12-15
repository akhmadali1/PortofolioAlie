# Akhmad Ali Ernawan — CV

A three-page CV built as a single web page that looks like a Word document on paper sheets, with a scroll-triggered build-in animation and a design-tool "ghost cursor" layer.

**Live:** https://akhmadali1.github.io/PortofolioAlie/

## Files
- `index.html` — content and SEO metadata (meta tags, Open Graph, JSON-LD `ProfilePage`/`Person`)
- `style.css` — page design, responsive rules and the print stylesheet
- `script.js` — build-in animation and the cursor/selection FX layer (desktop with a mouse only; off with reduced motion)
- `robots.txt`, `sitemap.xml`, `llms.txt` — search engine and AI/answer-engine discovery
- `.nojekyll` — serve files as-is on GitHub Pages

No framework, no build step.

## Run locally
```sh
python3 -m http.server 3000
# open http://localhost:3000
```

## Print / PDF
Press Ctrl+P (Cmd+P on macOS) for a clean 3-page A4 CV; the effects layer and page backgrounds are hidden in print.

## Deploy
Push to `main`, then in the repository's Settings → Pages choose "Deploy from a branch", branch `main`, folder `/ (root)`.
