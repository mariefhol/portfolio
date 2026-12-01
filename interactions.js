(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const cards=$$('.card'), nav=$('.nav'), chips=$$('.chip');
const canMove=()=>!reduce.matches;
function go(id){const el=document.getElementById(id);if(!el)return;const y=el.getBoundingClientRect().top+scrollY-nav.offsetHeight-24;window.scrollTo({top:Math.max(0,y),behavior:canMove()?'smooth':'auto'});}
$$('[data-go]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const target=document.getElementById(a.dataset.go);if(target?.classList.contains('off'))applyFilter('all',false);go(a.dataset.go);}));
/* Keep the portrait continuous: a feathered displacement moves the hand without cut joints. */
const me=$('#me');
if(me){
const ns='http://www.w3.org/2000/svg',rig=document.createElementNS(ns,'svg');
rig.setAttribute('viewBox','0 0 553 700');rig.classList.add('portrait-display');rig.setAttribute('aria-hidden','true');
rig.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;opacity:1;overflow:visible;pointer-events:none;transition:none';
const field='<svg xmlns="http://www.w3.org/2000/svg" width="553" height="700"><defs><radialGradient id="hand"><stop stop-color="rgb(255,128,128)"/><stop offset="1" stop-color="rgb(128,128,128)"/></radialGradient></defs><rect width="553" height="700" fill="rgb(128,128,128)"/><ellipse cx="42" cy="275" rx="100" ry="205" fill="url(#hand)"/></svg>';
rig.innerHTML='<defs><filter id="portrait-wave" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" x="-30" y="-20" width="613" height="740" color-interpolation-filters="sRGB"><feOffset in="SourceGraphic" dx="0" dy="0" x="-30" y="-20" width="613" height="740" result="padded-portrait"/><feImage x="0" y="0" width="553" height="700" href="data:image/svg+xml,'+encodeURIComponent(field)+'" result="hand-field"/><feFlood flood-color="rgb(128,128,128)" result="neutral-field"/><feComposite in="hand-field" in2="neutral-field" operator="over" result="padded-hand-field"/><feDisplacementMap in="padded-portrait" in2="padded-hand-field" x="-30" y="-20" width="613" height="740" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter></defs><g class="portrait-canvas"><rect x="-30" y="-20" width="613" height="740" fill="transparent"/><image href="img/me-cup.png" width="553" height="700"/></g>';
const displacement=$('feDisplacementMap',rig),portrait=$('image',rig),canvas=$('.portrait-canvas',rig),still=$('.f1',me);
const warmWave=new Image();warmWave.src='img/me-wave.png';
still.replaceWith(rig);
function resetPortrait(){
 displacement.setAttribute('scale','0');canvas.removeAttribute('filter');
 portrait.setAttribute('href','img/me-cup.png');
 me.classList.remove('animating','greeting');
}

let waving=false,frame=0;
function wave(){
 if(waving||!canMove())return;
 waving=true;let start;
 portrait.setAttribute('href','img/me-wave.png');canvas.setAttribute('filter','url(#portrait-wave)');
 displacement.setAttribute('scale','0');me.classList.add('animating');
 function step(now){
  if(start===undefined)start=now;
  const t=(now-start)/1000,active=Math.max(0,Math.min(1,(t-.3)/1.8));
  // The fingertip touches the source bitmap's left edge. Keep its travel inward.
  const amount=-Math.pow(Math.sin(active*Math.PI*2),2)*18;
  displacement.setAttribute('scale',String(amount));
  me.classList.toggle('greeting',t>.25&&t<2.1);
  if(t<2.5&&canMove())frame=requestAnimationFrame(step);
  else {resetPortrait();waving=false;}
 }
 frame=requestAnimationFrame(step);
}
me.addEventListener('click',wave);
if(canMove()&&'IntersectionObserver'in window){const observer=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){observer.disconnect();setTimeout(wave,700);}},{threshold:.7});observer.observe(me);}
reduce.addEventListener('change',()=>{if(reduce.matches){cancelAnimationFrame(frame);resetPortrait();waving=false;}});
}
/* Card reflections remain full keyboard-operable buttons, with immediate focus transfer. */
/* Only the four opening figures count up, once, without changing their accessible values. */
const counts=[];
$$('.pcard b.num').forEach(el=>{
 const node=Array.from(el.childNodes).find(n=>n.nodeType===3&&/\d/.test(n.textContent));
 if(!node)return;const original=node.textContent,goal=Number(original.replace(/[^\d]/g,'')),suffix=original.includes('%')?'%':'';
 el.setAttribute('role','img');el.setAttribute('aria-label',el.textContent.trim().replace(/about\s*/,'about '));
 counts.push({el,node,original,goal,suffix,frame:0,done:false});
});
if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
 if(!entry.isIntersecting)return;const item=counts.find(c=>c.el===entry.target);if(!item||item.done)return;
 observer.unobserve(item.el);item.done=true;if(!canMove())return;let start;
 function step(now){if(start===undefined)start=now;const p=Math.min(1,(now-start)/650);item.node.textContent=Math.round(item.goal*(1-Math.pow(1-p,3)))+item.suffix;if(p<1&&canMove())item.frame=requestAnimationFrame(step);else item.node.textContent=item.original;}
 item.frame=requestAnimationFrame(step);
}),{threshold:.8});counts.forEach(c=>observer.observe(c.el));}
reduce.addEventListener('change',()=>{if(reduce.matches)counts.forEach(c=>{cancelAnimationFrame(c.frame);c.node.textContent=c.original;});});
function setFlip(card,on,focus=false){
 const front=$('.card-front',card),back=$('.back',card),button=$('.flipbtn',card);
 card.classList.toggle('flipped',on);front.inert=on;front.setAttribute('aria-hidden',String(on));
 back.setAttribute('aria-hidden',String(!on));back.tabIndex=on?0:-1;button.setAttribute('aria-expanded',String(on));
 if(focus)(on?back:button).focus({preventScroll:true});
}
cards.forEach((card,i)=>{
 const front=document.createElement('div');front.className='card-front';
 while(card.firstChild)front.append(card.firstChild);card.append(front);
 const title=$('h3',front)?.textContent||'this example';
 const button=document.createElement('button');button.type='button';button.className='flipbtn';
 button.textContent='↻';button.title='Read reflection';if(i===0)card.classList.add('hint');
 button.setAttribute('aria-label','Flip the card: what I took from '+title);button.setAttribute('aria-expanded','false');
 front.append(button);
 const back=document.createElement('button');back.type='button';back.className='back';back.tabIndex=-1;back.setAttribute('aria-hidden','true');
 back.innerHTML='<span class="caps">What I took from it</span><span class="lesson"></span><span class="again">flip back ↺</span>';
 $('.lesson',back).textContent=card.dataset.lesson;
 card.append(back);card.addEventListener('keydown',e=>{if(e.key==='Escape'&&card.classList.contains('flipped')){e.preventDefault();setFlip(card,false,true);}});button.addEventListener('click',()=>setFlip(card,true,true));back.addEventListener('click',()=>setFlip(card,false,true));
});
/* Filters preserve the existing role-specific copy and shareable URLs. */
const NAMES={partnerships:'p',commercial:'c',product:'a',operations:'o',ecommerce:'e',crm:'e'};
const HASH={p:'partnerships',c:'commercial',a:'product',o:'operations',e:'ecommerce'};
const WANT={all:'a role in partnerships, commercial or product in a bigger team.',p:'a partnerships role in a bigger team.',c:'a commercial or go-to-market role in a bigger team.',a:'a product role in a bigger team, with AI as part of the toolkit.',o:'an operations or procurement role in a bigger team.',e:'a CRM or e-commerce role in a bigger team.'};
const LABEL={p:'partnerships',c:'commercial',a:'product and AI',o:'operations',e:'CRM and e-commerce'};
const has=(card,f)=>card.dataset.l.split(' ').includes(f);
let current='all';
chips.forEach(ch=>{const n=ch.dataset.f==='all'?cards.length:cards.filter(c=>has(c,ch.dataset.f)).length;const span=document.createElement('span');span.className='ct';span.textContent=' · '+n;ch.append(span);});
function applyFilter(f,animate=true){
 if(!WANT[f])f='all';
 const rects=new Map(cards.filter(c=>!c.classList.contains('off')).map(c=>[c,c.getBoundingClientRect()]));
 current=f;let shown=0;
 chips.forEach(ch=>ch.setAttribute('aria-pressed',String(ch.dataset.f===f)));
 cards.forEach(c=>{setFlip(c,false);const on=f==='all'||has(c,f);c.classList.toggle('off',!on);c.hidden=!on;if(on)shown++;});
 $$('.grid').forEach(g=>{let column=0,prev=null;$$('.card',g).forEach(c=>{c.classList.remove('solo');if(c.classList.contains('off'))return;if(c.classList.contains('w12')){if(column===1&&prev)prev.classList.add('solo');column=0;}else{column=(column+1)%2;prev=c;}});if(column===1&&prev)prev.classList.add('solo');});
 document.body.classList.toggle('filtered',f!=='all');$('#wantText').textContent=WANT[f];$('#statusText').textContent=f==='all'?'':'Showing '+shown+' of '+cards.length+' examples: '+LABEL[f]+'.';
 const hash=f==='all'?'':'#'+HASH[f];if(location.hash!==hash){try{history.replaceState(null,'',location.pathname+location.search+hash);}catch(e){/* Local previews may restrict history. */}}
 if(animate&&canMove())cards.filter(c=>!c.classList.contains('off')).forEach(c=>{const before=rects.get(c),after=c.getBoundingClientRect();if(before){c.animate([{transform:'translate('+(before.left-after.left)+'px,'+(before.top-after.top)+'px)'},{transform:'none'}],{duration:280,easing:'cubic-bezier(.22,1,.36,1)'});}else{c.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'});}});
 updateScroll();
}
function revealChip(f){
 const chip=chips.find(c=>c.dataset.f===f),strip=$('.chips',nav);if(!chip||!strip)return;
 const left=chip.offsetLeft-strip.offsetLeft-(strip.clientWidth-chip.offsetWidth)/2;
 strip.scrollTo({left:Math.max(0,left),behavior:canMove()?'smooth':'auto'});
}
function showResults(f){applyFilter(f);revealChip(f);const first=cards.find(c=>!c.classList.contains('off'));if(first)requestAnimationFrame(()=>go(first.id));}
chips.forEach(ch=>ch.addEventListener('click',()=>showResults(ch.dataset.f)));
$('#showAll').addEventListener('click',()=>showResults('all'));
function fromHash(){const h=location.hash.slice(1).toLowerCase();const f=NAMES[h]||(h===''?'all':null);if(f&&f!==current){applyFilter(f,false);revealChip(f);}}
window.addEventListener('hashchange',fromHash);
const packaging=$('[data-gallery="bb"]');
if(packaging){const figure=packaging.closest('figure'),more=document.createElement('button');more.type='button';more.className='conference-preview';more.setAttribute('aria-label','Enlarge: Be Buggy at a conference');more.innerHTML='<img src="img/conference.png" alt="" width="966" height="1206"><span>Be Buggy at a conference.</span>';figure.append(more);more.addEventListener('click',()=>{packaging.click();$('.gallery-control.next', $('#lb')).click();lastZoom=more;});}
/* Native modal provides focus containment and an inert background. */
const lb=$('#lb'),frame=$('.frame',lb),prev=$('.gallery-control.prev',lb),next=$('.gallery-control.next',lb);
let lastZoom=null,items=[],itemIndex=0,oldOverflow='';
const thumbs=document.createElement('div');thumbs.className='gallery-thumbs';thumbs.setAttribute('role','group');thumbs.setAttribute('aria-label','Choose an image');lb.append(thumbs);
function buildThumbs(){
 thumbs.replaceChildren();thumbs.hidden=items.length<2;
 items.forEach((item,index)=>{
  const button=document.createElement('button');button.type='button';
  button.setAttribute('aria-label','View image '+(index+1)+': '+(item.media.alt||item.caption||'Preview'));
  if(item.media.tagName==='IMG'){const img=document.createElement('img');img.src=item.media.currentSrc||item.media.src;img.alt='';img.width=48;img.height=48;button.append(img);}
  else button.textContent=String(index+1);
  button.addEventListener('click',()=>{itemIndex=index;drawItem();});thumbs.append(button);
 });
}

function mediaItem(media,caption){return {media,caption};}
function extraPhoto(src,alt,caption){const img=new Image();img.src=src;img.alt=alt;return mediaItem(img,caption);}
function drawItem(){
 Array.from(thumbs.children).forEach((button,index)=>button.setAttribute('aria-pressed',String(index===itemIndex)));
 const item=items[itemIndex];frame.replaceChildren(item.media.cloneNode(true));frame.classList.remove('zoomed');
 if(item.caption){const p=document.createElement('p');p.textContent=item.caption;frame.append(p);}
 const media=frame.firstElementChild;
 const ratio=media.tagName.toLowerCase()==='svg'?media.viewBox.baseVal.width/media.viewBox.baseVal.height:(media.naturalWidth||4)/(media.naturalHeight||3);
 frame.style.width=Math.max(180,Math.min(1080,innerWidth-28,(innerHeight-170)*ratio+20))+'px';
 prev.hidden=next.hidden=items.length<2;
 const counter=$('.gallery-counter',lb);counter.hidden=items.length<2;counter.textContent=items.length>1?(itemIndex+1)+' / '+items.length:'';
 if(media.tagName==='IMG'){media.addEventListener('click',()=>frame.classList.toggle('zoomed'));media.addEventListener('load',()=>{if(!lb.open)return;const r=media.naturalWidth/media.naturalHeight;frame.style.width=Math.max(180,Math.min(1080,innerWidth-28,(innerHeight-170)*r+20))+'px';},{once:true});}
}
function closeLb(){lb.close();}
$$('.zoom').forEach(z=>z.addEventListener('click',()=>{
 const media=$('img,svg',z);if(!media)return;
 const figure=z.closest('figure');
 const caption=figure?$('figcaption',figure)?.textContent||'':'';
 items=[mediaItem(media,caption)];itemIndex=0;
 if(z.dataset.gallery==='bb')items.push(extraPhoto('img/conference.png','Marie representing Be Buggy at a conference','Be Buggy at a conference.'));
 if(z.closest('.quiz-media')){items=$$('.zoom',z.closest('.quiz-media')).map(b=>mediaItem($('svg',b),caption));itemIndex=$$('.zoom',z.closest('.quiz-media')).indexOf(z);}
 if(z.dataset.gallery==='recognition'){const buttons=$$('.recognition-photo .zoom');items=buttons.map(b=>mediaItem($('img',b),$('figcaption',b.closest('figure')).textContent));itemIndex=buttons.indexOf(z);}
 lastZoom=z;lb.setAttribute('aria-label',z.getAttribute('aria-label')||'Image viewer');oldOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
 buildThumbs();drawItem();lb.showModal();$('.close',lb).focus();
 if(canMove()){const a=z.getBoundingClientRect(),b=frame.getBoundingClientRect();frame.animate([{opacity:.3,transform:'translate('+(a.left+a.width/2-b.left-b.width/2)+'px,'+(a.top+a.height/2-b.top-b.height/2)+'px) scale('+Math.max(.2,a.width/b.width)+')'},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.22,1,.36,1)'});}
}));
$('.close',lb).addEventListener('click',closeLb);
lb.addEventListener('click',e=>{if(e.target===lb)closeLb();});
lb.addEventListener('close',()=>{document.body.style.overflow=oldOverflow;frame.replaceChildren();thumbs.replaceChildren();lastZoom?.focus({preventScroll:true});});
prev.addEventListener('click',()=>{itemIndex=(itemIndex-1+items.length)%items.length;drawItem();});
next.addEventListener('click',()=>{itemIndex=(itemIndex+1)%items.length;drawItem();});
lb.addEventListener('keydown',e=>{if(items.length<2)return;if(e.key==='ArrowRight'){e.preventDefault();next.click();}if(e.key==='ArrowLeft'){e.preventDefault();prev.click();}});
/* Quiet section tracking, a reading progress line and short one-time entrances. */
const sections={bb:$('#be-buggy'),nr:$('#nordic-rescue-project'),hw:$('#how-i-work')};
let ticking=false;
function updateScroll(){
 ticking=false;const bottom=nav.getBoundingClientRect().bottom;let chapter='';
 Object.entries(sections).forEach(([key,section])=>{const r=section.getBoundingClientRect();if(r.top<innerHeight*.55&&r.bottom>bottom+60)chapter=key;});
 document.body.dataset.ch=chapter==='hw'?'':chapter;
 $$('.nav a').forEach(a=>a.classList.toggle('on',a.dataset.sec===chapter));
 const total=document.documentElement.scrollHeight-innerHeight;
 $('.progress i').style.transform='scaleX('+(total>0?Math.min(1,Math.max(0,scrollY/total)):0)+')';
}
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(updateScroll);}},{passive:true});
addEventListener('resize',()=>{updateScroll();revealChip(current);if(lb.open)drawItem();});
if(canMove()&&'IntersectionObserver'in window){const reveal=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;reveal.unobserve(e.target);e.target.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:360,easing:'cubic-bezier(.22,1,.36,1)'});}),{threshold:.08});$$('.cover,.photo,.way').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight)reveal.observe(el);});}
$$('img').forEach(img=>{img.decoding='async';if(!img.closest('.me'))img.loading='lazy';});
fromHash();updateScroll();
if('ResizeObserver'in window)new ResizeObserver(()=>{document.documentElement.style.setProperty('--nav-height',nav.offsetHeight+'px');}).observe(nav);
})();
