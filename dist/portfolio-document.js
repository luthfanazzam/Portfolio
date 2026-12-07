(() => {
  const embedded = window.parent !== window && new URLSearchParams(location.search).get('in') === 'desktop';
  if (!embedded) return;
  const base = document.documentElement.dataset.portfolioBase ?? '';
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const link = event.target.closest('a[href]');
    if (!link || link.hasAttribute('download') || link.target === '_blank') return;
    const href = link.getAttribute('href');
    if (href.startsWith('#')) return;
    const url = new URL(link.href);
    const path = base && url.pathname.startsWith(base + '/') ? url.pathname.slice(base.length) : url.pathname;
    if (url.origin !== location.origin || !/^\/(?:work(?:\/[^/]+)?|playground|about|contact)?\/?$/.test(path)) return;
    event.preventDefault();
    window.parent.postMessage({type: 'portfolio-navigation', path}, location.origin);
  });
})();
