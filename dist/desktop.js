const timezone = 'Asia/Jakarta';
const dateParts = new Intl.DateTimeFormat('en-GB', {
  timeZone: timezone, year: 'numeric', month: 'numeric', day: 'numeric',
  hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
});
const longDate = new Intl.DateTimeFormat('en-GB', {
  timeZone: timezone, weekday: 'long', day: 'numeric', month: 'long'
});
const monthDate = new Intl.DateTimeFormat('en-GB', {
  timeZone: timezone, month: 'long', year: 'numeric'
});
const byId = id => document.getElementById(id);
let displayedDate;

function renderCalendar(year, month, day) {
  const leadingDays = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
  const monthLength = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const calendar = byId('days');
  calendar.replaceChildren();
  for (let offset = 0; offset < leadingDays + monthLength; offset += 7) {
    const row = calendar.insertRow();
    for (let column = 0; column < 7; column += 1) {
      const date = offset + column - leadingDays + 1;
      const cell = row.insertCell();
      if (date < 1 || date > monthLength) continue;
      cell.textContent = date;
      if (date === day) cell.setAttribute('aria-current', 'date');
    }
  }
}

function refreshTime() {
  const now = new Date();
  const parts = Object.fromEntries(dateParts.formatToParts(now).map(({type, value}) => [type, value]));
  const { year, month, day, hour, minute, second } = parts;
  byId('hours').textContent = hour;
  byId('minutes').textContent = minute;
  byId('seconds').textContent = second;
  byId('clock').dateTime = now.toISOString();
  byId('clock').setAttribute('aria-label', `Jakarta time ${hour}:${minute}`);
  byId('toolbar-time').textContent = `${hour}:${minute} WIB`;
  byId('toolbar-time').dateTime = now.toISOString();
  const dateKey = `${year}-${month}-${day}`;
  if (displayedDate === dateKey) return;
  displayedDate = dateKey;
  byId('full-date').textContent = longDate.format(now);
  byId('month').textContent = monthDate.format(now);
  renderCalendar(Number(year), Number(month), Number(day));
}
refreshTime();
setInterval(refreshTime, 1000);

const menus = [...document.querySelectorAll('.menu-bar details')];
function closeMenus(except) {
  menus.filter(menu => menu !== except).forEach(menu => { menu.open = false; });
}
menus.forEach(menu => {
  menu.querySelector('summary').addEventListener('click', () => closeMenus(menu));
  menu.addEventListener('click', event => { if (event.target.closest('a')) menu.open = false; });
});
document.addEventListener('click', event => {
  if (!event.target.closest('.menu-bar details')) closeMenus();
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const openMenu = menus.find(menu => menu.open);
  if (openMenu) {
    closeMenus();
    openMenu.querySelector('summary').focus();
  }
});

const search = byId('search-dialog');
const searchInput = byId('search-input');
const results = [...byId('search-results').children];
function filterResults() {
  const query = searchInput.value.trim().toLowerCase();
  for (const result of results) result.hidden = !result.textContent.toLowerCase().includes(query);
  byId('no-results').hidden = results.some(result => !result.hidden);
}
byId('open-search').addEventListener('click', () => {
  searchInput.value = '';
  filterResults();
  search.showModal();
});
searchInput.addEventListener('input', filterResults);
