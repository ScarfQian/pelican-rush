let lockActive=false;
const pedestalL=group(menuCoast),pedestalR=group(menuCoast);
for(const p of [pedestalL,pedestalR]){
  rock(p,0xc4a06c,0,-.51,0,1.99,.781,1.88,1);rock(p,0x74cb53,0,-.134,0,1.642,.652,1.44,1);
  for(let i=0;i<6;i++)rock(p,greens[i%4],sin(i*1.05)*.916,.34,cos(i*1.05)*.956,.58,.49,.76);
  batch(p);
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
function cameraRace(dt){
  view.clearViewOffset();
  const moving=game.v/8, sway=reduced?0:1;
  const steer=game.lean||0, boost=clamp((game.v-8)*.55,-1,1);
  const yawGoal=locked()?-game.aimX*.58:0, pitchGoal=locked()?-game.aimY*.35:0;
  game.yaw=approach(game.yaw,yawGoal,21,dt);game.pitch=approach(game.pitch,pitchGoal,21,dt);
  let F=aspect<1?76:65;
  if(game.chase){
    const h=aspect<1?5.73:5.48, distance=aspect<1?6.55:5.72;
    view.position.set(game.x-.105*steer,h,distance);
    view.rotation.set(-.296+game.pitch*.75,game.yaw*.76-.012*steer,0,'YXZ');
    F+=3;
  }else{
    const bob=sway*(.018*sin(2*pedalPhase)+.008*cos(pedalPhase));
    view.position.set(game.x+.019*steer,2.92+bob,-.544);
    view.rotation.set(-.062+game.pitch+.0018*game.recoil,game.yaw-.009*steer,sway*(-.0068*steer+.0021*sin(pedalPhase)),'YXZ');
  }
  // 飞行时保持地平线稳定，升高相机不会把准星压向已经消失的路面。
  const flight=endless&&G.flying;
  if(flight){
    // 决战时把视野留给上、下两个方向的敌弹，第一人称和跟车视角同速升降。
    F+=aspect<1?3:5;
    if(game.chase)view.position.z+=.45;
  }
  const landing=flight||reduced?0:landingCompression();
  const lift=R.wingActive&&!flight&&!reduced?clamp(G.vy/11,-1,1):0;
  view.position.y+=flight?G.air:G.air*(G.chase?.82:.96)-landing*(G.chase?.09:.145)-(G.saved>.93?.57:0);
  view.rotation.x+=(flight?(G.chase?.118:.025):-.029*G.air+(G.chase?-.023:-.031))+sway*(G.jolt*.042*sin(sim*74)+.015*G.recoil);
  view.rotation.x+=lift*.012-landing*.015;
  if(!flight)view.rotation.y+=yawAt(1)*.51;
  view.rotation.z+=sway*(G.dodge?-.051*G.dodgeDir:G.slip?.071*sin(sim*8):0);
  view.fov=F+sway*(boost*2.46+(G.boosting?6:0)+(G.super?4:0));view.aspect=aspect;view.updateProjectionMatrix();view.updateMatrixWorld(true);
  firstCam.aspect=aspect;firstCam.fov=aspect<1?76:64;firstCam.updateProjectionMatrix();
  const k=clamp(aspect/.995,.448,1);
  const handleBob=flight?.006*sin(sim*7.5):.009*sin(pedalPhase*2);
  hands.position.set((-.026*steer+game.yaw*.39)*k,-.009+handleBob*sway-game.pitch*.19+lift*.026-landing*.047,.016*game.recoil);
  hands.scale.set(k,1,1);
  hands.rotation.z=.026*steer;
  fpBill.scale.x=clamp(aspect,.63,1);fpBill.position.set(.012*sin(pedalPhase)*sway,-.031+game.recoil*.006,0);
  fpBill.rotation.x=-.021-.011*moving+.004*sin(sim*6.32);
  fpGun.position.z=-.805+.087*game.recoil;
  fpGun.rotation.x=.135+game.recoil*.118+(locked()?0:-game.aimY*.275);
  fpGun.rotation.y=.205+(locked()?0:-game.aimX*.42);
  cockpit.updateMatrixWorld(true);
}
function coast(dz,dt,preview){
  if(preview)travel+=dz;
  sky.position.copy(view.position);
  const tick=preview?homeT:sim;
  seaMaterial.uniforms.progress.value=preview?travel*.12:travel;
  seaMaterial.uniforms.clock.value=tick;
  clouds.rotation.y=.008*sin(tick*.16)+.012*tick;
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
      b.position.y=-.709+.057*sin(tick*1.804+j);b.rotation.x=.074*sin(tick+j);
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
const rangeStatic=gulls.map(()=>range(21,36));
