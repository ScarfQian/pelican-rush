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
const splashMaterial=[flat(0x67f8ff),flat(0xe6ffff),flat(0x05bdff),flat(0xffec6b),flat(0xff653e)];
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
function splash(at,big=false){
  const q=fxQuality57(),cap=maxDrops57();
  const count=reduced?(big?4:2):(big?sprayLarge57[q]:spraySmall57[q]);
  // 仍消费原有六次随机数，画质和对象池余量不能改变同一条赛道上的后续掉落。
  for(let i=0;i<(big?32:10);i++){
    if(i>=count||particles.length>=cap){for(let k=0;k<6;k++)rand();continue}
    const b=droplets57[particles.length];
    b.p.copy(at);b.v.set(range(-4,4),range(-1.7,5.31),range(-2.7,3.4)).multiplyScalar(reduced?.34:big?1.4:.59);
    b.size=range(.046,.156);b.m=Math.floor(rand()*(big?5:3));b.age=0;b.life=range(.28,.64)*(reduced?.55:1);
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
    particleMatrix.position.copy(b.p);particleMatrix.scale.setScalar(b.size*(1-b.age/b.life));
    particleMatrix.updateMatrix();pool.setMatrixAt(pool.count++,particleMatrix.matrix);
  }
  if(draw)for(const p of particlePools)if(p.count)p.instanceMatrix.needsUpdate=true;
}
