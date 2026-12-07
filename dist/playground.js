(()=>{
 const items=JSON.parse(document.querySelector('#pg-data').textContent),dialog=document.querySelector('#pg-viewer'),image=document.querySelector('#pg-full-image');
 const prev=dialog.querySelector('[data-prev]'),next=dialog.querySelector('[data-next]');
 let index=-1,opener=null,createdEntry=false,previousOverflow='';
 const hashIndex=()=>items.findIndex(x=>'#'+x.id===location.hash);
 function render(i){index=i;const item=items[i];image.src=item.src;image.alt=item.title+' — full interface exploration';document.querySelector('#pg-title').textContent=item.title;document.querySelector('#pg-description').textContent=item.description;document.querySelector('#pg-position').textContent=`${String(i+1).padStart(2,'0')} / ${String(items.length).padStart(2,'0')}`;prev.disabled=i===0;next.disabled=i===items.length-1;document.title=item.title+' — Playground — Luthfan Azzam'}
 function sync(){const i=hashIndex();if(i>=0){render(i);if(!dialog.open){if(!createdEntry)opener=document.querySelector(`[data-study="${items[i].id}"]`);previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';dialog.showModal();dialog.querySelector('[data-close]').focus()}}else if(dialog.open){dialog.close();document.body.style.overflow=previousOverflow;document.title='Playground — Luthfan Azzam';opener?.focus({preventScroll:createdEntry});createdEntry=false;index=-1}}
 document.querySelectorAll('[data-study]').forEach(link=>link.addEventListener('click',e=>{if(e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();opener=link;createdEntry=true;history.pushState(null,'',link.getAttribute('href'));sync()}));
 function close(){if(createdEntry){history.back()}else{history.replaceState(null,'',location.pathname+location.search);sync()}}
 function step(direction){const i=index+direction;if(i<0||i>=items.length)return;history.replaceState(null,'','#'+items[i].id);render(i);if(document.activeElement===next&&next.disabled)prev.focus();else if(document.activeElement===prev&&prev.disabled)next.focus()}
 dialog.querySelector('[data-close]').addEventListener('click',close);prev.addEventListener('click',()=>step(-1));next.addEventListener('click',()=>step(1));dialog.addEventListener('cancel',e=>{e.preventDefault();close()});dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()});
 dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}});
 addEventListener('popstate',sync);addEventListener('hashchange',sync);sync();
})();
