const years = [...document.querySelectorAll('.index button')];
const group = document.querySelector('.index');
const list = document.querySelector('.years');
function selectYear(button) {
  for(const other of years){
    const selected = other===button;
    other.setAttribute('aria-pressed',String(selected));
    document.getElementById(other.getAttribute('aria-controls')).hidden=!selected;
  }
}
function reveal(button) {
  selectYear(button);
  button.focus({preventScroll:true});
  list.scrollIntoView({block:'start'});
}
for(const button of years){
  button.addEventListener('click',()=>{
    selectYear(button);
    history.replaceState(null,'','#'+button.id);
    const info=document.querySelector('.preview article:not([hidden]) h3');
    if(info.getBoundingClientRect().bottom>innerHeight-20 && group.getBoundingClientRect().top>40){
      list.scrollIntoView({block:'start'});
    }
  });
  button.addEventListener('keydown',event=>{
    const current=years.indexOf(button);
    const stride=matchMedia('(max-width:760px)').matches?4:1;
    const keys={ArrowDown:current+stride,ArrowUp:current-stride,
      ArrowLeft:current-1,ArrowRight:current+1,Home:0,End:years.length-1};
    if(!Object.hasOwn(keys,event.key)) return;
    event.preventDefault();
    const target=years[(keys[event.key]+years.length)%years.length];
    target.focus({preventScroll:true});
    target.click();
    target.scrollIntoView({block:'nearest'});
  });
}
for(const link of document.querySelectorAll('.facts a[href^="#y"]')){
  link.addEventListener('click',event=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    history.pushState(null,'',link.hash);
    reveal(document.getElementById(link.hash.slice(1)));
  });
}
function restore() {
  const button=years.find(b=>'#'+b.id===location.hash);
  if(button)reveal(button);
}
addEventListener('hashchange',restore);
addEventListener('load',()=>requestAnimationFrame(restore));



