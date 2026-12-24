(function(){
 const root=document.documentElement;
 const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const fine=window.matchMedia&&window.matchMedia('(hover: hover) and (pointer: fine)').matches;
 root.classList.add('o13-motion-ready');
 const revealSelector='main section, main article, .hero-panel, .hero-grid, .service-card, .project-card, .feature-card, .case, .step, .quote-form, .faq-item, .process-head, .section-heading';
 const revealTargets=[...document.querySelectorAll(revealSelector)].filter(el=>!el.closest('header,footer,nav'));
 revealTargets.forEach((el,i)=>{el.classList.add('o13-reveal');if(i%4)el.dataset.revealDelay=String(i%4)});
 if(!reduce&&'IntersectionObserver'in window){
  const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target)}}),{threshold:.08,rootMargin:'0px 0px -35px 0px'});
  revealTargets.forEach(el=>revealObserver.observe(el));
 }else revealTargets.forEach(el=>el.classList.add('is-visible'));
 // Draw-in heading accents on first appearance.
 if(!reduce)document.querySelectorAll('h1,h2').forEach((el,i)=>{if(i<12)el.classList.add('o13-line-draw')});
 // Pointer magnetism and useful tooltips.
 document.querySelectorAll('a.btn,a.button,.btn-primary,.btn-secondary,.top-cta,.cta,button[type=submit],.filter-btn,.chip,.scope,.nav-cta').forEach(el=>{
  const label=(el.getAttribute('aria-label')||el.textContent||'').trim().replace(/\s+/g,' ').slice(0,54);
  if(label&&!el.hasAttribute('data-o13-tooltip'))el.setAttribute('data-o13-tooltip',label);
  if(fine&&!reduce){el.classList.add('o13-magnetic');el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.transform='translate3d('+(x*7).toFixed(1)+'px,'+(y*5).toFixed(1)+'px,0)'});el.addEventListener('pointerleave',()=>{el.style.transform=''})}
 });
 // Scroll-driven parallax layers, throttled to one update per frame.
 // Promote hero artwork and decorative depth layers into parallax layers automatically.
 document.querySelectorAll('.hero-photo img,.hero-visual,.architecture-box,.hero-art,.hero-shape,.art-orbit,.hero-grid>.hero-copy,.hero-grid>.hero-art').forEach((el,i)=>{if(!el.hasAttribute('data-parallax-layer')&&!el.hasAttribute('data-parallax-auto'))el.dataset.parallaxAuto=i%2?'.10':'.16'});
 const parallaxTargets=[...document.querySelectorAll('[data-parallax-layer],[data-parallax-auto]')];
 if(!reduce&&fine&&parallaxTargets.length){let queued=false;const update=()=>{const vh=innerHeight;parallaxTargets.forEach(el=>{const r=el.parentElement.getBoundingClientRect();const speed=Number(el.dataset.parallaxLayer||el.dataset.parallaxAuto)||.12;const offset=Math.max(-34,Math.min(34,(r.top+r.height/2-vh/2)*speed*-.1));el.style.setProperty('--o13-parallax',offset.toFixed(1)+'px')});queued=false};const request=()=>{if(!queued){queued=true;requestAnimationFrame(update)}};addEventListener('scroll',request,{passive:true});addEventListener('resize',request,{passive:true});update()}
 // Form feedback: show a real spinner while the form's submit handler runs.
 document.querySelectorAll('form').forEach(form=>form.addEventListener('submit',()=>{if(!form.reportValidity())return;const btn=form.querySelector('button[type=submit],input[type=submit]');if(!btn||btn.dataset.o13Busy)return;btn.dataset.o13Busy='1';btn.setAttribute('aria-busy','true');if(btn.tagName==='BUTTON'){btn.insertAdjacentHTML('afterbegin','<span class="o13-loading-spinner" aria-hidden="true"></span>');if(!btn.dataset.originalLabel)btn.dataset.originalLabel=btn.textContent.trim();}}));
 // FLIP-style layout movement for filter, tab and sort controls.
 document.addEventListener('click',e=>{const control=e.target.closest('[data-filter],[data-tab],[data-sort],[data-layout-toggle]');if(!control||reduce)return;const group=control.closest('[data-layout-group]')||control.parentElement.parentElement;const items=[...group.querySelectorAll('[data-layout-item]')];if(!items.length)return;const before=new Map(items.map(item=>[item,item.getBoundingClientRect()]));requestAnimationFrame(()=>items.forEach(item=>{const a=before.get(item),b=item.getBoundingClientRect();if(!a||item.hidden)return;const dx=a.left-b.left,dy=a.top-b.top;if(dx||dy){item.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'translate(0,0)'}],{duration:420,easing:'cubic-bezier(.2,.75,.25,1)'})}}))});
 // Native View Transitions handle route swaps; fallback exit transition for same-origin pages.
 document.addEventListener('click',e=>{const link=e.target.closest('a[href]');if(!link||reduce||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||link.target==='_blank'||link.hasAttribute('download'))return;const url=new URL(link.href,location.href);if(url.origin!==location.origin||url.pathname===location.pathname&&url.hash)return;root.classList.add('o13-page-exit')});
 addEventListener('pageshow',()=>root.classList.remove('o13-page-exit'));
 // Line drawings animate only while the visitor is scrolling. They pause two
 // seconds after the last scroll event, resume on the next scroll, and retain
 // the two-round drawing sequence. Off-screen drawings are paused as well.
 const drawSelector='svg path[stroke],svg line[stroke],svg polyline[stroke],svg polygon[stroke],svg circle[stroke],svg ellipse[stroke],svg rect[stroke],.o13-draw-outline rect,svg [data-o13-draw]';
 if('IntersectionObserver'in window){
  const drawings=new WeakMap(),visibleDrawings=new Set();
  let scrollIdleTimer=null,scrolling=false;
  const pauseAll=()=>{scrolling=false;visibleDrawings.forEach(el=>{const state=drawings.get(el);if(state&&state.animation&&!state.finished)state.animation.pause()})};
  const startVisible=()=>{if(!scrolling||reduce)return;visibleDrawings.forEach(el=>{const state=drawings.get(el);if(!state||state.finished)return;if(!state.animation){let length=0;try{length=el.getTotalLength?el.getTotalLength():0}catch(_){}if(!length){state.finished=true;return}el.classList.add('o13-line-drawing');el.style.strokeDasharray=String(length);el.style.strokeDashoffset=String(length);state.animation=el.animate([{strokeDashoffset:length},{strokeDashoffset:0}],{duration:1700,iterations:2,easing:'cubic-bezier(.55,.05,.25,1)',fill:'forwards'});state.animation.onfinish=()=>{el.style.strokeDasharray=String(length);el.style.strokeDashoffset='0';state.finished=true;state.animation.cancel();state.animation=null}}else state.animation.play()})};
  const onScroll=()=>{scrolling=true;startVisible();if(scrollIdleTimer)clearTimeout(scrollIdleTimer);scrollIdleTimer=setTimeout(pauseAll,2000)};
  addEventListener('scroll',onScroll,{passive:true});
  const drawObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{const el=entry.target,state=drawings.get(el);if(!state)return;if(entry.isIntersecting){visibleDrawings.add(el);if(scrolling)startVisible()}else{visibleDrawings.delete(el);if(state.animation&&!state.finished)state.animation.pause()}}),{threshold:.12,rootMargin:'0px 0px -5% 0px'});
  const registerDrawings=root=>{
   if(root instanceof Element&&root.matches(drawSelector)&&!drawings.has(root)){drawings.set(root,{animation:null,finished:false});if(reduce){try{const len=root.getTotalLength();root.style.strokeDasharray=String(len);root.style.strokeDashoffset='0'}catch(_){}}else drawObserver.observe(root)}
   if(root.querySelectorAll)root.querySelectorAll(drawSelector).forEach(el=>{if(drawings.has(el))return;drawings.set(el,{animation:null,finished:false});if(reduce){try{const len=el.getTotalLength();el.style.strokeDasharray=String(len);el.style.strokeDashoffset='0'}catch(_){}}else drawObserver.observe(el)});
  };
  registerDrawings(document);
  new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(node=>{if(node instanceof Element)registerDrawings(node)}))).observe(document.documentElement,{childList:true,subtree:true});
 }else if(!reduce){
  let idleTimer=null;const active=[];document.querySelectorAll(drawSelector).forEach(el=>{try{const len=el.getTotalLength();el.style.strokeDasharray=String(len);el.style.strokeDashoffset=String(len);const a=el.animate([{strokeDashoffset:len},{strokeDashoffset:0}],{duration:1700,iterations:2,fill:'forwards'});a.pause();active.push(a)}catch(_){}});addEventListener('scroll',()=>{active.forEach(a=>a.play());clearTimeout(idleTimer);idleTimer=setTimeout(()=>active.forEach(a=>a.pause()),2000)},{passive:true});
 }
})();