const jumpRules=CONFIG.progression.jump;
const liftOff55=.01,wingGuard55=.15,landingBuffer55=Math.min(.1,jumpRules.rearmSeconds);
function resetAir(){
  G.wind59=false;G.gliding=G.glided=G.glideArmed=G.trick=G.clearedJump=false;
  G.glideLeft=G.spin=G.vy=G.jumpQueue=0;
  G.jumpStart55=-1;
  G.grounded=true;R.wingActive=false;R.air=0;
}
function glideLimit55(){return endless&&G.map===7?jumpRules.skyGlideLimit:jumpRules.glideLimit}
function glideCap55(){return jumpRules.glideSpeed*(1+boostOf('glide')/100)}
// 以 airborneStep 相同的上升、下降重力分段计算。在最高点之前展翼只预约滑翔。
function rideHeight55(y,vy,t,glide=false){
  if(t<=0)return y;
  if(vy>0){
    const up=Math.min(t,vy/jumpRules.riseGravity);
    y+=up*(vy-.5*jumpRules.riseGravity*up);
    t-=up;vy=Math.max(0,vy-jumpRules.riseGravity*up);
  }
  if(t>0&&glide){
    const duration=Math.min(t,glideLimit55()),cap=glideCap55();
    vy=Math.max(vy,-1.15);
    const braking=Math.min(duration,Math.max(0,(vy+cap)/10));
    y+=braking*(vy-5*braking)-(duration-braking)*cap;
    vy=Math.max(-cap,vy-10*duration);t-=duration;
  }
  return y+t*(vy-.5*jumpRules.fallGravity*t);
}
// 对齐 actorStep 的前轮接触线。锁定的敌人还有动作时钟，弹体使用命中时刻和落点。
function rideContact55(h,horizon){
  const k=h.kind,bolt=h.bolt53||k==='ball';
  if(!h.live||h.passed||h.lead||h.escape||k==='portal'||k==='ramp')return;
  if(h.raid&&!bolt&&(!h.move?.action||!h.locked&&k!=='bird'&&k!=='shark'))return;
  if(((h.raid||bolt)&&h.ice>0)||(bolt&&h.age<h.track))return;
  const ratio=h.ice>0?0:speedRatio(h),speed=Math.max(.1,G.v+h.dv*ratio);
  const front=k==='van'?2.75:k==='gap'?1.14:h.move?.blast?1.44:.96;
  let eta=k==='slap'?h.countdown+.1:bolt?(h.duration-h.age)/ratio:(h.d-front)/speed;
  if(h.locked&&h.hold54)eta=Math.max(eta,(h.hold54-h.age+h.lockAt54)/ratio);
  const exit=k==='gap'?(h.d+1.45)/speed:eta;
  if(exit<0||eta>=horizon)return;
  eta=Math.max(0,eta);
  const age=h.age+eta*ratio;
  let x=bolt||h.locked?(h.toX??h.x):h.x+h.dx*eta*ratio;
  let top=h.height+h.y;
  if(k==='gap')top=.25;
  else if(k==='bird')top=1.5;
  else if(k==='ball')top=1.45;
  else if(h.bolt53)top=h.height+boltTypes53[h.bolt53].y;
  else if(k==='van')x=clamp(h.x0+.89*sin(age*1.4),-3.28,3.28);
  else if(k==='drop')top=h.height+Math.max(0,h.fall-4.9*age*age);
  else if(k==='tire'){
    const angle=-age*h.dx*1.45;
    x+=.76*sin(angle);top=h.height+.756*(1-cos(angle));
  }
  if(k!=='gap'&&abs(G.x-x)>=h.w+impactRules.riderRadius)return;
  return {h,x,top,eta,exit};
}
function evadeCue55({h,x,eta},tooHigh=false){
  // 断桥、巨浪和广告牌强制判碰，横闪的免伤不能挡住它们。
  const full=h.kind==='wave'||h.kind==='gap';
  const dash=!full&&h.kind!=='sign'&&G.dodgeCD<=eta;
  if(dash&&!G.dodgeCD&&eta<=.26)return '横闪避开';
  if(!full&&!G.frozen54){
    // 沿用 moveRider 的横移速度与转向响应。车已贴边或路面分叉时，只考虑能到达的位置。
    const limit=widthAt(0)-.69,inner=split(0)+.35;
    const left=G.lockedLane===1?inner:-limit,right=G.lockedLane===-1?-inner:limit;
    const response=G.slip?4:G.weather>.47?4.8:10.4;
    const momentum=(1-Math.exp(-response*eta))/response;
    const center=G.x+G.dx*momentum;
    const travel=(G.claw?.17:1)*(3.94+G.v*.22)*(1+boostOf('tire')/100)*(eta-momentum);
    const clearance=Math.max(x-clamp(center-travel,left,right),clamp(center+travel,left,right)-x);
    if(clearance>h.w+impactRules.riderRadius){
      return impactCost(h)>1?'重击 · 换道':'立即换道';
    }
  }
  if(dash)return '准备横闪';
  if(G.energy>=100)return '立即变身';
  if(h.hp>0&&G.wait<=eta*G.cadence)return '射击拦截';
  if(G.shield)return '护盾抵挡';
  return tooHigh?'高度超出跳程':'已错过起跳';
}
function nearLanding55(){
  return !G.gliding&&G.vy<0&&G.air<.65&&rideHeight55(G.air,G.vy,landingBuffer55)<=0;
}
function rideCue(){
  if(G.state!=='race'||G.flying||G.saved||G.super||G.inv||G.dodge)return '';
  const airborne=!G.grounded||G.air>0;
  if(airborne&&(!R.wingActive||G.trick||G.gliding||G.glideArmed||G.glided||sim-G.jumpStart55<wingGuard55))return '';
  let next=null;
  for(const h of hazards){
    const contact=rideContact55(h,next?.eta??.9);
    if(contact)next=contact;
  }
  if(!next)return '';
  const {h,eta,exit,top}=next;
  if(G.ifr>exit)return '';
  if(h.kind==='sign')return !airborne?'贴地通过':rideHeight55(G.air,G.vy,eta)>.29?evadeCue55(next):'';
  if(G.frozen54)return !G.dodgeCD?'横闪解冻':evadeCue55(next);
  const height=top+.035;
  if(airborne){
    if(h.kind==='gap'&&rideHeight55(G.air,G.vy,eta)<height&&rideHeight55(G.air,G.vy,eta,true)<height)return evadeCue55(next);
    if(rideHeight55(G.air,G.vy,exit)>=height)return '';
    if(!nearLanding55()&&rideHeight55(G.air,G.vy,exit,true)>=height)return '再按展翼';
    return eta<.28?evadeCue55(next):'';
  }
  const wait=Math.max(0,G.land-(jumpRules.landingSeconds-jumpRules.rearmSeconds));
  const t=eta-wait,v=jumpRules.launchSpeed,peak=v/jumpRules.riseGravity;
  if(height>rideHeight55(liftOff55,v,peak))return evadeCue55(next,true);
  if(rideHeight55(liftOff55,v,t)<height)return t>peak?'准备起跳':evadeCue55(next);
  // 断桥要求进出两端都高于水面。低速时留到更靠近桥头起跳，并在空中提示展翼。
  if(h.kind==='gap'&&rideHeight55(liftOff55,v,exit-wait)<height){
    if(t>.3)return '准备起跳';
    if(rideHeight55(liftOff55,v,exit-wait,true)<height)return G.energy>=100?'立即变身':'加速起跳';
  }
  return G.jumpQueue?'已预备起跳':'现在起跳';
}
function openWings(){
  G.glideArmed=false;G.glided=G.gliding=true;
  G.glideLeft=glideLimit55();useMove59(7);
  G.vy=Math.max(G.vy,-1.15);sound('wing');
}
function jump(power=0){
  if(G.state!=='race'||G.saved||G.frozen54)return;
  if(G.flying){G.flightLift=.4;return}
  if(G.super)return;
  if(!power){
    if(!G.grounded||G.air>0){
      if(!R.wingActive||sim-G.jumpStart55<wingGuard55)return;
      // 滑翔时再次按键只收翼。临地的短按只预留一次起跳，不在空中增加高度。
      if(G.gliding){G.gliding=false;G.glideLeft=0;return}
      if(nearLanding55()){G.jumpQueue=landingBuffer55+.075;return}
      if(G.trick)return;
      if(G.glided||G.glideArmed)return;
      if(G.vy>0)G.glideArmed=true;
      else openWings();
      return;
    }
    if(G.land>jumpRules.landingSeconds-jumpRules.rearmSeconds){
      G.jumpQueue=jumpRules.rearmSeconds+.075;return;
    }
  }
  resetAir();
  R.wingActive=true;G.grounded=false;
  G.land=G.skid=G.claw=G.brake=0;
  G.jumpStart55=sim;
  G.air=Math.max(G.air,liftOff55);G.vy=power||jumpRules.launchSpeed;
  G.jumpWounds=G.wounds;
  if(power){
    const peak=G.air+power*power/(2*jumpRules.riseGravity);
    G.trick=true;G.spinTotal=power/jumpRules.riseGravity+Math.sqrt(2*peak/jumpRules.fallGravity);
    pop('跳台空翻','#fcf975',.36);
  }
  sound('jump');
}
function touchDown(){
  const speed=abs(G.vy),trick=G.trick,clean=G.jumpWounds===G.wounds;
  const cleared=G.clearedJump&&clean;
  const queued55=G.jumpQueue>0;
  G.air=0;
  if(R.wingActive)landAbilities();
  if(G.wind59&&!G.secret&&G.stage!==3)useMove59(7,null,true);
  if(clean&&(trick||cleared))G.steps59++;
  if(trick||cleared){
    G.tailwind=trick?1.58:.72;gain(trick?14:6);combo();const bonus=points(trick?550:150,true);
    if(trick)pop('空翻落地！','#ffea66',.38);
    else impactNote('越障成功  +'+bonus,'clear',.78);
  }
  if(trick){
    G.flips++;
    if(relicPower53('totem'))forwardPulse(relicPower53('totem'),350,0x88ff62,false);
    burst(G.x,.19,0,6.33,0x6ffbff);blast(new V(G.x,.56,0),6.33,5);
  }
  resetAir();
  // 只有真实落地把预输入带到原有的落地恢复期。救援、换圈和变身仍由 resetAir 清空。
  if(queued55)G.jumpQueue=jumpRules.rearmSeconds+.075;
  G.land=jumpRules.landingSeconds;G.landForce=clamp(speed/12,.3,1.24);
  note(132,48,.085,.046*G.landForce,'triangle');
  note(245,81,.057,.022*G.landForce,'sine',.045);
}
// 把跨过最高点的时间步拆开积分，落地高度和起跳时间不依赖屏幕刷新率。
function airborneStep(dt){
  if(G.trick)G.spin+=dt;
  let left=dt;
  if(G.vy>0){
    const up=Math.min(left,G.vy/jumpRules.riseGravity);
    G.air+=up*(G.vy-.5*jumpRules.riseGravity*up);
    G.vy=Math.max(0,G.vy-jumpRules.riseGravity*up);left-=up;
    if(G.vy<.0001){G.vy=0;if(G.glideArmed)openWings()}
  }
  if(G.gliding&&left>0){
    const glide=Math.min(left,G.glideLeft);
    const cap=glideCap55();
    const down=Math.max(-cap,G.vy-10*glide);
    G.air+=(G.vy+down)*.5*glide;G.vy=down;
    left-=glide;G.glideLeft-=glide;
    if(G.glideLeft<=0)G.gliding=false;
  }
  if(left>0){
    G.air+=left*(G.vy-.5*jumpRules.fallGravity*left);
    G.vy-=jumpRules.fallGravity*left;
  }
  if(G.air<=0)touchDown();
}
function landingCompression(){
  if(!(G.land>0))return 0;
  // 一次压缩、一次小幅回弹，结束时回到零。起跳缓冲和触地判定仍用原来的计时。
  const t=clamp(1-G.land/jumpRules.landingSeconds,0,1);
  return (t<.66?sin(PI*t/.66):-.24*sin(PI*(t-.66)/.34))*G.landForce;
}
// 一次采样供车架、骑手和两个镜头共用。所有量均是视觉偏移，无碰撞或射击写回。
const rideFeel58={bend:0,steer:0,load:0,brake:0,land:0,shock:0,side:0,kick:0,burst:0};
function spring58(at,duration){
  if(!(at>=0))return 0;
  const t=(sim-at)/duration;
  return t<0||t>=1?0:cos(PI*1.42*t)*(1-t)*(1-t);
}
function sampleRide58(menu){
  const r=rideFeel58;
  if(menu||reduced||G.state!=='race'){
    r.bend=r.steer=r.load=r.brake=r.land=r.shock=r.side=r.kick=r.burst=0;
    return r;
  }
  const ground=!G.flying&&!G.super&&!G.saved&&G.grounded&&G.air<=0;
  const lean=clamp((G.lean||0)/8,-1,1),turn=ground?clamp((yawAt(0)-yawAt(7))*4,-1,1):0;
  r.bend=clamp(.25*lean+.153*turn,-.36,.36);
  r.steer=lean*.117+turn*.062;
  const stop=clamp(1-G.brake/.67,0,1);
  r.brake=ground&&G.brake>0?ease(stop/.19)*ease((1-stop)/.38):0;
  r.land=ground?landingCompression():0;
  const wound=G.wound55;
  r.shock=spring58(wound?.at,.31)*(wound?.heavy?1:.64);
  r.side=r.shock*(wound?.side||0);
  r.burst=spring58(G.volleyAt58,.28);
  const shot=spring58(G.fireAt58,.16),heavy=spring58(G.heavyAt58,.245);
  r.kick=clamp(shot*.42+heavy*.53+G.recoil*.45+r.burst*.54,-.19,1.19);
  r.load=ground?clamp(.092*r.brake+.113*r.land+.063*r.shock-.026*r.kick,-.039,.158):0;
  return r;
}
