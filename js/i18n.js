'use strict';
// Language state (stored in localStorage "w2d-language", default: hy) and switching.
let language = (() => {
  try {
    return localStorage.getItem('w2d-language') === 'en' ? 'en' : 'hy';
  } catch (e) {
    return 'hy';
  }
})();
const t = (key) => copy[language][key] || key;
function changeLanguage(lang) {
  language = lang;
  try {
    localStorage.setItem('w2d-language', lang);
  } catch (e) {}
  document.documentElement.lang = lang;
  window.dispatchEvent(new CustomEvent('w2d-language-change', { detail: lang }));
  document.body.classList.toggle('lang-hy', lang === 'hy');
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    el.innerHTML = t(el.dataset.i18nHtml);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  });
  document.querySelectorAll('[data-i18n-alt]').forEach((el) => {
    el.alt = t(el.dataset.i18nAlt);
  });
  document.querySelectorAll('[data-lang]').forEach((el) => {
    let active = el.dataset.lang === lang;
    el.classList.toggle('active', active);
    el.setAttribute('aria-pressed', String(active));
  });
  document.title =
    lang === 'hy'
      ? 'River2Sevan / Water2Data — Ճանաչեք Ձեր ջուրը'
      : 'River2Sevan / Water2Data — Know your water.';
  updateStatus();
  document.querySelector('#toggleAnimation').textContent = t(running ? 'sim.pause' : 'sim.resume');
  document.querySelector('#formFeedback').textContent = '';
}
document
  .querySelectorAll('[data-lang]')
  .forEach((b) => b.addEventListener('click', () => changeLanguage(b.dataset.lang)));
