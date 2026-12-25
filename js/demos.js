/* Connected product demos: the two products are fully functional individual HTML apps. */
(function () {
  const demoFrame = document.getElementById('productDemoFrame');
  const loading = document.getElementById('productDemoLoading');
  const standalone = document.getElementById('demoStandalone');
  const title = document.getElementById('demoViewerTitle');
  const viewer = document.getElementById('productFrameShell');
  const selectButtons = [...document.querySelectorAll('.product-demo-card')];
  // ?v= makes browsers load a changed demo instead of a cached copy; update it when a demo changes.
  const files = {
    atlas: 'demos/platform.html?v=20261225',
    device: 'demos/decapod.html?v=20261225',
  };
  let current = 'atlas';
  function sendLanguage() {
    try {
      demoFrame.contentWindow.postMessage(
        { type: 'w2d-language', language: document.documentElement.lang === 'hy' ? 'hy' : 'en' },
        '*',
      );
    } catch (e) {}
  }
  function loadDemo(which) {
    current = which === 'device' ? 'device' : 'atlas';
    selectButtons.forEach((btn) => {
      const selected = btn.dataset.demo === current;
      btn.classList.toggle('active', selected);
      btn.setAttribute('aria-pressed', String(selected));
    });
    const key = current === 'device' ? 'demo.device' : 'demo.atlas';
    title.setAttribute('data-i18n', key);
    const strings = window.W2D_DEMO_I18N || {};
    const isHy = document.documentElement.lang === 'hy';
    title.textContent = isHy
      ? current === 'device'
        ? 'Decapod սարքի սիմուլյացիա'
        : 'Water2Data ջրային քարտեզ'
      : current === 'device'
        ? 'Decapod Device Simulator'
        : 'Water2Data Water Atlas';
    standalone.href = files[current];
    if (loading) loading.style.display = 'grid';
    if (window.W2D_EMBEDDED_DEMOS && window.W2D_EMBEDDED_DEMOS[current]) {
      const encoded = window.W2D_EMBEDDED_DEMOS[current];
      const binary = atob(encoded);
      const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      demoFrame.removeAttribute('src');
      demoFrame.srcdoc = new TextDecoder().decode(bytes);
      // In an offline standalone website, the source lives directly inside this page.
      standalone.href = '#simulation';
      standalone.onclick = (event) => {
        event.preventDefault();
        if (!document.fullscreenElement) {
          viewer.requestFullscreen?.();
        } else {
          document.exitFullscreen?.();
        }
      };
    } else {
      demoFrame.removeAttribute('srcdoc');
      demoFrame.src = files[current];
      standalone.onclick = null;
    }
  }
  selectButtons.forEach((btn) => btn.addEventListener('click', () => loadDemo(btn.dataset.demo)));
  demoFrame.addEventListener('load', () => {
    if (loading) loading.style.display = 'none';
    sendLanguage();
  });
  document.getElementById('demoFullscreen')?.addEventListener('click', () => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.();
      return;
    }
    viewer.requestFullscreen?.();
  });
  window.addEventListener('w2d-language-change', sendLanguage);
  // Start immediately so it also works when the page is opened from the local disk.
  loadDemo('atlas');
})();
