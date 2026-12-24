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
})();