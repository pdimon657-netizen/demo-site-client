
(function(){
var rm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Часы работы берутся из SITE.hours (config.js). Если open не задан — плашки статуса удаляются. */
var HOURS=(window.SITE&&SITE.hours)||{open:null,close:null,tz:'UTC'};
function mins(s){var p=s.split(':');return +p[0]*60+ +p[1]}
function nowMin(){
  var h=0,m=0;
  new Intl.DateTimeFormat('en-GB',{timeZone:HOURS.tz,hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date()).forEach(function(x){
    if(x.type==='hour')h=+x.value%24;if(x.type==='minute')m=+x.value});
  return h*60+m;
}
var on=false,txt=HOURS.open?'Открываемся в '+HOURS.open:'';
if(HOURS.close){var t=nowMin();on=t>=mins(HOURS.open)&&t<mins(HOURS.close);txt=on?'Открыто до '+HOURS.close:'Закрыто, откроемся в '+HOURS.open}
document.querySelectorAll('.st').forEach(function(e){e.classList.toggle('on',on)});
['st1','st2','st3'].forEach(function(i){(document.getElementById(i)||{}).textContent=txt});

/* бегущая строка: дублируем содержимое для бесшовного цикла */
var mq=document.getElementById('mqt');if(mq)mq.innerHTML+=mq.innerHTML;

/* вкладки с «каплей» */
function drop(box,sel){
  var dr=box.querySelector('.drop'),els=[].slice.call(box.querySelectorAll(sel)),cur=null,t;
  function place(el,anim){
    if(el===cur&&anim)return;
    var l=el.offsetLeft,w=el.offsetWidth;
    if(!cur||!anim||rm){dr.style.left=l+'px';dr.style.width=w+'px'}
    else{var a=cur.offsetLeft,b=a+cur.offsetWidth,L=Math.min(a,l),R=Math.max(b,l+w);dr.style.left=L+'px';dr.style.width=(R-L)+'px';clearTimeout(t);t=setTimeout(function(){dr.style.left=l+'px';dr.style.width=w+'px'},170)}
    els.forEach(function(e){e.classList.toggle('on',e===el)});
    cur=el;
  }
  function re(){if(cur){var c=cur;cur=null;place(c,false)}}
  addEventListener('resize',re);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(re);
  requestAnimationFrame(function(){requestAnimationFrame(function(){box.classList.add('rdy')})});
  return {place:place,els:els};
}
var tb=drop(document.getElementById('tabs'),'a'),secs=tb.els.map(function(a){return document.querySelector(a.getAttribute('href'))});
var liq=document.getElementById('navliq'),ticking=false;
function spy(){var y=innerHeight*.4,k=0;secs.forEach(function(s,n){if(s&&s.getBoundingClientRect().top<y)k=n});if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)k=secs.length-1;if(scrollY<60)k=0;if(tb.els[k])tb.place(tb.els[k],true)}
/* кружка в шапке наполняется по мере прокрутки страницы */
function cup(){
  var max=document.documentElement.scrollHeight-innerHeight,p=max>0?Math.min(1,Math.max(0,scrollY/max)):0;
  liq.style.transform='translateY('+(10*(1-p)).toFixed(2)+'px)';
}
function onScroll(){if(ticking)return;ticking=true;requestAnimationFrame(function(){spy();cup();ticking=false})}
tb.place(tb.els[0],false);
addEventListener('scroll',onScroll,{passive:true});spy();cup();

/* появление при прокрутке, счётчики, «стакан» рейтинга, маршрут на карте */
function count(el){
  var to=+el.dataset.n,dec=+el.dataset.dec||0,t0=null;
  function f(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/1700),e=1-Math.pow(1-p,3);el.textContent=(to*e).toFixed(dec).replace('.',',');if(p<1)requestAnimationFrame(f)}
  requestAnimationFrame(f);
}
document.querySelectorAll('.fill').forEach(function(f){f.style.setProperty('--lvl',f.dataset.lvl+'%')});
var targets=[].slice.call(document.querySelectorAll('.rv,.map'));
targets.forEach(function(el,i){var sib=[].slice.call(el.parentNode.children).indexOf(el);el.style.setProperty('--d',Math.min(sib,5)*90+'ms')});
if(!('IntersectionObserver' in window)||rm){targets.forEach(function(e){e.classList.add('in')})}
else{
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    if(!e.isIntersecting)return;
    e.target.classList.add('in');io.unobserve(e.target);
    e.target.querySelectorAll('.num').forEach(count);
  })},{threshold:.18,rootMargin:'0px 0px -6% 0px'});
  targets.forEach(function(el){io.observe(el)});
}

/* экономим батарею: сцена с кофемашиной на паузе, пока её не видно */
var stage=document.getElementById('stage');
if(stage&&'IntersectionObserver' in window){new IntersectionObserver(function(es){stage.classList.toggle('off',!es[0].isIntersecting)}).observe(stage)}

/* сцена «наливается чашка» по прокрутке */
var br=document.getElementById('brew');
if(br){
  var bc=document.getElementById('bcw'),bl=document.getElementById('bliq'),bs=document.getElementById('bstr'),bt=document.getElementById('bst'),lis=[].slice.call(br.querySelectorAll('li')),bq=false;
  function cl(x){return Math.max(0,Math.min(1,x))}
  function brew(){
    var r=br.getBoundingClientRect(),p=rm?1:cl(-r.top/Math.max(1,r.height-innerHeight)),a=cl(p/.1),f=cl((p-.12)/.66);
    bc.style.opacity=a;bc.style.transform='translateY('+(70*(1-a)).toFixed(1)+'px)';
    bl.setAttribute('transform','translate(0 '+(372-196*f).toFixed(1)+')');
    bs.style.strokeDashoffset=(p<.78?1-cl((p-.1)/.06):-cl((p-.78)/.06)).toFixed(3);
    bt.style.opacity=cl((p-.84)/.12);
    lis.forEach(function(l,i){l.classList.toggle('on',rm||(i==0?p<.14:i==1?p>=.14&&p<.82:p>=.82))});
  }
  function bk(){if(bq)return;bq=true;requestAnimationFrame(function(){brew();bq=false})}
  addEventListener('scroll',bk,{passive:true});addEventListener('resize',bk);brew();
}
})();
