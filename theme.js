(function(){
 const root=document.documentElement;
 root.dataset.theme="light";
 try{localStorage.setItem("orion13-theme","light")}catch(e){}
 // Keep visible page borders in a continuous line-tracing state.
 const reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 if(!reduce){
  const observed=new WeakSet();
  function addDrawOutline(el){
   if(!(el instanceof HTMLElement)||observed.has(el)||el.closest("svg,.o13-draw-outline"))return;
   const s=getComputedStyle(el);
   const hasBorder=["Top","Right","Bottom","Left"].some(side=>parseFloat(s["border"+side+"Width"])>0&&s["border"+side+"Style"]!=="none"&&s["border"+side+"Color"]!=="rgba(0, 0, 0, 0)");
   if(!hasBorder)return;
   const r=el.getBoundingClientRect();if(r.width<18||r.height<12)return;
   if(s.position==="static")el.style.position="relative";
   const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
   svg.setAttribute("class","o13-draw-outline");svg.setAttribute("aria-hidden","true");svg.setAttribute("focusable","false");svg.setAttribute("preserveAspectRatio","none");svg.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:block;overflow:visible;pointer-events:none;z-index:2";
   const rect=document.createElementNS("http://www.w3.org/2000/svg","rect");
   const inset=.7, radius=Math.max(0,parseFloat(s.borderTopLeftRadius)||0);
   rect.setAttribute("x",inset);rect.setAttribute("y",inset);rect.setAttribute("width",Math.max(0,r.width-1.4));rect.setAttribute("height",Math.max(0,r.height-1.4));rect.setAttribute("rx",Math.max(0,radius-inset));rect.setAttribute("pathLength","1000");rect.setAttribute("fill","none");rect.setAttribute("stroke","rgba(116,151,190,.42)");rect.setAttribute("stroke-width","1.2");rect.setAttribute("stroke-dasharray","1000");rect.setAttribute("stroke-dashoffset","0");
   svg.appendChild(rect);el.appendChild(svg);observed.add(el);
   if("ResizeObserver" in window){new ResizeObserver(entries=>{for(const entry of entries){const b=entry.contentRect;rect.setAttribute("width",Math.max(0,b.width-1.4));rect.setAttribute("height",Math.max(0,b.height-1.4));}}).observe(el)}
  }
  function scan(root){if(root instanceof HTMLElement)addDrawOutline(root);if(root&&root.querySelectorAll)root.querySelectorAll("*").forEach(addDrawOutline)}
  const start=()=>{scan(document.body);new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(node=>{if(node instanceof HTMLElement)scan(node)}))).observe(document.body,{childList:true,subtree:true})};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
 }

})();