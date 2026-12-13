'use strict';
// Trust & Recognition Strip. The hero strip in index.html ([data-trust-source]) is the only copy of
// the badge markup (links, icons, English fallback text); this script repeats it in the band before
// #support ([data-trust-copy]) and shows that band. Texts come from js/translations.js (trust.* keys).
// Loaded after i18n.js and before main.js, so the first changeLanguage() call translates both strips.
(() => {
  const source = document.querySelector('[data-trust-source]');
  const band = document.querySelector('[data-trust-copy]');
  if (!source || !band) return;
  const strip = source.cloneNode(true);
  strip.removeAttribute('data-trust-source');
  band.querySelector('.trust-band-inner').appendChild(strip);
  band.hidden = false;
})();
