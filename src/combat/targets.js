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
const particlePools=splashMaterial.map(m=>{
  const a=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),m,90);
  a.frustumCulled=false;a.instanceMatrix.setUsage(T.DynamicDrawUsage);actors.add(a);a.count=0;return a;
});
const particles=[],streaks=[],floaters=[];
const particleMatrix=new T.Object3D();
function splash(at,big=false){
  for(let i=0;i<(big?32:10);i++)particles.push({
    p:at.clone(),v:new V(range(-4,4),range(-1.7,5.31),range(-2.7,3.4)).multiplyScalar(big?1.4:.59),
    size:range(.046,.156),m:Math.floor(rand()*(big?5:3)),age:0,life:range(.28,.64)
  });
}
function updateSplash(dt,dz){
  for(const p of particlePools)p.count=0;
  for(let i=particles.length-1;i>=0;i--){
    const b=particles[i];b.age+=dt;b.v.y-=dt*10.4;b.p.addScaledVector(b.v,dt);b.p.z+=dz;
    if(b.age>=b.life||b.p.y<0){particles.splice(i,1);continue}
    const pool=particlePools[b.m];if(pool.count>=90)continue;
    particleMatrix.position.copy(b.p);particleMatrix.scale.setScalar(b.size*(1-b.age/b.life));
    particleMatrix.updateMatrix();pool.setMatrixAt(pool.count++,particleMatrix.matrix);
  }
  for(const p of particlePools)p.instanceMatrix.needsUpdate=true;
}
