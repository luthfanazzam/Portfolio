(() => {
  const start = document.querySelector('#studio-start');
  const desktop = document.querySelector('#studio-desktop');
  const launcher = document.querySelector('#studio-launcher');
  const reader = document.querySelector('#studio-reader');
  const searchDialog = document.querySelector('#search-dialog');
  const screen = start.querySelector('[data-screen]');
  const enter = start.querySelector('[data-enter]');
  const finder = document.querySelector('#project-window');
  const home = document.querySelector('#studio-home');
  const launcherQuery = launcher.querySelector('input');
  const readerTitle = reader.querySelector('h2');
  const readerBody = reader.querySelector('.reader-body');
  const profile = document.querySelector('#studio-profile');
  let readerTrigger;

  function openReader(link) {
    const source = link.closest('dialog');
    readerTrigger = source === launcher ? document.querySelector('[data-launcher]') :
      source === searchDialog ? document.querySelector('#open-search') :
      link.closest('.menu')?.parentElement.querySelector('summary') ?? link;
    if (source === launcher || source === searchDialog) source.close();
    const path = new URL(link.href).pathname;
    readerTitle.textContent = link.dataset.reader;
    readerBody.replaceChildren();
    if (path === '/about/') readerBody.append(profile.content.cloneNode(true));
    else {
      const frame = document.createElement('iframe');
      frame.title = link.dataset.reader;
      frame.src = link.href;
      readerBody.append(frame);
    }
    reader.querySelector('[data-page]').href = link.href;
    if (!reader.open) reader.showModal();
  }

  function begin() {
    start.hidden = true;
    desktop.hidden = false;
    document.title = 'Luthfan Azzam | Portfolio';
    document.querySelector('[data-reader="Profile"]').click();
  }

  function power(mode) {
    document.querySelector('.session-menu').closest('details').open = false;
    if (launcher.open) launcher.close();
    if (reader.open) reader.close();
    if (finder.open) finder.querySelector('[data-action="close"]').click();
    desktop.hidden = true;
    start.hidden = false;
    screen.textContent = {sleep:'Workspace asleep', restart:'Workspace restarted', off:'Workspace powered off', lock:'Luthfan Azzam'}[mode];
    enter.textContent = {sleep:'Wake workspace', restart:'Enter workspace', off:'Power on', lock:'Enter workspace'}[mode];
    enter.focus();
  }

  function filterLauncher() {
    const value = launcherQuery.value.trim().toLowerCase();
    const links = [...launcher.querySelectorAll('nav a')];
    for (const link of links) link.hidden = !link.textContent.toLowerCase().includes(value);
    launcher.querySelector('[data-launcher-empty]').hidden = links.some(link => !link.hidden);
  }

  enter.addEventListener('click', begin);
  document.querySelector('[data-launcher]').addEventListener('click', () => {
    launcherQuery.value = '';
    filterLauncher();
    launcher.showModal();
  });
  launcherQuery.addEventListener('input', filterLauncher);
  reader.addEventListener('close', () => {
    if (reader.open) return;
    readerBody.replaceChildren();
    if (!desktop.hidden) readerTrigger?.focus();
  });
  document.addEventListener('click', event => {
    const target = event.target.closest('a, button');
    if (!target) return;
    if (target.dataset.power) power(target.dataset.power);
    if (target.dataset.home !== undefined) {
      if (finder.open) finder.querySelector('[data-action="close"]').click();
      home.focus();
    }
    if (target.dataset.launchWork !== undefined && (launcher.open || reader.open)) {
      event.preventDefault();
      if (launcher.open) launcher.close();
      if (reader.open) reader.close();
      document.querySelector('.dock a[href*="/work/"]').click();
    }
    if (target.dataset.reader && !event.defaultPrevented &&
        !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      if (target.dataset.reader === 'Playground') return;
      event.preventDefault();
      openReader(target);
    }
  });
  desktop.hidden = true;
  start.hidden = false;
})();
