

(function(){
var box=document.getElementById('gcup');if(!box||!window.THREE||!THREE.GLTFLoader)return;
var cfg=(window.SITE&&SITE.cup3d)||{};if(cfg.enabled===false){box.remove();return}
box.style.setProperty('--blur',(cfg.blur==null?9:cfg.blur)+'px');box.style.setProperty('--op',cfg.opacity==null?.72:cfg.opacity);
var rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
var B64=window.CUP_GLB_B64;if(!B64)return;
var bin=atob(B64),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
var r;try{r=new THREE.WebGLRenderer({alpha:true,antialias:innerWidth>900,powerPreference:'low-power'})}catch(e){return}r.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<900?1.5:2));r.setClearColor(0x000000,0);
r.domElement.style.cssText='width:100%;height:100%;display:block';box.appendChild(r.domElement);
var sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,100),g=new THREE.Group();
cam.position.set(0,1.3,7);cam.lookAt(0,0,0);sc.add(g);
sc.add(new THREE.HemisphereLight(0xfff1de,0x1a0f08,1.1));
var d1=new THREE.DirectionalLight(0xffffff,1.7);d1.position.set(3,4,5);sc.add(d1);
var d2=new THREE.DirectionalLight(0xd4a373,1.3);d2.position.set(-4,1,-3);sc.add(d2);
function size(){var w=box.clientWidth||1,h=box.clientHeight||1;r.setSize(w,h,false);cam.aspect=w/h;cam.position.z=cam.aspect<1?7/Math.max(cam.aspect,.55)*.85:7;cam.lookAt(0,0,0);cam.updateProjectionMatrix()}
size();addEventListener('resize',function(){size();if(rm)r.render(sc,cam)});
var last=0;
function tick(t){g.rotation.y+=Math.min(.05,(t-last)/1000)*(cfg.speed||.28);last=t;r.render(sc,cam);requestAnimationFrame(tick)}
try{new THREE.GLTFLoader().parse(u.buffer,'',function(gl){
  var m=gl.scene,bb=new THREE.Box3().setFromObject(m),sz=bb.getSize(new THREE.Vector3()),c=bb.getCenter(new THREE.Vector3()),k=2.6/Math.max(sz.x,sz.y,sz.z);
  m.traverse(function(o){if(o.isMesh)o.material=new THREE.MeshStandardMaterial({color:0xf0d9b8,transparent:true,opacity:.34,roughness:.08,metalness:.1,side:THREE.DoubleSide,depthWrite:false})});
  m.position.sub(c);var w=new THREE.Group();w.add(m);w.scale.setScalar(k);g.add(w);g.rotation.x=.28;
  r.render(sc,cam);requestAnimationFrame(function(){box.classList.add('ready')});
  if(!rm)requestAnimationFrame(tick);
},function(){})}catch(e){}
})();
