# River2Sevan / Water2Data

Source code of **[river2sevan.am](https://river2sevan.am/)** — the website of River2Sevan / Water2Data:
water-quality monitoring, environmental research and data intelligence with the Decapod device,
starting with Lake Sevan, Armenia.

The site is bilingual (Armenian / English) and fully static: plain HTML, CSS and JavaScript,
no frameworks, no build step and no npm dependencies.

## Project structure

```
index.html              Page markup + all SEO tags (meta, Open Graph, Twitter, JSON-LD, canonical)
favicon.svg             Site icon (also used as the logo in JSON-LD)
robots.txt              Crawler rules, points to the sitemap
sitemap.xml             Sitemap (only the main page)
CNAME                   Custom domain for GitHub Pages (river2sevan.am)

css/
  base.css              Google Fonts import and design tokens (:root variables)
  main.css              Base styles, header, sections, shared components, responsive rules
  sevan.css             "Lake Sevan" section
  products.css          Product demo cards and the embedded demo viewer
  team.css              Team portrait
  hero.css              Hero section with the Lake Sevan background

js/
  config.js             SITE_CONFIG: contact e-mail and donation URL (empty by default)
  translations.js       All UI strings, `en` and `hy`
  i18n.js               Current language, t(), changeLanguage(), language buttons
  main.js               Menu, footer year, water simulator and chart, CSV export, contact form, donate button
  demos.js              Loads the product demos into the iframe and syncs their language

demos/
  platform.html         Water2Data Water Atlas (standalone demo app, noindex)
  decapod.html          Decapod Device Simulator (standalone demo app, noindex)

assets/images/
  sevan-hero.webp       Hero background
  liana-khachatryan.jpg Team portrait
  armenia-relief.jpg    Relief image from the atlas demo (GEO_RELIEF, currently not displayed)
```

### How the pieces fit together

- **Stylesheets** are linked in `<head>` in the order above; later files may override earlier ones.
- **Scripts** are classic (non-module) scripts at the end of `<body>`, loaded **in this exact order**:
  `config.js → translations.js → i18n.js → main.js → demos.js`.
  They share top-level names (`SITE_CONFIG`, `copy`, `t`, `changeLanguage`, …), and `main.js`
  performs the initial `changeLanguage(language)` call, so do not reorder them or add `defer`/`type="module"`.
- **Languages.** Elements with `data-i18n`, `data-i18n-html` or `data-i18n-placeholder` get their text
  from `js/translations.js` by key. The default language is Armenian (`hy`); the visitor's choice is stored in
  `localStorage` under `w2d-language`. The static text in `index.html` is English and is what
  crawlers without JavaScript and link previews see.
  To change a text, edit it in **both** `en` and `hy` in `translations.js` (and in `index.html` for the English fallback).
- **Demos** are separate pages in `demos/`. `js/demos.js` loads them into the iframe and sends the current
  language with `postMessage({type: 'w2d-language', language})`. "Open separately ↗" opens the same page in a new tab.
  They carry `<meta name="robots" content="noindex">` so search engines show the main page instead.

## Run locally

Any static web server works. With Python:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000/>. Serve the folder over HTTP rather than opening `index.html`
from disk, so that paths and the demo iframe behave as they do in production.

## Formatting

Code style is enforced with [Prettier](https://prettier.io/) (config in `.prettierrc`: 2 spaces,
single quotes in JS/CSS, 100-character lines, HTML formatted with `htmlWhitespaceSensitivity: strict`
so that whitespace between inline elements, and therefore the layout, never changes).
Prettier is a development tool only — the site itself does not use npm.

```bash
npm install            # once, installs Prettier into node_modules/ (git-ignored)
npm run format         # format all files
npm run format:check   # check formatting without changing files
```

`demos/platform.html` is excluded in `.prettierignore`: the atlas switches to English by matching the
exact Armenian text of its markup (`englishify` / `EN_MAP`), and re-wrapping that text breaks the translation.
Its inline `<style>` and `<script>` blocks are already formatted; the HTML markup around them is kept as is.
**Never run Prettier on the whole file.** If a block needs re-formatting, format only the contents of that
block (for example, paste it into a temporary file and run `npx prettier --parser css` or
`npx prettier --parser babel` on it), then put it back, leaving the markup untouched.

## Deployment

The site is served by **GitHub Pages** from the root of the `main` branch, with the custom domain from `CNAME`.
There is nothing to build: every push to `main` is published automatically, usually within a minute or two.

Before pushing, check the site locally (language switch, menu, demos, contact form) and keep the SEO tags
in `<head>` of `index.html` intact. When the page content changes significantly, update `<lastmod>` in `sitemap.xml`.
