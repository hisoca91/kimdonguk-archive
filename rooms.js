'use strict'
;(()=>{
const $=s=>document.querySelector(s),root=document.documentElement,hero=$('.poster'),tree=$('.bough'),play=$('#play'),ten=$('.room-fold'),nine=$('.room-wall'),dlg=$('#notes')
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),saving=!!navigator.connection?.saveData
const clamp=t=>Math.min(1,Math.max(0,t)),smooth=t=>clamp(t)**3*(10+clamp(t)*(-15+6*clamp(t)))
const paper=$('.room-fold .paper'),wall=$('.room-wall .wall'),head=$('.room-fold .heading'),pair=$('.room-fold .r2'),right=$('.room-fold .r3'),title=$('.room-wall .heading'),long=$('.room-wall .r2')
let width,view,start,end,tall,small,bottom,phase=0,last=0,rate=0,lastInput=-1000,frame=0,dirty=true,hold=saving,frozen=false,ready=false
let y=scrollY,mid=y,prevA=-1,prevB=-1,prevC=-1

let M={};try{M=JSON.parse(hero&&hero.dataset.motion||'{}')}catch(e){}
const cycle=+M.cycle||36000,mp=M.pc||[.006,.026],mm=M.mobile||[.009,.035]
const off=()=>reduce.matches||frozen
const move=(el,x,y)=>{if(el)el.style.transform='translate3d('+x.toFixed(4)+'px,'+y.toFixed(4)+'px,0)'}
function layout(){
 width=hero?hero.clientWidth:innerWidth;view=parseFloat(root.style.getPropertyValue('--vh0'))*100||innerHeight
 bottom=hero?hero.offsetHeight:0;start=ten?ten.getBoundingClientRect().top+scrollY:1e9;end=nine?nine.getBoundingClientRect().top+scrollY:1e9
 tall=!!$('.signature')&&getComputedStyle($('.signature')).writingMode==='vertical-rl';small=width<=680
 prevA=prevB=prevC=-1;dirty=false
}
function lens(){
 if(!tree)return

 const u=(1-Math.cos(2*Math.PI*phase/cycle))*.5
 const s=off()?0:u*u*(3-2*u)
 const k=tall?mm:mp
 move(tree,-width*k[0]*s,-width*k[1]*s)
}
function compose(){
 const still=off(),lead=view+y-start,garden=view+y-end
 const a=still?1:smooth(lead/(view*.53+width*(small?.8:.29)))
 const b=still?1:smooth((lead-width*(small?1.73:.19))/(width*(small?.69:.36)+view*.24))
 const c=still?1:smooth((garden+width*.08)/(view*.57+width*(small?.67:.23)))
 if(a!==prevA){
  const seam=small?.453:.358,d=(1-a)*(small?.058:.055)
  if(paper)paper.style.transform='scaleX('+(seam+d).toFixed(6)+')'
  move(head,d*width*.28,0)
  prevA=a
 }
 if(b!==prevB){
  const d=(1-b)*width*(small?.026:.018)
  move(pair,-.22*d,d);move(right,.22*d,-d)
  prevB=b
 }
 if(c!==prevC){

  const d=(1-c)*width*(small?.036:.024)
  if(wall)wall.style.transform='translate3d(0,'+d.toFixed(4)+'px,0)'
  move(title,0,d);move(long,d*.78,0)
  prevC=c
 }
}
function schedule(){if(!frame&&!document.hidden)frame=requestAnimationFrame(tick)}
function tick(now){
 frame=0
 const dt=last?Math.min(64,Math.max(0,now-last)):16
 last=now
 const resized=dirty
 if(resized)layout()

 const target=Math.max(0,scrollY)
 if(resized||off()||Math.abs(target-y)>view*1.2||Math.abs(target-y)+Math.abs(target-mid)<.06)y=mid=target
 else {
  const k=dt/(small?46:58),r=Math.exp(-k)
  y=target+((y-target)+(mid-target)*k)*r
  mid=target+(mid-target)*r
 }
 compose()
 const visible=target<bottom&&ready&&!off()&&!hold&&!(dlg&&dlg.open)
 const cruising=visible&&now-lastInput>180

 rate=visible?rate+((cruising?1:0)-rate)*(1-Math.exp(-dt/(cruising?410:115))):0
 if(rate<.0001)rate=0
 if(rate>0)phase=(phase+dt*rate)%cycle
 if(rate>0||resized)lens()
 if(root.classList.contains('running')!==visible)root.classList.toggle('running',visible)
 if(visible||y!==target||mid!==target)schedule()
 else last=0
}
function controls(){
 if(!play)return
 play.hidden=off()
 play.classList.toggle('paused',hold)
 play.querySelector('.state').textContent=hold?'재생':'일시정지'
 play.setAttribute('aria-label',hold?'자동 카메라 재생':'자동 카메라 일시정지')
}
function rebuild(){dirty=true;schedule()}
if(play)play.onclick=()=>{hold=!hold;controls();schedule()}
addEventListener('scroll',()=>{lastInput=performance.now();schedule()},{passive:true})
addEventListener('resize',()=>{if(width!==(hero?hero.clientWidth:innerWidth)||!matchMedia('(pointer:coarse)').matches)rebuild()},{passive:true})
if(window.ResizeObserver){
 const ro=new ResizeObserver(rebuild)
 for(const el of [hero,$('#artist'),ten,nine])if(el)ro.observe(el)
}
function preference(){rate=0;phase=0;controls();rebuild()}
if(reduce.addEventListener)reduce.addEventListener('change',preference)
else reduce.addListener(preference)
document.addEventListener('visibilitychange',()=>{
 cancelAnimationFrame(frame);last=frame=rate=0
 if(!document.hidden)rebuild()
})
addEventListener('pageshow',rebuild)
if(document.fonts)document.fonts.ready.then(rebuild)
const img=tree&&tree.querySelector('img')
function boot(){ready=true;rebuild()}
if(!img||img.complete)boot()
else img.addEventListener('load',boot,{once:true})
controls();rebuild()
let opener
for(const btn of document.querySelectorAll('[data-note]'))btn.onclick=()=>{
 if(!dlg.showModal){location.href='exhibition-'+btn.dataset.note+'.html';return}
 opener=btn
 dlg.querySelectorAll('article').forEach(a=>a.hidden=a.dataset.no!==btn.dataset.note)
 dlg.showModal();dlg.scrollTop=0;root.classList.add('modal');schedule()
}
if(dlg){$('#close').onclick=()=>dlg.close()
dlg.addEventListener('close',()=>{root.classList.remove('modal');opener?.focus({preventScroll:true});schedule()})}
})()
