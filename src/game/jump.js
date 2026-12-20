const jumpRules=CONFIG.progression.jump;
function resetAir(){
  G.gliding=G.glided=G.glideArmed=G.trick=G.clearedJump=false;
  G.glideLeft=G.spin=G.vy=G.jumpQueue=0;
  G.grounded=true;R.wingActive=false;R.air=0;
}
// 按到达车头的时间提示起跳，冲刺、减速和来袭怪物使用同一个反应窗口。
function rideCue(){
  if(G.state!=='race'||!G.grounded||G.air>0||G.flying||G.saved||G.super||G.inv||G.dodge)return '';
  let first=1,label='';
  for(const h of hazards){
    if(!h.live||h.passed||h.lead||h.ice>0||h.bolt53||h.kind==='ball'||h.kind==='portal'||h.kind==='ramp')continue;
    if(h.raid&&(!h.move?.action||(!h.locked&&h.kind!=='bird'&&h.kind!=='shark')))continue;
    if(abs(h.x-G.x)>h.w+impactRules.riderRadius)continue;
    const k=h.kind;
    const front=k==='van'?2.75:k==='gap'?1.14:h.move?.blast?1.44:.96;
    const eta=k==='slap'?h.countdown+.1:(h.d-front)/Math.max(1,G.v+h.dv);
    if(eta<.08||eta>=first)continue;
    const low=k==='gap'||k==='bird'||h.height+h.y<=1.7;
    if(eta>(low?.54:.85))continue;
    label=k==='sign'?'贴地通过':low?'现在起跳':impactCost(h)>1?'重击 · 换道':'横闪避开';
    first=eta;
  }
  return label;
}
function openWings(){
  G.glideArmed=false;G.glided=G.gliding=true;
  G.glideLeft=endless&&G.map===7?jumpRules.skyGlideLimit:jumpRules.glideLimit;
  G.vy=Math.max(G.vy,-1.15);sound('wing');
}
function jump(power=0){
  if(G.state!=='race'||G.saved||G.frozen54)return;
  if(G.flying){G.flightLift=.4;return}
  if(G.super)return;
  if(!power){
    if(!G.grounded||G.air>0){
      if(G.trick||!R.wingActive)return;
      // 二段输入可以提前给出，但展翼只改变下落，不会在上升段再加一次高度。
      if(G.gliding){G.gliding=false;G.glideLeft=0;return}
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
  G.air=Math.max(G.air,.01);G.vy=power||jumpRules.launchSpeed;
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
  G.air=0;
  if(R.wingActive)landAbilities();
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
    const cap=jumpRules.glideSpeed*(1+boostOf('glide')/100);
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
  return G.land>0?sin(PI*(1-G.land/jumpRules.landingSeconds))*G.landForce:0;
}
