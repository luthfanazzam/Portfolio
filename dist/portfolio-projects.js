(()=>{
 let projects,queued=false;
 function render(){queued=false;if(!projects)return;
  const base=document.documentElement.dataset.portfolioBase??'';
  const isWork=/^\/work\/?$/.test(location.pathname.slice(base.length));
  const host=document.querySelector(isWork?'header[data-framer-name="Projects"] .framer-dsh0d9':'section[data-framer-name="Work"] .framer-1ujcj38');
  if(!host||host.querySelector(':scope > .portfolio-bento'))return;
  if(isWork)document.body.classList.add("work-page");
  const section=document.createElement('section');section.className='portfolio-bento';section.setAttribute('aria-label','Selected projects');
  const all = Object.values(projects);
  const displayOrder = ['registration', 'booking', 'brilian', 'teman', 'bksa', 'invite'];
  const ordered = displayOrder.map(id => all.find(project => project.id === id)).filter(Boolean);
  const cards = entries => entries.map(p => `<article class="bento-project bento-project-${p.id}"><a href="/work/${p.slug}" data-bento-project aria-label="Read ${p.title} case study"><div class="bento-cover">${isWork?p.thumbnail:p.cover}</div><div class="bento-project-meta"><div>${isWork?`<p>${p.category}</p><h3>${p.title}</h3>${p.description ? `<small class="work-card-description">${p.description}</small>` : ``}`:`<h3>${p.title}</h3><p>${p.subtitle}</p>`}</div>${isWork?'':'<span class="bento-project-arrow" aria-hidden="true">↗</span>'}</div></a></article>`).join('');
  const workGroups = ['Product Design', 'Visual Identity'].map(name => {
    const entries = ordered.filter(p => (p.category === 'Visual Identity') === (name === 'Visual Identity'));
    return `<section class="work-collection"><div class="section-heading"><h3>${name}</h3></div><div class="bento-grid">${cards(entries)}</div></section>`;
  }).join('');
  section.innerHTML=`<div class="bento-section-heading"><h2>${isWork?'Selected Work':'Featured Projects'}</h2>${isWork?'<p>Case studies on registration, service booking, branch operations, online consultation, and brand identity.</p>':'<a class="bento-see-all" href="/work">See all ↗</a>'}</div>${isWork?workGroups:`<div class="bento-grid">${cards(all)}</div>`}${isWork?'':'<a class="bento-all-work" href="/work">Explore all projects <span>↗</span></a>'}`;
  host.append(section);
 }
 window.addEventListener('click',event=>{const link=event.target.closest?.('a[data-bento-project]');if(!link||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();event.stopImmediatePropagation();location.assign(link.href);},true);
 fetch('/portfolio-projects.json').then(r=>{if(!r.ok)throw Error('Project data unavailable');return r.json();}).then(data=>{projects=data;render();new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(render);}}).observe(document.body,{childList:true,subtree:true});}).catch(console.error);
})();
