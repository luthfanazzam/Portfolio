import{renderScreen,people,screenMeta,slotsFor}from './teman-ui.mjs';
const root=document.querySelector('#tui-live');
const fresh=()=>({person:0,event:0,meditation:0,format:'video',date:'12',time:null,topics:[],story:'',prep:[],query:'',filter:'Semua',race:false,unavailableSlots:[]});
let state=fresh(),screen='home';
const allowed=screenMeta.map(s=>s.id);
function saveStory(){const field=document.querySelector('#tui-story');if(field)state.story=field.value}
function render(focus=false){if(['intake','review','confirmed','session','ready','unavailable'].includes(screen)&&!state.time){screen='schedule';history.replaceState({screen},'','#schedule')}root.innerHTML=renderScreen(screen,state,true);document.querySelector('[data-flow-state]').textContent=['webinars','webinar','register','ticket'].includes(screen)?'Fitur pendukung · Webinar':['meditations','player','reflection'].includes(screen)?'Fitur pendukung · Meditasi':'JTBD utama · Memulai konsultasi pertama';if(screen==='list')filterPeople();if(focus)root.querySelector('main').focus({preventScroll:true})}
function go(to,replace=false){saveStory();if(to==='intake'&&(!state.time||!slotsFor(state.date,state.unavailableSlots).includes(state.time)))return;screen=allowed.includes(to)?to:'home';history[replace?'replaceState':'pushState']({screen},'',`#${screen}`);render(true)}
function focusAction(action){root.querySelector(`[data-action="${action}"]`)?.focus({preventScroll:true})}
document.addEventListener('click',ev=>{
 const button=ev.target.closest('[data-action]');if(!button)return;
 const [a,value]=button.dataset.action.split(':');
 if(a==='go')go(value);
 else if(a==='person'){state.person=+value;state.time=null;go('profile')}
 else if(a==='format'){state.format=value;state.time=null;state.prep=[];render();focusAction('format:'+value)}
 else if(a==='date'){state.date=value;state.time=null;render();focusAction('date:'+value)}
 else if(a==='time'&&slotsFor(state.date,state.unavailableSlots).includes(value)){state.time=value;render();focusAction('time:'+value)}
 else if(a==='topic'){saveStory();state.topics=state.topics.includes(value)?state.topics.filter(x=>x!==value):[...state.topics,value];render();focusAction('topic:'+value)}
 else if(a==='request'){if(!state.time)return go('schedule');if(state.race)state.unavailableSlots=[...new Set([...state.unavailableSlots,state.date+'|'+state.time])];go(state.race?'unavailable':'confirmed')}
 else if(a==='recover'){state.time=null;state.race=false;const toggle=document.querySelector('[data-simulate-slot]');if(toggle)toggle.checked=false;go('schedule')}
 else if(a==='clear-search'){state.query='';state.filter='Semua';screen='list';render();root.querySelector('[data-search]').focus()}
 else if(a==='filter'){state.filter=value;document.querySelectorAll('[data-action^="filter:"]').forEach(b=>{b.classList.toggle('selected',b===button);b.setAttribute('aria-pressed',String(b===button))});filterPeople()}
 else if(a==='event'){state.event=+value;go('webinar')}
 else if(a==='meditation'){state.meditation=+value;state.playing=false;go('player')}
 else if(a==='play'){state.playing=!state.playing;render();focusAction('play')}
 else if(a==='feeling'){state.feeling=value;render();focusAction('feeling:'+value)}
});
function filterPeople(){let count=0;document.querySelectorAll('[data-person-card]').forEach(card=>{const p=people[+card.dataset.personCard];card.hidden=!(p.name+' '+p.topic).toLowerCase().includes(state.query.toLowerCase())||(state.filter!=='Semua'&&!p.topic.toLowerCase().includes(state.filter.toLowerCase()));if(!card.hidden)count++});document.querySelector('[data-result-count]').textContent=count+' profil';document.querySelector('.tui-empty').hidden=count!==0}
document.addEventListener('input',e=>{if(e.target.matches('[data-search]')){state.query=e.target.value;filterPeople()}if(e.target.id==='tui-story')state.story=e.target.value});
document.addEventListener('change',e=>{if(e.target.matches('[data-prep]')){const i=+e.target.dataset.prep;state.prep=e.target.checked?[...new Set([...state.prep,i])]:state.prep.filter(x=>x!==i)}if(e.target.matches('[data-simulate-slot]'))state.race=e.target.checked});
window.addEventListener('popstate',()=>{screen=allowed.includes(location.hash.slice(1))?location.hash.slice(1):'home';render(true)});
document.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>go(b.dataset.jump));
document.querySelector('[data-reset]').onclick=()=>{state=fresh();const toggle=document.querySelector('[data-simulate-slot]');if(toggle)toggle.checked=false;go('home',true)};
screen=allowed.includes(location.hash.slice(1))?location.hash.slice(1):'home';render();
