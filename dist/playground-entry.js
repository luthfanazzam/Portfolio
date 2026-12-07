// Home and Playground share the same gallery data and card styles.
(()=>{fetch('/playground-items.json').then(r=>{if(!r.ok)throw new Error('Gallery unavailable');return r.json()}).then(items=>{
 function mount(){const host=document.querySelector('section[data-framer-name="Playground"]');if(!host||host.querySelector(':scope > .pg-home'))return;
 const gallery=document.createElement('div');gallery.className='pg-home';gallery.innerHTML=`<div class="pg-heading"><div><h2>Playground</h2><p>A collection of interface explorations. Open a study to see the full design.</p></div><a href="/playground">View all explorations ↗</a></div><div class="pg-grid">${items.map((p,i)=>`<a class="pg-card" href="/playground#${p.id}" aria-label="View ${p.title} exploration"><div class="pg-image"><img src="${p.src}" alt="${p.title} interface exploration" loading="lazy" decoding="async" width="1672" height="941"><span aria-hidden="true">View study ↗</span></div><div class="pg-meta"><h2>${p.title}</h2><span>${String(i+1).padStart(2,'0')} / ${String(items.length).padStart(2,'0')} ↗</span></div></a>`).join('')}</div>`;
 host.classList.add('pg-has-gallery');host.id='playground';host.setAttribute('aria-label','Playground explorations');host.append(gallery);if(location.hash==='#playground')requestAnimationFrame(()=>host.scrollIntoView({block:'start',behavior:'instant'}));
 }
 mount();new MutationObserver(mount).observe(document.body,{childList:true,subtree:true});
}).catch(()=>{});})();
