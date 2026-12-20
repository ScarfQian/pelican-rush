// 角色特技、同伴与尾焰。
const aura=group(bike),jets=group(bike),dome=group(bike),petal=group(bird);
const glowMaterial=new T.MeshBasicMaterial({color:0xffd221,transparent:true,opacity:.214,depthWrite:false,side:T.DoubleSide});
const glassShield=new T.MeshBasicMaterial({color:0x35edff,transparent:true,opacity:.145,depthWrite:false,side:T.DoubleSide});
egg(dome,glassShield,0,1.875,-.24,1.245,2.041,2.127,28);
for(const z of [-.98,.98])torus(aura,flat(0xffdf3d),0,.551,z,.569,.032,'x',36);
egg(aura,glowMaterial,0,1.984,-.364,.897,1.974,1.849,28);
const engines=[],plumes=[];
for(const s of [-1,1]){
  const motor=group(jets,s*.368,.798,.945),jetshell=group(motor);
  engines.push(jetshell);
  rod(jetshell,gold,[0,0,-.455],[0,0,.255],.125,.166);
  torus(jetshell,alloy,0,0,.272,.148,.041);
  rod(jetshell,flat(0x25c8ff),[0,0,.163],[0,0,.297],.124);
  const plume=group(motor,0,0,.278);plumes.push(plume);
  rod(plume,flat(0x18bbff),[0,0,0],[0,0,1.799],.158,.004);
  rod(plume,flat(0xd5ffff),[0,.022,0],[0,.022,1.232],.149,.001);
  for(let i=0;i<6;i++){
    const feather=egg(petal,flat(i%2?0xffe84d:0xffc424),s*(.541+i*.205),2.06+i*.037,.26,.159,.091,.483-i*.024,12);
    feather.rotation.y=s*.578;
  }
}
const victoryFish=group(face,0,-.246,-1.683);makeFish(victoryFish,goldShell);
victoryFish.scale.setScalar(1.82);victoryFish.visible=false;
const duck=group(actors);
for(const z of [.479,-.479]){
  torus(duck,ink,0,.292,z,.245,.051,'x',24);
  for(let j=0;j<4;j++)rod(duck,alloy,[0,.292,z],[0,.292+.225*cos(j*1.57),z+.225*sin(j*1.57)],.014);
}
for(const [a,b] of [[[0,.292,.479],[0,.292,-.479]],[[0,.292,.479],[0,.643,.132]],[[0,.292,-.479],[0,.643,.132]],[[0,.292,-.479],[0,.962,-.366]]])rod(duck,red,a,b,.036);
egg(duck,gold,0,.868,.12,.316,.343,.386);
egg(duck,0xffd532,0,1.298,-.069,.333,.34,.36);
egg(duck,0xfa6114,0,1.226,-.39,.219,.094,.204);
egg(duck,red,0,1.533,-.061,.343,.156,.366);
for(const s of [-1,1]){
  egg(duck,ink,s*.247,1.32,-.261,.079,.081,.078);
  egg(duck,0xffef87,s*.251,.937,.044,.122,.13,.253);
}
batch(duck);duck.visible=false;
const brakeSmoke=[];
const dustMat=new T.MeshBasicMaterial({transparent:true,color:0xf6ffff,opacity:.29,depthWrite:false});
for(let i=0;i<7;i++)brakeSmoke.push(egg(bike,dustMat,0,.34,1.25,.14,.148,.19,8));
function pose(dt,menu=false){
  const active=!menu,win=active&&G.faceWin,superOn=active&&G.super>0;
  const flying=active&&endless&&G.flying;
  const wing=win?1.95:flying?1.75:superOn?1.6:active&&G.gliding?1.51:active&&G.brake?.882:0;
  const t=menu?homeT:sim;
  duck.visible=active&&(G.pet||ability('duck'));
  secondTurret.visible=G.pet&&ability('duck');
  duck.position.set(G.x+(G.x>2?-1.28:1.28),.043+.048*sin(t*9.4)+G.air*(flying?1:.64),G.chase?.66:-2.69);
  duck.rotation.z=sin(t*7)*.062;
  if(active&&!bike.visible&&!G.dodge&&!echoes.length)return;
  for(const {flipper,s} of flippers){
    const factor=menu?0:approach(flipper.userData.spread||0,wing,13,dt);
    flipper.userData.spread=factor;
    flipper.rotation.order='YZX';flipper.rotation.y=-s*factor*.964;
    flipper.rotation.z=s*factor*(win?.691+.138*sin(t*10):flying?.218+(reduced?0:.212*sin(t*7.5)):.244+.106*sin(t*5.78));
    flipper.scale.z=1+.36*factor;
  }
  for(const o of spirals){o.visible=active&&G.dizzy>0;o.rotation.z=sim*7}
  pouch.scale.y=1+(active?Math.min(.31,G.fish*.019):0);
  bird.rotation.x=menu?0:G.brake?.173:-clamp((G.v-7)*.015,0,.126);
  bird.position.z=-1.79*bird.rotation.x;
  if(active){
    const landing=flying||reduced?0:landingCompression();
    bike.rotation.x=G.trick?ease(G.spin/G.spinTotal)*TAU:clamp(G.vy*.024,-.156,.22)-landing*.061-(G.brake?.293*sin(G.brake/.67*PI):0);
    bike.position.y=G.air-landing*.084+abs(sin(bike.rotation.x))*.268+Math.max(0,-sin(bike.rotation.x))*.63;
    bike.rotation.y=-G.lean*.031+(flying?0:yawAt(0)*.37)+(G.slip?.298*sin(sim*7):0);
    groundShadow.visible=G.chase&&!flying;
    bike.position.x=groundShadow.position.x=G.x;
    groundShadow.scale.setScalar(1-.074*Math.min(G.air,4));
    if(G.dodge){
      const o=grab('ghost');o.position.copy(bike.position);o.rotation.copy(bike.rotation);echoes.push({o,t:0,live:true});
    }
    for(const e of echoes){
      e.t+=dt;e.o.position.z+=dt*G.v;e.o.scale.setScalar(Math.max(.01,1-e.t/.21));if(e.t>.203)e.live=false;
    }
    sweep(echoes);
  }else{bike.position.y=0;bike.rotation.x=0;groundShadow.scale.setScalar(1)}
  victoryFish.visible=win;
  aura.visible=active&&(superOn||G.inv>0);petal.visible=superOn;
  jets.visible=active&&(superOn||G.boosting);
  dome.visible=active&&!!G.shield;
  engines.forEach(o=>o.visible=superOn);
  plumes.forEach((o,i)=>o.scale.z=(superOn?1:.64)*(.91+.216*sin(t*31+i)));
  brakeSmoke.forEach((o,i)=>{
    o.visible=active&&!flying&&(G.brake>0||(!reduced&&G.land>0&&G.landForce>.65));
    const f=(t*2.7+i*.147)%1;
    o.position.set(.135*sin(i*3.22),.149+.51*f,1.16+1.339*f);o.scale.setScalar(.094+f*.274);
  });
  if(menu)for(const update of attachments)update();
}
const originalSky=sky.material;
const stormSky=new T.MeshBasicMaterial({side:T.BackSide,fog:false,depthWrite:false,color:0x435a79});
const rainColor=new T.Color(0x70869d),sunColor=new T.Color(0xb5ebf8);
function stageFx(dt){
  // 天气在镜头与海岸更新前切换，换段无需等新一圈的 setRegion53。
  if(endless&&G.state!=='home'){
    archipelago53.weather(dt);
    return;
  }
  const w=G.state==='home'?0:storm();
  G.weather=G.state==='home'?0:approach(G.weather||0,w,2.06,dt);
  const f=G.weather;
  scene.fog.color.copy(sunColor).lerp(rainColor,f);
  scene.fog.density=.0092+.0178*f;
  sky.material=f>.43?stormSky:originalSky;
  sun.color.setHex(0xfff0d6);
  sun.intensity=2.18-f*1.39+(G.boltFlash?2:0);
  if(f>.51&&!reduced&&rand()<dt*.18)G.boltFlash=.102;
}
function celebration(dt){
  G.champ+=dt;sim+=dt;travel+=dt*5.4;
  G.lean=0;pedal(dt,4.4,sim,0);pose(dt);roadFrame();coast(0,dt,false);
  view.clearViewOffset();view.aspect=aspect;view.fov=aspect<1?61:39;
  const a=2.34+.41*sin(G.champ*.696),r=aspect<.7?8:6.53;
  view.position.set(r*sin(a),2.72,r*cos(a));view.lookAt(0,1.857,-.29);view.updateProjectionMatrix();
  ctx.clearRect(0,0,W,H);
  for(let j=0;j<6;j++){
    const t=(G.champ+j*.362)%1.49;
    ctx.save();ctx.globalAlpha=Math.max(0,1-t/1.25);ctx.translate(W*(.14+.716*(j%2)+.048*sin(j*2)),H*(.119+.14*Math.floor(j/2)));
    ctx.fillStyle=['#ffe241','#f8fcff','#ff7256'][j%3];
    for(let i=0;i<24;i++)ctx.fillRect(114*t*cos(i*TAU/24),114*t*sin(i*TAU/24)+42*t*t,5,5);
    ctx.restore();
  }
  for(const p of fireworks){
    p.y+=p.v*dt;ctx.save();ctx.translate(W*p.x+24*sin(G.champ*3+p.angle),p.y*H);
    ctx.rotate(p.angle+G.champ*4);ctx.fillStyle=p.color;ctx.fillRect(0,0,p.size,p.size*1.61);ctx.restore();
  }
  ctx.save();ctx.textAlign='center';ctx.lineJoin='round';ctx.font='1000 '+clamp(W*.064,26,63)+'px sans-serif';
  ctx.lineWidth=9;ctx.strokeStyle='#112c49';ctx.fillStyle='#ffdd43';
  ctx.strokeText('珊瑚湾大捷！',W*.5,H*.166);ctx.fillText('珊瑚湾大捷！',W*.5,H*.166);ctx.restore();
  if(G.champ>3.55)endGame('海湾冠军');
}
