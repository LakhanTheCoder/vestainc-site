# vestainc-site

A local Node.js (Express + EJS) recreation of the corporate site https://vestainc.jp (ヴェスタ株式会社).
Japanese copy is kept as on the original; layout, colours (paper `#f7f1e7`, ink `#1c1410`, flame `#e8531d`, glow `#ffb35c`) and fonts (Shippori Mincho B1, Zen Kaku Gothic New, Space Grotesk via Google Fonts) mirror it.

## Run
```
npm install
npm start          # http://localhost:3000  (override with PORT=4000 npm start)
```

## Pages
`/` · `/company/` · `/service/service/` (EC開発) · `/service/construction/` (EC運用) · `/service/ses/` · `/ai/` · `/achievement/` · `/news/` · `/news/<slug>/` (7 articles) · `/recruit/` · `/contact/` (`?type=inquiry|document|recruit`) · `/privacy/`

## Contact form
`POST /contact` validates the fields and appends the submission to `data/submissions.json` (and logs it to the console). **No email is ever sent.** A honeypot field ("Leave blank") silently drops bots.

## Layout
- `server.js` – routes + form endpoint
- `data/content.js` – all page content
- `views/` – EJS templates (`partials/` = shared head/nav, CTA band, footer)
- `public/` – CSS, JS, images (logos, team photos, client logos downloaded from the original) and the dispatch-law PDF
