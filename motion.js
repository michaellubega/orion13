(function(){
 const root=document.documentElement;
 const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const fine=window.matchMedia&&window.matchMedia('(hover: hover) and (pointer: fine)').matches;
 root.classList.add('o13-motion-ready');

 // Text is revealed in place as it enters the reading area. It fades away
 // after leaving that area; cards and sections themselves never translate.
 const writingStyle=document.createElement('style');
 writingStyle.textContent=`
  .o13-write-word{display:inline;white-space:normal}
  .o13-write-char{display:inline;opacity:0;transition:opacity .055s ease;transition-delay:var(--o13-char-delay,0ms)}
  .o13-write-word.o13-written .o13-write-char{opacity:1}
  .o13-write-word:not(.o13-written) .o13-write-char{transition-delay:0ms}
  @media(prefers-reduced-motion:reduce){.o13-write-char{opacity:1;transition:none}}
 `;
 document.head.appendChild(writingStyle);
 const blocks=new Map();
 const blockCharacterCounts=new Map();
 const excluded='script,style,noscript,svg,canvas,video,audio,iframe,select,option,textarea,input,button,[contenteditable="true"],[aria-hidden="true"],.brand,.topbar,.top,.nav,.drawer,.nav-preview,.dock,.dock-wrap,.quick-dock,.about-fact strong,.o13-write-word';
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{
  acceptNode(node){
   if(!node.nodeValue.trim()||!node.parentElement||node.parentElement.closest(excluded))return NodeFilter.FILTER_REJECT;
   return NodeFilter.FILTER_ACCEPT;
  }
 });
 const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 nodes.forEach(node=>{
  const parent=node.parentElement;if(!parent)return;
  const parts=node.nodeValue.split(/(\s+)/);
  const fragment=document.createDocumentFragment();
  let characterOrder=blockCharacterCounts.get(parent)||0;
  parts.forEach(part=>{
   if(/^\s+$/.test(part)){fragment.appendChild(document.createTextNode(part));return;}
   const word=document.createElement('span');
   word.className='o13-write-word';
   [...part].forEach(character=>{
    const letter=document.createElement('span');
    letter.className='o13-write-char';
    letter.textContent=character;
    letter.style.setProperty('--o13-char-delay',(characterOrder*3)+'ms');
    characterOrder++;
    word.appendChild(letter);
   });
   fragment.appendChild(word);
   if(!blocks.has(parent))blocks.set(parent,[]);
   blocks.get(parent).push(word);
  });
  blockCharacterCounts.set(parent,characterOrder);
  node.parentNode.replaceChild(fragment,node);
 });
 if(reduce||!('IntersectionObserver'in window)){
  blocks.forEach(words=>words.forEach(word=>word.classList.add('o13-written')));
 }else{
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
   const words=blocks.get(entry.target)||[];
   if(entry.isIntersecting){
    words.forEach(word=>word.classList.add('o13-written'));
   }else{
    words.forEach(word=>word.classList.remove('o13-written'));
   }
  }),{threshold:0,rootMargin:'-12% 0px -12% 0px'});
  blocks.forEach((_,el)=>observer.observe(el));
 }

 // Keep the facts readable in a soft light tone, then bring them to full contrast as they enter the viewport.
 const facts=document.querySelector('.about-facts');
 if(facts&&'IntersectionObserver'in window){
  const factsObserver=new IntersectionObserver(entries=>{
   entries.forEach(entry=>facts.classList.toggle('is-clear',entry.isIntersecting));
  },{threshold:0.18,rootMargin:'-8% 0px -8% 0px'});
  factsObserver.observe(facts);
 }else if(facts){facts.classList.add('is-clear');}

 // Subtle pointer response for controls only; no scroll-based card movement.
 document.querySelectorAll('a.btn,a.button,.btn-primary,.btn-secondary,.top-cta,button[type=submit],.filter-btn,.chip,.scope,.nav-cta').forEach(el=>{
  const label=(el.getAttribute('aria-label')||el.textContent||'').trim().replace(/\\s+/g,' ').slice(0,54);
  if(label&&!el.hasAttribute('data-o13-tooltip'))el.setAttribute('data-o13-tooltip',label);
  if(fine&&!reduce){el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.transform='translate3d('+(x*4).toFixed(1)+'px,'+(y*3).toFixed(1)+'px,0)'});el.addEventListener('pointerleave',()=>{el.style.transform=''});}
 });

 // Keep decorative hero artwork subtle; never animate project/service cards.
 const layers=[...document.querySelectorAll('[data-parallax-layer],[data-parallax-auto]')];
 if(!reduce&&fine&&layers.length){let queued=false;const update=()=>{const vh=innerHeight;layers.forEach(el=>{const r=el.parentElement.getBoundingClientRect();const speed=Number(el.dataset.parallaxLayer||el.dataset.parallaxAuto)||.12;const offset=Math.max(-22,Math.min(22,(r.top+r.height/2-vh/2)*speed*-.08));el.style.setProperty('--o13-parallax',offset.toFixed(1)+'px')});queued=false};const request=()=>{if(!queued){queued=true;requestAnimationFrame(update)}};addEventListener('scroll',request,{passive:true});addEventListener('resize',request,{passive:true});update()}

 document.querySelectorAll('form').forEach(form=>form.addEventListener('submit',()=>{if(!form.reportValidity())return;const btn=form.querySelector('button[type=submit],input[type=submit]');if(!btn||btn.dataset.o13Busy)return;btn.dataset.o13Busy='1';btn.setAttribute('aria-busy','true');if(btn.tagName==='BUTTON'){btn.insertAdjacentHTML('afterbegin','<span class="o13-loading-spinner" aria-hidden="true"></span>');if(!btn.dataset.originalLabel)btn.dataset.originalLabel=btn.textContent.trim();}}));
 document.addEventListener('click',e=>{const control=e.target.closest('[data-filter],[data-tab],[data-sort],[data-layout-toggle]');if(!control||reduce)return;const group=control.closest('[data-layout-group]')||control.parentElement.parentElement;const items=[...group.querySelectorAll('[data-layout-item]')];if(!items.length)return;const before=new Map(items.map(item=>[item,item.getBoundingClientRect()]));requestAnimationFrame(()=>items.forEach(item=>{const a=before.get(item),b=item.getBoundingClientRect();if(!a||item.hidden)return;const dx=a.left-b.left,dy=a.top-b.top;if(dx||dy)item.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'translate(0,0)'}],{duration:320,easing:'ease-out'})}))});
 document.addEventListener('click',e=>{const link=e.target.closest('a[href]');if(!link||reduce||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||link.target==='_blank'||link.hasAttribute('download'))return;const url=new URL(link.href,location.href);if(url.origin!==location.origin||url.pathname===location.pathname&&url.hash)return;root.classList.add('o13-page-exit')});
 addEventListener('pageshow',()=>root.classList.remove('o13-page-exit'));
})();
