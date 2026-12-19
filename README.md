# Veneilyvisa

Practice site for Finnish recreational boating rules: who gives way by day and by night,
which side to pass marks and vessels, waterway signs, and three driving simulations.

Live: https://veneilyvisa.azurewebsites.net

## What it is

- Pure static site: HTML, CSS and vanilla JavaScript, no build step, no backend, no stored results.
- `index.html` – page shell, loads the scripts with a `?v=` cache-busting query.
- `css/site.css` – styles.
- `js/scenes.js` – SVG scene renderer (top-down situations, night helm view, spar buoys, chart symbols,
  waterway signs, SMIL animations).
- `js/questions.js` – multiple-choice question bank (day, night, marks on the water, marks on the chart, signs).
- `js/sim.js` – driving simulations (water, chart, night): the boat moves, situations appear,
  the learner picks left / straight / right / stop and sees the consequence.
- `js/app.js` – hash router, home page, quiz flow, simulation pages, rules page.
- `web.config` – IIS settings for Azure App Service (default document, MIME, caching, index.html never cached).

## Routes

- `#/` home, `#/saannot` rules summary.
- `#/visa/<category>` quiz round; `#/q/<id>` a single question (e.g. `#/q/m14`).
- `#/ajo/vesilla`, `#/ajo/kartalla`, `#/ajo/yolla` simulations; `#/ajo/<mode>/<id>` a single situation
  (e.g. `#/ajo/yolla/a15`).

## Local development

Serve the folder with any static server, for example:

```powershell
npx -y http-server . -p 8765 -c-1
```

## Deployment

Zip `index.html`, `favicon.svg`, `web.config`, `css` and `js` and deploy to the Azure Web App `veneilyvisa`
with `az webapp deploy --type zip`. Bump the `?v=` query on the asset links in `index.html` on every deploy.

## Content rules

- Spar buoys on the water are drawn as colour bands only (no topmarks); charts use the official chart symbols.
- At night spars show reflectors, vessels are identified by their lights.
- A visible sail means the boat is sailing; motoring sailboats are drawn without a sail.
- Answer options are kept parallel so the correct one never stands out.
