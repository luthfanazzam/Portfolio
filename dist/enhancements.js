// Keep displayed contact details and the actual destination consistent.
function enhance(){
 document.querySelectorAll('a[href="mailto:youremail@gmail.com"]').forEach(a=>a.href='mailto:luthfanazzamm@gmail.com');
 document.querySelectorAll('a').forEach(a=>{if(a.textContent.trim()==='Playground'&&a.closest('footer'))a.href='/playground';});
}
enhance(); new MutationObserver(enhance).observe(document.body,{childList:true,subtree:true});
// An independent static deployment prepares an email instead of posting to the original site's form service.
document.addEventListener('submit',event=>{
 const form=event.target;if(!(form instanceof HTMLFormElement)||!form.elements.namedItem('Email'))return;
 event.preventDefault();event.stopImmediatePropagation();if(!form.reportValidity())return;
 const data=new FormData(form),name=String(data.get('Name')||''),email=String(data.get('Email')||''),message=String(data.get('Message')||'');
 let feedback=form.querySelector('#contact-feedback');if(!feedback){feedback=document.createElement('div');feedback.id='contact-feedback';feedback.setAttribute('role','status');form.append(feedback);}
 feedback.replaceChildren();const text=document.createElement('p');text.textContent='Your message is ready. Open your email app to review and send it.';
 const link=document.createElement('a');link.textContent='Open email draft ↗';link.href='mailto:luthfanazzamm@gmail.com?subject='+encodeURIComponent('Portfolio inquiry from '+name)+'&body='+encodeURIComponent('Name: '+name+'\nEmail: '+email+'\n\n'+message);link.style.textDecoration='underline';feedback.append(text,link);
},true);
// Use the bundled document for each route, avoiding the original Framer CMS router.
document.addEventListener('click',event=>{
 const link=event.target.closest?.('a[href]');if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||link.target==='_blank')return;
 const raw=link.getAttribute('href');if(!raw||raw.startsWith('#')||/^(?:https?:|mailto:|tel:)/i.test(raw))return;
 let route=raw.replace(/^(?:\.\.\/|\.\/)+/,'');
 if(['artefact-review','fern-quarterly','frame-festival','willow-ash'].includes(route))route='work/'+route;
 const url=new URL('/'+route.replace(/^\//,''),location.origin);
 event.preventDefault();event.stopImmediatePropagation();location.assign(url.href);
},true);
