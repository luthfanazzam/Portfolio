(() => {
  const items = [
    ['Payment Cards', 'Choose a card and add a payment method.', '/assets/4a2659ba1eb48f9609dd.png'],
    ['Photo Gallery', 'Browse a photo collection and confirm deletion.', '/assets/12f0a62ace7883d37d97.png'],
    ['Weather', 'Current conditions and the weekly forecast.', '/assets/cfde77da99bf4549c1d2.png'],
    ['News Reader', 'Browse headlines and read a full article.', '/assets/f712c21375b070896154.png'],
    ['Calculator', 'Light and dark interface exploration.', '/assets/a3ec10b3779cf5e10107.png'],
    ['Place Discovery', 'Find a place and explore its details.', '/assets/caa6edceb00aef3fbead.png'],
    ['Login', 'Empty and completed sign-in form states.', '/assets/97c7bf526f9611dfe3be.png'],
    ['Wallet Top Up', 'Enter an amount and review the transaction.', '/assets/e8a48975344a3ab91920.png'],
    ['Create Account', 'Registration fields and completed form states.', '/assets/952f6fd990dcaf96c7b7.png']
  ];
  const gallery = document.querySelector('#studio-gallery');
  const grid = gallery.querySelector('.gallery-grid');
  const detail = gallery.querySelector('.gallery-detail');
  const image = detail.querySelector('img');
  const title = detail.querySelector('strong');
  const description = detail.querySelector('p');
  const status = gallery.querySelector('.gallery-status');
  const count = gallery.querySelector('[data-gallery-count]');
  const all = gallery.querySelector('[data-gallery-grid]');
  const prev = gallery.querySelector('[data-gallery-prev]');
  const next = gallery.querySelector('[data-gallery-next]');
  const scroll = gallery.querySelector('.gallery-scroll');
  let current = -1;
  let selected = 0;
  let trigger;

  function showGrid(restoreFocus = false) {
    current = -1;
    grid.hidden = false;
    detail.hidden = true;
    status.hidden = true;
    all.setAttribute('aria-pressed', 'true');
    prev.disabled = next.disabled = true;
    count.textContent = `${items.length} designs`;
    if (restoreFocus) grid.querySelectorAll('button')[selected].focus();
    else scroll.scrollTop = 0;
  }

  function showDesign(index) {
    if (index < 0 || index >= items.length) return;
    current = selected = index;
    const [name, summary, url] = items[index];
    grid.hidden = true;
    detail.hidden = false;
    status.hidden = false;
    image.hidden = true;
    status.textContent = 'Loading design…';
    title.textContent = name;
    description.textContent = summary;
    image.alt = name + ' interface design';
    image.src = url;
    all.setAttribute('aria-pressed', 'false');
    prev.disabled = index === 0;
    next.disabled = index === items.length - 1;
    count.textContent = `${index + 1} of ${items.length}`;
    scroll.scrollTop = 0;
    if (!gallery.contains(document.activeElement) || document.activeElement.disabled ||
        grid.contains(document.activeElement)) all.focus();
  }

  image.addEventListener('load', () => {
    image.hidden = false;
    status.hidden = true;
  });
  image.addEventListener('error', () => {
    image.hidden = true;
    status.hidden = false;
    status.textContent = 'This design image could not load. Choose another design or return to the gallery.';
  });

  items.forEach(([name, , url], index) => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    const thumb = document.createElement('img');
    thumb.src = url;
    thumb.alt = '';
    thumb.loading = 'lazy';
    thumb.width = 240;
    thumb.height = 160;
    const label = document.createElement('span');
    label.textContent = name;
    button.append(thumb, label);
    button.addEventListener('click', () => showDesign(index));
    item.append(button);
    grid.append(item);
  });

  all.addEventListener('click', () => showGrid(true));
  prev.addEventListener('click', () => showDesign(current - 1));
  next.addEventListener('click', () => showDesign(current + 1));
  gallery.addEventListener('keydown', event => {
    if (current < 0) return;
    if (event.key === 'ArrowLeft') { event.preventDefault(); showDesign(current - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); showDesign(current + 1); }
  });
  gallery.addEventListener('cancel', event => {
    if (current < 0) return;
    event.preventDefault();
    showGrid(true);
  });
  gallery.addEventListener('close', () => trigger?.focus());

  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-reader="Playground"]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
        event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const source = link.closest('dialog');
    trigger = source?.id === 'studio-launcher' ? document.querySelector('[data-launcher]') :
      source?.id === 'search-dialog' ? document.querySelector('#open-search') :
      link.closest('.menu')?.parentElement.querySelector('summary') ?? link;
    if (source?.open) source.close();
    showGrid();
    gallery.showModal();
    all.focus();
  });
})();
