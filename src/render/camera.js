let lockActive=false;
const pedestalL=makePedestal57(),pedestalR=makePedestal57();
function makePedestal57(){
  const p=group(menuCoast);
  rock(p,0xc4a06c,0,-.51,0,1.99,.781,1.88,1);rock(p,0x74cb53,0,-.134,0,1.642,.652,1.44,1);
  for(let i=0;i<6;i++)rock(p,greens[i%4],sin(i*1.05)*.916,.34,cos(i*1.05)*.956,.58,.49,.76);
  batch(p);return p;
}
// 开场和比赛共享同一辆车。相机的视锥偏移给横屏的左侧标题、竖屏的上方标题留出位置。
function previewCamera(){
  const portrait=aspect<1;
  const a=1.98+.034*sin(homeT*.348);
  const dist=6.93, lift=portrait?.76:.66, midY=1.744;
  const height=portrait?Math.max(9.31,4.97/aspect):Math.max(4.64,7.94/aspect);
  const f=Math.hypot(dist,lift)/height;
  const cx=portrait?.494:Math.min(.72,.675+.018*Math.max(0,aspect-1.2));
  const cy=portrait?.557:.494;
  view.position.set(sin(a)*dist,midY+lift,cos(a)*dist);
  view.up.set(0,1,0);view.lookAt(0,midY,0);
  view.fov=2*Math.atan(.5/f)*180/PI;
  view.setViewOffset(W,H,(.5-cx)*W,(.5-cy)*H,W,H);
  function place(o,u,d){
    const lateral=(u-cx)*d*aspect/f;
    o.position.x=view.position.x-sin(a)*d+cos(a)*lateral;
    o.position.z=view.position.z-cos(a)*d-sin(a)*lateral;
  }
  place(beacon,portrait?.121:.48,portrait?25.7:35.6);
  beacon.scale.setScalar(portrait?.836:1.04);
  place(menuPalmL,portrait?-.052:-.026,18.85);
  place(menuPalmR,portrait?.977:1.015,13.96);
  if(!portrait&&aspect>1.95)place(menuPalmR,.968,13.96);
  menuPalmR.scale.setScalar((portrait?1.52:1.14)*(1+.012*cos(homeT)));
  menuPalmL.scale.setScalar(portrait?1.44:1.365);
  pedestalL.position.copy(menuPalmL.position);pedestalR.position.copy(menuPalmR.position);
  place(yacht,portrait?.839:.568,24.9);
  yacht.position.y=-.696+.046*sin(homeT*1.32);
  yacht.rotation.x=.04*cos(homeT*1.2);
}
// 官网封面使用海湾本身的灯塔、白帆和近岸椰树。相机慢移，地标保持在各自的世界坐标上。
function bayAerial57(t,ratio){
  const portrait=ratio<1;
  const a=1.98+.061*sin(t*.111),r=portrait?33:28;
  view.clearViewOffset();
  view.fov=portrait?61:48;view.aspect=ratio;
  view.position.set(-20+r*sin(a),10.6+.42*cos(t*.156),11+r*cos(a));
  view.up.set(0,1,0);view.lookAt(-20,1.33,11);view.updateProjectionMatrix();
  beacon.position.set(-26,0,portrait?14:19);beacon.scale.setScalar(1.2);
  yacht.position.set(-16+1.15*sin(t*.12),-.696+.063*sin(t*1.37),7+2.55*cos(t*.115));
  yacht.rotation.x=.059*cos(t*1.32);
  for(let i=0;i<gulls.length;i++){
    const gull=gulls[i],a=t*.16+i*2.51;
    gull.position.set(-24+9*cos(a),4.61+1.24*sin(a*2.2),10+12*sin(a));
    gull.rotation.y=-a;
    gull.children[0].rotation.z=.32*sin(4*t+i);gull.children[1].rotation.z=-gull.children[0].rotation.z;
  }
}
// 展厅沿用首页的海岸机位。按可见区域的宽、高分别约束取景，避免窄屏裁掉翼尖或车轮。
function garageCamera(first,tall){
  const portrait=aspect<1,w=portrait?1:.53,h=portrait?.41:1;
  const dx=(w-1)*W/2,dy=(1-h)*H/2;
  if(first){
    // 从车把后上方俯看，保留两翼原有的比例。span 是单位视距处的完整画面高度。
    const span=Math.max(1.46/(w*aspect),.83/h);
    firstCam.position.set(0,-.055,.55);
    firstCam.rotation.set(-.295,0,0);
    firstCam.fov=2*Math.atan(span/2)*180/PI;
    firstCam.setViewOffset(W,H,dx,dy,W,H);
  }else{
    const mid=tall?2.06:1.9,p=view.position;
    const distance=Math.hypot(p.x,p.y-mid,p.z);
    const height=Math.max(5.28/(w*aspect),(2*mid+1.12)/h);
    view.lookAt(0,mid,0);
    view.fov=2*Math.atan(height/(2*distance))*180/PI;
  }
  view.setViewOffset(W,H,dx,dy,W,H);
}
function restoreGarageCamera(){
  firstCam.position.set(0,0,0);firstCam.rotation.set(0,0,0);
  firstCam.aspect=aspect;firstCam.fov=aspect<1?76:64;
  firstCam.clearViewOffset();
  if(G.state==='home')previewCamera();
  else view.clearViewOffset();
}
// 由实测车速变化决定骑手前倾量。暂停和重绘不再积分，重开时直接对齐初始车速。
let lastSpeed59=8,accel59=0;
function plunger59(f){
  if(f<=0||f>=1)return 0;
  const k=sin(PI*f);return k*k;
}
function cameraRace(dt){
  view.clearViewOffset();
  const ride=rideFeel58;
  const moving=game.v/8,motion=reduced?0:1,sway=reduced?0:shakeFactor59();
  const fast=ease((game.v-9)/9),boost=clamp((game.v-8)*.46,-1,1);
  if(sim<=dt||reduced||dt===0&&G.state==='race'){lastSpeed59=G.v;accel59=0}
  else if(dt>0){
    const drive=clamp((G.v-lastSpeed59)/(dt*22),-1,1);
    accel59=approach(accel59,drive,12,dt);lastSpeed59=G.v;
  }
  const yawGoal=locked()?-game.aimX*.58:0, pitchGoal=locked()?-game.aimY*.35:0;
  game.yaw=approach(game.yaw,yawGoal,21,dt);game.pitch=approach(game.pitch,pitchGoal,21,dt);
  let F=aspect<1?76:65;
  if(game.chase){
    // 给头盔和展翼留出下半屏，侧倾时镜头不横跨准星。
    const h=aspect<1?6.42:6.09, distance=aspect<1?6.55:5.82;
    view.position.set(game.x-.86*ride.bend*sway,h,distance);
    view.rotation.set(-.265+game.pitch*.75,game.yaw*.76,0,'YXZ');
    F+=3;
  }else{
    const bob=sway*(.018*sin(2*pedalPhase)+.008*cos(pedalPhase));
    view.position.set(game.x+.28*ride.bend*sway,2.92+bob,-.544);
    view.rotation.set(-.062+game.pitch,game.yaw,0,'YXZ');
  }
  // 飞行时保持地平线稳定，升高相机不会把准星压向已经消失的路面。
  const flight=endless&&G.flying;
  if(flight){
    // 决战时把视野留给上、下两个方向的敌弹，第一人称和跟车视角同速升降。
    F+=aspect<1?3:5;
    if(game.chase)view.position.z+=.45;
  }
  const landing=ride.land;
  const lift=!flight&&!reduced&&G.air>0?clamp(G.vy/11,-1,1):0;
  const brake57=ride.brake,kick57=ride.kick;
  view.position.y+=G.air*(flight?1:.96)-sway*ride.load*(G.chase?.37:.56)-(G.saved>.93?.57:0);
  view.position.z+=sway*kick57*(G.chase?.046:.021);
  view.rotation.x+=flight?(G.chase?.118:.025):G.chase?-.023-.008*G.air:-.031-.029*G.air;
  if(!flight)view.rotation.y+=yawAt(1)*.51;
  // 赛道朝向与玩家瞄准是基准姿态。额外转角按三轴合向量限幅，避免着陆、受击和连射叠加。
  if(sway>0){
    const degree=PI/180;
    const steady=G.fire||G.charging||locked()||sim-G.fireAt58<.16;
    const pitch57=kick57*.0034+ride.shock*.006+lift*.005-landing*.006-brake57*.003;
    const yaw57=-ride.steer*.016+ride.side*.003;
    const roll57=-.034*ride.bend+(G.chase?0:.0016*sin(pedalPhase))+(G.dodge?-.009*G.dodgeDir:G.slip?.011*sin(sim*8):0);
    const norm=Math.hypot(pitch57,yaw57,roll57),cap=(steady?.34:.87)*degree;
    const factor=sway*(norm>cap?cap/norm:1);
    view.rotation.x+=pitch57*factor;view.rotation.y+=yaw57*factor;view.rotation.z+=roll57*factor;
    const age=sim-(G.eliteStart57??-100);
    if(!steady&&age>=0&&age<.2)F+=sway*.85*ease(age<.04?age/.04:(.2-age)/.16);
  }
  // 视野随实际车速打开，点按氮气不会让视角瞬间跳变。低血呼吸与后坐的第二拍只作用于模型。
  view.fov=F+sway*(boost*1.47+3.2*fast);view.aspect=aspect;view.updateProjectionMatrix();view.updateMatrixWorld(true);
  const low=G.hp>0&&G.hp<=Math.max(1,Math.floor(G.maxHp*.3));
  const breath=low&&!reduced?.51+.39*sin(sim*5.48)+.10*sin(sim*10.96-.55):0;
  const thrust=motion*(.64*fast+.56*accel59);
  const splashAt=Math.max(G.heavyAt58,G.volleyAt58);
  const perfect=!!muzzle57?.perfect&&muzzle57.at===splashAt;
  const returnStroke=motion*((perfect?.29:.23)*plunger59((sim-splashAt-.063)/.166)+.14*plunger59((sim-G.volleyAt58-.167)/.127));
  const kick=clamp(kick57-returnStroke,-.31,1.19);
  if(game.chase){
    followRider59(breath,thrust,ride.side,kick);
    return;
  }
  firstCam.aspect=aspect;firstCam.fov=aspect<1?76:64;firstCam.updateProjectionMatrix();
  const k=clamp(aspect/.995,.448,1);
  // 前轮随起跳抬起，越过顶点后俯下。落地的压缩量和回弹读自真实触地速度。
  const nose=lift*(G.gliding?.32:1);
  const brace=.15*thrust+.18*landing+.14*brake57-.13*nose-.09*ride.shock;
  const hold=reduced||!G.charging?0:ease(G.charge);
  const stroke57=flight?0:sway*sin(pedalPhase)*clamp(moving,.3,1.42);
  const handleBob=flight?.006*sin(sim*7.5):.008*sin(pedalPhase*2)+.003*sin(pedalPhase*4+.32);
  gripPose59(brace,ride.bend,breath,kick,ride.side);
  hands.position.set((-.39*ride.bend+game.yaw*.32+.011*stroke57+.021*ride.side)*k,
    -.031+handleBob*sway-game.pitch*.15+nose*.021-.42*ride.load+.006*kick-.011*thrust-.009*breath,
    .019*kick+.023*nose-.017*landing-.018*brake57-.023*thrust);
  hands.scale.set(k,1,1);
  hands.rotation.set(.033*nose-.041*brake57-.036*landing+.022*ride.shock,-ride.steer*.64-.007*stroke57,
    .48*ride.bend+.014*stroke57-.034*ride.side);
  fpBill.scale.x=clamp(aspect,.63,1);
  fpBill.position.set(.012*stroke57-.021*ride.side,-.043+kick*.006-.11*ride.load-.016*breath-.011*ride.shock,-.009*thrust);
  fpBill.rotation.set(-.021+sway*(-.011*moving+.004*sin(sim*6.32))-.019*breath-.013*landing,
    -.075*ride.bend,.039*ride.side);
  // 枪身后退，握把随后卸力。压弯与后坐重合时把水炮留在屏幕右下，给弱点与红区让位。
  const tilt=Math.max(0,hands.rotation.z);
  fpGun.position.set(.315+.01*kick,-.303-.32*tilt-.025*Math.max(nose,0)-.006*hold,
    -.805+.114*kick-.028*hold);
  fpGun.rotation.set(.112+kick*.075+(locked()?0:-game.aimY*.213),
    .205+(locked()?0:-game.aimX*.42),.038-.024*kick);
  barrelDrops59(sim-splashAt,reduced||G.damage>0?0:graphics57.sceneryQuality(),perfect?1:splashAt===G.volleyAt58?2:0);
  cockpit.updateMatrixWorld(true);
}
function coastalSky57(tick,meters){
  sky.position.copy(view.position);
  seaMaterial.uniforms.progress.value=meters;
  seaMaterial.uniforms.clock.value=tick;
  clouds.rotation.y=.008*sin(tick*.16)+.012*tick;
}
function coast(dz,dt,preview){
  if(preview)travel+=dz;
  const tick=preview?homeT:sim;
  coastalSky57(tick,preview?travel*.12:travel);
  if(!preview&&!bayBackdrop.visible)return;
  if(preview){
    stripes.position.z=rails.position.z=menuStripe.position.z=travel%4;
    roadTex.offset.y=-(travel%11.2)/11.2;
  }
  if(!preview){
    arch.position.z=13-((51-travel)%80+80)%80;
    seaBeacon.position.z=34-((94-.495*travel)%157+157)%157;
    for(let j=0;j<boats.length;j++){
      const b=boats[j];b.position.z=22-((27+j*28-travel*.736)%168+168)%168;
      const rig=b.userData,wind=reduced?0:sin(tick*.57+1.73*j);
      b.position.x=rig.mooring59+wind*(.82+.49*G.weather);
      b.position.y=-.709+.057*sin(tick*1.804+j);
      b.rotation.x=reduced?0:.074*sin(tick+j);
      b.rotation.y=rig.heading59+.13*wind;
      b.rotation.z=.045*wind;
      rig.sail59.rotation.y=.31*wind;
    }
  }
  for(let j=0;j<gulls.length;j++){
    const g=gulls[j],q=j*2.487+.17*tick;
    if(preview){
      const a=1.98,d=rangeStatic[j];
      const fraction=.76+.21*sin(j*1.794+tick*.057);
      const f=1/(2*Math.tan(view.fov*PI/360));
      const lateral=(fraction-(aspect<1?.494:.68))*d*aspect/f;
      g.position.set(view.position.x-sin(a)*d+cos(a)*lateral,4.55+1.78*cos(j*1.8)+.447*sin(q),view.position.z-cos(a)*d-sin(a)*lateral);
      g.rotation.y=a;
    }else{
      g.position.set(-8+12*cos(q),6.5+2.5*sin(q*1.614),-38-3.2*j+6*sin(q));
      g.rotation.y=.5*cos(q);
    }
    g.children[0].rotation.z=.38*sin(4*tick+j);g.children[1].rotation.z=-.38*sin(4*tick+j);
  }
}
const rangeStatic=gulls.map(()=>21+15*fxRandom58());
