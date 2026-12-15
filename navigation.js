const nav = document.getElementById('global');
const toggle = document.querySelector('.menu');
const narrow = matchMedia('(max-width:760px)');
function setMenu(open) {
  toggle.setAttribute('aria-expanded',String(open));
  nav.hidden = narrow.matches && !open;
}
toggle.addEventListener('click',()=>setMenu(nav.hidden));
nav.addEventListener('click',e=>{
  const link=e.target.closest('a[href]');
  if(!link) return;
  setMenu(false);
  if(link.getAttribute('href').startsWith('#')) {
    const target=document.getElementById(link.hash.slice(1));
    target.tabIndex=-1;
    target.focus({preventScroll:true});
  }
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && narrow.matches && !nav.hidden){
    setMenu(false);
    toggle.focus();
  }
});
for (const event of ['pointerdown','focusin']) document.addEventListener(event,e=>{
  if(!e.target.closest('header') && narrow.matches) setMenu(false);
});
narrow.addEventListener('change',()=>setMenu(false));
setMenu(false);

;(()=>{const root=document.documentElement;let on=null,raf=0
 const check=()=>{raf=0;const v=scrollY>24;if(v!==on){on=v;root.classList.toggle('compact',v)}}
 addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(check)},{passive:true});check()})()
