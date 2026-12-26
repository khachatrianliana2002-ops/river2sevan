# River2Sevan / Water2Data

Source code of **[river2sevan.am](https://river2sevan.am/)** — the website of River2Sevan / Water2Data:
water-quality monitoring, environmental research and data intelligence with the Decapod device,
starting with Lake Sevan, Armenia.

The site is bilingual (Armenian / English) and fully static: plain HTML, CSS and JavaScript,
no frameworks, no build step and no npm dependencies.

## Project structure

```
index.html              Page markup + all SEO tags (meta, Open Graph, Twitter, JSON-LD, canonical)
favicon.ico             Site icon (16 and 32 px)
robots.txt              Crawler rules, points to the sitemap
sitemap.xml             Sitemap (only the main page)
CNAME                   Custom domain for GitHub Pages (river2sevan.am)

css/
  base.css              Google Fonts import and design tokens (:root variables)
  main.css              Base styles, header, sections, shared components, responsive rules
  sevan.css             "Lake Sevan" section
  products.css          Product demo cards and the embedded demo viewer
  team.css              Team portraits
  hero.css              Hero section with the Lake Sevan background
  trust-badges.css      Trust & Recognition Strip (hero + band before Support)

js/
  config.js             SITE_CONFIG: contact e-mail (river2sevan@gmail.com) and donation URL (empty)
  translations.js       All UI strings, `en` and `hy`
  i18n.js               Current language, t(), changeLanguage(), language buttons
  trust-badges.js       Copies the hero trust strip into the band before Support
  main.js               Menu, footer year, water simulator and chart, CSV export, contact form, donate button
  demos.js              Loads the product demos into the iframe and syncs their language

demos/
  platform.html         Water2Data Water Atlas (standalone demo app, noindex)
  decapod.html          Decapod Device Simulator (standalone demo app, noindex)

assets/images/
  r2s-logo-teal.png     Logo (header and footer)
  logo-512.png          Square logo, 512×512 (the logo in JSON-LD)
  favicon-192.png       Site icon, 192×192 PNG
  apple-touch-icon.png  Home-screen icon for iOS, 180×180
  sevan-hero.webp       Hero background
  decapod-card.jpg      Decapod card picture in the Simulation section (decorative)
  sevan-map.png         Map of Lake Sevan and its rivers ("Lake Sevan" section; transparent PNG)
  anna-poghosyan.jpg    Team portrait
  diana-khachatryan.jpg Team portrait
  armen-yeranosyan.jpg  Team portrait
  liana-khachatryan.jpg Team portrait
  armenia-relief.jpg    Relief image from the atlas demo (GEO_RELIEF, currently not displayed)
```

### How the pieces fit together

- **Stylesheets** are linked in `<head>` in the order above; later files may override earlier ones.
- **Scripts** are classic (non-module) scripts at the end of `<body>`, loaded **in this exact order**:
  `config.js → translations.js → i18n.js → trust-badges.js → main.js → demos.js`.
  They share top-level names (`SITE_CONFIG`, `copy`, `t`, `changeLanguage`, …), and `main.js`
  performs the initial `changeLanguage(language)` call, so do not reorder them or add `defer`/`type="module"`.
- **Languages.** Elements with `data-i18n`, `data-i18n-html` or `data-i18n-placeholder` get their text
  from `js/translations.js` by key (`data-i18n-aria` and `data-i18n-alt` set `aria-label` and image
  `alt` the same way). The default language is Armenian (`hy`); the visitor's choice is stored in
  `localStorage` under `w2d-language`. The static text in `index.html` is English and is what
  crawlers without JavaScript and link previews see.
  To change a text, edit it in **both** `en` and `hy` in `translations.js` (and in `index.html` for the English fallback).
- **Demos** are separate pages in `demos/`. `js/demos.js` loads them into the iframe and sends the current
  language with `postMessage({type: 'w2d-language', language})`. "Open separately ↗" opens the same page in a new tab.
  They carry `<meta name="robots" content="noindex">` so search engines show the main page instead.

## Updating trust badges

The Trust & Recognition Strip (the five badges with the project's recognitions) appears **twice** on the
main page: in the hero, under the CONNECTED SENSORS · REAL-TIME INSIGHTS · WATER INTELLIGENCE tags, and in a
dark band between the Team and Support sections. Both copies come from the same markup and the same
translation keys, so every change is made once.

| What                      | Where                                                                                    |
| ------------------------- | ---------------------------------------------------------------------------------------- |
| Texts (Armenian, English) | `js/translations.js`, keys `trust.*`, in **both** `en` and `hy`                          |
| Links, icons, order       | `index.html`, the hero strip `<div class="trust-strip" data-trust-source>`               |
| English no-JS fallback    | the same hero strip in `index.html` (text between the tags)                              |
| Lower band                | nothing to edit: `js/trust-badges.js` copies the hero strip into `<div data-trust-copy>` |
| Styles                    | `css/trust-badges.css`                                                                   |

Keys per badge: `trust.<id>.name` (bold short name) and `trust.<id>.status` (muted text), where `<id>` is
`wsa`, `unicef`, `ucom`, `cop` or `views`; WSA also has `trust.wsa.category` (shown as `status · category`).
Shared keys: `trust.note` (small caption under the badges), `trust.label` (screen-reader name of the list),
`trust.newTab` (screen-reader hint "opens in a new tab").

Step by step:

1. **Change a text** (for example after the WSA 2026 results are announced in January 2027):
   1. In `js/translations.js` change the value in `en` **and** in `hy`. The WSA result is
      `trust.wsa.status` ("National Nominee" / «Ազգային թեկնածու»), marked with a `WSA 2026 RESULT` comment.
   2. In `index.html`, find the same `data-i18n="trust.…"` in the hero strip and change the English text
      between the tags (the text shown without JavaScript).
2. **Change a link:** in `index.html` change `href` of the badge's `<a class="trust-badge">` in the hero strip.
   Remove tracking parameters (`utm_*`, `rdid`, `share_url`, `fbclid`, …); escape `&` as `&amp;`.
   Prefer permanent post addresses over `/share/…` redirects.
3. **Show a badge without a link:** change its `<a class="trust-badge" href="…" target="_blank" rel="…">…</a>`
   to `<span class="trust-badge">…</span>` and delete its `<span class="trust-ext">` and `<span class="trust-sr">`.
   To make it a link again, do the reverse: `href="…"`, `target="_blank"`, `rel="noopener noreferrer"`.
4. **Add or remove a badge:** copy or delete a whole `<li>…</li>` in the hero strip, give the new badge its
   own `trust.<id>.name` / `trust.<id>.status` keys in both languages, and reuse one of the inline SVG icons
   (star, trophy, medal, globe, eye; they use `currentColor`, no organization logos). With a number of badges
   other than five, check the band layout in `css/trust-badges.css` (`repeat(5, …)` on wide screens).
5. Run `npm run format`, then check the page locally in both languages (ՀԱՅ / EN) at desktop and phone widths.

Never put badge markup into the lower band (`data-trust-copy`): it is filled automatically, and stays
hidden when JavaScript is off.

## Contacts

- **Contact form.** On submit, `js/main.js` opens the visitor's email application with a prepared
  message (`mailto:`) to `SITE_CONFIG.contactEmail` from `js/config.js`. There is no third-party
  service: the site itself sends and stores nothing. If `contactEmail` is empty, the form copies the
  message to the clipboard instead.
- **Footer.** The last row of the footer (`<nav class="footer-contacts">` in `index.html`) links to
  LinkedIn, Facebook and Instagram (new tab) and to the e-mail address. Their screen-reader labels
  are the `footer.*` keys in `js/translations.js`.
- **Changing the e-mail address:** update it in `js/config.js` (`contactEmail`); in `index.html`
  (the footer `mailto:` link, its visible text and `aria-label`, and the English `contact.note`);
  and in `js/translations.js`, keys `contact.note`, `contact.mailto` and `footer.email`, in both
  `en` and `hy`.
- The social profile URLs are also listed in the JSON-LD `sameAs` in `<head>`; keep them in sync.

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

**Cache busting.** Every local stylesheet and script in `index.html` is linked with a version, for
example `css/main.css?v=20261224`. Browsers and the GitHub Pages CDN cache these files, so after
changing **any** CSS or JS file, set a new version (today's date, `YYYYMMDD`) on **all** of them, so
the files always update together:

```bash
sed -i -E 's/\?v=[0-9]+"/?v=YYYYMMDD"/g' index.html   # replace YYYYMMDD with today's date
```

The demos are loaded into the iframe by `js/demos.js` from its `files` list, which carries its own
`?v=` for each demo page: after changing `demos/platform.html` or `demos/decapod.html`, set a new
version there too (and then on all files in `index.html`, since `demos.js` itself changed).

Images get a new file name instead when they change (as `r2s-logo-teal.png` did), and have `width` /
`height` in the HTML so the layout does not jump while they load.
