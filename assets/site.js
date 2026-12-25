(function(){
var $=function(s,c){return [].slice.call((c||document).querySelectorAll(s))},q=function(s,c){return (c||document).querySelector(s)};
var RM=matchMedia('(prefers-reduced-motion:reduce)').matches,nr=matchMedia('(max-width:820px),(max-aspect-ratio:1/1)'),mob=function(){return nr.matches};
var cl=function(v,a,b){return Math.max(a,Math.min(b,v))},ease=function(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2};

/* 머리글 */
var hd=q('#hd'),bars=$('[data-bar]'),tk=0;
function onScroll(){tk=0;document.documentElement.classList.toggle('compact',scrollY>24);
  var y=hd.offsetHeight+1,c=bars[0];bars.forEach(function(s){if(s.getBoundingClientRect().top<=y)c=s});
  if(c){hd.style.setProperty('--bg',c.dataset.bar);hd.classList.toggle('lt',c.hasAttribute('data-lt'))}}
addEventListener('scroll',function(){if(!tk)tk=requestAnimationFrame(onScroll)},{passive:true});addEventListener('resize',onScroll);onScroll();
var nav=q('#global'),tg=q('.menu',hd);
function mt(o){tg.setAttribute('aria-expanded',o);nav.hidden=mob()&&!o}
tg.addEventListener('click',function(){mt(nav.hidden)});nav.addEventListener('click',function(e){if(e.target.closest('a'))mt(false)});
addEventListener('keydown',function(e){if(e.key==='Escape'&&mob()&&!nav.hidden){mt(false);tg.focus()}});
['pointerdown','focusin'].forEach(function(n){document.addEventListener(n,function(e){if(mob()&&!e.target.closest('.hd'))mt(false)})});
nr.addEventListener('change',function(){mt(false)});mt(false);

/* 돋보기: 마우스를 올리면, 휴대폰은 길게 누르면 */
var lens=q('#lens'),Z=2;
function show(img,x,y,touch){var r=img.getBoundingClientRect(),st=img.closest('.stage'),bg=st&&q('.bg',st),b=bg&&bg.getBoundingClientRect(),S=lens.offsetWidth;
  if(x<r.left||x>r.right||y<r.top||y>r.bottom){off();return}
  lens.style.backgroundImage='url("'+img.src+'")'+(bg?',url("'+bg.currentSrc+'")':'');lens.style.backgroundSize=r.width*Z+'px '+r.height*Z+'px'+(b?','+b.width*Z+'px '+b.height*Z+'px':'');
  lens.style.backgroundPosition=(S/2-(x-r.left)*Z)+'px '+(S/2-(y-r.top)*Z)+'px'+(b?','+(S/2-(x-b.left)*Z)+'px '+(S/2-(y-b.top)*Z)+'px':'');
  lens.style.transform='translate('+(x-S/2)+'px,'+(y-S/2-(touch?S*.8:0))+'px)';lens.classList.add('on')}
function off(){if(lens)lens.classList.remove('on')}
$('.lp').forEach(function(i){var tm,on=false,held=false;i.draggable=false;
  i.addEventListener('pointermove',function(e){if(e.pointerType==='mouse')show(i,e.clientX,e.clientY)});i.addEventListener('pointerleave',off);
  i.addEventListener('click',function(e){off();if(held){e.preventDefault();e.stopPropagation();held=false}});
  i.addEventListener('touchstart',function(e){var t=e.touches[0];held=false;tm=setTimeout(function(){on=held=true;show(i,t.clientX,t.clientY,true)},320)},{passive:true});
  i.addEventListener('touchmove',function(e){if(on){e.preventDefault();show(i,e.touches[0].clientX,e.touches[0].clientY,true)}else clearTimeout(tm)},{passive:false});
  ['touchend','touchcancel'].forEach(function(n){i.addEventListener(n,function(){clearTimeout(tm);on=false;off()})});i.addEventListener('contextmenu',function(e){e.preventDefault()})});
addEventListener('scroll',off,{passive:true});

/* Home — 들어오는 순간 나뭇결 앞에서 뒤로 빨려 나간다. 벽, 이름, 작품이 서로 다른 속도로 물러난다. 그 뒤에는 마우스를 따라 살짝 움직인다 */
var hero=q('#hero');if(hero)(function(){hero.style.setProperty('--in',0);
  var st=q('.stage',hero),ly=[q('.l0',st),q('.name',st),q('.wk',st)],mx=0,my=0,sx=0,sy=0,t0=0,D=2100,done=RM;
  try{var nv=performance.getEntriesByType('navigation')[0];if(nv&&nv.type==='back_forward')done=true}catch(e){}
  hero.addEventListener('pointermove',function(e){if(e.pointerType==='mouse'){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5}});
  if(mob()&&window.DeviceOrientationEvent&&!DeviceOrientationEvent.requestPermission)addEventListener('deviceorientation',function(e){if(e.gamma!==null){mx=cl(e.gamma/50,-.5,.5);my=cl((e.beta-45)/70,-.5,.5)}});
  var im=$('img',st).filter(function(i){return i.offsetWidth});Promise.race([Promise.all(im.map(function(i){return i.decode?i.decode().catch(function(){}):0})),new Promise(function(r){setTimeout(r,2500)})]).then(function(){t0=performance.now()+120});
  function f(now){var vw=hero.clientWidth,W=st.offsetWidth,H=st.offsetHeight,m=mob(),r=vw/H;
    var fx=m?.5:.5+.128*cl((2.05-r)/.75,0,1),t=done?1:t0?cl((now-t0)/D,0,1):0,k=done?0:Math.pow(1-t,3.4),near=k*(m?1.35:1.75);   /* 처음에 확 멀어지고 끝에서 천천히 멈춘다 */
    sx+=(mx-sx)*.06;sy+=(my-sy)*.06;var a=RM?0:1-k,px=m?.5:.565,py=m?.42:.38;
    var x0=cl(vw/2-fx*W,vw-W,0),bs=1+(m?16:40)/vw,dd=m?14:32;
    function put(e,z,d){var ox=px*W,oy=py*H,vx=(vw/2-x0-ox)*k*(m?.4:.75),vy=(H*.5-oy)*k*.8;
      e.style.transformOrigin=(ox-e.offsetLeft)+'px '+(oy-e.offsetTop)+'px';e.style.transform='translate('+(x0+vx-sx*d*a).toFixed(2)+'px,'+(vy-sy*d*.3*a).toFixed(2)+'px) scale('+z.toFixed(4)+')'}
    put(ly[0],bs*Math.exp(near),dd);put(ly[1],bs*Math.exp(near*.8),m?4:8);put(ly[2],bs*Math.exp(near),dd);
    hero.style.setProperty('--in',cl((t-.5)/.35,0,1).toFixed(3));requestAnimationFrame(f)}
  requestAnimationFrame(f)})();

/* 개인전 목록 — 열 개의 방을 이은 긴 벽. 끌거나 밀어서 둘러보고, 목록에 손을 대면 그 방으로 간다 */
var strip=q('#strip');if(strip)(function(){
  var rms=$('.rm',strip),rows=$('#idx li'),hold=null;
  function lit(n){strip.classList.toggle('sel',n!==null);$('[data-n]',strip).forEach(function(e){e.classList.toggle('on',e.dataset.n===n)});rows.forEach(function(r){r.classList.toggle('on',r.dataset.n===n)})}
  function go(n){var r=rms.filter(function(e){return e.dataset.n===n})[0];strip.scrollTo({left:r.offsetLeft+r.offsetWidth/2-strip.clientWidth/2,behavior:RM?'auto':'smooth'})}
  rms.forEach(function(r){r.addEventListener('mouseenter',function(){lit(r.dataset.n)});r.addEventListener('mouseleave',function(){lit(null)});r.addEventListener('focus',function(){go(r.dataset.n);lit(r.dataset.n)});r.addEventListener('blur',function(){lit(null)})});
  rows.forEach(function(r){r.addEventListener('mouseenter',function(){hold=setTimeout(function(){go(r.dataset.n)},120);lit(r.dataset.n)});r.addEventListener('mouseleave',function(){clearTimeout(hold);lit(null)})});
  var tk=0;function center(){tk=0;if(!mob())return;var c=strip.scrollLeft+strip.clientWidth/2,b=null,m=1e9;rms.forEach(function(r){var d=Math.abs(r.offsetLeft+r.offsetWidth/2-c);if(d<m){m=d;b=r}});lit(b.dataset.n)}
  strip.addEventListener('scroll',function(){if(!tk)tk=requestAnimationFrame(center)},{passive:true});if(mob())strip.scrollLeft=rms[0].offsetLeft+rms[0].offsetWidth/2-strip.clientWidth/2;center();
  var x0=null,s0=0,v=0,lx=0;strip.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'||e.button)return;x0=lx=e.clientX;s0=strip.scrollLeft;v=0});
  addEventListener('pointermove',function(e){if(x0===null)return;if(Math.abs(e.clientX-x0)>5)strip.classList.add('drag');v=e.clientX-lx;lx=e.clientX;strip.scrollLeft=s0-(e.clientX-x0)});
  addEventListener('pointerup',function(){if(x0===null)return;x0=null;setTimeout(function(){strip.classList.remove('drag')},0);if(!RM)(function f(){v*=.93;if(Math.abs(v)<.4||x0!==null)return;strip.scrollLeft-=v;requestAnimationFrame(f)})()});
  $('.step button').forEach(function(b){b.addEventListener('click',function(){strip.scrollBy({left:+b.dataset.d*strip.clientWidth*.7,behavior:RM?'auto':'smooth'})})});
  strip.addEventListener('dragstart',function(e){e.preventDefault()});
  strip.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();strip.scrollBy({left:d*strip.clientWidth*.5,behavior:'smooth'})}})})();

