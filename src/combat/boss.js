// 战斗与图鉴分别创建骨架，姿态、命中部位及临时道具互不共享。
function makeOctopus53(){
  const root=new T.Group(),head=group(root,0,4.48,0),tentacles=[],eyes=[];
  const purple=slick(0x733b9d),steel=metal(0x546784);
  egg(head,purple,0,.48,0,3.45,2.895,2.752,36);
  egg(head,0xc159ae,0,-.527,.61,3.16,1.87,2.44,28);
  torus(head,steel,0,.729,0,2.974,.276,'y',40).scale.y=.862;
  cyl(head,steel,0,2.673,0,2.327,.726,1.86,24);
  cyl(head,ink,0,3.257,0,1.589,.49,1.31,24);
  torus(head,flat(0x29e9ff),0,3.37,0,1.357,.09,'y',32);
  cyl(head,gold,0,3.83,0,.145,.778);
  egg(head,red,0,4.322,0,.358,.357,.36);
  for(const s of [-1,1]){
    const eye=group(root,s*1.21,4.672,2.727);
    egg(eye,ink,0,0,0,1.146,1.106,.47);
    torus(eye,steel,0,0,.236,.969,.139);
    const light=egg(eye,flat(0xff4c3a),0,0,.422,.863,.797,.21);
    egg(eye,ink,0,0,.59,.428,.426,.151);
    egg(eye,flat(0xffed85),0,0,.688,.239,.235,.085);
    box(eye,0x2d143d,0,.657,.574,2.174,.355,.376).rotation.z=s*.32;
    // 两颗眼共用生命，追踪鱼雷仍须记住开火时选中的那颗。
    eyes.push({eye,light,iris:group(eye,0,0,.61),get life(){return B.eye},get max(){return B.eyeMax54||70*B.armor}});
    rod(head,steel,[s*2.83,.069,0],[s*3.57,.069,0],.847);
    rod(head,gold,[s*3.57,.069,0],[s*3.67,.069,0],.594);
  }
  rod(head,ink,[0,-1.077,2.62],[0,-1.077,3.281],.687);
  torus(head,alloy,0,-1.077,3.34,.625,.127);batch(head);
  for(let j=0;j<8;j++){
    const s=j%2?1:-1,k=Math.floor(j/2),pieces=[];
    for(let i=0;i<8;i++){
      const r=.584-i*.037,p=group(root);
      egg(p,i%2?0x82409a:0x9b54b8,0,0,0,r,.737,r,12);
      torus(p,steel,0,0,0,r,.093,'y',14,5);
      pieces.push(p);
    }
    const joint=group(root);
    if(j<4){
      egg(joint,ink,0,0,0,1.021,1.019,.77);
      torus(joint,flat(0xff9f20),0,0,.411,.837,.135);
      torus(joint,snow,0,0,.665,.467,.104);
      egg(joint,flat(0xff3522),0,0,.746,.398,.401,.187);
    }
    tentacles.push({s,k,j,pieces,joint,life:8});
  }
  return {root,head,tentacles,eyes,muzzle:group(head,0,-1.077,3.49)};
}
function octopusPose53({head,tentacles,eyes},t,combat){
  head.rotation.z=.054*sin(t*2.51);
  for(const {eye,light} of eyes){
    if(!combat)continue;
    light.material=flat(B.damage>0?0xffffff:B.charge>0?0xff7c14:t<B.opening?0x55ffff:exposed()?0xffee43:0xff4732);
    eye.scale.setScalar(B.charge>0?1.21+.09*sin(13*t):exposed()?1.126:1);
  }
  for(const a of tentacles){
    const {k,s,j,pieces}=a;
    let prev=new V(s*1.72,3.6,-k*.294);
    for(let i=0;i<8;i++){
      const u=(i+1)/8,f=t*1.87+j*1.454;
      let x,y,z;
      if(k<2){
        x=s*(1.64+u*(k?4.22:1.96)+.32*sin(f+u*5));
        y=3.56+(k?1.91:-1.81)*u+.59*sin(6*u+f);
        z=4.18*u;
      }else{
        x=s*(1.74+u*(k===2?7.1:5.51)+1.26*sin(u*5+f));
        y=3.48+u*(k===2?-4.74:2.53)+1.66*sin(u*4+f);z=-2+.95*sin(f+u*5);
      }
      const next=new V(x,y,z),p=pieces[i],diff=next.clone().sub(prev);
      p.visible=a.life>0||i<3;
      p.position.copy(next).lerp(prev,.5);p.scale.y=.74+diff.length()*.477;p.quaternion.setFromUnitVectors(up,diff.normalize());
      prev=next;
    }
    a.joint.position.copy(prev);a.joint.visible=a.life>0;
    a.joint.rotation.y=-prev.x*.043;
  }
}
const boss=group(actors),octopus53=makeOctopus53();
const {tentacles,eyes}=octopus53;
boss.add(octopus53.root);
boss.visible=false;
const inkSplash53=group(actors),inkTag53=group(actors);
egg(inkSplash53,slick(0x382061),0,0,0,.84,.83,.97);
for(let i=0;i<7;i++){
  const a=i*TAU/7;
  egg(inkSplash53,0x71349d,.72*cos(a),.72*sin(a),-.23,.24,.23,.48,10);
}
torus(inkTag53,flat(0xf161ff),0,.12,0,1,.068,'y',24,5);
for(const s of [-1,1])box(inkTag53,flat(0xffcc4f),s,.12,0,.062,.068,4.5);
batch(inkSplash53);batch(inkTag53);
inkSplash53.visible=inkTag53.visible=false;
const B={attacks:0,next:0,eye:70,dead:false,bossWon:false,phase:0,charge:0,titan:null};

