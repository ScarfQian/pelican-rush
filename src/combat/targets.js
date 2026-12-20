const actors=group(scene),targets=[];
function createTarget(){
  const pivot=group(actors),disc=group(pivot),normal=group(disc),bonus=group(disc);
  for(const isGold of [false,true]){
  const model=isGold?bonus:normal;
  const c=isGold?0xffa30a:0xf34336;
  const faceDisc=(radius,z,color,h=.051)=>rod(model,color,[0,0,z-h],[0,0,z],radius,radius,40);
  faceDisc(.767,0,ink,.225);faceDisc(.713,.036,c);
  faceDisc(.551,.047,snow,.015);faceDisc(.392,.058,c,.016);
  faceDisc(.26,.07,isGold?0xffea5a:snow,.018);faceDisc(.158,.084,isGold?0xffbc14:tomato,.021);
  torus(model,isGold?0xffec58:0xff6e4c,0,0,.024,.668,.038,'z',40,8);
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const f=egg(model,j===1?pearl:snow,s*(.938-.066*j),.164-j*.168,-.119,.365-.064*j,.112,.084,12);
      f.rotation.z=s*(.41-.132*j);
    }
  }
  if(isGold){
    const coords=[0,0,.117],ix=[];
    for(let k=0;k<10;k++){
      const a=k*PI/5,r=k%2?.173:.342;coords.push(-r*sin(a),r*cos(a),.117);ix.push(0,k+1,(k+1)%10+1);
    }
    surface(model,flat(0xffee45),coords,ix);
  }
  batch(model)}shadow(pivot,0,0,2.04,1.14,.46);
  const target={pivot,disc,normal,bonus,isGold:false,active:false,x:0,y:0,z:0,bob:0,drift:0,spin:0};
  pivot.visible=false;targets.push(target);
}
for(let j=0;j<13;j++)createTarget();
const splashMaterial=[flat(0x67f8ff),flat(0xe6ffff),flat(0x05bdff),flat(0xffec6b),flat(0xff653e),
  flat(0xa9bdd0),flat(0x9eefff)];
// 水滴、火星与弹道只读本地视觉序列，画质裁剪和减少动态效果均不消耗对局随机数。
let spraySeed58=0x58c21;
function sprayRand58(){
  spraySeed58=(Math.imul(spraySeed58,1664525)+1013904223)>>>0;
  return spraySeed58/4294967296;
}
const dropGeo57=new T.IcosahedronGeometry(1,0);
const particlePools=splashMaterial.map(m=>{
  const a=new T.InstancedMesh(dropGeo57,m,90);
  a.frustumCulled=false;a.instanceMatrix.setUsage(T.DynamicDrawUsage);actors.add(a);a.count=0;return a;
});
const particles=[],streaks=[],floaters=[];
const particleMatrix=new T.Object3D();
// 前缀是活动水滴，尾部是空闲槽。换岛和重开原有的 particles.length=0 即归还全部槽位。
const dropLimits57=[24,52,96,160],spraySmall57=[3,5,8,10],sprayLarge57=[8,15,24,32];
const droplets57=Array.from({length:dropLimits57[3]},()=>({p:new V(),v:new V(),m:0,size:0,age:0,life:0}));
function maxDrops57(){return reduced?12:dropLimits57[fxQuality57()]}
function splash(at,big=false,material='flesh'){
  const q=fxQuality57(),cap=maxDrops57();
  const metal=material==='armor',ice=material==='ice',split=material==='break';
  const count=Math.min(cap-particles.length,reduced?(big?4:2):big?sprayLarge57[q]:spraySmall57[q]);
  for(let i=0;i<count;i++){
    const b=droplets57[particles.length];
    b.p.copy(at);b.v.set(8*sprayRand58()-4,7*sprayRand58()-1.7,6.1*sprayRand58()-2.7);
    b.v.multiplyScalar(reduced?.34:big?1.4:metal||split?1.12:.59);
    b.size=(.046+.11*sprayRand58())*(metal?.49:ice?1.12:1);
    b.m=metal?(i%3?3:5):ice?(i%3?6:1):split?(i%2?5:1):Math.floor(sprayRand58()*(big?5:3));
    b.age=0;b.life=(.28+.36*sprayRand58())*(reduced?.55:metal?.47:1);
    b.stretch=metal?3.1:ice||split?1.91:1;
    particles.push(b);
  }
}
function updateSplash(dt,dz,draw=true){
  if(draw)for(const p of particlePools)p.count=0;
  if(particles.length>maxDrops57())particles.length=maxDrops57();
  for(let i=particles.length-1;i>=0;i--){
    const b=particles[i];b.age+=dt;b.v.y-=dt*10.4;b.p.addScaledVector(b.v,dt);b.p.z+=dz;
    if(b.age>=b.life||b.p.y<0){
      const tail=particles.pop();
      if(i<particles.length)particles[i]=droplets57[i]=tail;
      droplets57[particles.length]=b;
      continue;
    }
    if(!draw)continue;
    const pool=particlePools[b.m];if(pool.count>=90)continue;
    const r=b.size*(1-b.age/b.life);
    particleMatrix.position.copy(b.p);particleMatrix.scale.set(r,r*b.stretch,r);
    particleMatrix.rotation.z=b.stretch===1?0:-Math.atan2(b.v.x,b.v.y);
    particleMatrix.updateMatrix();pool.setMatrixAt(pool.count++,particleMatrix.matrix);
  }
  if(draw)for(const p of particlePools)if(p.count)p.instanceMatrix.needsUpdate=true;
}
