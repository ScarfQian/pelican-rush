const keys=new Set();
const game={state:'home',x:0,v:8,dx:0,distance:0,time:60,score:0,combo:0,longest:0,comboLife:0,hits:0,shots:0,
  chase:false,aimX:0,aimY:0,yaw:0,pitch:0,recoil:0,splatter:0,flash:0,hit:0,wait:0,fire:false,
  steer:0,throttle:0,spawn:0,cones:0,serial:0,toast:0};
const ray=new T.Raycaster(), ndc=new T.Vector2();
let W=1,H=1,pixelRatio=1,aspect=1,sim=0,travel=0,homeT=0;
const locked=()=>document.pointerLockElement===world;
function addText(msg,color,x,y,life=.78){
  const limit=lowGraphics?12:28;
  if(floaters.length>=limit)floaters.splice(0,floaters.length-limit+1);
  floaters.push({msg,color,x,y,life,t:0});
}

const mods=['冰冻炮','闪电炮','追踪鱼雷','彩虹激光','旋涡炮'],guns=['小型水枪','双管水枪','三叉水炮','高压机关炮','超级海神炮'];
const stages=['阳光海岸','混乱港口','风暴栈桥','深海之王'];
const eventNames=['巨浪来袭','螃蟹大迁徙','货车翻车','天降鱼群','海上龙卷风','章鱼袭击','暴雨突袭','空投补给','黄金时刻','鲨鱼追击'];
const advices=['跳跃越浪','闪避或射击','击碎落下的货箱','跳起接鱼','逆风转向','避开红色区域','湿滑路面，注意刹车','前往降落点','全场金靶','冲刺或射击'];
const lootInfo={
  fish:['小鱼',0xffba1a,'fish'],core:['武器核心',0x018aff,'crosshair'],shield:['护盾',0x13d9ff,'shield'],magnet:['磁铁',0xfd4053,'magnet'],
  boost:['氮气',0x11cadb,'lightning'],heart:['红心',0xff3352,'heart'],clock:['时间 +5 秒',0x16b687,'timer'],star:['无敌',0xffad00,'star'],
  box:['神秘箱',0xc864ff,'gift'],gem:['钻石',0x00cedf,'diamond'],feather:['彩虹羽毛',0xfe5fcb,'feather'],duck:['小鸭骑手',0xe79618,'bird'],
  ice:[mods[0],0x62ccff,'snowflake'],bolt:[mods[1],0xffb517,'lightning'],fishgun:[mods[2],0x108ed3,'rocket'],laser:[mods[3],0xeb32a3,'shooting-star'],vortex:[mods[4],0x7554f8,'tornado'],
  coin:['金币',0xf4a20b,'coins'],stack:['金币袋',0xd97313,'coins'],chest:['海湾宝箱',0x9144d9,'gift']
};
const specials=['ice','bolt','fishgun','laser','vortex'];
const premium=['core','core','heart','star','shield','duck','feather',...specials];
const regular=['fish','fish','gem','shield','magnet','clock','boost','box','heart','fish',...specials];
const hazards=[],items=[],rays=[],echoes=[],ringFX=[],fireworks=[],missiles=[];
const G=game;
let weekly56=false,practice56=false,solo56=false;
let endless=true,quick=false,champion=false,reason='',modeSeed=0,longestRun=0;
const unitTime=baseRules.rankSeconds,routeLength=baseRules.roadSecondsPerBoss,rateLimit=baseRules.fireRateCapPct;
const timeLabel=seconds=>{
  const s=Math.floor(seconds),h=Math.floor(s/3600),m=Math.floor(s/60)%60;
  return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s%60).padStart(2,'0');
};
function rememberRun(){
  if(endless&&!practice56&&!weekly56&&!isRush58())rememberBayScore();
}
// 两个时钟分别控制难度和关卡。首领战期间生存计时、成长都继续，下一段赛道在击败首领后开始。
function rankDamage(n){
  return pct54(n,baseRules.damageSteps)+(endless?G.voyages*baseRules.bossRewardPct:0);
}
function grow(dt){
  // 压力逐帧变化。冒险与挑战按正常赛程封顶，吃时钟不会回退难度。
  G.pressure=endless?Math.min(1,((lap54()-1)+Math.min(1,G.roadSeconds/routeLength))/8):
    quick?baseRules.quickPressure*Math.min(1,G.elapsed/60):
      baseRules.adventurePressure*Math.min(1,G.elapsed/135);
  if(!endless)return;
  if(practice56)return;
  if(G.stage!==3&&!G.secret)advanceRoad58(dt);else G.wave58=0;
  const n=Math.floor(G.elapsed/unitTime)+(G.rushRanks58||0);
  G.cadence=(1+rate54(n)/100)*(G.surge54===3?1.14:1);
  if(n<=G.rank)return;
  const levels=Math.floor(n*unitTime/baseRules.autoWeaponSeconds)-Math.floor(G.rank*unitTime/baseRules.autoWeaponSeconds);
  queueReward('rank',(n-G.rank)*offerRules.perRank);
  G.rank=n;
  G.strength=1+rankDamage(n)/100;
  const previous=G.level;
  const auto=Math.min(levels,Math.max(0,baseRules.autoWeaponCap-G.level));
  G.level+=auto;
  if(levels)checkCores();
  G.rankFx=2.38;
  $('rankFlash').innerHTML=icon('lightning')+'第 '+(n+1)+' 阶 · '+(G.level>previous?gunName54():'伤害 +'+rankDamage(n)+'%');
  if(levels>auto)gain(baseRules.energyAtAutoCap*(levels-auto));
  sound('gold');
}
const timerKeys=['overdrive','rankFx','land','jumpQueue','dodgeCD','dodge','nitroLock','ifr','slow','slip','claw','inv','mag','special','super','drift','dizzy','inked','notice','ultFlash','skid','saved','tumble','tailwind','boltFlash','stun','slomo','stunt','brake','jolt','skyHint','damage','champ'];
function initRun(){
  cleanBattle();clearBuild();cancelShot59();clearImpacts57();updateBar();
  Object.assign(G,{state:'race',rapid58:rapidStart58&&solo56&&!fairRide&&!isRush58(),rushRanks58:0,pressureShot58:0,surges58:0,volleyAt58:-100,heavyAt58:-100,fireAt58:-100,directUntil58:-1,
    startBias58:'',wave58:0,extraRoad58:0,waveWeak58:0,weakTime58:-100,cleanLeg58:true,cleanPaid58:false,lastBoss58:-1,sprintMs57:0,lastImpact57:null,eliteStart57:-100,lastSpray57:-100,v:8,dx:0,x:0,time:endless?0:quick?60:180,elapsed:0,
    rank:0,strength:1,cadence:1,pressure:0,roadSeconds:0,voyages:0,score:0,combo:0,longest:0,hits:0,shots:0,comboLife:0,
    chase:false,aimX:0,aimY:0,yaw:0,pitch:0,recoil:0,hit:0,flash:0,wait:0,fire:false,fireHeld55:false,steer:0,throttle:0,toast:0,
    cores:0,elites:0,lastHitTime:-100,lastHealTime:-100,wounds:0,breaks55:0,wound55:null,lastWound:'',healed:0,blocks:0,impact:null,prevX:0,prevAir:0,defeated:0,hp:endless?baseRules.startHp:5,level:1,energy:0,nitro:100,air:0,vy:0,gliding:false,glided:false,glideArmed:false,glideLeft:0,grounded:true,clearedJump:false,jumpWounds:0,landForce:0,
    stage:0,narrow:0,shield:0,pet:false,petWait:0,fish:0,usedFish:0,kills:0,charge:0,charging:false,boosting:false,
    fxMode:'',stat:'',lastFire:0,spin:0,spinTotal:0,trick:false,land:0,
    serial:0,distance:0,spawn:10,nextWall:42,nextLoot:3,dropIdx:0,obIdx:0,skyStart:-9999,fork:-9999,
    forkDue:152,rampDue:79,paths:0,bag:[],eventDue:quick?5:9,event:null,eventCount:0,thiefDue:quick?24:30,weather:0,sting:0,
    lockedLane:0,warning:'',comboLabel:'',lean:0,touchBoost:false,faceWin:false,bossWon:false,ultCount:0,flips:0,perfect:0,ring:0,hot:false});
  for(const k of timerKeys)G[k]=0;
  resetCounter59();
  beginBayRide();
  R.auto55=profile.autoMastery55;
  sim=travel=0;champion=false;reason='';
  seed=(Date.now()^Math.floor(Math.random()*0xffffffff)^++modeSeed)>>>0;
  for(const arr of [hazards,items,missiles,ringFX,echoes]){for(const e of arr)retire(e);arr.length=0}
  for(const arr of [particles,streaks,floaters,rays,fireworks])arr.length=0;
  for(const t of targets){t.active=false;t.pivot.visible=false}
  for(const p of particlePools)p.count=0;
  resetBoss();resetPactRun56();resetJourney53();resetPower54();legendReset56();honorReset56();resetSummary54();stageFx(0);G.alertTime=0;resetContracts();resetReplay59();
}
function pop(msg,color='#fff1a3',y=.48){addText(msg,color,.5,y,.92)}
function warn(msg,seconds=2,bad=false,symbol='seal-warning'){
  G.warning=msg;G.notice=seconds;$('alert').classList.toggle('danger',bad);
  $('alert').innerHTML=icon(symbol)+msg;$('alert').hidden=false;
  if(bad){audioDanger57();note(529,341,.18,.04,'triangle');note(612,423,.21,.042,'triangle',.22)}
}
function gain(n){if(!G.super)G.energy=Math.min(100,G.energy+n*(G.curse54?.5:1)*(1+mastery("charge"))*(isRider(7)?1.25:1))}
function multiplier(){return G.combo>=40?8:G.combo>=20?5:G.combo>=10?3:G.combo>=5?2:1}
function combo(){
  G.combo++;G.comboLife=(isRider(1)?4.2:3.2)+relicPower53('lantern');G.longest=Math.max(G.longest,G.combo);
  gain(1.75+Math.min(2,G.combo*.072));
}
function points(n,withCombo=false){
  const value=Math.round(n*(withCombo?multiplier():1)*(G.super?2:1));
  G.score+=value;return value;
}
function coreGoal(){return coreGoal54()}
function coreMeter(){
  const full=endless?G.level>=10:G.level>=5;
  return (full&&endless?legendCoreLabel56():full?'超载':G.level>=5?'突破':'核心')+' '+G.cores+'/'+coreGoal();
}
function checkCores(){upgrade54()}
function raiseLevel(){
  G.cores+=G.surge54===2?2:1;
  if(G.cores<coreGoal()){pop(coreMeter(),'#a1fbff',.44);return}
  checkCores();
  [441,588,880].forEach((v,i)=>note(v,v*1.28,.21,.045,'triangle',.073*i));
}
function transform(){
  if(G.state!=='race'||G.super||G.energy<100)return;
  G.super=G.superDuration;G.ultCount++;G.energy=0;G.ultFlash=.7;G.ifr=0;G.inked=G.slip=G.claw=0;
  resetAir();G.saved=0;
  if(endless)transformPower54();
  warn('超级鹈鹕 · 海神炮',1.56,false,'feather');sound('gold');musicNext=0;
  burst(0,2.1,-1,3.7,0xffdb29);
}
function take(kind){
  sound('loot');const info=lootInfo[kind];
  if(bayCoinKinds[kind]){
    const n=bayCoinKinds[kind];G.spoils+=n;pop('+'+n+' 金币','#ffe04e',.37);return;
  }
  if(kind==='fish'){fishCredit();G.fish++;G.caught++;gain(6+boostOf('feast'));points(35);
    G.nitro=Math.min(G.maxNitro,G.nitro+6+relicPower53('surge'));
    if(relicPower53('nectar')&&++G.relicFish>=relicPower53('nectar')){
      G.relicFish=0;healRider(1,'翡翠花蜜');
    }
    return;
  }
  if(kind==='box')return take(pick(premium));
  if(kind==='feather'){
    if(G.super||G.inv){pop('彩虹羽毛 +'+points(300),'#ffe676');return}
    G.energy=100;transform();return;
  }
  if(kind==='core'){raiseLevel();return}
  if(kind==='shield'){if(G.poison54){G.poison54=0;pop('毒素已解除','#8effcb',.42)}G.shield=1;R.shieldTime=0;impactNote('护盾就绪 · 可挡一次','shield');return}
  if(kind==='heart'){if(!healRider(1,'拾取红心'))pop('满血  +'+points(350),'#ffea67');return}
  if(kind==='clock'){
    if(endless){G.overdrive=baseRules.clockDoubleDamageSeconds;pop('超载 · '+G.overdrive+' 秒双倍伤害','#a5faff');return}
    G.time+=5;
  }
  if(kind==='magnet')G.mag=12;
  if(kind==='boost'){G.nitro=G.maxNitro;G.nitroLock=0}
  if(kind==='gem')points(1000);
  if(kind==='star')G.inv=impactRules.starSeconds;
  if(kind==='duck'){if(G.pet)points(650);G.pet=true}
  if(specials.includes(kind)){G.fxMode=kind;G.special=[8,8,10,6,8][specials.indexOf(kind)]}
  pop(info[0],kind==='gem'?'#67fdff':'#ffea67',.436);
}
function dodge(s){
  if(G.state!=='race'||G.dodgeCD||G.saved)return;
  const nextX=clamp(G.x+3.18*s,-widthAt(0)+.68,widthAt(0)-.68);
  if(abs(nextX-G.x)<.32)return;
  G.dodge=.275;G.dodgeCD=dodgeCooldown();refundNitro56(.42-rawDash56());G.dodgeDir=s;G.dodgeX=G.x;
  G.frozen54=0;G.slip=G.claw=G.inked=0;G.dodgeFrom=G.x;G.dodgeTo=nextX;
  const near=hazards.some(h=>{
    if(!h.live||h.passed||h.d<=.17||h.ice>0)return false;
    if(h.bolt53||h.kind==='ball'){
      const top=h.bolt53?boltTypes53[h.bolt53].y+h.height:1.45;
      return h.duration-h.age<=.32&&abs(h.toX-G.x)<h.w+.48&&G.air<top;
    }
    return h.d<1.23+G.v*.32&&abs(h.x-G.x)<h.w+.48&&
      !['ramp','gap','portal','wave','bird','squid','crownSquid'].includes(h.kind)&&h.height>G.air;
  });
  const perfect=near&&abs(G.dodgeTo-G.dodgeFrom)>1.7;
  const countered=endless&&G.stage===3&&bossDodge56();
  startDash(perfect||countered);
  if(countered)return;
  if(perfect)perfectReward56();
  else sound('wing');
}
function perfectReward56(){
    addPressure58('dodge');boostWave58('dodge');
    if(relicPower53('cloak')&&sim>=G.cloakNext56){
      G.cloakNext56=sim+3;G.ifr=Math.max(G.ifr,relicPower53('cloak'));
    }
    G.slomo=.55;G.nitro=Math.min(G.maxNitro,G.nitro+36);gain(15);combo();G.perfect++;G.perfectDodges59=G.perfect;counterDodge59();points(400,true);
    G.overdrive=Math.max(G.overdrive,baseRules.dodgeBoostSeconds);
    if(endless){dashPower54();if(G.surge54===1)gain(16)}
    pop('极限闪避 · 双倍反击','#91ffff');sound('gold');
}
function moveRider(dt){
  const key=(k,a)=>keys.has(k)||keys.has(a)?1:0;
  const turn=G.frozen54?0:clamp(key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')+G.steer,-1,1);
  const throttle=clamp(key('KeyW','ArrowUp')-key('KeyS','ArrowDown')+G.throttle,-1,1);
  if(throttle<-.68&&G.v>7&&!G.brake&&!G.boosting)G.brake=.67;
  G.boosting=(keys.has('ShiftLeft')||keys.has('ShiftRight')||G.touchBoost)&&!G.frozen54&&!G.nitroLock&&G.nitro>0&&!G.claw;
  G.nitro=clamp(G.nitro+dt*(G.boosting?-31:(9.5+G.pressure*4.5+(endless&&G.variant===1?3:0)+boostOf('hub')+(G.surge54===0?5:0))*(G.poison54?.36:1)),0,G.maxNitro);
  if(!G.nitro)G.nitroLock=1.54;
  const targetV=G.frozen54?2.5:G.saved?4.5:G.claw?2:G.slow?4.1:G.boosting?17.8+boostOf('turbo'):G.super?14:8.1+3.34*G.pressure+throttle*4.04+(G.tailwind?3.3:0);
  const pace58=targetV+(G.wave58>0&&!G.slow&&!G.frozen54&&!G.saved&&!G.claw?1.8:0);
  G.v=approach(G.v,pace58,throttle<0?5*(1+boostOf('brake')/100):3.76*(1+boostOf('pedal')/100)*(mod58('frame')&&pace58>G.v?.85:1),dt);
  const wind=eventIs(4)?2.53*sin(sim*2.67):0;
  const drift=G.slip?4.3*sin(sim*8):0;
  G.dx=approach(G.dx,(G.claw?.17:1)*turn*(3.94+G.v*.22)*(1+boostOf('tire')/100)+wind+drift,G.slip?4:G.weather>.47?4.8:10.4,dt);
  const before=G.x,limit=widthAt(0)-.69;
  G.x=clamp(G.dodge?mix(G.dodgeFrom,G.dodgeTo,ease(1-G.dodge/.275)):G.x+G.dx*dt,-limit,limit);
  const forkWidth=split(0);
  if(forkWidth>.03&&G.air<1){
    if(!G.lockedLane)G.lockedLane=G.x>=0?1:-1;
    G.x=G.lockedLane*clamp(G.x*G.lockedLane,forkWidth+.35,limit);
  }else G.lockedLane=0;
  G.lean=approach(G.lean,clamp((G.x-before)/Math.max(.001,dt),-10,10),10,dt);
  if(G.jumpQueue&&G.grounded&&G.land<=jumpRules.landingSeconds-jumpRules.rearmSeconds)jump();
  const sky=endless&&G.stage!==3&&!G.secret&&skyRide54(dt,throttle);
  if(sky){/* 天空试飞已处理升降。 */}
  else if(G.flying)flight53(dt,throttle);
  else if(G.saved>0){
    const rescue=1-G.saved/1.2;
    G.air=rescue<.36?-.92*sin(PI*rescue/.36):1.46*sin(PI*(rescue-.36)/.64);
    G.vy=0;
  }else if(G.super){G.air=approach(G.air,(forkWidth>.03?1.14:.38)+(reduced?0:.055*sin(sim*8)),10,dt);G.vy=0}
  else if(G.air>0||G.vy>0||!G.grounded)airborneStep(dt);
  if(endless&&!G.secret&&G.stage!==3)hazardRide53(dt);
  if(G.charging)G.charge=Math.min(1,G.charge+dt*G.cadence*(1+boostOf('chargeSpeed')/100)*(1+relicPower53('blast')/100)/(.94*(mod58('boost')?1.25:1)));

}