function bossModel(id){
  const key=typeof id==='number'?CONFIG.bosses[id]?.id:id;
  if(key!=='octopus')return titans53.model(key);
  const exhibit=makeOctopus53();
  octopusPose53(exhibit,.45,false);
  return exhibit.root;
}
function resetBoss(){
  if(B.titan)B.titan.free();
  bossStorm54.unmount();
  if(G.flying){G.air=G.vy=G.flightLift=0;G.flying=G.gliding=G.glided=false}
  inkSplash53.visible=inkTag53.visible=false;
  G.bossWon=false;
  boss.visible=false;boss.position.set(0,0,0);boss.rotation.set(0,0,0);
  octopus53.root.visible=true;
  Object.assign(B,{id:'octopus',titan:null,cycle:1,armor:1,next:2.6,attacks:0,eye:70,dead:false,
    bossWon:false,phase:0,charge:0,stagger:0,opening:0,ice:0,damage:0,chillUntil:0,ink:null,
    eyeMax54:0,family54:'',band54:1,breakAt58:-1});
  octopus53.root.rotation.set(0,0,0);
  octopus53.head.rotation.y=0;
  octopus53.root.scale.setScalar(1);
  for(const eye of eyes)eye.chillUntil=0;
  for(const a of tentacles){a.life=8;a.joint.visible=true;a.chillUntil=0}
}
function startBoss(){
  // 隐藏战可能紧跟地图首领。两次开战之间也需清掉已排队的连击。
  if(B.titan||boss.visible||B.dead)resetBoss();
  const spec=endless?(CONFIG.bosses.find(b=>b.id===G.secret)||CONFIG.bosses[G.map]):null;
  B.id=spec?.id||'octopus';
  counterBoss59();
  B.cycle=endless?world54():1;
  B.band54=endless?band54():1;
  // tune54 已含圈次及周目系数。冒险的机械章鱼仍沿用其原有的赛程压力。
  B.armor=endless?tune54().boss:1+.22*G.pressure;
  B.breakAt58=-1;
  B.lapTempo=0;
  B.phase=0;B.bossWon=G.bossWon=B.dead=false;
  boss.visible=true;G.event=null;musicNext=0;sound('go');
  octopus53.root.visible=B.id==='octopus';
  if(endless){
    B.titan=titans53.create(spec);
    bossStorm54.mount(spec,B.titan.status());
    return;
  }
  B.eye=70*B.armor;B.next=2.7;
  for(const a of tentacles)a.max=a.life=8*B.armor;
  octopusPose53(octopus53,0,true);
  boss.position.set(G.x*.36,0,-31.5);
  warn('深海之王 · 击破四处关节',2.6,true,'anchor');
}
function bossTargets53(arr){
  if(!boss.visible||B.dead)return;
  if(B.titan){B.titan.targets(arr);return}
  for(const a of tentacles)if(a.j<4&&a.life>0)arr.push({type:'boss',part:a,p:a.joint.localToWorld(new V(0,0,.48)),r:1.14});
  if(exposed()||B.eye>28*B.armor){
    for(const e of eyes)arr.push({type:'boss',part:e,p:e.iris.getWorldPosition(new V()),r:1.09*e.eye.scale.x});
  }
}
function bossHud53(){
  if(B.titan){
    if(!B.dead)bossStorm54.draw(B.titan.status());
    return;
  }
  const parts=tentacles.slice(0,4),num=parts.filter(a=>a.life>0).length;
  $('bossName').textContent=num?'机械章鱼 · 关节 × '+num:B.charge>0?'打断怒潮 '+Math.floor(100*B.stagger/(6*B.armor))+'% · '+B.charge.toFixed(1)+'s':B.phase<B.opening?'双眼易伤 · '+(B.opening-B.phase).toFixed(1)+'s':'攻击双眼';
  $('bossLife').style.width=clamp((B.eye+parts.reduce((r,a)=>r+a.life,0))*100/(102*B.armor),0,100)+'%';
}
// 反馈只作用于首领血条与命中点。镜头、瞄准和碰撞位置保持稳定，周赛也使用这组反馈。
function bossBreak58(at,heavy){
  impact57('interrupt',at||null);
  B.breakAt58=sim;
  if(heavy)note(134,49,.16,.068,'triangle');
}
function exposed(){return B.titan?B.titan.exposed():tentacles.slice(0,4).every(a=>a.life<=0)}
function chargeTide(){
  B.ink=null;inkSplash53.visible=inkTag53.visible=false;
  B.charge=2.2-.32*G.pressure-.5*B.lapTempo;
  B.stagger=0;
  warn('怒潮蓄力 · 连击双眼打断',B.charge,true,'crosshair');
}
function tideStep(dt){
  if(B.charge<=0){
    if(B.phase>=B.next&&!raidRecovering())chargeTide();
    return;
  }
  B.charge=Math.max(0,B.charge-dt);
  if(B.charge>0)return;
  if(!raidRecovering()){
    // 两侧交叉射击，锁定后不再追踪。两弹之间保留中央通道。
    const x=clamp(G.x,-2.3,2.3);
    for(const e of eyes)titans53.launchBall(e.iris,x-Math.sign(e.eye.position.x)*1.6,1.92-.22*G.pressure);
    titans53.launchBall(octopus53.muzzle,x,2.9-.22*G.pressure);
    warn('怒潮交叉弹 · 拦截或向外闪',2.35,true,'waves');
  }
  B.next=B.phase+3.95-.45*G.pressure-B.lapTempo;
}
function inkStep53(){
  const shot=B.ink;
  if(!shot)return;
  const u=clamp((B.phase-shot.start)/1.62,0,1);
  const d=1.08+(shot.d-1.08)*(1-u);
  inkSplash53.position.set(deltaX(d)+mix(shot.from,shot.x,u),
    levelY(d)+mix(shot.y,1.41,u)+1.38*sin(u*PI),-d);
  inkSplash53.rotation.z=7*u;
  inkTag53.position.set(deltaX(3)+shot.x,levelY(3),-3);
  inkTag53.rotation.y=yawAt(3);
  inkTag53.scale.x=shot.r;
  if(u<1)return;
  if(abs(G.x-shot.x)<shot.r&&G.air<1.55&&hurt(1,'章鱼墨弹')&&G.state==='race'){
    G.inked=shot.weak?1.1:2.29;
    say('墨汁遮挡 · 横闪清除',1.41);
  }
  inkSplash53.visible=inkTag53.visible=false;B.ink=null;
}
function bossStep(dt){
  if(B.dead||!boss.visible)return;
  // 永冻核心延缓首领动作，已发射的水弹仍使用各自的冰冻时间。
  const elapsed=dt;
  if(B.ice>0)dt*=.55;
  B.phase+=dt;B.ice=Math.max(0,B.ice-elapsed);B.damage=Math.max(0,B.damage-elapsed);
  const t=B.phase;
  if(B.titan){
    B.titan.step(dt);
    if(G.state==='race'&&!B.dead)bossLoot53();
    return;
  }
  boss.position.set(G.x*.36+1.48*sin(t*.621),.31*sin(t*2.13),-18.5-13*(1-ease(t/2.1)));
  octopusPose53(octopus53,t,true);
  inkStep53();
  if(G.state!=='race')return;
  if(exposed())tideStep(dt);
  else if(t>=B.next&&!raidRecovering()){
    const attack=B.attacks++%4,weak=tentacles[attack].life<=0;
    const pause=Math.max(attack===2?2.95:2.58,(weak?3.92:3.35)-.62*G.pressure-B.lapTempo);
    B.next=t+pause;
    if(attack===0){
      warn('触手重击 · 离开红区',1.43,true);
      const x=clamp(G.x,-3.8,3.8);
      spawn('slap',x,17,{countdown:2});
      if(!weak)spawn('slap',x>0?x-3.5:x+3.5,17,{countdown:2});
    }else if(attack===1){
      const p=octopus53.muzzle.getWorldPosition(new V()),d=-p.z;
      B.ink={start:t,x:clamp(G.x,-3.86,3.86),from:p.x-deltaX(d),y:p.y-levelY(d),d,r:weak?1.14:1.67,weak};
      inkSplash53.visible=inkTag53.visible=true;inkStep53();
      warn('墨汁锁道 · 跳起或横移',1.62,true);
    }else if(attack===2){
      warn('水球轰炸 · 开火拦截',1.46,true);
      for(let j=0;j<(weak?1:3);j++)titans53.launchBall(octopus53.muzzle,G.x+(j===1?2.32:j===2?-2.32:0),2.08+.29*j);
    }else{
      warn('巨浪冲击 · 起跳',1.52,true,'waves');
      const dv=weak?1.05:4.55;
      spawn('wave',0,Math.max(27,(G.v+dv*(endless?1+.36*G.pressure:1))*1.55+3),{dv});
    }
    // 后续周目在重击后追射，弹道锁定后不再转向。
    if(!weak&&B.cycle>=2&&(attack===0||attack===1&&B.cycle>=3)){
      titans53.launchBall(octopus53.muzzle,clamp(G.x,-3.5,3.5),2.5);
    }
  }
  bossLoot53();
}
function bossLoot53(){
  if(G.elapsed>G.bossDrop){
    loot(pick(['boost','heart','core','star','shield','bolt']),pick([-2.67,0,2.67]),23,G.flying?G.air+1.2:1.15);G.bossDrop=G.elapsed+6.22;
  }
}
function strikeBoss(q,damage){
  if(B.dead||!boss.visible||q.part&&q.part.life<=0)return;
  if(B.titan){
    B.damage=.116;
    B.titan.hit(q,damage);
    if(B.eye<=0)defeatBoss53();
    return;
  }
  const a=q.part;B.damage=.116;
  if(a&&!a.iris){
    a.life=Math.max(0,a.life-damage);
    if(!a.life){
      burst(q.p.x,q.p.y,q.p.z,2.42,0xffca25);combo();points(500,true);gain(8);sound('gold');
      if(exposed()){
        // 破甲清掉上个招式的残留，给第一次打断留出完整窗口。
        G.inked=0;
        for(const h of hazards)if(['slap','wave','ball'].includes(h.kind))h.live=false;
        say('装甲解除 · 攻击双眼！',2.19);
        chargeTide();
      }else say(['触手重击减弱','墨汁持续时间缩短','水球数量减少','巨浪减速'][a.j],2.19);
    }
  }else{
    const scale=B.phase<B.opening?2.15:exposed()?1.55:.34;
    B.eye=Math.max(exposed()?0:28*B.armor,B.eye-damage*scale);
    if(B.charge>0&&B.eye>0){
      B.stagger+=damage;
      if(B.stagger>=6*B.armor){
        B.charge=0;B.opening=B.phase+2.4;B.next=B.opening+.6;
        bossBreak58(q.p,true);
        warn('怒潮打断 · 双眼易伤',2.4,false,'crosshair');
        burst(q.p.x,q.p.y,q.p.z,2.8,0x55ffff);sound('gold');
      }
    }
  }
  if(B.eye<=0&&exposed())defeatBoss53();
}
function defeatBoss53(){
  if(B.dead)return;
  invalidateTargets57();
  B.dead=B.bossWon=G.bossWon=true;
  if(B.titan){B.titan.free();bossStorm54.finish()}
  inkSplash53.visible=inkTag53.visible=false;B.ink=null;
  for(const h of hazards)if(h.titanShot||h.titanCrew||h.kind==='slap'||h.kind==='wave')h.live=false;
  boss.visible=false;points(5000);
  if(endless){
    burst(boss.position.x,boss.position.y+3.6,boss.position.z,6,0xffc93f);
    splash(boss.position.clone().add(new V(0,4,0)),true);
  }else{sound('finish');victory()}
}
function victory(){
  release();G.state='victory';G.champ=0;G.air=G.vy=G.flash=G.inked=G.slip=G.saved=0;
  G.super=G.dodge=G.gliding=G.boosting=G.trick=G.brake=G.dizzy=G.touchBoost=0;
  G.chase=true;G.faceWin=true;champion=true;G.x=0;gameCoast.visible=true;
  $('tools').hidden=$('hud').hidden=true;bike.visible=groundShadow.visible=true;actors.visible=false;renderer.shadowMap.enabled=!lowGraphics;
  for(let i=0;i<144;i++)fireworks.push({x:rand(),y:range(-1,0),v:range(.25,.53),size:range(3,9),angle:range(0,TAU),color:pick(['#ffcc22','#ee525d','#6cfcff','#fff7db','#ff87cc'])});
}
