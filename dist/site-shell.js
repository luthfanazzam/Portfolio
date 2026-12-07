(()=>{
 const header=document.querySelector('#site-header'),menu=header.querySelector('.ss-menu'),nav=header.querySelector('#ss-navigation');
 const base=document.documentElement.dataset.portfolioBase??'';
 const sitePath=path=>base&&path.startsWith(base+'/')?path.slice(base.length):path;
 if(window.parent!==window&&document.documentElement.classList.contains('portfolio-embedded'))return;
 const aliases={'artefact-review':'astra-account-registration','willow-ash':'daihatsu-booking-service','frame-festival':'bksa-logo-design','fern-quarterly':'invite-logo-design'};
 function closeMenu(returnFocus=false){menu.setAttribute('aria-expanded','false');menu.innerHTML='Menu <span aria-hidden="true">＋</span>';nav.classList.remove('ss-open');if(returnFocus)menu.focus()}
 menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.innerHTML=open?'Close <span aria-hidden="true">−</span>':'Menu <span aria-hidden="true">＋</span>';nav.classList.toggle('ss-open',open)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true')closeMenu(true)});
 document.addEventListener('click',e=>{if(!header.contains(e.target))closeMenu()});header.addEventListener('focusout',e=>{if(e.relatedTarget&&!header.contains(e.relatedTarget))closeMenu()});matchMedia('(min-width:761px)').addEventListener('change',()=>closeMenu());
 function canonical(raw){if(!raw||/^(#|mailto:|tel:|javascript:|data:)/i.test(raw))return null;let url;
  if(/^https?:/i.test(raw)){url=new URL(raw);if(url.origin!==location.origin&&url.hostname!=='luthfanazzam.framer.website')return null}
  else if(raw.startsWith('//'))return null;else url=new URL('/'+raw.replace(/^(?:\.\.\/|\.\/)+/,'').replace(/^\//,''),location.origin);
  let route=sitePath(url.pathname).replace(/\/+$/,'')||'/';const slug=route.split('/').filter(Boolean).pop();if(aliases[slug])route='/work/'+aliases[slug];
  if(!/^\/(?:work(?:\/[a-z0-9-]+)?|playground|about|contact)?$/.test(route))return null;
  return base+route+url.search+url.hash;
 }
 function enhance(){document.querySelectorAll('a[href]').forEach(a=>{const raw=a.getAttribute('href'),route=canonical(raw);if(route&&raw!==route)a.setAttribute('href',route)});const title={'/':'Luthfan Azzam — Product & UI/UX Designer','/work':'Work — Luthfan Azzam','/about':'About — Luthfan Azzam','/contact':'Contact — Luthfan Azzam'}[sitePath(location.pathname).replace(/\/$/,'')||'/'];if(title&&document.title!==title)document.title=title;}
 enhance();new MutationObserver(enhance).observe(document.body,{childList:true,subtree:true});
 window.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==='_blank'||a.hasAttribute('download'))return;
  if(a.hasAttribute('data-ss-top')){e.preventDefault();closeMenu();document.querySelector('#site-content').focus({preventScroll:true});window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});return}
  const route=canonical(a.getAttribute('href'));if(!route)return;const url=new URL(route,location.origin);
  if(url.pathname.replace(/\/$/,'')===location.pathname.replace(/\/$/,'') ){if(url.hash){closeMenu();return}e.preventDefault();e.stopImmediatePropagation();closeMenu();document.querySelector('#site-content').focus({preventScroll:true});window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});return}
  e.preventDefault();e.stopImmediatePropagation();closeMenu();location.assign(url.href);
 },true);
})();
