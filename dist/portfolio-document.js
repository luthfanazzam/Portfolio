(() => {
  const embedded = window.parent !== window && new URLSearchParams(location.search).get('in') === 'desktop';
  const root = document.documentElement;
  const base = root.dataset.portfolioBase ?? '';
  if (!embedded) {
    const path = base && location.pathname.startsWith(base + '/') ? location.pathname.slice(base.length) : location.pathname;
    root.dataset.portfolioView = path.split('/')[1] || 'overview';
    const scheme = window.matchMedia('(prefers-color-scheme: dark)');
    const syncTheme = () => {
      let preference;
      try { preference = localStorage.getItem('portfolio-theme'); } catch {}
      root.classList.toggle('portfolio-dark', preference ? preference === 'dark' : scheme.matches);
    };
    syncTheme();
    scheme.addEventListener('change', syncTheme);
    window.addEventListener('storage', event => {
      if (event.key === 'portfolio-theme' || event.key === null) syncTheme();
    });
    return;
  }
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

(() => {
  const useSidebar = new URLSearchParams(location.search).get('case-nav') === 'sidebar';

  const nav = document.querySelector('.work-detail .work-detail-nav');
  if (!nav) return;

  const icons = {
    Context: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-11v5m0-8h.01',
    Journey: 'M5 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm14 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM7 5h10a4 4 0 0 1 0 8H7a3 3 0 0 0 0 6h10',
    Testing: 'M9 3h6M10 3v7l-6 9a1 1 0 0 0 1 2h14a1 1 0 0 0 1-2l-6-9V3M8 15h8',
    Results: 'M3 3v18h18M8 16v-4m5 4V8m5 8V5',
    Findings: 'M9 18h6m-5 4h4M8 14a6 6 0 1 1 8 0l-1 2H9l-1-2Z',
    Research: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 5 5',
    Iterations: 'M20 10a8 8 0 0 0-14-5L3 8m0-5v5h5m-4 6a8 8 0 0 0 14 5l3-3m0 5v-5h-5',
    Reflection: 'M4 5h16v12H9l-5 4V5Zm4 4h8m-8 4h5',
    Sources: 'M6 3h9l4 4v14H6V3Zm9 0v5h4M9 12h7m-7 4h7',
    Decisions: 'M6 20V4m0 2h13l-3 4 3 4H6',
    Responsive: 'M14 16H3V5h17v4M7 20h6m3-9h5v10h-5z',
    Readiness: 'M9 5H5v16h14V5h-4M9 3h6v4H9zM8 13l3 3 5-5',
    Symbol: 'M12 3l9 9-9 9-9-9z',
    'Brand idea': 'M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3m0-14-3 3m-8 8-3 3',
    'Logo system': 'M12 3 3 8l9 5 9-5-9-5ZM3 12l9 5 9-5M3 16l9 5 9-5',
    Colour: 'M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1.4-3.4 1.5 1.5 0 0 1 1-2.6H18a3 3 0 0 0 3-3v-1a9 9 0 0 0-9-8ZM7 12h.01M9 8h.01m5-1h.01m4 4h.01',
    Applications: 'M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z',
    Review: 'M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  };
  icons['Design decisions'] = icons.Decisions;
  icons.Evaluation = icons.Readiness;

  const main = nav.parentElement;

  const projects = [
    ['astra-account-registration', 'Astra Account Registration'],
    ['daihatsu-booking-service', 'Daihatsu Booking Service'],
    ['brilian-branch-service', 'BRILian Branch Service'],
    ['teman-bicaramu', 'Teman Bicaramu'],
    ['bksa-logo-design', 'BKSA Astra'],
    ['invite-logo-design', 'INVITE by airsys'],
  ];
  const slug = location.pathname.split('/').filter(Boolean).at(-1);
  const index = projects.findIndex(project => project[0] === slug);
  if (index !== -1) {
    const section = document.createElement('nav');
    section.className = 'case-pagination';
    section.setAttribute('aria-label', 'More case studies');
    const base = document.documentElement.dataset.portfolioBase ?? '';
    for (const [offset, relation, text, arrow] of [
      [-1, 'prev', 'Previous case study', '←'],
      [1, 'next', 'Next case study', '→'],
    ]) {
      const project = projects[index + offset];
      if (!project) continue;
      const link = document.createElement('a');
      link.href = base + '/work/' + project[0] + '/';
      link.rel = relation;
      const icon = document.createElement('span');
      icon.className = 'case-pagination-arrow';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = arrow;
      const copy = document.createElement('span');
      const label = document.createElement('span');
      label.className = 'case-pagination-label';
      label.textContent = text;
      const title = document.createElement('strong');
      title.textContent = project[1];
      copy.append(label, title);
      link.append(icon, copy);
      section.append(link);
    }
    main.append(section);
    nav.closest('.work-detail').classList.add('has-case-pagination');
  }

  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  for (const link of links) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const path = document.createElementNS(svg.namespaceURI, 'path');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    path.setAttribute('d', icons[link.textContent.trim()] || icons.Context);
    svg.append(path);
    link.prepend(svg);
  }

  nav.classList.add('has-section-icons');
  if (useSidebar) {
    main.style.setProperty('--case-nav-rows', main.children.length - 1 || 1);
    main.classList.add('has-section-nav');
  }

  function updateCurrentSection() {
    let current = -1;
    sections.forEach((section, index) => {
      if (section && section.getBoundingClientRect().top <= 132) current = index;
    });
    const linkedIndex = links.findIndex(link => link.hash === location.hash);
    const linkedSection = sections[linkedIndex];
    if (linkedSection) {
      const top = linkedSection.getBoundingClientRect().top;
      if (top > 132 && top <= window.innerHeight * .6) current = linkedIndex;
    }

    links.forEach((link, index) => {
      if (index === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  let frame;
  function queueUpdate() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      updateCurrentSection();
    });
  }

  window.addEventListener('scroll', queueUpdate, {passive: true});
  window.addEventListener('hashchange', queueUpdate);
  window.addEventListener('load', queueUpdate, true);
  window.addEventListener('resize', queueUpdate);
  queueUpdate();
})();
