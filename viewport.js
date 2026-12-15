
(function(){var d=document.documentElement,w=-1;
function set(){if(innerWidth!==w){w=innerWidth;d.style.setProperty('--vh0',(innerHeight/100)+'px')}}
set();addEventListener('resize',set);
addEventListener('orientationchange',function(){w=-1;setTimeout(set,300)});})();
