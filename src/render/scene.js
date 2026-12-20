const $=id=>document.getElementById(id);
const icon=name=>'<svg class="ico" aria-hidden="true"><use href="#ic-'+name+'"/></svg>';
const world=$('world'), fx=$('fx'), ctx=fx.getContext('2d');
const T=window.THREE;
const renderQuery57=new URLSearchParams(location.search);
const harborPreview57=renderQuery57.get('preview')==='1';
const lightStart=rescue591.lite;
// 官网嵌入只保留世界画布。先屏蔽启动遮罩和交互，即使 WebGL 不可用也不弹出游戏界面。
if(harborPreview57){
  const style=document.createElement('style');
  style.textContent='body>:not(#stage),#stage>:not(#world):not(#cover591){display:none!important}#stage,#world{pointer-events:none!important}';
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
// 当前岛和两座候选岛共用缓存。切换场景时优先保留在用资源，离开远征后只留最近一份。
function islandCache58(inUse,releaseItem){
  const slots=new Map();
  function trim(limit){
    if(slots.size<=limit)return;
    for(const [id,item] of slots){
      if(inUse(item))continue;
      slots.delete(id);releaseItem(item);
      if(slots.size<=limit)break;
    }
  }
  function get(key,make){
    let item=slots.get(key);
    if(item)slots.delete(key);else item=make();
    slots.set(key,item);
    trim(touch||fxQuality57()<2?3:4);
    return item;
  }
  get.trim=trim;
  return get;
}
// 鱼雷模型随 grab / retire 循环。追踪记录与模型一一对应，回收时解除对旧目标和弹道的引用。
const torpedoes59=new WeakMap();
function launchMissile59(o,q,source,power,radius,shot){
  let m=torpedoes59.get(o);
  if(!m){
    m={model:null,get o(){return this.model},set o(value){
      this.model=value;
      if(!value)this.ref=this.part=this.shot58=null;
    }};
    torpedoes59.set(o,m);
  }
  m.o=o;m.live=true;m.age=0;m.ref=q.ref;m.part=q.part;m.kind=q.type;m.generation=q.ref?.generation;
  m.source=source;m.power=power;m.radius=radius;m.shot58=shot;
  missiles.push(m);
}
const graphics57=(()=>{
  const key='pelican.rush.graphics.v5.9';
  const presets={
    auto:['自动','按设备刷新率和比赛帧耗时调节画质，优先保留危险预警。'],
    eco:['省电','最高 30 帧，减少像素和粒子，关闭动态阴影。'],
    smooth:['流畅','最高 60 帧，优先保持操作流畅，简化远景和环境粒子。'],
    hd:['高清','最高 60 帧，提高分辨率，保留动态阴影和精细远景。'],
    high:['高刷新率','支持的设备最高 120 帧。根据屏幕和负载调节，耗电量较高。']
  };
  const temporary=lightStart||harborPreview57;
  let mode=lightStart?'eco':harborPreview57?'smooth':'auto';
  if(!temporary)try{
    const saved=localStorage.getItem(key);
    if(Object.hasOwn(presets,saved))mode=saved;
    else{
      const old='pelican.rush.graphics.v5.8';
      const prev=localStorage.getItem(old)??localStorage.getItem('pelican.rush.graphics.v5.7');
      if(localStorage.getItem(old+'.highHz')==='1')mode='high';
      else if(['0','1','2','3'].includes(prev))mode=['eco','smooth','hd','hd'][Number(prev)];
    }
  }catch{}
  const small=matchMedia('(pointer:coarse)').matches||(navigator.hardwareConcurrency||8)<=4;
  const initial=()=>({auto:small?1:2,eco:0,smooth:1,hd:3,high:small?1:2})[mode];
  const windows={30:new Float32Array(60),60:new Float32Array(120),90:new Float32Array(180),120:new Float32Array(240)};
  let level=initial(),fps=mode==='eco'?30:60,native=60;
  let used=0,slow=0,fast=0,after=0,p95=0,mayRaise=true,lastDrop=-Infinity;
  let lastTick=0,ticks=0,above60=0,above90=0,crowdedUntil=0,decor=level;
  function reset(now=performance.now()){
    used=slow=fast=0;mayRaise=true;after=now+650;
    lastTick=ticks=above60=above90=crowdedUntil=0;decor=level;
  }
  function apply(n,rate,now){
    const resize=n!==level;
    if(n<level||rate<fps)lastDrop=now;
    if(rate!==fps)p95=0;
    level=n;fps=rate;reset(now);
    if(resize){lowGraphics=level<2;if(renderer&&!contextLost)sizeWorld()}
  }
  // 读取每个原生回调，包含限帧主动略过的回调。避免将 60 Hz 屏误判为 120 Hz 下持续掉帧。
  function cadence(now){
    const interval=now-lastTick;lastTick=now;
    if(interval<3||interval>48||mode!=='high'&&mode!=='auto')return;
    if(interval<12.5)above60++;
    if(interval<9.65)above90++;
    if(++ticks<60)return;
    native=above90>=39?120:above60>=39?90:60;
    ticks=above60=above90=0;
    if(native<fps)apply(level,native,now);
    else if(mode==='high'&&native>fps&&now-lastDrop>12000)apply(level,native,now);
  }
  // 升档只采信持续骑行负载。高压战斗仍可降档，不能利用短暂清场升档。
  function ridingLoad(){
    if(G.stage===3||G.secret||G.routeWait||G.slomo||G.event||G.damage||G.flying||G.wave58>0)return false;
    if(!endless)return quick?G.time>8:G.elapsed<126;
    const ends=phaseEnds55(),t=G.roadSeconds;
    return (t>=4&&t<ends[1]-6)||(t>=ends[3]+3&&t<ends[4]-6);
  }
  function sample(ms,now){
    // 瞬时拥挤先收起风沙、远景和反光，不缩减命中判定或预警。
    if(hazards.length+missiles.length>25||rays.length>18||particles.length>74)crowdedUntil=now+550;
    decor=Math.max(0,level-Number(now<crowdedUntil)-Number(slow>0));
    if(now<after||ms<=0)return;
    if(mayRaise&&(now<crowdedUntil||!ridingLoad()))mayRaise=false;
    const samples=windows[fps];
    samples[used++]=ms;
    if(used<samples.length)return;
    used=0;
    samples.sort();p95=samples[Math.ceil(.95*samples.length)-1];
    const budget=1000/fps;
    slow=p95>budget*1.2?slow+1:0;
    fast=mayRaise&&p95<budget*1.06&&now-lastDrop>12000?fast+1:0;
    mayRaise=true;
    if(mode==='eco'||mode==='hd')return;
    if(slow>=2||p95>budget*2.6){
      if(level>0)apply(level-1,fps,now);
      else if(fps>60)apply(level,60,now);
      else if(fps===60&&mode==='auto')apply(level,30,now);
    }else if(fast>=3){
      if(fps===30)apply(level,60,now);
      else if(mode==='auto'&&level>=2&&native>fps)apply(level,native,now);
      else if(level<(mode==='smooth'?1:mode==='high'?2:3))apply(level+1,fps,now);
    }
  }
  function setMode(next){
    if(!Object.hasOwn(presets,next))return false;
    mode=next;
    if(!temporary)try{localStorage.setItem(key,mode)}catch{}
    p95=0;
    apply(initial(),mode==='eco'?30:mode==='high'?native:60,performance.now());
    if(G.state==='paused'&&!contextLost)resize();
    return true;
  }
  function settings(container){
    if(!container)return;
    const panel=document.createElement('div'),row=document.createElement('div');
    panel.className='graphics57 layoutConfig57';
    row.setAttribute('role','group');row.setAttribute('aria-label','3D 画质');
    row.style.gridTemplateColumns='repeat(2,minmax(0,1fr))';
    const title=document.createElement('strong'),status=document.createElement('p');
    title.textContent='3D 画质';status.setAttribute('aria-live','polite');
    const buttons=Object.entries(presets).map(([id,[label]])=>{
      const el=document.createElement('button');
      el.type='button';el.value=id;el.textContent=label;
      if(id==='auto')el.style.gridColumn='1 / -1';
      el.onclick=()=>{setMode(id);refresh()};
      row.append(el);return el;
    });
    function refresh(){
      for(const el of buttons)el.setAttribute('aria-pressed',String(mode===el.value));
      const speed=p95?' 最近 '+windows[fps].length+' 帧中，95% 耗时不超过 '+p95.toFixed(1)+' 毫秒。':'';
      status.textContent=(temporary?'仅本次生效。':'')+presets[mode][1]+' 当前目标 '+fps+' 帧/秒。'+speed;
    }
    panel.append(title,row,status);refresh();
    const old=container.querySelector('.graphics57');
    if(old)old.replaceWith(panel);else container.append(panel);
    return panel;
  }
  return {mode:()=>mode,setMode,targetFPS:()=>fps,quality:()=>level,sceneryQuality:()=>decor,
    frameMS:()=>1000/fps,reset,cadence,sample,settings,emergency(){
      // 只在本次打开降级，不覆盖用户在设置里保存的偏好。
      mode='eco';level=decor=0;fps=30;p95=0;lowGraphics=true;reset();
    },recover(){
      if(mode==='auto'||mode==='high')apply(Math.min(level,1),60,performance.now());
    }};
})();
function fxQuality57(){return graphics57.quality()}
function graphicsSettings57(container){return graphics57.settings(container)}
let lowGraphics=fxQuality57()<2,renderer=null;
// 菜单先交给 HTML。背景或首次开赛才申请图形上下文，关闭抗锯齿重试一次。
function createRenderer591(){
  if(renderer)return true;
  const attempts=fxQuality57()===0?1:2;
  for(let i=0;i<attempts;i++){
    try{
      const next=new T.WebGLRenderer({canvas:world,antialias:!harborPreview57&&fxQuality57()>0,alpha:false,
        powerPreference:harborPreview57||lowGraphics?'low-power':'high-performance'});
      next.outputColorSpace=T.SRGBColorSpace;
      next.shadowMap.enabled=!lowGraphics;next.shadowMap.type=T.PCFSoftShadowMap;
      next.autoClear=false;renderer=next;
      if(i)rescue591.note('省电 · 诊断','已用省电画质恢复 3D 画面，可以正常开赛。');
      return true;
    }catch(error){
      rescue591.record('gpu',error);graphics57.emergency();
    }
  }
  return false;
}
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
