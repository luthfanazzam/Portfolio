// Keep displayed contact details and the actual destination consistent.
const portfolioBase = document.documentElement.dataset.portfolioBase ?? '';
function enhance(){
 document.querySelectorAll('a[href="mailto:youremail@gmail.com"]').forEach(a=>a.href='mailto:luthfanazzamm@gmail.com');
 document.querySelectorAll('a').forEach(a=>{if(a.textContent.trim()==='Playground'&&a.closest('footer'))a.href=portfolioBase+'/playground/';});
}
enhance(); new MutationObserver(enhance).observe(document.body,{childList:true,subtree:true});
document.querySelector('.contact-form')?.addEventListener('submit', async event => {
 const form = event.currentTarget;
 event.preventDefault();
 const button = form.querySelector('button[type="submit"]');
 if (button.disabled || !form.reportValidity()) return;
 let feedback = form.querySelector('#contact-feedback');
 if (!feedback) {
  feedback = document.createElement('div');
  feedback.id = 'contact-feedback';
  feedback.setAttribute('role', 'status');
  form.append(feedback);
 }
 const endpoint = new URL(form.action);
 endpoint.pathname = '/ajax' + endpoint.pathname;
 const data = Object.fromEntries(new FormData(form));
 const email = document.querySelector('.contact-info a[href^="mailto:"]');
 const showEmailFallback = message => {
  feedback.textContent = message;
  if (!email) return;
  const draft = document.createElement('a');
  const params = new URLSearchParams({
   subject: 'Portfolio enquiry',
   body: [data.Message, '', data.Name, data.email].join('\n')
  });
  draft.href = email.href + '?' + params.toString().replaceAll('+', '%20');
  draft.textContent = 'Open email draft';
  feedback.append(' ', draft);
 };
 const controller = new AbortController();
 const timeout = setTimeout(() => controller.abort(), 15000);
 button.disabled = true;
 button.textContent = 'Sending…';
 feedback.textContent = 'Sending your message…';
 try {
  const response = await fetch(endpoint, {
   method: 'POST',
   headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
   body: JSON.stringify(data),
   signal: controller.signal
  });
  const result = await response.json();
  if (/activat|confirm.*form/i.test(String(result.message ?? ''))) {
   showEmailFallback('The contact form is awaiting activation. Your message is still here.');
   return;
  }
  if (!response.ok || ![true, 'true'].includes(result.success)) throw Error('Email service rejected the submission');
  form.reset();
  feedback.textContent = 'Your message was submitted. Thank you for getting in touch.';
 } catch {
  showEmailFallback('We couldn’t confirm delivery. Your message is still here.');
 } finally {
  clearTimeout(timeout);
  button.disabled = false;
  button.textContent = 'Send email';
 }
});
// Use the bundled document for each route, avoiding the original Framer CMS router.
document.addEventListener('click',event=>{
 const link=event.target.closest?.('a[href]');if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||link.target==='_blank')return;
 const raw=link.getAttribute('href');if(!raw||raw.startsWith('#')||/^(?:https?:|mailto:|tel:)/i.test(raw))return;
 let route=raw.replace(/^(?:\.\.\/|\.\/)+/,'');
 const embedded = window.parent !== window && new URLSearchParams(location.search).get('in') === 'desktop';
 if (embedded) return;
 if (portfolioBase && route.startsWith(portfolioBase + '/')) return;
 if(['artefact-review','fern-quarterly','frame-festival','willow-ash'].includes(route))route='work/'+route;
 const url=new URL(portfolioBase+'/'+route.replace(/^\//,''),location.origin);
 event.preventDefault();event.stopImmediatePropagation();location.assign(url.href);
},true);
