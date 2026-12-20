const $=id=>document.getElementById(id);
const icon=name=>'<svg class="ico" aria-hidden="true"><use href="#ic-'+name+'"/></svg>';
const world=$('world'), fx=$('fx'), ctx=fx.getContext('2d');
const T=window.THREE;
const lightStart=new URLSearchParams(location.search).get('lite')==='1';
let lowGraphics=lightStart,renderer;
try{
  renderer=new T.WebGLRenderer({canvas:world,antialias:!lightStart,alpha:false,powerPreference:'high-performance'});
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
