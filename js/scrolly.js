/* «Путь кофе»: струя из рожка кофемашины тянется за скроллом вниз и наполняет кружку.
   GSAP + ScrollTrigger сглаживают скролл; без них (CDN недоступен) работает обычный scroll. */
(function(){
var D=document,rm=matchMedia('(prefers-reduced-motion:reduce)').matches,
$=function(s,r){return(r||D).querySelector(s)},cl=function(x){return Math.max(0,Math.min(1,x))},
rv=$('#river'),ps=[].slice.call(rv.querySelectorAll('path')),ecup=$('#ecup'),eliq=$('#eliq'),ecr=$('#ecr'),ec=$('.ec'),
mer=$('.mer'),tv=$('.tv'),G={sy:scrollY,Y0:0,Y1:1,arr:1,max:1};

/* --- струя: путь строится по реальной вёрстке и огибает блоки по полям --- */
function build(){
  var m=$('.mach');if(!m||!ecup)return;
  rv.style.width=rv.style.height='0px';                       // чтобы старый размер не раздувал страницу
  var W=D.documentElement.clientWidth,H=D.documentElement.scrollHeight,sy=scrollY,vh=innerHeight,mob=W<900,
  pt=m.createSVGPoint();pt.x=200;pt.y=222;                      // кончик рожка в координатах SVG машины
  var q=pt.matrixTransform(m.getScreenCTM()),hb=$('#stage').getBoundingClientRect().bottom+sy,
  w=$('.w'),gl=Math.max(9,(w.getBoundingClientRect().left+parseFloat(getComputedStyle(w).paddingLeft))/2),gr=W-gl,
  P=[[q.x,q.y+sy],[q.x,hb+24]];
  ['.mq','.brew','#menu','#stats','#find','[data-sec=final]'].forEach(function(s,i){
    var e=$(s);if(!e)return;var r=e.getBoundingClientRect(),x=mob?W-7:(i%2?gr:gl);
    P.push([x,r.top+sy+14],[x,r.bottom+sy-14]);
  });
  var r=ecup.getBoundingClientRect(),cx=r.left+r.width/2,ry=r.top+sy+r.height*.235;   // ободок кружки
  P.push([cx,ry-70],[cx,ry+24]);
  var d='M'+P[0][0]+','+P[0][1];
  for(var i=1;i<P.length;i++){var a=P[i-1],b=P[i],my=(a[1]+b[1])/2;d+=' C'+a[0]+','+my+' '+b[0]+','+my+' '+b[0]+','+b[1]}
  rv.setAttribute('viewBox','0 0 '+W+' '+H);rv.style.width=W+'px';rv.style.height=H+'px';
  ps.forEach(function(p){p.setAttribute('d',d)});
  G.Y0=P[0][1];G.Y1=ry+24;G.max=Math.max(1,H-vh);
  G.arr=Math.max(1,Math.min(G.Y1-vh*.62,G.max-vh*.4));        // скролл, при котором струя дошла до кружки
  render();
}
function render(){
  var sy=G.sy,p=cl(sy/G.arr),f=cl((sy-G.arr)/Math.max(1,G.max-G.arr)),pg=cl(sy/G.max);
  rv.style.opacity=p>.002?1:0;
  ps.forEach(function(e){e.style.strokeDashoffset=(1-p).toFixed(4)});
  eliq.setAttribute('transform','translate(0 '+(300-196*f).toFixed(1)+')');   // кофе поднимается в кружке
  ecr.style.opacity=cl(f*6);                                                  // крема появляется сверху
  ec.style.setProperty('--f',f.toFixed(3));                                   // пар над кружкой
  mer.style.width=(pg*100).toFixed(1)+'%';tv.textContent=Math.round(20+73*pg)+'°C';
}
function setSy(v){
  if(window.gsap&&!rm)gsap.to(G,{sy:v,duration:.7,ease:'power2.out',overwrite:true,onUpdate:render});
  else{G.sy=v;render()}
}
if(window.gsap&&window.ScrollTrigger&&!rm){
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.create({start:0,end:'max',onUpdate:function(s){setSy(s.scroll())}});
}else addEventListener('scroll',function(){setSy(scrollY)},{passive:true});
var tm;function later(){clearTimeout(tm);tm=setTimeout(function(){G.sy=scrollY;build()},150)}
addEventListener('resize',later);addEventListener('load',later);
if(D.fonts&&D.fonts.ready)D.fonts.ready.then(later);
if('ResizeObserver' in window)new ResizeObserver(later).observe(D.body);
setTimeout(later,1600);build();

/* --- парящие зёрна, мята, корица, анис: параллакс, наклон за курсором, клик по зерну --- */
var T={
 bean:'<svg viewBox="0 0 32 32"><ellipse cx="16" cy="16" rx="10" ry="14" transform="rotate(28 16 16)" fill="#4A2E1C"/><path d="M11 5c8 6 3 14 10 22" fill="none" stroke="#1F130C" stroke-width="2.4" stroke-linecap="round"/></svg>',
 mint:'<svg viewBox="0 0 32 32"><path d="M16 2C27 10 28 22 16 30 4 22 5 10 16 2z" fill="#6B8F5E"/><path d="M16 7v21M16 14l6-4M16 19l-6-4" stroke="#A9C79A" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>',
 cin:'<svg viewBox="0 0 32 32"><rect x="2" y="11" width="28" height="10" rx="5" fill="#A0522D"/><ellipse cx="5.5" cy="16" rx="3" ry="5" fill="#6E3418"/><path d="M8 16c4-3 9 3 14 0" stroke="#C98254" stroke-width="1.4" fill="none"/></svg>',
 ani:'<svg viewBox="0 0 32 32"><path d="M16 2l3.5 9.5L29 9l-6.5 7.5L29 24l-9.5-2.5L16 30l-3.5-8.5L3 24l6.5-7.5L3 9l9.5 2.5z" fill="#8B4A2B"/><circle cx="16" cy="16" r="3.2" fill="#3A200F"/></svg>'
},K=['bean','mint','bean','cin','bean','ani','bean'],box=$('#floaters'),N=innerWidth<700?10:18,
items=[],parts=[],mx=0,my=0,tx=0,ty=0,px=-999,py=-999,last=performance.now(),R=Math.random;
for(var i=0;i<N;i++){
  var k=K[i%K.length],e=D.createElement('div'),sz=(k==='bean'?22:28)+R()*18,dp=.3+R()*.7;
  e.className='fl '+k;e.innerHTML=T[k];e.style.width=e.style.height=sz+'px';
  e.style.opacity=(.35+dp*.5).toFixed(2);e.style.filter='blur('+((1-dp)*2.2).toFixed(1)+'px)';
  var o={e:e,k:k,sz:sz,d:dp,x:((i*.618)%1)*100,b:R()*3000,sp:.12+dp*.5,rs:(R()-.5)*.25,r0:R()*360};
  if(k==='bean'&&dp>.5){e.classList.add('hit');e.addEventListener('pointerdown',pop.bind(null,o))}
  box.appendChild(e);items.push(o);
}
function pop(o,ev){
  var s=o.e.firstChild;
  if(R()<.45){                                                  // подпрыгнуло и сплющилось
    s.animate([{transform:'none'},{transform:'translateY(-48px) scale(1.1,1.15)',offset:.4},{transform:'none',offset:.75},{transform:'scale(1.25,.78)',offset:.85},{transform:'none'}],{duration:720,easing:'ease-out'});return;
  }
  var r=o.e.getBoundingClientRect();o.e.classList.add('gone');   // раскололось: две половинки и крошки с гравитацией
  [['a',-1],['b',1]].forEach(function(h){var c=D.createElement('div');c.className='fl half '+h[0];c.innerHTML=T.bean;c.style.width=c.style.height=o.sz+'px';spawn(c,r.left,r.top,h[1]*(90+R()*90),-380-R()*140,h[1]*240)});
  for(var j=0;j<7;j++){var c=D.createElement('div'),z=3+R()*4;c.className='fl crumb';c.style.width=c.style.height=z+'px';spawn(c,r.left+o.sz/2,r.top+o.sz/2,(R()-.5)*320,-200-R()*260,0)}
  setTimeout(function(){o.e.classList.remove('gone')},3400);
}
function spawn(c,x,y,vx,vy,vr){box.appendChild(c);parts.push({e:c,x:x,y:y,vx:vx,vy:vy,vr:vr,r:0,t:0})}
addEventListener('pointermove',function(e){tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;px=e.clientX;py=e.clientY},{passive:true});
function frame(t){
  var dt=Math.min(.05,(t-last)/1000),vw=innerWidth,vh=innerHeight,h=vh+200;last=t;
  mx+=(tx-mx)*.08;my+=(ty-my)*.08;
  items.forEach(function(o){
    var y=((o.b-G.sy*o.sp)%h+h)%h-100,x=o.x/100*vw+mx*o.d*46,r=o.r0+G.sy*o.rs+mx*o.d*18,
    dx=px-x-o.sz/2,dy=py-y-o.sz/2,d=Math.hypot(dx,dy);
    if(d<150){var k=(1-d/150)*.3;x+=dx*k;y+=dy*k;r+=k*60}      // магнитный эффект
    o.e.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0) rotate('+r.toFixed(1)+'deg)';
  });
  parts=parts.filter(function(p){
    p.vy+=1500*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;p.t+=dt;
    if(p.y>vh-12){p.y=vh-12;p.vy*=-.45;p.vx*=.82}
    p.e.style.transform='translate3d('+p.x.toFixed(1)+'px,'+p.y.toFixed(1)+'px,0) rotate('+p.r.toFixed(0)+'deg)';
    p.e.style.opacity=cl(1-(p.t-1.4)/.8);
    if(p.t>2.2){p.e.remove();return false}return true;
  });
  requestAnimationFrame(frame);
}
if(rm){items.forEach(function(o,i){o.e.style.transform='translate3d('+(o.x/100*innerWidth)+'px,'+((i*137)%innerHeight)+'px,0) rotate('+o.r0+'deg)'})}
else requestAnimationFrame(frame);
})();
