'use strict';
const $=sel=>document.querySelector(sel);
const viewer=$('#viewer'),canvas=$('.canvas'),output=$('output'),current=$('.enlarge').dataset;
const object=$('.enlarge .art').cloneNode(true);
canvas.append(object);let scale=1,x=0,y=0,fitW=1,fitH=1,limit=4;
const clamp=(z,a,b)=>Math.max(a,Math.min(z,b));

const map=document.createElement('div'),mini=object.cloneNode(true),rect=document.createElement('span')
map.className='overview';map.hidden=true;map.setAttribute('aria-hidden','true')
mini.querySelector('img').alt='';mini.querySelector('img').removeAttribute('fetchpriority')
mini.append(rect);map.append(mini);canvas.append(map)
function syncMap(){
 map.hidden=scale<=1
 if(map.hidden)return
 const w=fitW*scale,h=fitH*scale,a=Math.min(1,canvas.clientWidth/w),b=Math.min(1,canvas.clientHeight/h)
 mini.style.width=Math.min(innerWidth<600?66:112,(innerWidth<600?96:156)*w/h)+'px'
 Object.assign(rect.style,{width:a*100+'%',height:b*100+'%',left:((1-a)/2-x/w)*100+'%',top:((1-b)/2-y/h)*100+'%'})
}
function track(e){
 const r=mini.getBoundingClientRect()
 x=(.5-(e.clientX-r.left)/r.width)*fitW*scale
 y=(.5-(e.clientY-r.top)/r.height)*fitH*scale
 draw()
}
map.onpointerdown=e=>{e.stopPropagation();map.setPointerCapture(e.pointerId);track(e)}
map.onpointermove=e=>{if(map.hasPointerCapture(e.pointerId)){e.stopPropagation();track(e)}}
map.onpointerup=e=>e.stopPropagation()

function draw(){
 const dx=Math.max(0,(fitW*scale-canvas.clientWidth)/2),dy=Math.max(0,(fitH*scale-canvas.clientHeight)/2);
 x=clamp(x,-dx,dx);y=clamp(y,-dy,dy);
 object.style.width=(fitW*scale)+'px';object.style.transform='translate(-50%,-50%) translate('+x+'px,'+y+'px)';
 const percent=Math.round(scale*100)+'%';
 if(output.value!==percent)output.value=percent;
 $('#minus').disabled=scale<=1;$('#plus').disabled=scale>=limit-.001;
 canvas.toggleAttribute('data-enlarged',scale>1);syncMap()
}
let lastSize=''; function reset(){lastSize=canvas.clientWidth+'x'+canvas.clientHeight;
 scale=1;x=y=0;
 const fit=Math.min((canvas.clientWidth-32)/current.width,(canvas.clientHeight-14)/current.height);
 fitW=current.width*fit;fitH=current.height*fit;

 limit=Math.max(1.5,Math.min(4,Math.floor(current.detail/fitH*4)/4));
 object.style.width=fitW+'px';draw();
}
function point(cx,cy){
 const r=canvas.getBoundingClientRect();
 return {x:cx-r.left-r.width/2,y:cy-r.top-r.height/2};
}
function zoom(target,p={x:0,y:0}){
 const next=clamp(target,1,limit);
 x=p.x+(x-p.x)*next/scale;y=p.y+(y-p.y)*next/scale;
 scale=next;draw();
}
function openViewer(e){
 const img=object.firstElementChild;img.removeAttribute('srcset');img.src=current.large;img.loading='eager';viewer.showModal();reset();
 if(e.currentTarget.matches('.enlarge')&&e.detail){
 const b=e.currentTarget.querySelector('.art').getBoundingClientRect()
 const ratio=Math.min(limit,2)
 scale=ratio;x=(.5-(e.clientX-b.left)/b.width)*fitW*scale;y=(.5-(e.clientY-b.top)/b.height)*fitH*scale;draw()
 }
}
for(const button of document.querySelectorAll('.enlarge,.zoom-open'))button.onclick=openViewer;
$('#close').onclick=()=>viewer.close();
$('#reset').onclick=reset;
$('#plus').onclick=()=>zoom(scale+.5);
$('#minus').onclick=()=>zoom(scale-.5);
new ResizeObserver(()=>{if(viewer.open && lastSize!==canvas.clientWidth+'x'+canvas.clientHeight)reset()}).observe(canvas);
canvas.addEventListener('wheel',e=>{
 e.preventDefault();
 zoom(scale*Math.exp(-Math.sign(e.deltaY)*.14),point(e.clientX,e.clientY));
},{passive:false});
let fingers=new Map(),initial=null,dragged=false;
const dist=([a,b])=>Math.hypot(a.x-b.x,a.y-b.y);
const middle=([a,b])=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
canvas.onpointerdown=e=>{
 if(e.button!==0||fingers.size>=2)return;
 canvas.focus({preventScroll:true});
 canvas.setPointerCapture(e.pointerId);
 const p=point(e.clientX,e.clientY);
 fingers.set(e.pointerId,p);
 if(fingers.size===1){initial=p;dragged=false}else dragged=true;
};
canvas.onpointermove=e=>{
 if(!fingers.has(e.pointerId))return;
 const before=[...fingers.values()],old=fingers.get(e.pointerId),p=point(e.clientX,e.clientY);
 fingers.set(e.pointerId,p);
 if(fingers.size===2){
  const after=[...fingers.values()],q=middle(before),v=middle(after);
  zoom(scale*dist(after)/Math.max(dist(before),1),q);
  x+=v.x-q.x;y+=v.y-q.y;
 }else{
  if(Math.hypot(p.x-initial.x,p.y-initial.y)>5)dragged=true;
  if(dragged){x+=p.x-old.x;y+=p.y-old.y}
 }
 draw();
};
canvas.onpointerup=e=>{
 if(!fingers.delete(e.pointerId))return;
 if(!dragged&&!fingers.size)zoom(scale===1?Math.min(2,limit):1,point(e.clientX,e.clientY));
};
canvas.onlostpointercapture=canvas.onpointercancel=e=>{fingers.delete(e.pointerId);if(!fingers.size)dragged=true};
viewer.addEventListener('close',()=>fingers.clear());
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 if(viewer.open){
  switch(e.key){
   case '+':case '=':zoom(scale+.5);break;
   case '-':zoom(scale-.5);break;
   case '0':reset();break;
   case 'ArrowLeft':x+=75;break;
   case 'ArrowRight':x-=75;break;
   case 'ArrowUp':y+=75;break;
   case 'ArrowDown':y-=75;break;
   default:return;
  }
  draw();e.preventDefault();return;
 }
 if(e.target.closest('header,footer,nav,button,summary')||e.repeat)return;
 if(e.key==='ArrowLeft')$('#prev')?.click();
 if(e.key==='ArrowRight')$('#next')?.click();
});




