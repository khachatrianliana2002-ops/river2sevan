'use strict';
// Navigation, demo water simulator, chart, CSV export, contact form, donation button. Runs last.
const menuToggle = document.querySelector('#menuToggle');
const mobileMenu = document.querySelector('#mobileMenu');
menuToggle.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') !== 'true';
  menuToggle.setAttribute('aria-expanded', String(open));
  mobileMenu.hidden = !open;
});
// Links in the mobile menu and the logo (→ #top) close the menu
[...mobileMenu.querySelectorAll('a'), document.querySelector('.site-header .brand')].forEach((a) =>
  a.addEventListener('click', () => {
    mobileMenu.hidden = true;
    menuToggle.setAttribute('aria-expanded', 'false');
  }),
);
document.querySelector('#year').textContent = new Date().getFullYear();
const inputs = {
  ph: document.querySelector('#ph'),
  oxygen: document.querySelector('#oxygen'),
  temp: document.querySelector('#temp'),
  turbidity: document.querySelector('#turbidity'),
};
const presets = {
  balanced: { ph: 7.2, oxygen: 8.1, temp: 19.5, turbidity: 4 },
  stress: { ph: 7.5, oxygen: 2.3, temp: 29, turbidity: 15 },
  runoff: { ph: 6.1, oxygen: 5.2, temp: 22, turbidity: 82 },
};
let samples = Array.from(
    { length: 30 },
    (_, i) => 8.1 + Math.sin(i * 0.42) * 0.24 + Math.cos(i * 0.81) * 0.09,
  ),
  running = true;
function values() {
  return Object.fromEntries(Object.entries(inputs).map(([k, v]) => [k, Number(v.value)]));
}
function refreshMetrics() {
  const v = values();
  document.querySelector('#phOut').textContent = v.ph.toFixed(1);
  document.querySelector('#oxygenOut').textContent = v.oxygen.toFixed(1) + ' mg/L';
  document.querySelector('#tempOut').textContent = v.temp.toFixed(1) + ' °C';
  document.querySelector('#turbidityOut').textContent = v.turbidity + ' NTU';
  document.querySelector('#metricPh').textContent = v.ph.toFixed(1);
  document.querySelector('#metricOxygen').textContent = v.oxygen.toFixed(1);
  document.querySelector('#metricTemp').textContent = v.temp.toFixed(1) + '°';
  document.querySelector('#metricTurbidity').textContent = v.turbidity;
  updateStatus();
  drawChart();
}
function updateStatus() {
  const el = document.querySelector('#waterStatus'),
    msg = document.querySelector('#statusExplanation');
  if (!el || !msg) return;
  const v = values();
  const issues = [
    !(v.ph >= 6.5 && v.ph <= 8.5),
    v.oxygen < 5,
    v.temp > 28 || v.temp < 4,
    v.turbidity > 20,
  ].filter(Boolean).length;
  el.className = issues === 0 ? 'status-good' : issues === 1 ? 'status-caution' : 'status-alert';
  el.textContent = t(issues === 0 ? 'sim.good' : issues === 1 ? 'sim.caution' : 'sim.alert');
  msg.textContent = t(
    issues === 0 ? 'sim.goodDesc' : issues === 1 ? 'sim.cautionDesc' : 'sim.alertDesc',
  );
}
function applyPreset(name) {
  const p = presets[name];
  Object.keys(p).forEach((k) => (inputs[k].value = p[k]));
  samples = Array.from({ length: 30 }, (_, i) =>
    Math.max(0, Math.min(15, p.oxygen + Math.sin(i * 0.42) * 0.22 + Math.cos(i * 0.91) * 0.09)),
  );
  document
    .querySelectorAll('.preset')
    .forEach((b) => b.classList.toggle('active', b.dataset.preset === name));
  refreshMetrics();
}
Object.values(inputs).forEach((input) =>
  input.addEventListener('input', () => {
    document.querySelectorAll('.preset').forEach((b) => b.classList.remove('active'));
    samples[samples.length - 1] = values().oxygen;
    refreshMetrics();
  }),
);
document
  .querySelectorAll('[data-preset]')
  .forEach((b) => b.addEventListener('click', () => applyPreset(b.dataset.preset)));
