(function(){
 const root=document.documentElement;
 const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const fine=window.matchMedia&&window.matchMedia('(hover: hover) and (pointer: fine)').matches;
 root.classList.add('o13-motion-ready');
 const revealSelector='main section, main article, .hero-panel, .hero-grid, .service-card, .project-card, .feature-card, .case, .step, .quote-form, .faq-item, .process-head, .section-heading';
 const revealTargets=[...document.querySelectorAll(revealSelector)].filter(el=>!el.closest('header,footer,nav'));
 let lastScrollY=window.scrollY,scrollDirection='down';
 addEventListener('scroll',()=>{const y=window.scrollY;if(y!==lastScrollY)scrollDirection=y>lastScrollY?'down':'up';lastScrollY=y},{passive:true});
 revealTargets.forEach((el,i)=>{el.classList.add('o13-reveal');if(i%4)el.dataset.revealDelay=String(i%4)});
 if(!reduce&&'IntersectionObserver'in window){
  const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){const el=entry.target;el.classList.remove('o13-from-top','o13-from-bottom');el.classList.add(scrollDirection==='down'?'o13-from-bottom':'o13-from-top');requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('is-visible')));revealObserver.unobserve(el)}}),{threshold:.08,rootMargin:'0px 0px -35px 0px'});
  revealTargets.forEach(el=>revealObserver.observe(el));
 }else revealTargets.forEach(el=>el.classList.add('is-visible'));
 // GSAP image-mask reveals: images uncover from the scroll direction.
 // Load GSAP + ScrollTrigger on demand so the rest of the motion system stays independent.
 const loadScript=(src)=>new Promise((resolve,reject)=>{const existing=[...document.scripts].find(s=>s.src===src);if(existing){if(existing.dataset.loaded==='true'){resolve();return}existing.addEventListener('load',resolve,{once:true});existing.addEventListener('error',reject,{once:true});return}const s=document.createElement('script');s.src=src;s.async=true;s.onload=()=>{s.dataset.loaded='true';resolve()};s.onerror=reject;document.head.appendChild(s)});
 const initImageMasks=()=>{
  if(reduce||!window.gsap||!window.ScrollTrigger)return;
  gsap.registerPlugin(ScrollTrigger);
  const images=[...document.querySelectorAll('main img, .hero img, .hero-visual img, .project-card img, .service-card img, article img, .feature-card img')]
   .filter(img=>!img.closest('header,nav,footer,.o13-theme-toggle')&&!img.hasAttribute('data-no-mask')&&img.getBoundingClientRect().width>40);
  images.forEach(img=>{
   if(img.dataset.o13MaskReady)return;
   img.dataset.o13MaskReady='1';
   const revealFrom=scrollDirection==='up'?'top':'bottom';
   const startMask=revealFrom==='bottom'?'inset(100% 0% 0% 0%)':'inset(0% 0% 100% 0%)';
   gsap.set(img,{clipPath:startMask,scale:1.055,transformOrigin:'center center',willChange:'clip-path,transform'});
   gsap.to(img,{clipPath:'inset(0% 0% 0% 0%)',scale:1,duration:1.15,ease:'power3.out',
    scrollTrigger:{trigger:img,start:'top 88%',once:true}});
  });
  ScrollTrigger.refresh();
 };
 if(!reduce&&document.querySelector('main img,.hero img,.project-card img,.service-card img,article img')){
  loadScript('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js')
   .then(()=>loadScript('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js'))
   .then(initImageMasks).catch(()=>{});
 }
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

})();