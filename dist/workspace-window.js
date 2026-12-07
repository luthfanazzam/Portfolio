(() => {
  const panel = document.querySelector('#project-window');
  const pane = panel.querySelector('#project-content');
  const path = panel.querySelector('#project-path');
  const query = panel.querySelector('#project-query');
  const count = panel.querySelector('#project-count');
  const header = panel.querySelector('.window-header');
  const searchDialog = document.querySelector('#search-dialog');
  const folderNames = { all: 'All projects', product: 'Product design', brand: 'Brand identity' };
  const projects = [
    ['astra-account-registration', 'Astra Account Registration', 'product', 'Redesigning registration for Students and Job Seekers.', '/assets/registration/account-choice-current.png'],
    ['daihatsu-booking-service', 'Daihatsu Booking Service', 'product', 'Making it easier to book a vehicle service online.', '/assets/booking/booking-desktop.png'],
    ['teman-bicaramu', 'Teman Bicaramu', 'product', 'A mobile design exploration for booking a first consultation.', '/assets/teman-bicaramu/home.png'],
    ['bksa-logo-design', 'BKSA Astra', 'brand', 'A visual identity for Astra’s social welfare initiatives.', '/assets/bksa-logo-original.png'],
    ['invite-logo-design', 'INVITE by airsys', 'brand', 'A visual identity for an interactive video interview platform.', '/assets/invite-logo-original.png']
  ];
  const actions = Object.fromEntries(
    [...panel.querySelectorAll('[data-action]')].map(button => [button.dataset.action, button])
  );
  const workLinks = [...document.querySelectorAll('a[href]')].filter(link =>
    new URL(link.href).pathname === '/work/' && !link.hasAttribute('data-direct')
  );
  let history = ['all'];
  let position = 0;
  let view = 'grid';
  let minimized = false;
  let opener;
  let drag;

  function render() {
    const location = history[position];
    const project = projects.find(([slug]) => slug === location);
    const folder = project ? project[2] : location;
    const filter = query.value.trim().toLowerCase();
    const visible = projects.filter(([slug, title, group]) =>
      (filter || folder === 'all' || group === folder) &&
      (title.toLowerCase().includes(filter) || slug.includes(filter))
    );

    actions.back.disabled = position === 0;
    actions.forward.disabled = position === history.length - 1;
    panel.querySelectorAll('.window-sidebar button').forEach(button => {
      button.setAttribute('aria-current', String(button.dataset.folder === folder));
    });
    panel.querySelectorAll('[data-view]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.view === view));
    });
    path.innerHTML = '<button type="button" data-folder="all">Projects</button>';
    if (folder !== 'all') path.insertAdjacentHTML('beforeend',
      `<span aria-hidden="true">/</span><button type="button" data-folder="${folder}">${folderNames[folder]}</button>`);
    if (project && !filter) {
      const [slug, title, group, description, image] = project;
      const workUrl = panel.querySelector('[data-direct]').href;
      path.insertAdjacentHTML('beforeend', `<span aria-hidden="true">/</span><span aria-current="page">${title}</span>`);
      pane.innerHTML = `<article class="project-detail"><h3>${title}</h3><img class="project-preview" src="${image}" alt="${title} design preview" width="600" height="300"><p>${description}</p><a class="primary" href="${new URL(slug + '/', workUrl)}" data-direct data-reader="${title}">Read case study</a></article>`;
      count.textContent = folderNames[group];
      return;
    }
    const label = filter ? 'Search results' : folderNames[folder];
    pane.innerHTML = visible.length ? `<div class="project-${view}" aria-label="${label}">${visible.map(
      ([slug, title, group]) => `<button type="button" class="project-item" data-project="${slug}"><span class="project-glyph" aria-hidden="true">${group === 'brand' ? 'ID' : 'UX'}</span><strong>${title}</strong><small>${folderNames[group]}</small></button>`
    ).join('')}</div>` : '<p>No matching projects.</p>';
    count.textContent = `${visible.length} ${visible.length === 1 ? 'project' : 'projects'}`;
  }

  function navigate(location) {
    query.value = '';
    if (history[position] !== location) {
      history = [...history.slice(0, position + 1), location];
      position += 1;
    }
    render();
    path.querySelector('button').focus();
  }

  function open(link, location) {
    if (searchDialog.open) searchDialog.close();
    if (!panel.open) {
      opener = link.closest('#search-dialog') ? document.querySelector('#open-search') :
        link.closest('.menu')?.parentElement.querySelector('summary') ?? link;
      panel.show();
    }
    if (!minimized || location !== 'all') navigate(location);
    else path.querySelector('button').focus();
    minimized = false;
  }

  function hide(keepState) {
    minimized = keepState;
    panel.close();
    if (!keepState) {
      query.value = '';
      history = ['all'];
      position = 0;
      panel.classList.remove('expanded');
      panel.removeAttribute('style');
      actions.expand.setAttribute('aria-label', 'Expand window');
      actions.expand.title = 'Expand';
      actions.expand.setAttribute('aria-pressed', 'false');
    }
    opener?.focus();
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || link.hasAttribute('data-direct') || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const url = new URL(link.href);
    const project = projects.find(([slug]) => url.pathname === `/work/${slug}/`);
    if (!workLinks.includes(link) && !project) return;
    event.preventDefault();
    open(link, project?.[0] ?? 'all');
  });

  panel.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const {action, folder, project, view: nextView} = button.dataset;
    if (folder || project) navigate(folder || project);
    if (nextView) { view = nextView; render(); }
    if (action === 'close' || action === 'minimize') hide(action === 'minimize');
    if (action === 'back' || action === 'forward') {
      position += action === 'back' ? -1 : 1;
      query.value = '';
      render();
      if (button.disabled) path.querySelector('button').focus();
    }
    if (action === 'expand') {
      panel.removeAttribute('style');
      const expanded = panel.classList.toggle('expanded');
      button.setAttribute('aria-pressed', String(expanded));
      button.setAttribute('aria-label', expanded ? 'Restore window' : 'Expand window');
      button.title = expanded ? 'Restore' : 'Expand';
    }
  });
  query.addEventListener('input', render);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && panel.open && panel.contains(document.activeElement)) hide(false);
  });

  header.addEventListener('pointerdown', event => {
    if (event.button !== 0 || event.target.closest('button') || panel.classList.contains('expanded')) return;
    const bounds = panel.getBoundingClientRect();
    drag = { id: event.pointerId, x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    header.setPointerCapture(event.pointerId);
  });
  header.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const bounds = panel.getBoundingClientRect();
    panel.style.margin = '0';
    panel.style.left = Math.max(0, Math.min(innerWidth - bounds.width, event.clientX - drag.x)) + 'px';
    panel.style.top = Math.max(0, Math.min(innerHeight - bounds.height, event.clientY - drag.y)) + 'px';
    panel.style.right = panel.style.bottom = 'auto';
  });
  header.addEventListener('lostpointercapture', () => { drag = undefined; });
  window.addEventListener('resize', () => panel.removeAttribute('style'));
})();
