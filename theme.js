(function(){
 const root=document.documentElement, key="orion13-theme";
 let saved=null;try{saved=localStorage.getItem(key)}catch(e){}
 const initial=saved==="dark"||saved==="light"?saved:(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");
 root.dataset.theme=initial;
 function mount(){
  if(document.querySelector(".o13-theme-toggle"))return;
  const b=document.createElement("button");b.className="o13-theme-toggle";b.type="button";b.setAttribute("aria-label","Switch color theme");
  b.innerHTML='<span class="o13-theme-icon" aria-hidden="true"></span><span class="o13-theme-label"></span>';
  function paint(){const dark=root.dataset.theme==="dark";b.querySelector(".o13-theme-icon").textContent=dark?"☀":"☾";b.querySelector(".o13-theme-label").textContent=dark?"Light mode":"Dark mode";b.setAttribute("aria-label",dark?"Switch to light theme":"Switch to dark theme");b.setAttribute("aria-pressed",String(dark))}
  b.addEventListener("click",()=>{const next=root.dataset.theme==="dark"?"light":"dark";root.dataset.theme=next;try{localStorage.setItem(key,next)}catch(e){}paint()});
  document.body.appendChild(b);paint();
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();

 // Keep visible page borders in a continuous line-tracing state.
 const reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 if(!reduce){
  const observed=new WeakSet();
  function addDrawOutline(el){
   if(!(el instanceof HTMLElement)||observed.has(el)||el.closest("svg,.o13-draw-outline")||el.classList.contains("o13-theme-toggle"))return;
   const s=getComputedStyle(el);
   const hasBorder=["Top","Right","Bottom","Left"].some(side=>parseFloat(s["border"+side+"Width"])>0&&s["border"+side+"Style"]!=="none"&&s["border"+side+"Color"]!=="rgba(0, 0, 0, 0)");
   if(!hasBorder)return;
   const r=el.getBoundingClientRect();if(r.width<18||r.height<12)return;
   if(s.position==="static")el.style.position="relative";
   const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
   svg.setAttribute("class","o13-draw-outline");svg.setAttribute("aria-hidden","true");svg.setAttribute("focusable","false");svg.setAttribute("preserveAspectRatio","none");
   const rect=document.createElementNS("http://www.w3.org/2000/svg","rect");
   const inset=.7, radius=Math.max(0,parseFloat(s.borderTopLeftRadius)||0);
   rect.setAttribute("x",inset);rect.setAttribute("y",inset);rect.setAttribute("width",Math.max(0,r.width-1.4));rect.setAttribute("height",Math.max(0,r.height-1.4));rect.setAttribute("rx",Math.max(0,radius-inset));rect.setAttribute("pathLength","1000");
   svg.appendChild(rect);el.appendChild(svg);observed.add(el);
   if("ResizeObserver" in window){new ResizeObserver(entries=>{for(const entry of entries){const b=entry.contentRect;rect.setAttribute("width",Math.max(0,b.width-1.4));rect.setAttribute("height",Math.max(0,b.height-1.4));}}).observe(el)}
  }
  function scan(root){if(root instanceof HTMLElement)addDrawOutline(root);if(root&&root.querySelectorAll)root.querySelectorAll("*").forEach(addDrawOutline)}
  const start=()=>{scan(document.body);new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(node=>{if(node instanceof HTMLElement)scan(node)}))).observe(document.body,{childList:true,subtree:true})};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
 }

})();