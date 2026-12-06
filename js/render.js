/* Собирает страницу из SITE (config.js). Запускается до main.js. */
(function(){
var S=window.SITE;if(!S)return;
function $(s,r){return(r||document).querySelector(s)}
function $$(s,r){return[].slice.call((r||document).querySelectorAll(s))}
function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function get(p){return p.split('.').reduce(function(o,k){return o==null?o:o[k]},S)}
function tel(){return 'tel:'+String((S.find||{}).phone||'').replace(/[^\d+]/g,'')}
function ico(n){return n?'<svg class="i" style="width:18px;height:18px"><use href="#'+esc(n)+'"/></svg>':''}
function btn(b,cls){
  if(!b||!b.label)return '';var h=b.href==='tel:auto'?tel():(b.href||'#');
  var ex=/^https?:/.test(h)?' target="_blank" rel="noopener"':'',ic=b.icon||(/^tel:/.test(h)?'ph':'');
  return '<a class="btn'+(cls?' '+cls:'')+'" href="'+esc(h)+'"'+ex+'>'+ico(ic)+esc(b.label)+'</a>';
}
function fill(sel,html){var e=$(sel);if(e)e.innerHTML=html}

/* разделы */
Object.keys(S.sections||{}).forEach(function(k){if(S.sections[k]===false)$$('[data-sec="'+k+'"]').forEach(function(e){e.remove()})});
/* тексты */
$$('[data-t]').forEach(function(e){var v=get(e.getAttribute('data-t'));if(v!=null&&v!=='')e.textContent=v});
document.documentElement.lang=S.lang||'ru';

/* шапка */
fill('#tabs',$('#tabs .drop').outerHTML+(S.nav||[]).filter(function(n){return document.getElementById(n.id)}).map(function(n){return '<a href="#'+esc(n.id)+'">'+esc(n.label)+'</a>'}).join(''));
var nc=$('#navCta');if(nc){if(S.navCta&&S.navCta.label){nc.textContent=S.navCta.label;nc.href=S.navCta.href||'#'}else nc.remove()}

/* первый экран */
var H=S.hero||{};
fill('#hPills',(S.hours&&S.hours.open?'<span class="pill st"><span class="dot"></span><span id="st1"></span></span>':'')+(H.pills||[]).map(function(p){return '<span class="pill">'+esc(p)+'</span>'}).join(''));
fill('#hCta',btn(H.primary)+btn(H.secondary,'g'));
var mb=$('#machBrand');if(mb)mb.textContent=String(H.machineLabel||S.brand||'').toUpperCase().slice(0,8);
var bd=$('#hBadge');if(bd){if(H.badge){bd.textContent=H.badge;bd.setAttribute('aria-label',H.badgeLabel||'')}else bd.remove()}

/* бегущая строка */
fill('#mqt',(S.marquee||[]).map(function(w){return '<span>'+esc(w)+'</span><i></i>'}).join(''));

/* шаги */
fill('#bSteps',((S.brew||{}).steps||[]).map(function(t,i){return '<li><b>0'+(i+1)+'</b><span>'+esc(t)+'</span></li>'}).join(''));

/* меню */
var DRK='<span class="stm"><i></i><i></i><i></i></span><svg class="drk" viewBox="0 0 64 84" aria-hidden="true"><g clip-path="url(#dk)"><g class="dl"><g class="dw"><path d="M-40 36q8-4 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 V90H-40Z" fill="#8A5A34"/><path d="M-40 36q8-4 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0" fill="none" stroke="#F3D9B1" stroke-width="2"/></g></g></g><path d="M10 14h44l-5 56q-1 8-9 8H24q-8 0-9-8z" fill="rgba(250,245,240,.06)" stroke="#D4A373" stroke-width="2" stroke-linejoin="round"/></svg><span class="pf"><i></i><i></i><i></i><i></i><i></i></span>';
fill('#grid',((S.menu||{}).items||[]).map(function(x,i){var fx=x.fx||['milk','cocoa','cinn'][i%3];return '<article class="it gl rv" data-fx="'+fx+'"><div class="t"><span class="ic"><svg class="i"><use href="#'+esc(x.icon||'cup')+'"/></svg></span>'+(x.tag?'<span class="pr">'+esc(x.tag)+'</span>':'')+'</div><div><h3>'+esc(x.title)+'</h3><p>'+esc(x.text)+'</p></div>'+DRK+'</article>'}).join(''));

/* цифры */
var st=S.stats||{},bg=st.big;
function fmt(v,d){return Number(v).toFixed(d||0).replace('.',',')}
fill('#statsGrid',(bg?'<div class="tile big gl rv"><div class="fill" data-lvl="'+esc(bg.level==null?78:bg.level)+'"><svg viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true"><path class="wp" d="M0 7q12.5-8 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0V14H0z"/></svg></div><div class="tc"><div><span class="num" data-n="'+esc(bg.value)+'" data-dec="'+(bg.dec||0)+'">'+fmt(bg.value,bg.dec)+'</span>'+(bg.unit?'<span class="of">'+esc(bg.unit)+'</span>':'')+'</div><p>'+esc(bg.label)+'</p></div></div>':'')+(st.items||[]).map(function(x){return '<div class="tile gl rv"><div class="tc"><div><span class="num" data-n="'+esc(x.value)+'" data-dec="'+(x.dec||0)+'">'+fmt(x.value,x.dec)+'</span>'+(x.unit?'<span class="u">'+esc(x.unit)+'</span>':'')+'</div><p>'+esc(x.label)+'</p></div></div>'}).join(''));

/* контакты */
var F=S.find||{};
fill('#fLinks',(F.links||[]).map(function(b){return btn(b,b.primary?'':'g')}).join(''));
var fn=$('#fNote');if(fn){if(F.note)fn.innerHTML=F.note;else fn.remove()}
fill('#fHours',((F.hours||{}).rows||[]).map(function(r){return '<div class="hr"><span>'+esc(r[0])+'</span><b>'+esc(r[1])+'</b></div>'}).join(''));
var fp=$('#fPhone');if(fp){if(F.phone){fp.textContent=F.phone;fp.href=tel()}else fp.remove()}
fill('#fSocial',(F.socials||[]).map(function(b){return btn(b,b.primary?'':'g')}).join(''));
fill('#fBadges',(F.badges||[]).map(function(b){return '<span>'+esc(b)+'</span>'}).join(''));
if(!(S.hours&&S.hours.open))$$('.st').forEach(function(e){e.remove()});

/* финал и футер */
var Fi=S.final||{};fill('#finalCta',btn(Fi.primary)+btn(Fi.secondary,'g'));
fill('#footLinks',((S.footer||{}).links||[]).map(function(l){return '<a href="'+esc(l.href)+'">'+esc(l.label)+'</a>'}).join(''));

/* SEO: title, описание, цвет браузера, schema.org */
document.title=S.title||S.brand;
function meta(sel,attr,v){var e=$(sel);if(e&&v)e.setAttribute(attr,v)}
meta('meta[name=description]','content',S.description);meta('meta[name=theme-color]','content',S.themeColor);
meta('meta[property="og:title"]','content',S.title);meta('meta[property="og:description"]','content',S.description);
var ld={'@context':'https://schema.org','@type':S.type||'LocalBusiness','name':S.brand,'description':S.description};
if(F.phone)ld.telephone=F.phone;if(F.address&&F.address.title)ld.address={'@type':'PostalAddress','streetAddress':F.address.title};
if(S.geo)ld.geo={'@type':'GeoCoordinates','latitude':S.geo.lat,'longitude':S.geo.lng};
var sc=document.createElement('script');sc.type='application/ld+json';sc.textContent=JSON.stringify(ld);document.head.appendChild(sc);
})();
