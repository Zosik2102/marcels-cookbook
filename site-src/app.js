// README.md · Marcel's Cookbook: filtry, drukowanie, blokada wygaszania ekranu, tryb offline
(() => {
  // filtry kategorii na stronie głównej
  const chips = document.querySelectorAll('.chip[data-f]');
  if (chips.length) {
    const apply = f => {
      chips.forEach(c => c.setAttribute('aria-pressed', String(c.dataset.f === f)));
      document.querySelectorAll('.cat-section').forEach(s => s.classList.toggle('hidden', f !== 'all' && s.dataset.cat !== f));
    };
    chips.forEach(c => c.addEventListener('click', () => { apply(c.dataset.f); history.replaceState(null, '', c.dataset.f === 'all' ? location.pathname : '#' + c.dataset.f); }));
    const h = location.hash.slice(1);
    if (h && document.querySelector(`.chip[data-f="${h}"]`)) apply(h);
  }

  // drukowanie pojedynczego przepisu: kolor albo oszczędnie
  document.querySelectorAll('[data-print]').forEach(b => b.addEventListener('click', () => {
    const root = document.querySelector('.print-root');
    root.classList.remove('m-color', 'm-eco');
    root.classList.add('m-' + b.dataset.print);
    window.print();
  }));

  // nie gaś ekranu podczas gotowania
  const wake = document.getElementById('wake');
  if (wake && 'wakeLock' in navigator) {
    wake.hidden = false;
    let lock = null;
    const acquire = async () => { try { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { if (!wake._off) return; }); wake.setAttribute('aria-pressed', 'true'); } catch { wake.setAttribute('aria-pressed', 'false'); } };
    wake.addEventListener('click', async () => {
      if (lock) { wake._off = true; await lock.release(); lock = null; wake.setAttribute('aria-pressed', 'false'); }
      else { wake._off = false; await acquire(); }
    });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && wake.getAttribute('aria-pressed') === 'true' && !wake._off) acquire(); });
  }

  // offline
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    const base = document.querySelector('link[rel="manifest"]').href.replace(/manifest\.webmanifest.*$/, '');
    navigator.serviceWorker.register(base + 'sw.js').catch(() => {});
  }
})();