/* 전시 공간 — 내리거나, 옆으로 밀거나 끌거나, 방향키를 누르면 작품이 하나씩 온다 */
var room=q('.room');if(room)(function(){
  var C=JSON.parse(q('#space').textContent),pin=q('.pin',room),wd=q('.world',room),sh=q('.shade',room),tn=q('.tint',room),one=C.one!==undefined,U=100;
  var ti=q('.ti',room),nt=q('.nt',room),cps=$('.cp',room),dots=$('.ctl li button',room),ar=$('.ctl>button',room),S=C.s,Vw,Vh,bar,P=[],E=0,F=[],pos=0,step=1,cur=-1,anim=0,W=S.map(function(w){return q('.world a[data-i="'+w.i+'"]')});
  /* 정거장: 0 제목 / 1 작가노트 / 2… 두 번째 작품부터 */
  var ST=one?[{w:C.one,t:'one'}]:[{w:0,t:'ti'},{w:1,t:'nt'}].concat(S.slice(1).map(function(_,k){return{w:k+1,t:'w'}}));
  function frame(s){var w=S[s.w],m=mob(),av=Vh-bar,hh,ww,sx=.5,by;
    if(s.t==='one'){hh=m?.74:.80;ww=m?.86:.52;sx=m?.5:.36;by=m?.93:.91}
    else if(s.t==='ti'){hh=m?.41:.72;ww=m?.72:.42;sx=m?.5:.70;by=m?.83:.88}
    else if(s.t==='nt'){hh=.70;ww=.36;sx=.76;by=.87}
    else{hh=m?.60:.76;ww=m?.84:.50;by=m?.76:.87}
    var cap=(m?1.5:1.32)*av/C.V,nx=S[s.w+1];if(s.t==='one'&&!m&&nx)cap=Math.max(cap,.61*Vw/(nx.x-w.x-w.w/2));   /* 옆 작품이 글자 뒤로 들어오지 않을 만큼 다가선다 */
    var k=Math.min(hh*av/w.h,ww*Vw/w.w,cap);k=Math.max(k,Vh/(C.V+C.p0+C.p1-.04));
    if(s.t==='nt'&&m){var kk=Vh/4.6;return{x:w.x+w.w/2-3.5,y:C.V/2-.25,k:kk}}
    if(s.t==='one'&&!m){sx=Math.min(nx?Math.max(.43,.93-(nx.x-w.x-w.w/2)*k/Vw):.43,.675-w.w*k/2/Vw)}
    var x=w.x+w.w/2-(sx-.5)*Vw/k,y=w.y+w.h-(bar+by*av-Vh/2)/k;
    x=cl(x,Vw/2/k,Math.max(Vw/2/k,C.L-Vw/2/k));y=cl(y,-C.p0+Vh/2/k,C.V+C.p1-Vh/2/k);return{x:x,y:y,k:k}}
  function size(){var keep=Math.round(pos);Vw=pin.clientWidth;Vh=pin.clientHeight;bar=one?hd.offsetHeight:(mob()?56:58);F=ST.map(frame);
    if(!one){step=Vh*.58;E=Math.max(0,nt.offsetHeight-(nt.parentNode.clientHeight-nt.offsetTop-44));P=[];var y=0;ST.forEach(function(s,i){P.push(y);y+=step+(i===1?E:0)});room.style.height=P[P.length-1]+Vh*1.12+'px';if(cur>-1&&scrollY>room.offsetTop&&scrollY<room.offsetTop+P[P.length-1])scrollTo({top:room.offsetTop+P[keep],behavior:'instant'})}
    cur=-2}
  size();addEventListener('resize',size);addEventListener('load',size);document.fonts&&document.fonts.ready.then(size);
  var endOf=function(i){return P[i]+(i===1?E:0)};
  function read(s){for(var i=ST.length-1;i>=0;i--)if(s>=P[i]){if(i===1&&s<=endOf(1))return 1;if(i===ST.length-1)return i;return i+cl((s-endOf(i))/(P[i+1]-endOf(i)),0,1)}return 0}
  function load(i){[i-1,i,i+1,i+2].forEach(function(j){var e=W[j],m=e&&e.firstChild;if(m&&m.dataset.src){m.src=m.dataset.src;delete m.dataset.src}})}
  var nudge=0;
  function draw(){var A,B,e=0,k,x,y;
    if(one){A=F[0];k=A.k;x=A.x-nudge/k;y=A.y;x=cl(x,Vw/2/k,C.L-Vw/2/k);if(cur!==0){cur=0;load(C.one)}}
    else{var s=scrollY-room.offsetTop;pos=read(cl(s,0,P[P.length-1]));var i=Math.min(ST.length-1,Math.floor(pos)),f=pos-i;e=f*f*f*(f*(f*6-15)+10);A=F[i];B=F[Math.min(F.length-1,i+1)];
      k=Math.exp(Math.log(A.k)*(1-e)+Math.log(B.k)*e)*(1-.13*Math.sin(Math.PI*e));k=Math.max(k,Vh/(C.V+C.p0+C.p1-.04));x=A.x+(B.x-A.x)*e;y=A.y+(B.y-A.y)*e;x=cl(x,Vw/2/k,C.L-Vw/2/k);y=cl(y,-C.p0+Vh/2/k,C.V+C.p1-Vh/2/k);
      var u=i+e,o=function(el,d,dx){el.style.opacity=cl(1-Math.abs(d)*2.6,0,1);el.style.visibility=Math.abs(d)>.42?'hidden':'';el.style.transform='translate3d('+(-d*dx).toFixed(1)+'px,'+(el===nt?-cl(s-P[1],0,E):0).toFixed(1)+'px,0)'};
      o(ti,u,Vw*.6);o(nt,u-1,Vw*.6);cps.forEach(function(c){o(c,u-c.dataset.st,mob()?Vw*.35:Vw*.22)});
      sh.style.opacity=(C.sh*(.45+.55*Math.sin(Math.PI*e))).toFixed(3);if(tn&&C.tint){var a=C.tint[Math.min(i,C.tint.length-1)],b=C.tint[Math.min(i+1,C.tint.length-1)];tn.style.background='rgb('+a.map(function(v,q){return Math.round(v+(b[q]-v)*e)})+')'}
      var n=Math.round(pos);if(n!==cur){cur=n;load(ST[n].w);dots.forEach(function(d,j){j===n?d.setAttribute('aria-current','true'):d.removeAttribute('aria-current')});ar[0].disabled=n===0;ar[1].disabled=n===ST.length-1;cps.forEach(function(c){c.inert=+c.dataset.st!==n})}}
    wd.style.transform='translate('+(Vw/2-x*k).toFixed(2)+'px,'+(Vh/2-y*k).toFixed(2)+'px) scale('+(k/U).toFixed(5)+')';requestAnimationFrame(draw)}
  draw();room.classList.add('on');
  var drg=null,moved=false;
  if(!one){
    var to=function(y,ms){cancelAnimationFrame(anim);var a=scrollY,t0=performance.now();if(RM||Math.abs(y-a)<2){scrollTo({top:y,behavior:'instant'});anim=0;return}
      (function f(now){var t=cl((now-t0)/ms,0,1);scrollTo({top:a+(y-a)*(1-Math.pow(1-t,3)),behavior:'instant'});anim=t<1?requestAnimationFrame(f):0})(t0)};
    var go=function(i,ms){i=cl(i,0,ST.length-1);to(room.offsetTop+P[i],ms||Math.min(1500,620+Math.abs(i-pos)*200))};
    /* 멈추면 가던 방향의 다음 작품 앞에 선다 */
    var snap=function(dir){var s=scrollY-room.offsetTop;if(s<=1||s>=P[P.length-1])return;for(var i=ST.length-2;i>=0;i--)if(s>=P[i]){var a=endOf(i),b=P[i+1];if(s<=a)return;var t=(s-a)/(b-a);if(t>.995||t<.005)return;var g=dir>0?t>.08:t>.92;to(room.offsetTop+(g?b:a),560);return}};
    var ly=scrollY,dir=1,idle,touch=false;addEventListener('scroll',function(){if(scrollY!==ly)dir=scrollY>ly?1:-1;ly=scrollY;clearTimeout(idle);if(!anim&&!drg)idle=setTimeout(function(){if(!anim&&!drg&&!touch)snap(dir)},110)},{passive:true});
    var stop=function(){if(anim){cancelAnimationFrame(anim);anim=0}};addEventListener('wheel',stop,{passive:true});addEventListener('touchstart',function(){touch=true;stop()},{passive:true});['touchend','touchcancel'].forEach(function(n){addEventListener(n,function(){touch=false;clearTimeout(idle);idle=setTimeout(function(){if(!anim&&!drg)snap(dir)},130)},{passive:true})});
    pin.addEventListener('wheel',function(e){if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();scrollBy({top:e.deltaX,behavior:'instant'})}},{passive:false});
    dots.forEach(function(d,i){d.addEventListener('click',function(){go(i)})});ar[0].addEventListener('click',function(){go(Math.round(pos)-1)});ar[1].addEventListener('click',function(){go(Math.round(pos)+1)});
    addEventListener('keydown',function(e){var s=scrollY-room.offsetTop;if(s>P[P.length-1]+40||e.target.matches('input'))return;var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();go(Math.round(pos)+d)}});
    var hash=function(){var h=location.hash,i=-1;if(h==='#note'||h==='#sequence')i=1;else if(/^#plate-/.test(h))S.forEach(function(w,j){if('#plate-KDU-'+('00'+w.i).slice(-3)===h)i=j?j+1:0});if(i>-1)scrollTo({top:room.offsetTop+P[i],behavior:'instant'})};
    addEventListener('hashchange',hash);hash();addEventListener('load',function(){setTimeout(hash,60)});
    $('a[href="#note"]',room).forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();go(1)})});
    W.forEach(function(a,j){a.addEventListener('click',function(e){if(moved){e.preventDefault();return}var st=j?j+1:0;if(!(Math.abs(pos-st)<.5||(j===1&&Math.abs(pos-1)<.5))){e.preventDefault();go(st)}});a.addEventListener('focus',function(){if(a.matches(':focus-visible'))go(j?j+1:0)})})}
  else{var nb=C.nb,goto_=function(u){location.href=u};addEventListener('keydown',function(e){if(q('dialog[open]'))return;if(e.key==='ArrowLeft')goto_(nb[0]);if(e.key==='ArrowRight')goto_(nb[1])});W.forEach(function(a){if(a)a.addEventListener('click',function(e){if(moved)e.preventDefault()},true)})}
  /* 마우스로 끌기, 손가락으로 옆으로 밀기 */
  pin.addEventListener('pointerdown',function(e){if(e.button||e.target.closest('input,button:not(.me),.nt a'))return;moved=false;drg={x:e.clientX,y:e.clientY,on:false,id:e.pointerId,s:0};});
  addEventListener('pointermove',function(e){if(!drg||e.pointerId!==drg.id)return;var dx=e.clientX-drg.x,dy=e.clientY-drg.y;
    if(!drg.on){if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy))return;drg.on=moved=true;room.classList.add('drag');off();try{pin.setPointerCapture(drg.id)}catch(x){}if(!one){cancelAnimationFrame(anim);anim=0;var s=scrollY-room.offsetTop;if(s>=P[1]&&s<=endOf(1))s=dx<0?endOf(1):P[1];drg.s=s}}
    drg.dx=dx;if(one)nudge=dx;else scrollTo({top:room.offsetTop+cl(drg.s-dx*step/(Vw*(mob()?.75:.5)),0,P[P.length-1]),behavior:'instant'})});
  function up(e){if(!drg||(e&&e.pointerId!==drg.id))return;var d=drg;drg=null;room.classList.remove('drag');if(d.on){if(one){if(Math.abs(d.dx)>70)location.href=C.nb[d.dx<0?1:0];else(function f(){nudge*=.82;if(Math.abs(nudge)>.5)requestAnimationFrame(f);else nudge=0})()}else snap(d.dx<0?1:-1);setTimeout(function(){moved=false},60)}}
  addEventListener('pointerup',up);addEventListener('pointercancel',up);room.addEventListener('dragstart',function(e){e.preventDefault()});
})();