const canvas = document.querySelector('#trendCanvas');
function drawChart() {
  const box = canvas.getBoundingClientRect();
  if (!box.width || !box.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2),
    w = box.width,
    h = box.height;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);
  const pad = { l: 9, r: 8, t: 15, b: 14 },
    chartH = h - pad.t - pad.b,
    chartW = w - pad.l - pad.r;
  for (let i = 0; i <= 4; i++) {
    const y = pad.t + (chartH / 4) * i;
    ctx.strokeStyle = 'rgba(118,171,190,.15)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  const points = samples.map((v, i) => ({
    x: pad.l + (i / (samples.length - 1)) * chartW,
    y: pad.t + chartH - (v / 15) * chartH,
  }));
  const gradient = ctx.createLinearGradient(0, pad.t, 0, h);
  gradient.addColorStop(0, 'rgba(111,232,208,.28)');
  gradient.addColorStop(1, 'rgba(111,232,208,0)');
  ctx.beginPath();
  ctx.moveTo(points[0].x, h);
  points.forEach((p) => ctx.lineTo(p.x, p.y));
  ctx.lineTo(points.at(-1).x, h);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.beginPath();
  points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.strokeStyle = '#83e9d8';
  ctx.lineWidth = 2.7;
  ctx.stroke();
  const last = points.at(-1);
  ctx.beginPath();
  ctx.arc(last.x, last.y, 4, 0, Math.PI * 2);
  ctx.fillStyle = '#b4fff0';
  ctx.fill();
}
window.addEventListener('resize', drawChart);
setInterval(() => {
  if (!running || document.hidden) return;
  const v = values().oxygen;
  const last = samples.at(-1);
  samples.push(Math.max(0, Math.min(15, last * 0.55 + v * 0.45 + (Math.random() - 0.5) * 0.22)));
  samples.shift();
  drawChart();
}, 1400);
document.querySelector('#toggleAnimation').addEventListener('click', (e) => {
  running = !running;
  e.target.textContent = t(running ? 'sim.pause' : 'sim.resume');
});
document.querySelector('#downloadCsv').addEventListener('click', () => {
  const rows = [
    'sample,dissolved_oxygen_mg_L,synthetic_data',
    ...samples.map((n, i) => `${i + 1},${n.toFixed(3)},true`),
  ];
  const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'water2data_demo_simulation.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
const form = document.querySelector('#contactForm');
const feedback = document.querySelector('#formFeedback');
document.querySelector('#donateButton').addEventListener('click', () => {
  if (SITE_CONFIG.donationUrl && /^https:\/\//.test(SITE_CONFIG.donationUrl)) {
    window.open(SITE_CONFIG.donationUrl, '_blank', 'noopener,noreferrer');
    return;
  }
  form.elements.subject.value = 'donation';
  document.querySelector('#contact').scrollIntoView({ behavior: 'smooth' });
  form.elements.name.focus({ preventScroll: true });
});
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = form.elements.name.value.trim(),
    email = form.elements.email.value.trim(),
    subject = form.elements.subject.selectedOptions[0].textContent,
    message = form.elements.message.value.trim();
  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    feedback.textContent = t('contact.error');
    return;
  }
  const body = `Water2Data\nName: ${name}\nEmail: ${email}\nTopic: ${subject}\n\n${message}`;
  if (SITE_CONFIG.contactEmail) {
    location.href = `mailto:${encodeURIComponent(SITE_CONFIG.contactEmail)}?subject=${encodeURIComponent('Water2Data — ' + subject)}&body=${encodeURIComponent(body)}`;
    feedback.textContent = t('contact.mailto');
    return;
  }
  try {
    await navigator.clipboard.writeText(body);
    feedback.textContent = t('contact.copied');
  } catch {
    feedback.textContent = t('contact.manual');
    const pre = document.createElement('textarea');
    pre.value = body;
    pre.readOnly = true;
    pre.rows = 7;
    pre.style.width = '100%';
    pre.style.marginTop = '10px';
    feedback.append(pre);
    pre.select();
  }
});
changeLanguage(language);
applyPreset('balanced');
