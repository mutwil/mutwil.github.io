// Run before the game modules so loading time counts toward the studio credit.
(() => {
  const params = new URLSearchParams(location.search);
  const tools = ['sandbox', 'trailer', 'breachLab', 'bosses', 'landmarks', 'shotRange'];
  if (tools.some(key => params.get(key) === '1')) return;

  const root = document.getElementById('root');
  const splash = document.createElement('button');
  splash.type = 'button';
  splash.id = 'studio-splash';
  splash.setAttribute('aria-label', 'Recompile Reality. Skip intro');
  splash.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;width:100%;height:100%;border:0;padding:0;background:#000;cursor:pointer';
  const logo = new Image();
  logo.alt = 'Recompile Reality';
  logo.draggable = false;
  logo.style.cssText = 'width:min(42vmin,480px);height:auto;display:block';
  document.body.append(splash);

  let elapsed = false;
  let hold;
  const ready = new MutationObserver(finish);
  ready.observe(root, { childList: true });
  const fallback = setTimeout(remove, 12000);

  function remove() {
    logo.onload = null;
    clearTimeout(hold);
    clearTimeout(fallback);
    ready.disconnect();
    window.removeEventListener('keydown', skip, true);
    splash.remove();
  }

  function reducedMotion() {
    return matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.classList.contains('reduced-motion');
  }

  function finish() {
    if (!elapsed || !root.firstElementChild) return;
    ready.disconnect();
    if (reducedMotion()) return remove();
    // Fade the mark to black before revealing the title art.
    logo.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 450, easing: 'ease-in-out', fill: 'forwards',
    });
    splash.animate([{ opacity: 1 }, { opacity: 0 }], {
      delay: 450, duration: 550, easing: 'ease-in-out',
    }).onfinish = remove;
  }

  function skip(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    event.preventDefault();
    event.stopPropagation();
    remove();
  }

  splash.addEventListener('click', skip);
  window.addEventListener('keydown', skip, true);
  logo.onerror = remove;
  logo.onload = () => {
    // Keep the black screen until the full PNG has arrived, even on a slow link.
    splash.append(logo);
    if (!reducedMotion()) logo.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 500, easing: 'ease-out',
    });
    hold = setTimeout(() => {
      elapsed = true;
      finish();
    }, 1600);
  };
  logo.src = new URL('recompile-reality.png', document.currentScript.src).href;
})();