/* 제5회 — 해의 자리를 손으로 옮긴다. 처음에는 스스로 한 번 지나간다 */
var sun=q('#sun');if(sun)(function(){
  var c2=sun.getContext('2d'),rg=q('#sunr'),fr=[],cur=-1,v=1,tv=1,auto=!RM&&!location.hash,t0=0;
  var t=document.createElement('script');t.src='assets/sun.js';t.onload=function(){var n=0,a=window.SUN;a.forEach(function(u,i){var im=new Image();im.onload=function(){if(++n===a.length&&auto){v=tv=0;t0=performance.now()+300}};im.src='data:image/jpeg;base64,'+u;fr[i]=im})};document.head.appendChild(t);
  rg.addEventListener('input',function(){auto=false;tv=rg.value/100});
  (function f(now){if(auto&&t0){tv=ease(cl((now-t0)/5200,0,1));rg.value=tv*100;if(tv>=1)auto=false}v+=(tv-v)*.16;if(Math.abs(tv-v)<.002)v=tv;
    var i=Math.round(v*(fr.length-1)),im=fr[i];if(im&&im.naturalWidth&&i!==cur){cur=i;if(sun.width!==im.naturalWidth){sun.width=im.naturalWidth;sun.height=im.naturalHeight}c2.drawImage(im,0,0);sun.style.opacity=i===fr.length-1?0:1}requestAnimationFrame(f)})(0)})();

