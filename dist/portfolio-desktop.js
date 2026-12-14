(() => {
  const scriptURL = document.currentScript?.src;
  const revision = scriptURL ? new URL(scriptURL).searchParams.get('v') : null;
  const basePath = document.documentElement?.dataset.portfolioBase ?? '';
  const hosted = path => path.startsWith(basePath + '/') && basePath ? path : basePath + path;
  const select = selector => document.querySelector(selector);
  const app = select('#portfolio-window');
  const content = select('#app-content');
  const overview = content.firstElementChild.cloneNode(true);
  const titlebar = select('#titlebar');
  const windowTitle = select('#window-title');
  const activeApp = select('#active-app');
  const sidebar = app.querySelector('.sidebar');
  const appBody = app.querySelector('.app-body');
  const backButton = select('.window-back');
  const galleryToolbar = select('.app-toolbar');
  const galleryControls = select('.gallery-controls');
  const galleryPosition = select('#gallery-position');
  const previousDesign = galleryControls.querySelector('[data-step="-1"]');
  const nextDesign = galleryControls.querySelector('[data-step="1"]');
  const expandButton = select('[data-window="expand"]');
  const entry = select('.entry-screen');
  const unlockButton = select('#enter-workspace');
  const startupProgress = select('#startup-progress');
  const search = select('#search-panel');
  const launchpad = select('#launchpad');
  const launchpadQuery = select('#launchpad-query');
  const launchpadApps = [...launchpad.querySelectorAll('.launchpad-grid a')];
  const launchpadEmpty = select('#launchpad-empty');
  const globalQuery = select('#global-query');
  const globalResults = select('#global-results');
  const sections = new Map([
    ['/', 'Portfolio'], ['/work/', 'Selected Work'], ['/playground/', 'Playground'],
    ['/about/', 'About'], ['/contact/', 'Contact']
  ]);
  const aliases = new Map([
    ['artefact-review', 'astra-account-registration'], ['willow-ash', 'daihatsu-booking-service'],
    ['frame-festival', 'bksa-logo-design'], ['fern-quarterly', 'invite-logo-design']
  ]);
  const artwork = {
    registration: ['/assets/registration/account-choice-current.png', '/assets/registration/account-choice-mobile.png'],
    booking: ['/assets/booking/outlet-list.png', '/assets/booking/booking-mobile.png'],
    teman: ['/assets/teman-bicaramu/home.png', '/assets/teman-bicaramu/review.png'],
    bksa: ['/assets/bksa-logo-original.png'],
    invite: ['/assets/invite-logo-original.png']
  };
  const workOrder = ['registration', 'booking', 'teman', 'bksa', 'invite'];
  const loadJSON = async path => {
    if (window.portfolioOffline) return window.portfolioOffline.data[path];
    const response = await fetch(hosted(path));
    if (!response.ok) throw new Error('Unable to load ' + path);
    return response.json();
  };
  const projectData = loadJSON('/portfolio-projects.json')
    .then(data => {
      const projects = new Map(Object.values(data).map(project => [project.id, project]));
      return workOrder.map(id => projects.get(id)).filter(Boolean);
    }).catch(() => null);
  const galleryData = loadJSON('/playground-items.json').catch(() => null);
  let route = '/';
  let renderVersion = 0;
  let currentGallery = [];
  let drag;
  let workspaceOpen = false;
  let locked = false;
  let lastSearchTrigger;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function cleanPath(path) {
    const parts = path.split('/').filter(Boolean);
    if (parts[0] === 'work' && parts[1]) parts[1] = aliases.get(parts[1]) ?? parts[1];
    if (parts.length > 2 || !sections.has(parts.length ? '/' + parts[0] + '/' : '/')) return '/';
    if (parts.length === 2 && !['work', 'playground'].includes(parts[0])) return '/';
    return parts.length ? '/' + parts.join('/') + '/' : '/';
  }

  function asset(path) {
    return window.portfolioOffline?.asset(path) ?? hosted(path);
  }

  function routeFromLocation() {
    return cleanPath(location.hash.startsWith('#/') ? location.hash.slice(1) : '/');
  }

  function locationFor(path) {
    const hash = path === '/' ? '' : '#' + path;
    return window.portfolioOffline ? hash || '#/' : hosted('/') + hash;
  }

  function routeLink(path, label, className) {
    const link = element('a', className, label);
    link.dataset.route = path;
    link.href = locationFor(path);
    return link;
  }

  function showWindow(open) {
    workspaceOpen = open;
    app.hidden = locked || !open;
  }

  function setExpanded(expanded) {
    app.style.removeProperty("--window-width");
    app.style.removeProperty("--window-height");
    app.classList.remove('is-floating');
    app.style.removeProperty('left');
    app.style.removeProperty('top');
    app.style.removeProperty('width');
    app.classList.toggle('is-expanded', expanded);
    expandButton.setAttribute('aria-pressed', String(expanded));
    expandButton.setAttribute('aria-label', expanded ? 'Restore window size' : 'Expand window');
    expandButton.title = expanded ? 'Restore size' : 'Expand';
  }

  function refreshNavigation() {
    const section = route === '/' ? '/' : '/' + route.split('/')[1] + '/';
    for (const link of document.querySelectorAll('.sidebar a[data-route],.dock a[data-route],.system-nav a[data-route]')) {
      const activeSection = !sidebar.hidden && !sidebar.contains(link) ? '/' : section;
      if (link.dataset.route === activeSection) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
  }

  function setPageTitle(name) {
    const label = sidebar.hidden ? name : 'Portfolio';
    windowTitle.textContent = label;
    activeApp.textContent = label;
    document.title = route === '/' ? 'Luthfan Azzam — Product Designer' : name + ' — Luthfan Azzam';
  }

  function folderHeading(name, description) {
    const section = element('section', 'folder-content collection-overview');
    const heading = element('header', 'collection-heading');
    heading.append(element('h1', '', name), element('p', '', description));
    section.append(heading);
    return section;
  }

  function projectArtwork(project) {
    const art = element('div', 'project-art project-art-' + project.id);
    const images = artwork[project.id];
    const logoTile = images.length === 1 ? element('span', 'project-logo-mark') : null;
    const imageGroup = logoTile ? element('span', 'project-logo-crop') : art;
    for (const path of images) {
      const img = element('img');
      img.src = asset(path);
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      imageGroup.append(img);
    }
    if (logoTile) {
      logoTile.append(imageGroup);
      art.append(logoTile);
    }
    return art;
  }

  function projectCard(project) {
    const link = routeLink('/work/' + project.slug + '/', '', 'project-card');
    const label = element('div', 'project-label');
    label.append(element('p', '', project.category), element('h3', '', project.title));
    const thumbnail = element('template');
    thumbnail.innerHTML = project.thumbnail;
    for (const image of thumbnail.content.querySelectorAll('img')) {
      image.src = asset(image.getAttribute('src'));
    }
    link.append(thumbnail.content, label);
    return link;
  }

  async function showWork(version) {
    setPageTitle('Selected Work');
    const section = folderHeading('Selected Work', 'Case studies on registration, service booking, online consultation, and brand identity.');
    const status = element('p', '', 'Loading projects…');
    status.setAttribute('role', 'status');
    section.append(status);
    content.append(section);
    const projects = await projectData;
    if (version !== renderVersion) return;
    if (!projects) {
      status.replaceChildren('Projects are temporarily unavailable. ', element('a', '', 'Open Work page'));
      status.lastElementChild.href = hosted('/work/');
      return;
    }
    status.remove();
    const grid = element('div', 'project-grid');
    grid.append(...projects.map(projectCard));
    section.append(grid);
  }

  function galleryCard(item) {
    const link = routeLink('/playground/' + item.id + '/', '', 'gallery-card');
    const img = element('img');
    img.src = asset(item.src);
    img.alt = '';
    img.loading = 'lazy';
    img.width = 1672;
    img.height = 941;
    const label = element('div', 'gallery-label');
    const arrow = element('span', 'gallery-arrow', '›');
    arrow.setAttribute('aria-hidden', 'true');
    label.append(element('span', 'gallery-card-title', item.title), arrow);
    link.append(img, label);
    return link;
  }

  function collectionPreview(name, entries, index, previewClass, previewLabel) {
    let layout = content.querySelector('.gallery-browser');
    if (!layout) {
      layout = element('div', 'gallery-browser');
      layout.dataset.collection = name;
      const rail = element('nav', 'gallery-rail');
      rail.setAttribute('aria-label', name);
      for (const entry of entries) {
        const link = routeLink(entry.path, '', 'gallery-thumbnail');
        if (entry.project) {
          link.append(projectArtwork(entry.project));
        } else {
          const image = element('img');
          image.src = asset(entry.thumbnail);
          image.alt = '';
          image.loading = 'lazy';
          link.append(image);
        }
        link.append(element('span', '', entry.title));
        rail.append(link);
      }
      const preview = element('section', previewClass);
      preview.setAttribute('aria-label', previewLabel);
      layout.append(rail, preview);
      content.replaceChildren(layout);
    }

    const thumbnails = [...layout.querySelectorAll('.gallery-thumbnail')];
    thumbnails.forEach((link, position) => {
      if (position === index) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    thumbnails[index].scrollIntoView({block: 'nearest', inline: 'nearest'});
    return layout.lastElementChild;
  }

  async function showDockWork(id, version) {
    setPageTitle('Selected Work');
    const loading = element('p', 'status', 'Loading projects…');
    loading.setAttribute('role', 'status');
    if (!content.querySelector('.gallery-browser')) content.append(loading);
    const projects = await projectData;
    if (version !== renderVersion) return;
    if (!projects?.length) {
      const fallback = element('a', '', 'Open Work page');
      fallback.href = hosted('/work/');
      loading.replaceChildren('Projects are temporarily unavailable. ', fallback);
      return;
    }

    const index = Math.max(0, projects.findIndex(project => project.slug === id));
    const entries = projects.map(project => ({
      path: '/work/' + project.slug + '/',
      project,
      title: project.title
    }));
    const preview = collectionPreview('Selected Work projects', entries, index, 'app-content', 'Project details');
    content.classList.add('has-frame');
    showDocument(entries[index].path, entries[index].title, preview);
  }

  function showDockGallery(items, index) {
    const entries = items.map(item => ({
      path: '/playground/' + item.id + '/',
      thumbnail: item.src,
      title: item.title
    }));
    const preview = collectionPreview('Playground designs', entries, index, 'gallery-preview', 'Image preview');
    const item = items[index];
    const figure = element('figure', 'gallery-preview-figure');
    const caption = element('figcaption', 'gallery-preview-caption');
    caption.append(element('h1', '', item.title), element('p', '', item.description));
    const image = element('img');
    image.alt = item.title + ' interface design';
    image.addEventListener('error', () => image.replaceWith(element('p', 'status', 'The design image could not load.')));
    image.src = asset(item.src);
    figure.append(caption, image);
    preview.replaceChildren(figure);
    preview.scrollTop = 0;
  }

  async function showGallery(id, version) {
    setPageTitle('Playground');
    const loading = element('p', 'status', 'Loading gallery…');
    loading.setAttribute('role', 'status');
    if (!content.querySelector('.gallery-browser')) content.append(loading);
    const items = await galleryData;
    if (version !== renderVersion) return;
    if (!items?.length) {
      loading.replaceChildren('The gallery is temporarily unavailable. ', element('a', '', 'Open Playground page'));
      loading.lastElementChild.href = hosted('/playground/');
      return;
    }
    currentGallery = items;
    const index = items.findIndex(item => item.id === id);
    if (sidebar.hidden) {
      showDockGallery(items, Math.max(0, index));
      return;
    }
    if (id && index === -1) {
      loading.replaceChildren('This design could not be found. ', routeLink('/playground/', 'Browse all designs'));
      return;
    }
    if (index === -1) {
      const section = folderHeading('Playground', 'Interface explorations and small design experiments.');
      const grid = element('div', 'gallery-grid');
      grid.append(...items.map(galleryCard));
      section.append(grid);
      content.replaceChildren(section);
      return;
    }
    const item = items[index];
    setPageTitle(item.title);
    const figure = element('figure', 'gallery-focus');
    const img = element('img');
    img.alt = item.title + ' interface design';
    img.addEventListener('error', () => img.replaceWith(element('p', 'status', 'The design image could not load.')));
    img.src = asset(item.src);
    const caption = element('figcaption');
    caption.append(element('h1', '', item.title), element('p', '', item.description));
    galleryPosition.textContent = (index + 1) + ' of ' + items.length;
    previousDesign.disabled = index === 0;
    nextDesign.disabled = index === items.length - 1;
    galleryControls.hidden = false;
    galleryToolbar.hidden = false;
    figure.append(img, caption);
    content.replaceChildren(figure);
  }

  function syncDocumentTheme(frame) {
    const root = frame?.contentDocument?.documentElement;
    if (root) {
      root.dataset.portfolioView = app.dataset.view;
      root.classList.toggle('portfolio-dark', document.body.classList.contains('cc-dark'));
    }
  }

  function showDocument(path, name, target = content) {
    if (target === content) setPageTitle(name);
    const frame = element('iframe', 'case-frame');
    frame.title = name;
    const loading = element('p', 'status document-loading', 'Loading ' + name + '…');
    loading.setAttribute('role', 'status');
    frame.classList.add('is-loading');
    frame.addEventListener('load', () => {
      syncDocumentTheme(frame);
      frame.classList.remove('is-loading');
      loading.remove();
    });
    if (window.portfolioOffline) frame.srcdoc = window.portfolioOffline.document(path);
    else {
      const query = new URLSearchParams({ in: 'desktop' });
      if (revision) query.set('v', revision);
      frame.src = hosted(path) + '?' + query;
    }
    target.classList.add('has-frame');
    target.replaceChildren(loading, frame);
  }

  async function render() {
    const version = ++renderVersion;
    refreshNavigation();
    galleryToolbar.hidden = true;
    galleryControls.hidden = true;
    content.classList.remove('has-frame');
    const [, section, id] = route.split('/');
    const dockCollection = sidebar.hidden && (section === 'playground' || (section === 'work' && Boolean(id)));
    const collectionName = section === 'work' ? 'Selected Work projects' : 'Playground designs';
    const activeCollection = content.querySelector('.gallery-browser')?.dataset.collection;
    if (!dockCollection || activeCollection !== collectionName) {
      content.replaceChildren();
      content.scrollTop = 0;
    }
    app.dataset.view = id && !dockCollection ? (section === 'work' ? 'case' : 'design') : section || 'overview';
    if (route === '/') {
      setPageTitle('Portfolio');
      content.append(overview.cloneNode(true));
    } else if (section === 'work' && dockCollection) {
      await showDockWork(id, version);
    } else if (route === '/work/') {
      await showWork(version);
    } else if (section === 'about') {
      setPageTitle('About');
      content.append(select('#about-profile').content.cloneNode(true));
    } else if (section === 'playground') {
      await showGallery(id, version);
    } else if (section === 'work') {
      setPageTitle('Case study');
      content.append(element('p', 'status', 'Loading case study…'));
      const projects = await projectData;
      if (version !== renderVersion) return;
      const project = projects?.find(entry => entry.slug === id);
      if (project) showDocument(route, project.title);
      else {
        const fallback = element('p', 'status', 'Case study unavailable. ');
        fallback.append(routeLink('/work/', 'Browse selected work'));
        content.replaceChildren(fallback);
      }
    } else {
      showDocument(route, sections.get(route));
    }
  }

  function navigate(target, inPortfolio = !sidebar.hidden, record = true) {
    if (locked) return;
    const next = cleanPath(target);
    const showSidebar = next === '/' || inPortfolio;
    const modeChanged = sidebar.hidden === showSidebar;
    const changed = next !== route || modeChanged;
    if (modeChanged) setExpanded(false);
    sidebar.hidden = !showSidebar;
    appBody.style.gridTemplateColumns = showSidebar ? '' : 'minmax(0, 1fr)';
    route = next;
    if (record && changed) {
      const url = new URL(location.href);
      url.hash = next === '/' ? '' : next;
      history.pushState({portfolioSidebar: showSidebar}, '', url);
    }
    const [, section, detail] = route.split('/');
    backButton.hidden = !detail || (section !== 'work' && !(section === 'playground' && showSidebar));
    backButton.disabled = false;
    showWindow(true);
    if (changed || !content.childElementCount) render();
    if (!document.activeElement?.closest('.gallery-rail')) content.focus({preventScroll: true});
  }

  function stepGallery(step) {
    if (!route.startsWith('/playground/')) return;
    const index = Math.max(0, currentGallery.findIndex(item => '/playground/' + item.id + '/' === route));
    const next = currentGallery[index + step];
    if (next) navigate('/playground/' + next.id + '/');
  }

  function searchMatches(entries) {
    const term = globalQuery.value.trim().toLowerCase();
    globalResults.hidden = !term;
    if (!term) {
      globalResults.replaceChildren();
      return;
    }
    const words = term.split(/\s+/);
    const matches = entries.filter(([,name,category]) =>
      words.every(word => (name + ' ' + category).toLowerCase().includes(word)))
      .sort((a, b) => Number(b[1].toLowerCase().startsWith(term)) - Number(a[1].toLowerCase().startsWith(term)));
    const results = matches.map(([path,name,category]) => {
      const icon = element('span', 'menu-art');
      icon.dataset.icon = path === '/' ? 'home' : ({work: 'work', playground: 'gallery', about: 'about', contact: 'contact'})[path.split('/')[1]];
      icon.setAttribute('aria-hidden', 'true');
      const link = routeLink(path, '');
      link.append(icon, element('span', 'spotlight-result-title', name), element('small', '', category));
      return link;
    });
    if (!results.length) {
      const empty = element('p', 'status', 'No results found.');
      empty.setAttribute('role', 'status');
      results.push(empty);
    }
    globalResults.replaceChildren(...results);
  }

  const searchable = Promise.all([projectData, galleryData]).then(([projects, designs]) => [
    ...[...sections.entries()].map(([path,name]) => [path,name,'Page']),
    ...(projects ?? []).map(item => ['/work/' + item.slug + '/', item.title, item.category]),
    ...(designs ?? []).map(item => ['/playground/' + item.id + '/', item.title, 'Playground'])
  ]);
  function openSearch(trigger) {
    if (locked || launchpad.open) return;
    if (search.open) {
      search.close();
      return;
    }
    lastSearchTrigger = trigger ?? document.activeElement;
    globalQuery.value = '';
    globalResults.replaceChildren();
    globalResults.hidden = true;
    search.showModal();
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-route]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    if (search.open) search.close();
    if (launchpad.open) launchpad.close();
    const opensStandalone = Boolean(link.closest('.dock,.system-nav,.launchpad-grid'));
    navigate(link.dataset.route, !opensStandalone && !sidebar.hidden);
  });
  for (const link of document.querySelectorAll('a[data-route]')) {
    link.href = locationFor(link.dataset.route);
  }
  window.addEventListener('popstate', event => navigate(routeFromLocation(), event.state?.portfolioSidebar ?? false, false));
  window.addEventListener('message', event => {
    const frame = content.querySelector('iframe');
    if ((event.origin === location.origin || (window.portfolioOffline && event.origin === 'null')) &&
        event.source === frame?.contentWindow && event.data?.type === 'portfolio-navigation' && typeof event.data.path === 'string') {
      navigate(event.data.path);
    }
  });
  backButton.addEventListener('click', () => {
    navigate(route.startsWith('/playground/') ? '/playground/' : '/work/');
  });
  previousDesign.addEventListener('click', () => stepGallery(-1));
  nextDesign.addEventListener('click', () => stepGallery(1));

  expandButton.addEventListener('click', () => setExpanded(!app.classList.contains('is-expanded')));
  select('[data-window="minimize"]').addEventListener('click', () => {
    showWindow(false);
    select('.dock [aria-current]').focus();
  });
  select('[data-window="close"]').addEventListener('click', () => {
    navigate('/');
    setExpanded(false);
    showWindow(false);
    select('.dock [aria-current]').focus();
  });
  document.querySelectorAll('.dock a[data-route]').forEach(link => link.addEventListener('click', event => {
    if (workspaceOpen || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey ||
        !link.hasAttribute('aria-current')) return;
    event.preventDefault();
    event.stopPropagation();
    showWindow(true);
    content.focus({preventScroll: true});
  }));
  titlebar.addEventListener('dblclick', event => {
    if (!event.target.closest('a,button')) setExpanded(!app.classList.contains('is-expanded'));
  });
  titlebar.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || event.target.closest('a,button') || app.classList.contains('is-expanded')) return;
    const rect = app.getBoundingClientRect();
    drag = {id: event.pointerId, x: event.clientX - rect.left, y: event.clientY - rect.top};
    titlebar.setPointerCapture(event.pointerId);
  });
  titlebar.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const rect = app.getBoundingClientRect();
    const top = select('.system-bar').getBoundingClientRect().bottom;
    const bottom = select('.dock').getBoundingClientRect().top;
    app.style.left = Math.max(0, Math.min(innerWidth - rect.width, event.clientX - drag.x)) + 'px';
    app.style.top = Math.max(top, Math.min(bottom - rect.height, event.clientY - drag.y)) + 'px';
    app.style.width = rect.width + 'px';
    app.classList.add('is-floating');
  });
  titlebar.addEventListener('lostpointercapture', () => { drag = undefined; });
  window.addEventListener('resize', () => {
    if (app.classList.contains('is-floating')) {
      app.style.removeProperty('width');
      setExpanded(false);
    }
  });

  const resizeHandle = select('.window-resize');
  let resize;

  function resizeWindow(width, height) {
    const bounds = app.getBoundingClientRect();
    const maxWidth = app.classList.contains('is-floating')
      ? innerWidth - bounds.left : select('.desktop-stage').clientWidth - 16;
    const maxHeight = select('.dock').getBoundingClientRect().top - bounds.top - 8;
    const clamp = (value, min, max) => Math.max(Math.min(min, max), Math.min(value, max));
    app.style.setProperty('--window-width', clamp(width, 280, maxWidth) + 'px');
    app.style.setProperty('--window-height', clamp(height, 220, maxHeight) + 'px');
    if (app.classList.contains('is-floating')) app.style.removeProperty('width');
  }

  resizeHandle.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    const bounds = app.getBoundingClientRect();
    app.style.left = bounds.left + 'px';
    app.style.top = bounds.top + 'px';
    app.style.setProperty('--window-width', bounds.width + 'px');
    app.style.setProperty('--window-height', bounds.height + 'px');
    app.classList.add('is-floating');
    resize = { id: event.pointerId, x: event.clientX, y: event.clientY, width: bounds.width, height: bounds.height };
    resizeHandle.setPointerCapture(event.pointerId);
  });
  resizeHandle.addEventListener('pointermove', event => {
    if (resize?.id !== event.pointerId) return;
    resizeWindow(resize.width + event.clientX - resize.x, resize.height + event.clientY - resize.y);
  });
  resizeHandle.addEventListener('lostpointercapture', () => { resize = undefined; });
  resizeHandle.addEventListener('keydown', event => {
    const step = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[event.key];
    if (!step) return;
    event.preventDefault();
    const bounds = app.getBoundingClientRect();
    resizeWindow(bounds.width + step[0], bounds.height + step[1]);
  });

  function filterLaunchpad() {
    const query = launchpadQuery.value.trim().toLowerCase();
    for (const link of launchpadApps) link.hidden = !link.textContent.toLowerCase().includes(query);
    launchpadEmpty.hidden = launchpadApps.some(link => !link.hidden);
  }

  select('#open-launchpad').addEventListener('click', () => {
    if (locked || search.open || launchpad.open) return;
    launchpadQuery.value = '';
    filterLaunchpad();
    launchpad.showModal();
  });
  launchpadQuery.addEventListener('input', filterLaunchpad);
  launchpadQuery.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== 'ArrowDown') return;
    const first = launchpadApps.find(link => !link.hidden);
    if (!first) return;
    event.preventDefault();
    if (event.key === 'Enter') first.click();
    else first.focus();
  });
  launchpad.addEventListener('click', event => {
    if (event.target === launchpad || event.target.closest('.launchpad-grid a[target="_blank"]')) launchpad.close();
  });

  select('[data-search]').addEventListener('click', event => openSearch(event.currentTarget));
  globalQuery.addEventListener('input', () => searchable.then(searchMatches));
  search.addEventListener('click', event => {
    if (event.target === search) search.close();
  });
  search.addEventListener('close', () => {
    if (!search.contains(document.activeElement) && document.activeElement === content) return;
    lastSearchTrigger?.focus();
  });
  document.addEventListener('keydown', event => {
    if (launchpad.open) return;
    if (search.open && event.key === 'Escape') {
      event.preventDefault();
      search.close();
      return;
    }
    if ((event.metaKey || event.ctrlKey) && (event.key.toLowerCase() === 'k' || event.code === 'Space')) {
      event.preventDefault();
      openSearch();
    } else if (search.open && event.target === globalQuery && ['ArrowDown', 'Enter'].includes(event.key)) {
      const first = globalResults.querySelector('a');
      if (!first) return;
      event.preventDefault();
      if (event.key === 'Enter') first.click();
      else first.focus();
    } else if (search.open && ['ArrowDown', 'ArrowUp'].includes(event.key) && globalResults.contains(event.target)) {
      event.preventDefault();
      const next = event.key === 'ArrowDown'
        ? event.target.nextElementSibling ?? globalResults.firstElementChild
        : event.target.previousElementSibling ?? globalQuery;
      next?.focus();
    } else if (!search.open && workspaceOpen && (app.dataset.view === 'design' || (sidebar.hidden && app.dataset.view === 'playground')) && !event.altKey && !event.metaKey && !event.ctrlKey) {
      if (event.key === 'Escape' && app.dataset.view === 'design') navigate('/playground/');
      if (['ArrowLeft','ArrowRight'].includes(event.key) && !event.target.closest('input,select')) {
        event.preventDefault();
        stepGallery(event.key === 'ArrowLeft' ? -1 : 1);
      }
    }
  });

  let sessionMode = 'lock';
  function enterSessionScreen(mode = 'lock') {
    sessionMode = mode;
    const labels = { lock: ['Luthfan Azzam', 'Unlock workspace'], sleep: ['Workspace asleep', 'Wake workspace'], restart: ['Restarting workspace', 'Open workspace'], off: ['Workspace shut down', 'Power on'], logout: ['Luthfan Azzam', 'Enter workspace'] };
    const [title, button] = labels[mode];
    select('#entry-title').textContent = title;
    unlockButton.textContent = button;
    locked = true;
    document.body.classList.add('is-locked');
    app.hidden = true;
    entry.hidden = false;
    unlockButton.focus({preventScroll: true});
  }
  select('#lock-desktop').addEventListener('click', () => enterSessionScreen());
  unlockButton.addEventListener('click', () => {
    if (!locked || !startupProgress.hidden) return;
    unlockButton.disabled = true;
    startupProgress.value = 0;
    startupProgress.hidden = false;
    startupProgress.focus({preventScroll: true});
    const duration = 3000;
    const startedAt = performance.now();
    function advance(now) {
      const elapsed = Math.max(0, Math.min(1, (now - startedAt) / duration));
      startupProgress.value = Math.round(100 * elapsed ** .72);
      if (elapsed < 1) {
        requestAnimationFrame(advance);
        return;
      }
      locked = false;
      entry.hidden = true;
      startupProgress.hidden = true;
      unlockButton.disabled = false;
      document.body.classList.remove('is-locked');
      showWindow(workspaceOpen);
      if (workspaceOpen) content.focus({preventScroll: true});
      else select('.dock [aria-current]')?.focus({preventScroll: true});
    }
    requestAnimationFrame(advance);
  });
  const sessionMenu = select('#session-menu');
  sessionMenu.addEventListener('click', event => {
    const action = event.target.closest('a,button[data-session]');
    if (!action) return;
    sessionMenu.hidePopover();
    if (!action.dataset.session) return;
    const mode = action.dataset.session;
    if (['restart', 'off', 'logout'].includes(mode)) {
      navigate('/');
      setExpanded(false);
    }
    enterSessionScreen(mode);
    if (mode === 'restart') window.setTimeout(() => {
      if (sessionMode === 'restart' && locked) unlockButton.click();
    }, 850);
  });

  const desktopMenu = select('#desktop-menu');
  desktopMenu.addEventListener('click', event => {
    if (event.target.closest('a')) desktopMenu.hidePopover();
  });
  const controlSettings = [...document.querySelectorAll('[data-setting]')];
  function updateConnection() {
    const wifi = controlSettings.find(control => control.dataset.setting === 'wifi');
    if (!wifi) return;
    const online = typeof navigator !== 'undefined' && navigator.onLine;
    select('#connection-status').textContent = wifi.checked ? (online ? 'Online' : 'Offline') : 'Off in workspace';
    select('.wifi-icon').classList.toggle('is-off', !wifi.checked);
  }
  controlSettings.forEach(control => {
    const setting = control.dataset.setting;
    if (setting === 'dark') {
      try {
        const saved = window.localStorage?.getItem('portfolio-theme');
        control.checked = saved === null
          ? Boolean(window.matchMedia?.('(prefers-color-scheme: dark)').matches)
          : saved === 'dark';
      } catch {}
    }
    const update = () => {
      controlSettings.filter(other => other.dataset.setting === setting).forEach(other => { other.checked = control.checked; });
      const label = select('[data-label="' + setting + '"]');
      if (label) label.textContent = control.checked ? (setting === 'airdrop' ? 'Contacts Only' : 'On') : 'Off';
      if (setting === 'wifi') updateConnection();
      if (setting === 'dark') {
        document.body.classList.toggle('cc-dark', control.checked);
        syncDocumentTheme(content.querySelector('.case-frame'));
      }
      if (setting === 'keyboard') document.body.classList.toggle('cc-keyboard', control.checked);
    };
    control.addEventListener('change', () => {
      update();
      if (setting === 'dark') {
        try { window.localStorage?.setItem('portfolio-theme', control.checked ? 'dark' : 'light'); } catch {}
      }
    });
    update();
  });
  window.addEventListener('online', updateConnection);
  window.addEventListener('offline', updateConnection);

  const expandControl = select('#control-expand');
  expandControl.addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else if (document.fullscreenEnabled && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => setExpanded(!app.classList.contains('is-expanded')));
    } else {
      showWindow(true);
      setExpanded(!app.classList.contains('is-expanded'));
    }
  });
  document.addEventListener('fullscreenchange', () => {
    expandControl.querySelector('[data-fullscreen-label]').textContent = document.fullscreenElement ? 'Exit Fullscreen' : 'Enter Fullscreen';
  });
  select('#display-brightness').addEventListener('input', event => {
    document.body.style.setProperty('--desktop-dim', (100 - Number(event.target.value)) / 140);
  });

  const volume = select('#sound-volume');
  try {
    const savedVolume = window.localStorage.getItem('portfolio-volume');
    if (savedVolume !== null) volume.value = savedVolume;
  } catch {}

  function applyVolume(target) {
    for (const media of target.querySelectorAll('audio,video')) {
      media.volume = Number(volume.value) / 100;
    }
  }
  volume.addEventListener('input', () => {
    applyVolume(document);
    const currentDocument = content.querySelector('iframe')?.contentDocument;
    if (currentDocument) applyVolume(currentDocument);
    try { window.localStorage.setItem('portfolio-volume', volume.value); } catch {}
  });
  content.addEventListener('load', event => {
    const loadedDocument = event.target.contentDocument;
    if (loadedDocument) applyVolume(loadedDocument);
  }, true);
  applyVolume(document);

  if (typeof navigator !== 'undefined') {
    updateConnection();
    navigator.getBattery?.().then(battery => {
      const update = () => {
        const level = Math.round(battery.level * 100) + '%';
        select('#battery-level').textContent = level;
        select('#widget-battery').textContent = level;
        select('#widget-battery-status').textContent = battery.charging ? 'Charging' : 'On battery';
        select('.battery-ring').style.setProperty('--charge', level);
        select('.battery-icon').style.setProperty('--battery-fill', level);
        select('#battery-status').textContent = level + (battery.charging ? ' · Charging' : '');
      };
      update();
      battery.addEventListener('levelchange', update);
      battery.addEventListener('chargingchange', update);
    }).catch(() => {});
  }
  const fullDate = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', dateStyle: 'full' });
  const dock = select('.dock');
  const dockMotion = typeof matchMedia === 'function'
    ? matchMedia('(min-width: 641px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    : null;
  const restingSize = 50;
  const dockItems = [...document.querySelectorAll('.dock > a, .dock > button')].map(element => ({
    element, size: restingSize, velocity: 0
  }));
  const dockCurve = [[0, 100], [176, 75], [231, 55], [300, restingSize]];
  let dockFrame = 0;
  let lastFrame = null;
  let pointerX = null;
  const dockOrderKey = 'portfolio-dock-order';
  const dockId = item => item.dataset.route ?? item.id;
  const dockOrder = () => [...dock.children];
  const reducedDockMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const dockReorderAnimations = new WeakMap();
  let dockDrag;
  let suppressDockClick = false;

  try {
    const saved = JSON.parse(window.localStorage.getItem(dockOrderKey) ?? '[]');
    if (Array.isArray(saved)) {
      const remaining = new Map(dockOrder().map(item => [dockId(item), item]));
      const ordered = [];
      for (const id of saved) {
        if (!remaining.has(id)) continue;
        ordered.push(remaining.get(id));
        remaining.delete(id);
      }
      dock.append(...ordered, ...remaining.values());
    }
  } catch {}

  function saveDockOrder(item) {
    const order = dockOrder();
    try {
      window.localStorage.setItem(dockOrderKey, JSON.stringify(order.map(dockId)));
    } catch {}
    select('#dock-announcement').textContent =
      item.lastElementChild.textContent + ': position ' + (order.indexOf(item) + 1) + ' of ' + order.length;
  }

  function resetDockMotion() {
    if (dockFrame) window.cancelAnimationFrame(dockFrame);
    dockFrame = 0;
    lastFrame = pointerX = null;
    for (const item of dockItems) {
      item.size = restingSize;
      item.velocity = 0;
      item.element.style.removeProperty('--dock-size');
    }
  }

  function dockPositions() {
    return new Map(dockOrder().map(item => [item, item.getBoundingClientRect().left]));
  }

  function animateDockReorder(previous, dragged) {
    for (const [item, left] of previous) {
      dockReorderAnimations.get(item)?.cancel();
      if (item === dragged || reducedDockMotion.matches) continue;
      const distance = left - item.getBoundingClientRect().left;
      if (Math.abs(distance) < 1) continue;
      dockReorderAnimations.set(item, item.animate(
        [{ transform: 'translateX(' + distance + 'px)' }, { transform: 'translateX(0)' }],
        { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' }
      ));
    }
  }

  function dockSlotLeft(item) {
    return dock.getBoundingClientRect().left + dock.clientLeft + item.offsetLeft;
  }

  function startDockDrag() {
    dockDrag.active = true;
    dockDrag.order = dockOrder();
    dock.setPointerCapture(dockDrag.id);
    dockDrag.item.classList.add('is-reordering');
    dock.classList.add('is-reordering');
    suppressDockClick = true;
    resetDockMotion();
    dockReorderAnimations.get(dockDrag.item)?.cancel();
  }

  function finishDockDrag(event) {
    if (dockDrag?.id !== event.pointerId) return;
    const {item, timer, active, order} = dockDrag;
    dockDrag = undefined;
    clearTimeout(timer);
    if (!active) return;
    const previous = dockPositions();
    item.style.removeProperty('translate');
    item.classList.remove('is-reordering');
    dock.classList.remove('is-reordering');
    if (event.type === 'pointerup') saveDockOrder(item);
    else dock.append(...order);
    animateDockReorder(previous);
  }

  dock.addEventListener('pointerdown', event => {
    const item = event.target.closest('.dock > a, .dock > button');
    if (!item || event.button !== 0 || !event.isPrimary || dockDrag) return;
    suppressDockClick = false;
    const bounds = item.getBoundingClientRect();
    const grabRatio = (event.clientX - bounds.left) / bounds.width;
    dockDrag = { id: event.pointerId, item, x: event.clientX, y: event.clientY, grabRatio, touch: event.pointerType === 'touch' };
    if (dockDrag.touch) dockDrag.timer = window.setTimeout(startDockDrag, 325);
  });
  window.addEventListener('pointermove', event => {
    if (dockDrag?.id !== event.pointerId) return;
    const {item, x, y, grabRatio, touch} = dockDrag;
    if (!dockDrag.active) {
      if (Math.hypot(event.clientX - x, event.clientY - y) < 7) return;
      if (touch) {
        finishDockDrag(event);
        return;
      }
      startDockDrag();
    }
    const next = dockOrder().find(other =>
      other !== item && event.clientX < dockSlotLeft(other) + other.offsetWidth / 2
    ) ?? null;
    if (item.nextElementSibling !== next) {
      const previous = dockPositions();
      dock.insertBefore(item, next);
      animateDockReorder(previous, item);
    }
    const left = event.clientX - grabRatio * item.offsetWidth;
    item.style.translate = (left - dockSlotLeft(item)) + 'px 0';
  });
  window.addEventListener('pointerup', finishDockDrag);
  window.addEventListener('pointercancel', finishDockDrag);
  dock.addEventListener('lostpointercapture', event => {
    if (event.target === dock) finishDockDrag(event);
  });
  dock.addEventListener('dragstart', event => event.preventDefault());
  dock.addEventListener('contextmenu', event => {
    if (dockDrag?.touch || event.pointerType === 'touch') event.preventDefault();
  });
  dock.addEventListener('click', event => {
    if (!suppressDockClick || event.detail === 0) return;
    event.preventDefault();
    event.stopPropagation();
    suppressDockClick = false;
  }, true);
  dock.addEventListener('keydown', event => {
    const item = event.target.closest('.dock > a, .dock > button');
    if (!item || !event.altKey || !event.shiftKey || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const sibling = event.key === 'ArrowLeft' ? item.previousElementSibling : item.nextElementSibling;
    if (!sibling) return;
    const previous = dockPositions();
    if (event.key === 'ArrowLeft') dock.insertBefore(item, sibling);
    else dock.insertBefore(sibling, item);
    item.focus({ preventScroll: true });
    animateDockReorder(previous);
    saveDockOrder(item);
  });

  function dockTarget(distance) {
    for (let i = 1; i < dockCurve.length; i++) {
      const [end, endSize] = dockCurve[i];
      if (distance > end) continue;
      const [start, startSize] = dockCurve[i - 1];
      return startSize + (endSize - startSize) * (distance - start) / (end - start);
    }
    return restingSize;
  }

  function animateDock(time) {
    dockFrame = 0;
    const dt = Math.min(.032, lastFrame === null ? 1 / 60 : (time - lastFrame) / 1000);
    lastFrame = time;
    const targets = dockItems.map(({ element }) => {
      if (pointerX === null) return restingSize;
      const bounds = element.getBoundingClientRect();
      return dockTarget(Math.abs(pointerX - bounds.left - bounds.width / 2));
    });
    let moving = false;
    dockItems.forEach((item, index) => {
      const target = targets[index];
      const displacement = item.size - target;
      const damping = 30;
      const rate = item.velocity + damping * displacement;
      const decay = Math.exp(-damping * dt);
      item.size = target + (displacement + rate * dt) * decay;
      item.velocity = (item.velocity - damping * rate * dt) * decay;
      const settled = Math.abs(item.size - target) < .03 && Math.abs(item.velocity) < .2;
      moving ||= !settled;
      if (settled && pointerX === null) item.element.style.removeProperty('--dock-size');
      else item.element.style.setProperty('--dock-size', (settled ? target : item.size).toFixed(2) + 'px');
    });
    if (moving) dockFrame = window.requestAnimationFrame(animateDock);
    else lastFrame = null;
  }

  function queueDockFrame() {
    if (!dockFrame) dockFrame = window.requestAnimationFrame(animateDock);
  }
  dock.addEventListener('pointermove', event => {
    if (!dockMotion?.matches || event.pointerType === 'touch' || dockDrag?.active) return;
    pointerX = event.clientX;
    queueDockFrame();
  });
  const releaseDock = () => {
    if (pointerX === null) return;
    pointerX = null;
    queueDockFrame();
  };
  dock.addEventListener('pointerleave', releaseDock);
  dock.addEventListener('pointercancel', releaseDock);
  dockMotion?.addEventListener('change', resetDockMotion);

  const clockDate = new Intl.DateTimeFormat('en-US', {timeZone: 'Asia/Jakarta', weekday: 'short', month: 'short', day: 'numeric'});
  const clockTime = new Intl.DateTimeFormat('en-US', {timeZone: 'Asia/Jakarta', hour: 'numeric', minute: '2-digit', hour12: true});
  const widgetClock = new Intl.DateTimeFormat('en-GB', {timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'});
  const widgetDate = new Intl.DateTimeFormat('en-GB', {timeZone: 'Asia/Jakarta', weekday: 'long', day: 'numeric', month: 'short'});
  const calendarDate = new Intl.DateTimeFormat('en-GB', {timeZone: 'Asia/Jakarta', year: 'numeric', month: 'numeric', day: 'numeric'});
  let displayedDay;

  function updateCalendar(now) {
    const [hour, minute] = widgetClock.format(now).split(':');
    const face = select('#widget-time');
    face.dateTime = now.toISOString();
    face.firstElementChild.textContent = hour;
    face.lastElementChild.textContent = minute;
    const today = calendarDate.format(now);
    if (displayedDay === today) return;
    displayedDay = today;
    const [day, month, year] = today.split('/').map(Number);
    select('#widget-date').textContent = widgetDate.format(now);
    const calendar = select('#widget-calendar');
    calendar.replaceChildren();
    const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
    const totalDays = new Date(Date.UTC(year, month, 0)).getUTCDate();
    for (let offset = 0; offset < firstWeekday + totalDays; offset += 7) {
      const row = calendar.insertRow();
      for (let column = 0; column < 7; column++) {
        const date = offset + column - firstWeekday + 1;
        const cell = row.insertCell();
        if (date < 1 || date > totalDays) continue;
        cell.textContent = date;
        if (date === day) cell.setAttribute('aria-current', 'date');
      }
    }
  }

  const updateClock = () => {
    const now = new Date();
    updateCalendar(now);
    const time = select('#jakarta-time');
    time.dateTime = now.toISOString();
    time.querySelector('.menu-clock-date').textContent = clockDate.format(now).replaceAll(',', '');
    time.querySelector('.menu-clock-time').textContent = clockTime.format(now);
    select('#clock-date').textContent = fullDate.format(now);
  };
  updateClock();
  setInterval(updateClock, 15000);
  if (location.hash.startsWith('#/')) navigate(routeFromLocation(), history.state?.portfolioSidebar ?? false, false);
  enterSessionScreen(new URLSearchParams(location.search).get('session') === 'login' ? 'logout' : 'lock');
})();

(() => {
  const board = document.querySelector('.desktop-widgets');
  const widgets = () => [...board.children];
  const key = 'portfolio-widget-positions';
  let positions = {};
  let drag;
  let topLayer = 0;
  try {
    const stored = JSON.parse(localStorage.getItem(key) || '{}');
    if (stored && typeof stored === 'object' && !Array.isArray(stored)) positions = stored;
  } catch {}

  function boardHeight() {
    return Math.max(board.clientHeight, ...widgets().map(card => card.offsetTop + card.offsetHeight));
  }

  function moveCard(card, x, y) {
    const maxX = Math.max(0, board.clientWidth - card.offsetWidth);
    const maxY = Math.max(0, boardHeight() - card.offsetHeight);
    const left = Math.min(maxX, Math.max(0, x));
    const top = Math.min(maxY, Math.max(0, y));
    const bounds = board.getBoundingClientRect();
    const current = card.getBoundingClientRect();
    const xOnScreen = bounds.left + left;
    const yOnScreen = bounds.top + top - board.scrollTop;
    const gap = 8;
    const collision = widgets().some(other => {
      if (other === card) return false;
      const rect = other.getBoundingClientRect();
      return xOnScreen < rect.right + gap && xOnScreen + current.width > rect.left - gap &&
        yOnScreen < rect.bottom + gap && yOnScreen + current.height > rect.top - gap;
    });
    if (collision) {
      return {x: maxX ? (current.left - bounds.left) / maxX : 0,
        y: maxY ? (current.top - bounds.top + board.scrollTop) / maxY : 0};
    }
    card.style.translate = (left - card.offsetLeft) + 'px ' + (top - card.offsetTop) + 'px';
    return { x: maxX ? left / maxX : 0, y: maxY ? top / maxY : 0 };
  }

  function restorePositions() {
    if (drag) return;
    widgets().forEach(card => card.style.removeProperty('translate'));
    widgets().forEach(card => {
      const position = positions[card.dataset.widget];
      if (!Number.isFinite(position?.x) || !Number.isFinite(position?.y)) return;
      moveCard(card, position.x * (board.clientWidth - card.offsetWidth), position.y * (boardHeight() - card.offsetHeight));
    });
  }

  function savePosition(card, position) {
    positions[card.dataset.widget] = position;
    try { localStorage.setItem(key, JSON.stringify(positions)); } catch {}
  }

  board.addEventListener('pointerdown', event => {
    const handle = event.target.closest('.widget-handle');
    if (!handle || !event.isPrimary || event.button !== 0 || drag) return;
    const card = handle.parentElement;
    const rect = card.getBoundingClientRect();
    drag = {id: event.pointerId, card, x: event.clientX, y: event.clientY,
      grabX: event.clientX - rect.left, grabY: event.clientY - rect.top};
    handle.setPointerCapture(event.pointerId);
  });
  board.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    if (!drag.position && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 5) return;
    const {card, grabX, grabY} = drag;
    if (!drag.position) {
      card.style.zIndex = ++topLayer;
      card.classList.add('widget-dragging');
    }
    const bounds = board.getBoundingClientRect();
    drag.position = moveCard(card, event.clientX - bounds.left - grabX, event.clientY - bounds.top + board.scrollTop - grabY);
  });
  function finish(event) {
    if (drag?.id !== event.pointerId) return;
    const {card, position} = drag;
    drag = undefined;
    card.classList.remove('widget-dragging');
    if (!position) return;
    if (event.type === 'pointerup') savePosition(card, position);
    else {
      card.style.removeProperty('translate');
      restorePositions();
    }
  }
  board.addEventListener('pointerup', finish);
  board.addEventListener('pointercancel', finish);
  board.addEventListener('lostpointercapture', finish);
  board.addEventListener('keydown', event => {
    const handle = event.target.closest('.widget-handle');
    const direction = {ArrowUp:[0,-20], ArrowDown:[0,20], ArrowLeft:[-20,0], ArrowRight:[20,0]}[event.key];
    if (!handle || !event.altKey || !direction) return;
    event.preventDefault();
    const card = handle.parentElement;
    const bounds = board.getBoundingClientRect();
    const rect = card.getBoundingClientRect();
    card.style.zIndex = ++topLayer;
    savePosition(card, moveCard(card, rect.left - bounds.left + direction[0], rect.top - bounds.top + board.scrollTop + direction[1]));
  });

  restorePositions();
  window.addEventListener('resize', restorePositions);
  if (typeof ResizeObserver === 'function') {
    const observer = new ResizeObserver(restorePositions);
    widgets().forEach(card => observer.observe(card));
  }

  const field = document.querySelector('#weather-summary');
  const weather = code => {
    if (code === 0) return ['☀️', 'Clear'];
    if (code <= 2) return ['⛅', 'Partly cloudy'];
    if (code === 3) return ['☁️', 'Cloudy'];
    if (code < 50) return ['🌫️', 'Fog'];
    if (code >= 95) return ['⛈️', 'Thunderstorms'];
    return ['🌧️', 'Rain'];
  };
  let weatherRequest = 0;
  async function loadWeather() {
    const request = ++weatherRequest;
    const query = new URLSearchParams({
      latitude: '-6.21', longitude: '106.85', timezone: 'Asia/Jakarta', current: 'temperature_2m,weather_code',
      hourly: 'temperature_2m,weather_code', daily: 'temperature_2m_max,temperature_2m_min', forecast_days: '2'
    });
    try {
      const response = await fetch('https://api.open-meteo.com/v1/forecast?' + query, {signal: AbortSignal.timeout(8000)});
      if (!response.ok) throw new Error('Weather unavailable');
      const {current, hourly, daily} = await response.json();
      if (request !== weatherRequest) return;
      document.querySelector('#weather-range').textContent =
        'H:' + Math.round(daily.temperature_2m_max[0]) + '° L:' + Math.round(daily.temperature_2m_min[0]) + '°';
      const [icon, label] = weather(current.weather_code);
      document.querySelector('#weather-temperature').textContent = Math.round(current.temperature_2m) + '°';
      field.textContent = icon + ' ' + label;
      const forecast = document.querySelector('#weather-hours');
      forecast.replaceChildren();
      const start = hourly.time.findIndex(time => time >= current.time);
      if (start < 0) return;
      hourly.time.slice(start, start + 6).forEach((time, index) => {
        const item = document.createElement('span');
        const [symbol, condition] = weather(hourly.weather_code[start + index]);
        const temperature = Math.round(hourly.temperature_2m[start + index]) + '°';
        item.append(...[time.slice(11,16), symbol, temperature].map(value => {
          const part = document.createElement('span');
          part.textContent = value;
          return part;
        }));
        item.setAttribute('aria-label', time.slice(11,16) + ', ' + condition + ', ' + temperature);
        forecast.append(item);
      });
    } catch {
      if (request === weatherRequest) field.textContent = 'Weather unavailable';
    }
  }
  loadWeather();
  window.setInterval(loadWeather, 30 * 60 * 1000);
})();
