const $=id=>document.getElementById(id);
const icon=name=>'<svg class="ico" aria-hidden="true"><use href="#ic-'+name+'"/></svg>';
const world=$('world'), fx=$('fx'), ctx=fx.getContext('2d');
const T=window.THREE;
const renderQuery57=new URLSearchParams(location.search);
const harborPreview57=renderQuery57.get('preview')==='1';
const lightStart=renderQuery57.get('lite')==='1'||renderQuery57.get('quality')==='lite';
// 官网嵌入只保留世界画布。先屏蔽启动遮罩和交互，即使 WebGL 不可用也不弹出游戏界面。
if(harborPreview57){
  const style=document.createElement('style');
  style.textContent='body>:not(#stage),#stage>:not(#world){display:none!important}#stage,#world{pointer-events:none!important}';
  document.head.appendChild(style);
  document.body.inert=true;
  for(const type of ['keydown','keyup','pointerdown','pointerup','click','touchstart'])
    window.addEventListener(type,e=>e.stopImmediatePropagation(),true);
}
// 纯视觉序列，既不读取战斗 seed，也不借用周赛、道路或抽卡的随机流。
let paintSeed58=0x36a5c91f;
function fxRandom58(){
  paintSeed58=(Math.imul(paintSeed58,1664525)+1013904223)>>>0;
  return paintSeed58/4294967296;
}
const fxRange58=(a,b)=>a+(b-a)*fxRandom58();
const fxPick58=items=>items[Math.floor(fxRandom58()*items.length)];
// 已展示的一组资源加上两座候选岛。预热只更新缓存，不能释放当前正在采样的贴图。
function islandCache58(inUse,releaseItem){
  const slots=new Map();
  return (key,make)=>{
    let item=slots.get(key);
    if(item)slots.delete(key);else item=make();
    slots.set(key,item);
    const limit=touch||fxQuality57()<2?3:4;
    if(slots.size>limit)for(const [id,entry] of slots){
      if(entry===item||inUse(entry))continue;
      slots.delete(id);releaseItem(entry);
      if(slots.size<=limit)break;
    }
    return item;
  };
}
const graphics57=(()=>{
  const key='pelican.rush.graphics.v5.8',names=['省电','轻量','标准','高'];
  const labels=['自动',...names];
  const temporary=lightStart||harborPreview57;
  let mode=lightStart?0:harborPreview57?1:-1,highHz=false;
  if(!temporary)try{
    const saved=localStorage.getItem(key)??localStorage.getItem('pelican.rush.graphics.v5.7');
    if(['0','1','2','3'].includes(saved))mode=Number(saved);
    highHz=localStorage.getItem(key+'.highHz')==='1';
  }catch{}
  const small=matchMedia('(pointer:coarse)').matches||(navigator.hardwareConcurrency||8)<=4;
  let level=mode<0?(small?1:2):mode;
  let used=0,slow=0,fast=0,after=0,p95=0,mayRaise=true,lastDrop=-Infinity;
  const samples=new Float32Array(90);
  function reset(now=performance.now()){
    used=slow=fast=0;mayRaise=true;after=now+1200;
  }
  function apply(n,now){
    reset(now);
    if(n===level)return;
    if(n<level)lastDrop=now;
    level=n;lowGraphics=level<2;
    sizeWorld();
    after=now+4800;
  }
  // 补给和首领预警会临时清场。整组测量必须处在真实骑行负载下，才能用来升档。
  function ridingLoad(){
    if(G.stage===3||G.secret||G.routeWait||G.slomo||G.event||G.damage||G.flying||G.wave58>0)return false;
    if(hazards.length+missiles.length>25||rays.length>18||particles.length>74)return false;
    if(!endless)return quick?G.time>8:G.elapsed<126;
    const ends=phaseEnds55(),t=G.roadSeconds;
    return (t>=4&&t<ends[1]-6)||(t>=ends[3]+3&&t<ends[4]-6);
  }
  function sample(ms,now){
    if(mode!==-1||now<after||ms<=0)return;
    if(!ridingLoad()){mayRaise=false;fast=0}
    samples[used++]=ms;
    if(used<samples.length)return;
    used=0;
    samples.sort();p95=samples[Math.ceil(.95*samples.length)-1];
    slow=p95>20?slow+1:0;
    fast=mayRaise&&p95<17.5&&now-lastDrop>12000?fast+1:0;
    mayRaise=true;
    if(level>0&&(slow>=2||p95>45))apply(level-1,now);
    else if(level<3&&fast>=4)apply(level+1,now);
  }
  function settings(container){
    if(!container)return;
    const panel=document.createElement('div'),row=document.createElement('div');
    panel.className='graphics57 layoutConfig57';
    row.setAttribute('role','group');row.setAttribute('aria-label','3D 画质');
    row.style.gridTemplateColumns='repeat(4,minmax(0,1fr))';
    const title=document.createElement('strong'),status=document.createElement('p');
    const rate=document.createElement('button'),detail=document.createElement('p');
    rate.type='button';rate.setAttribute('aria-label','比赛高刷新率');
    rate.onclick=()=>{
      highHz=!highHz;reset();
      if(!temporary)try{localStorage.setItem(key+'.highHz',highHz?'1':'0')}catch{}
      refresh();
    };
    title.textContent='3D 画质';status.setAttribute('aria-live','polite');
    const buttons=labels.map((label,i)=>{
      const el=document.createElement('button');
      el.type='button';el.textContent=label;
      if(i===0)el.style.gridColumn='1 / -1';
      el.onclick=()=>{
        mode=i-1;
        if(!temporary)try{localStorage.setItem(key,String(mode))}catch{}
        apply(mode<0?level:mode,performance.now());refresh();
        if(G.state==='paused'){drawEffects(0);render()}
      };
      row.append(el);return el;
    });
    function refresh(){
      buttons.forEach((el,i)=>el.setAttribute('aria-pressed',String(mode===i-1)));
      buttons[0].textContent=mode===-1?'自动 · 当前'+names[level]+'画质':'自动';
      rate.setAttribute('aria-pressed',String(highHz));
      rate.textContent=highHz?'高刷新率已开启 · 最高 120 帧':'高刷新率已关闭 · 最高 60 帧';
      detail.textContent='仅影响比赛画面。高刷新率需要屏幕和设备支持，耗电量会增加。';
      const speed=p95?'最近 90 帧的 P95 用时为 '+p95.toFixed(1)+' 毫秒。':'';
      status.textContent=(temporary?'仅本次生效。':'')+(mode===-1?'根据比赛中的帧耗时调节分辨率和特效数量。'+speed:
        ['减少像素和粒子，关闭动态阴影。','保留环境动态，关闭动态阴影。','开启动态阴影和更细致的沿途景物。','提高 3D 分辨率，显示最丰富的粒子和远景。'][level]);
    }
    panel.append(title,row,status,rate,detail);refresh();
    const old=container.querySelector('.graphics57');
    if(old)old.replaceWith(panel);else container.append(panel);
    return panel;
  }
  return {quality:()=>level,frameMS:()=>1000/(highHz?120:60),reset,sample,settings,recover(){
    if(mode===-1)apply(Math.min(level,1),performance.now());
  }};
})();
function fxQuality57(){return graphics57.quality()}
function graphicsSettings57(container){return graphics57.settings(container)}
let lowGraphics=fxQuality57()<2,renderer;
try{
  renderer=new T.WebGLRenderer({canvas:world,antialias:!harborPreview57&&fxQuality57()>0,alpha:false,
    powerPreference:harborPreview57||fxQuality57()===0?'low-power':'high-performance'});
}catch(e){
  $('loading').textContent='无法启动 3D 画面。请用支持 WebGL 的浏览器打开，并开启硬件加速。';
  return;
}
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.shadowMap.enabled=!lowGraphics;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.autoClear=false;
const V=T.Vector3, TAU=Math.PI*2, PI=Math.PI, sin=Math.sin, cos=Math.cos, abs=Math.abs;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), mix=(a,b,t)=>a+(b-a)*t;
const approach=(a,b,k,dt)=>mix(a,b,1-Math.exp(-k*dt));
const vec=a=>new V(...a), up=new V(0,1,0);
let seed=9154;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const range=(a,b)=>mix(a,b,rand()), pick=xs=>xs[Math.floor(rand()*xs.length)];
const scene=new T.Scene(), view=new T.PerspectiveCamera(48,1,.055,340);
const cockpit=new T.Scene(), firstCam=new T.PerspectiveCamera(64,1,.02,12);
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let touch=matchMedia('(pointer:coarse)').matches;
document.body.classList.toggle('touch',touch);
scene.background=new T.Color(0x81dcff);
scene.fog=new T.FogExp2(0xb5ebf8,.0092);
function group(parent,x=0,y=0,z=0){
  const o=new T.Group();parent.add(o);o.position.set(x,y,z);return o;
}
const materials=new Map(), shapes=new Map();
function paint(c,kind='std'){
  if(c && c.isMaterial)return c;
  const id=c+kind;
  if(!materials.has(id)){
    const m=kind==='flat'?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({
      color:c,roughness:kind==='metal'?.29:kind==='slick'?.25:.64,metalness:kind==='metal'?.53:.015
    });
    materials.set(id,m);
  }
  return materials.get(id);
}
const flat=c=>paint(c,'flat'),metal=c=>paint(c,'metal'),slick=c=>paint(c,'slick');
function geom(id,fn){if(!shapes.has(id))shapes.set(id,fn());return shapes.get(id)}
function mesh(parent,geometry,color,x=0,y=0,z=0){
  const o=new T.Mesh(geometry,paint(color));parent.add(o);o.position.set(x,y,z);return o;
}
function box(p,c,x,y,z,a,b,d){
  const o=mesh(p,geom('box',()=>new T.BoxGeometry(1,1,1)),c,x,y,z);o.scale.set(a,b,d);return o;
}
function egg(p,c,x,y,z,a,b,d,n=20){
  const o=mesh(p,geom('s'+n,()=>new T.SphereGeometry(1,n,Math.max(6,Math.floor(n*.68)))),c,x,y,z);o.scale.set(a,b,d);return o;
}
function rock(p,c,x,y,z,a,b,d,detail=0){
  const o=mesh(p,geom('r'+detail,()=>new T.DodecahedronGeometry(1,detail)),c,x,y,z);o.scale.set(a,b,d);return o;
}
function cyl(p,c,x,y,z,r,h,rt=r,n=16){
  const o=mesh(p,geom('cy'+n+':'+rt/r,()=>new T.CylinderGeometry(rt/r,1,1,n)),c,x,y,z);o.scale.set(r,h,r);return o;
}
function rod(p,c,a,b,r,rt=r,n=12){
  const v=vec(a),d=vec(b).sub(v),l=d.length(),m=v.addScaledVector(d,.5);
  const o=cyl(p,c,m.x,m.y,m.z,r,l||.0001,rt,n);
  o.quaternion.setFromUnitVectors(up,d.normalize());return o;
}
function torus(p,c,x,y,z,r,t,axis='z',segments=40,sides=10){
  const o=mesh(p,geom('tor'+[r,t,segments,sides],()=>new T.TorusGeometry(r,t,sides,segments)),c,x,y,z);
  if(axis==='x')o.rotation.y=PI/2;
  if(axis==='y')o.rotation.x=PI/2;
  return o;
}
function curve(p,c,pts,r,n=22,k=8){
  const line=new T.CatmullRomCurve3(pts.map(vec));
  return mesh(p,new T.TubeGeometry(line,n,r,k,false),c);
}
function surface(p,c,points,indices,uv){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(indices);g.computeVertexNormals();
  return mesh(p,g,c);
}
// 沿剖面中心线插值，用椭圆截面塑造喙囊、颈部和羽毛。
function loft(p,c,rings,axis='z',steps=4,sides=24){
  const points=[],indices=[];
  const coords=rings[0].map((_,k)=>rings.map(a=>a[k]));
  function smooth(a,i,t){
    const v0=a[Math.max(0,i-1)],v1=a[i],v2=a[i+1],v3=a[Math.min(i+2,a.length-1)];
    return v1+.5*t*(v2-v0+t*(2*v0-5*v1+4*v2-v3+t*(3*(v1-v2)+v3-v0)));
  }
  const count=(rings.length-1)*steps;
  for(let j=0;j<=count;j++){
    const i=Math.min(rings.length-2,Math.floor(j/steps)),t=j/steps-i;
    const [pos,x,q,w,h]=coords.map(a=>smooth(a,i,t));
    for(let k=0;k<sides;k++){
      const theta=k*TAU/sides,u=x+Math.max(.001,w)*cos(theta),v=q+Math.max(.001,h)*sin(theta);
      if(axis==='z')points.push(u,v,pos);else points.push(u,pos,v);
      if(j<count){
        const a=j*sides+k,b=j*sides+(k+1)%sides;
        const forward=rings[0][0]<rings[rings.length-1][0];
        if((axis==='z')===forward)indices.push(a,b,b+sides,a,b+sides,a+sides);
        else indices.push(a,a+sides,b+sides,a,b+sides,b);
      }
    }
  }
  return surface(p,c,points,indices);
}
function texture(w,h,draw){
  const cn=document.createElement('canvas');cn.width=w;cn.height=h;draw(cn.getContext('2d'),w,h);
  const t=new T.CanvasTexture(cn);t.colorSpace=T.SRGBColorSpace;return t;
}
const shadeTex=texture(128,128,(g,w,h)=>{
  const grad=g.createRadialGradient(64,64,1,64,64,64);grad.addColorStop(0,'#112647cc');grad.addColorStop(.52,'#10264876');grad.addColorStop(1,'#12294a00');g.fillStyle=grad;g.fillRect(0,0,w,h);
});
const shadeM=new Map();
function shadow(p,x,z,w,h,opacity=.38,y=.014){
  if(!shadeM.has(opacity))shadeM.set(opacity,new T.MeshBasicMaterial({map:shadeTex,transparent:true,depthWrite:false,opacity}));
  const o=mesh(p,geom('plane',()=>new T.PlaneGeometry()),shadeM.get(opacity),x,y,z);o.rotation.x=-PI/2;o.scale.set(w,h,1);return o;
}
// 同一几何和材质的静态零件共用一次绘制。
function batch(p){
  p.updateWorldMatrix(true,true);
  const origin=p.matrixWorld.clone().invert(),sets=new Map();
  p.traverse(o=>{
    if(!o.isMesh || o.isInstancedMesh || o.material.transparent)return;
    const key=o.geometry.id+'/'+o.material.id+'/'+o.castShadow+'/'+o.receiveShadow;
    if(!sets.has(key))sets.set(key,[]);sets.get(key).push(o);
  });
  for(const list of sets.values()){
    if(list.length<2)continue;
    const f=list[0],obj=new T.InstancedMesh(f.geometry,f.material,list.length);
    obj.castShadow=f.castShadow;obj.receiveShadow=f.receiveShadow;
    list.forEach((o,i)=>{obj.setMatrixAt(i,new T.Matrix4().multiplyMatrices(origin,o.matrixWorld));o.removeFromParent()});
    obj.instanceMatrix.needsUpdate=true;p.add(obj);
  }
}
function illuminate(root,shadows){
  root.add(new T.HemisphereLight(0xfffbfa,0xb5d3ff,1.88));
  const light=new T.DirectionalLight(0xfff0d6,2.18);light.position.set(5,8,-4);root.add(light);
  const rim=new T.DirectionalLight(0xbdecff,.87);rim.position.set(-4,3,3);root.add(rim);
  if(shadows){
    light.castShadow=true;light.shadow.mapSize.set(1024,1024);
    Object.assign(light.shadow.camera,{left:-4.6,right:4.6,top:4.6,bottom:-4.6,near:.1,far:24});
    light.shadow.camera.updateProjectionMatrix();light.shadow.bias=-.00025;light.shadow.normalBias=.013;
    root.add(light.target);
  }
  return light;
}
const sun=illuminate(scene,true);
illuminate(cockpit,false);
const ink=0x152c49, tyre=0x162337, charcoal=0x26374c, snow=0xfffdf5, pearl=0xe1eef6, tomato=0xf53a32, gold=0xffb324, sea=0x04aabc, mint=0x4de4dc;
const alloy=metal(0xd4ecf3),rubber=0x22354b;