/* 작품 확대 감상 */
var dlg=q('#viewer');if(dlg)(function(){
  var cv=q('.cv',dlg),im=q('img',cv),out=q('output',dlg),mp=q('.mp',dlg),bx=q('i',mp),b=dlg.querySelectorAll('.tl button'),nw=+dlg.dataset.w,nh=+dlg.dataset.h,s=1,x=0,y=0,f=1,mxs=4,W=0,H=0;
  function draw(){var w=nw*f*s,h=nh*f*s;x=w<=W?(W-w)/2:cl(x,W-w-W*.12,W*.12);y=h<=H?(H-h)/2:cl(y,H-h-H*.12,H*.12);
    im.style.width=w+'px';im.style.height=h+'px';im.style.transform='translate('+x+'px,'+y+'px)';out.textContent=Math.round(s*100)+'%';b[0].disabled=s<=1.001;b[1].disabled=s>=mxs-.001;cv.classList.toggle('z',s>1.001);
    mp.hidden=s<=1.001;var c=function(v){return cl(v,0,1)*100+'%'};bx.style.left=c(-x/w);bx.style.top=c(-y/h);bx.style.width=c(Math.min(1,W/w));bx.style.height=c(Math.min(1,H/h))}
  function fit(){W=cv.clientWidth;H=cv.clientHeight;f=Math.min((W-40)/nw,(H-150)/nh);mxs=Math.max(1.5,Math.min(5,1/f));s=1;x=y=0;draw()}   /* 원본 화소보다 크게는 늘리지 않는다 */
  function zoom(t,px,py){t=cl(t,1,mxs);if(px===undefined){px=W/2;py=H/2}x=px-(px-x)*t/s;y=py-(py-y)*t/s;s=t;draw()}
  function open(e){if(im.dataset.src){im.src=im.dataset.src;q('img',mp).src=im.dataset.src;delete im.dataset.src}dlg.showModal();fit();off()}
  $('.vopen').forEach(function(e){e.addEventListener('click',open)});q('.x',dlg).onclick=function(){dlg.close()};b[0].onclick=function(){zoom(s/1.5)};b[1].onclick=function(){zoom(s*1.5)};b[2].onclick=fit;
  addEventListener('resize',function(){if(dlg.open)fit()});
  cv.addEventListener('wheel',function(e){e.preventDefault();zoom(s*Math.exp(-e.deltaY*.0016),e.clientX,e.clientY)},{passive:false});
  var P={},n=0,mv=false,pd=0,ps=1;cv.addEventListener('pointerdown',function(e){cv.setPointerCapture(e.pointerId);P[e.pointerId]={x:e.clientX,y:e.clientY};n=Object.keys(P).length;if(n===1)mv=false;if(n===2){var k=Object.values(P);pd=Math.hypot(k[0].x-k[1].x,k[0].y-k[1].y);ps=s;mv=true}});
  cv.addEventListener('pointermove',function(e){var o=P[e.pointerId];if(!o)return;var dx=e.clientX-o.x,dy=e.clientY-o.y;if(n===1){if(!mv&&Math.hypot(dx,dy)<5)return;mv=true;x+=dx;y+=dy;draw()}o.x=e.clientX;o.y=e.clientY;if(n===2){var k=Object.values(P);zoom(ps*Math.hypot(k[0].x-k[1].x,k[0].y-k[1].y)/pd,(k[0].x+k[1].x)/2,(k[0].y+k[1].y)/2)}});
  ['pointerup','pointercancel'].forEach(function(t){cv.addEventListener(t,function(e){if(!P[e.pointerId])return;delete P[e.pointerId];n=Object.keys(P).length;if(t==='pointerup'&&!mv&&!n)s>1.001?fit():zoom(Math.min(2.4,mxs),e.clientX,e.clientY)})});
  function map(e){var r=mp.getBoundingClientRect();x=W/2-(e.clientX-r.left)/r.width*nw*f*s;y=H/2-(e.clientY-r.top)/r.height*nh*f*s;draw()}mp.addEventListener('pointerdown',function(e){mp.setPointerCapture(e.pointerId);map(e)});mp.addEventListener('pointermove',function(e){if(e.buttons)map(e)});
  dlg.addEventListener('keydown',function(e){var k={ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,60],ArrowDown:[0,-60]}[e.key];if(k&&s>1){x+=k[0];y+=k[1];draw();e.preventDefault()}else if(e.key==='+'||e.key==='=')zoom(s*1.5);else if(e.key==='-')zoom(s/1.5);else if(e.key==='0')fit()})})();
})();
