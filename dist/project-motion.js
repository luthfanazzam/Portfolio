(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const visible=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{target.dataset.pmInView=String(isIntersecting);target.classList.toggle('pm-visible',isIntersecting&&!document.hidden)}),{threshold:.12});
 const measure=art=>art.querySelectorAll('.bento-outlet>img,.bento-booking-phone>img').forEach(img=>{const box=img.parentElement;const top=img.offsetTop;const distance=Math.min(Math.max(0,img.clientHeight-(box.clientHeight-top)),box.clientHeight*1.25);img.style.setProperty('--pm-scroll',`${-distance}px`)});
 const resize=new ResizeObserver(entries=>entries.forEach(e=>measure(e.target)));
 function controls(scope,where){
  if(where.querySelector(':scope > .pm-controls'))return;
  const bar=document.createElement('div');bar.className='pm-controls';bar.innerHTML='<span>Project motion · Original design assets</span><button type="button" data-pm-toggle aria-pressed="false">Ⅱ Pause motion</button><button type="button" data-pm-replay>↻ Replay</button>';
  if(where.classList.contains('portfolio-bento'))where.insertBefore(bar,where.querySelector('.bento-grid'));else where.append(bar);
  const arts=()=>scope.querySelectorAll('.bento-art');const toggle=bar.querySelector('[data-pm-toggle]');
  toggle.onclick=()=>{const paused=toggle.getAttribute('aria-pressed')!=='true';toggle.setAttribute('aria-pressed',String(paused));toggle.textContent=paused?'▷ Play motion':'Ⅱ Pause motion';arts().forEach(a=>a.classList.toggle('pm-paused',paused))};
  bar.querySelector('[data-pm-replay]').onclick=()=>{arts().forEach(a=>a.classList.add('pm-reset'));requestAnimationFrame(()=>requestAnimationFrame(()=>arts().forEach(a=>a.classList.remove('pm-reset'))))};
  function preference(){bar.querySelector('span').textContent=reduced.matches?'Motion reduced · Original design assets':'Project motion · Original design assets'}preference();reduced.addEventListener('change',preference);
 }
 function mount(){document.querySelectorAll('.bento-art:not([data-pm-ready])').forEach(art=>{art.dataset.pmReady='true';art.setAttribute('aria-label',`${art.querySelector('.bento-product-label')?.textContent.trim()||'Project'} — animated presentation`);visible.observe(art);resize.observe(art);art.querySelectorAll('img').forEach(img=>img.addEventListener('load',()=>measure(art),{once:true}));measure(art)});document.querySelectorAll('.portfolio-bento,.case-bento-cover').forEach(scope=>controls(scope,scope))}
 document.addEventListener('visibilitychange',()=>document.querySelectorAll('.bento-art').forEach(a=>a.classList.toggle('pm-visible',!document.hidden&&a.dataset.pmInView==='true')));
 mount();new MutationObserver(mount).observe(document.body,{childList:true,subtree:true});
})();
