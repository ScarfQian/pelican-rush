const keys=new Set();
const game={state:'home',x:0,v:8,dx:0,distance:0,time:60,score:0,combo:0,longest:0,comboLife:0,hits:0,shots:0,
  chase:false,aimX:0,aimY:0,yaw:0,pitch:0,recoil:0,splatter:0,flash:0,hit:0,wait:0,fire:false,
  steer:0,throttle:0,spawn:0,cones:0,serial:0,toast:0};
const ray=new T.Raycaster(), ndc=new T.Vector2();
let W=1,H=1,pixelRatio=1,aspect=1,sim=0,travel=0,homeT=0;
const locked=()=>document.pointerLockElement===world;
function addText(msg,color,x,y,life=.78){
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
let endless=true,quick=false,champion=false,reason='',modeSeed=0,longestRun=0;
const unitTime=baseRules.rankSeconds,routeLength=baseRules.roadSecondsPerBoss,rateLimit=baseRules.fireRateCapPct;
const timeLabel=seconds=>{
  const s=Math.floor(seconds),h=Math.floor(s/3600),m=Math.floor(s/60)%60;
  return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s%60).padStart(2,'0');
};
function rememberRun(){
  if(endless)rememberBayScore();
}
// 两个时钟分别控制难度和关卡。首领战期间生存计时、成长都继续，下一段赛道在击败首领后开始。
function rankDamage(n){
  const [early,mid,late]=baseRules.damageSteps,[a,b]=baseRules.damageBreaks;
  return early*Math.min(n,a)+mid*clamp(n-a,0,b-a)+late*Math.max(0,n-b);
}
function grow(dt){
  // 压力逐帧变化。冒险与挑战按正常赛程封顶，吃时钟不会回退难度。
  G.pressure=endless?1-Math.exp(-G.elapsed/baseRules.pressureSeconds):
    quick?baseRules.quickPressure*Math.min(1,G.elapsed/60):
      baseRules.adventurePressure*Math.min(1,G.elapsed/135);
  if(!endless)return;
  if(G.stage!==3)G.roadSeconds+=dt;
  const n=Math.floor(G.elapsed/unitTime);
  if(n<=G.rank)return;
  const levels=Math.floor(n*unitTime/baseRules.autoWeaponSeconds)-Math.floor(G.rank*unitTime/baseRules.autoWeaponSeconds);
  queueReward('rank',(n-G.rank)*offerRules.perRank);
  G.rank=n;
  G.strength=1+rankDamage(n)/100;
  G.cadence=1+Math.min(rateLimit,n*baseRules.fireRatePctPerRank)/100;
  const previous=G.level;
  G.level=Math.min(baseRules.weaponCap,G.level+levels);
  if(levels)checkCores();
  G.rankFx=2.38;
  $('rankFlash').innerHTML=icon('lightning')+'第 '+(n+1)+' 阶 · '+(G.level>previous?guns[G.level-1]:'伤害 +'+rankDamage(n)+'%');
  if(previous+levels>baseRules.weaponCap)gain(baseRules.energyAtAutoCap*(previous+levels-baseRules.weaponCap));
  sound('gold');
}
function nextVoyage(){
  // 在一帧的射击结算完成后清场，避免鱼雷、触手或先前的出生位置延续到新赛道。
  cleanBattle();
  R.rolls=Math.min(offerRules.rerollCap,R.rolls+offerRules.rerollRewardPerBoss);
  queueReward('boss',offerRules.perBossDefeated);
  G.voyages++;
  eventOff();
  for(const arr of [hazards,items,missiles]){
    for(const e of arr)retire(e);
    arr.length=0;
  }
  G.stage=0;G.roadSeconds=0;G.bossWon=false;G.fork=-9999;G.skyStart=-9999;
  G.rampDue=travel+71;G.forkDue=travel+142;
  G.spawn=11;G.nextWall=6;G.nextLoot=3;G.eventDue=G.elapsed+8;G.thiefDue=G.elapsed+24;
  G.inked=G.claw=G.slip=0;G.ifr=2.5;G.shield=baseRules.afterBoss.shield;G.hp=Math.min(G.maxHp,G.hp+baseRules.afterBoss.heal);R.shieldTime=0;
  G.nitro=Math.min(G.maxNitro,baseRules.afterBoss.nitro+boostOf("tank"));gain(baseRules.afterBoss.addEnergy);G.bossDrop=0;
  resetBoss();musicNext=0;
  G.waveIn=1.7;
  for(const d of [21,45])spawnTarget(d);
  loot('gem',G.x,10);loot('core',G.x,16);loot('box',G.x,22);
  warn('击败第 '+G.voyages+' 只章鱼 · 护盾已补满',2.9,false,'trophy');
  say('第 '+(G.voyages+1)+' 圈 · 阳光海岸',5);
  sound('finish');
  rememberRun();
}
const timerKeys=['overdrive','rankFx','bumpGuard','dodgeCD','dodge','nitroLock','ifr','slow','slip','claw','inv','mag','special','super','drift','dizzy','inked','notice','ultFlash','skid','saved','tumble','tailwind','boltFlash','stun','slomo','stunt','brake','jolt','skyHint','damage','champ'];
function initRun(){
  cleanBattle();clearBuild();updateBar();
  Object.assign(G,{state:'race',v:8,dx:0,x:0,time:endless?0:quick?60:180,elapsed:0,
    rank:0,strength:1,cadence:1,pressure:0,roadSeconds:0,voyages:0,score:0,combo:0,longest:0,hits:0,shots:0,comboLife:0,
    chase:false,aimX:0,aimY:0,yaw:0,pitch:0,recoil:0,hit:0,flash:0,wait:0,fire:false,steer:0,throttle:0,toast:0,
    cores:0,elites:0,lastHitTime:-100,wounds:0,lastWound:'',defeated:0,hp:endless?baseRules.startHp:5,level:1,energy:0,nitro:100,air:0,vy:0,gliding:false,glided:false,autoGlide:false,grounded:true,
    stage:0,narrow:0,shield:0,pet:false,petWait:0,fish:0,usedFish:0,kills:0,charge:0,charging:false,boosting:false,
    fxMode:'',stat:'',lastFire:0,spin:0,spinTotal:0,trick:false,land:0,
    serial:0,distance:0,spawn:10,nextWall:42,nextLoot:3,dropIdx:0,obIdx:0,skyStart:-9999,fork:-9999,
    forkDue:152,rampDue:79,paths:0,bag:[],eventDue:quick?5:9,event:null,eventCount:0,thiefDue:quick?24:30,weather:0,sting:0,
    lockedLane:0,warning:'',comboLabel:'',lean:0,touchBoost:false,faceWin:false,bossWon:false,ultCount:0,flips:0,perfect:0,ring:0,hot:false});
  for(const k of timerKeys)G[k]=0;
  beginBayRide();
  sim=travel=0;champion=false;reason='';
  seed=(Date.now()^Math.floor(Math.random()*0xffffffff)^++modeSeed)>>>0;
  for(const arr of [hazards,items,missiles,ringFX,echoes]){for(const e of arr)retire(e);arr.length=0}
  for(const arr of [particles,streaks,floaters,rays,fireworks])arr.length=0;
  for(const t of targets){t.active=false;t.pivot.visible=false}
  for(const p of particlePools)p.count=0;
  resetBoss();stageFx(0);G.alertTime=0;resetContracts();
}
function pop(msg,color='#fff1a3',y=.48){addText(msg,color,.5,y,.92)}
function warn(msg,seconds=2,bad=false,symbol='seal-warning'){
  G.warning=msg;G.notice=seconds;$('alert').classList.toggle('danger',bad);
  $('alert').innerHTML=icon(symbol)+msg;$('alert').hidden=false;
  if(bad){note(529,341,.18,.04,'triangle');note(612,423,.21,.042,'triangle',.22)}
}
function gain(n){if(!G.super)G.energy=Math.min(100,G.energy+n*(1+mastery("charge"))*(isRider(7)?1.25:1))}
function multiplier(){return G.combo>=40?8:G.combo>=20?5:G.combo>=10?3:G.combo>=5?2:1}
function combo(){
  G.combo++;G.comboLife=isRider(1)?4.2:3.2;G.longest=Math.max(G.longest,G.combo);
  gain(1.75+Math.min(2,G.combo*.072));
}
function points(n,withCombo=false){
  const value=Math.round(n*(withCombo?multiplier():1)*(G.super?2:1));
  G.score+=value;return value;
}
function coreGoal(){
  return baseRules.coreCost[G.level-1]??baseRules.coresPerOverdrive;
}
function coreMeter(){
  return (G.level===baseRules.weaponCap?'超载':'核心')+' '+G.cores+'/'+coreGoal();
}
function checkCores(){
  // 自动升到满级时，已收集的核心也能触发一次超载。
  if(G.cores<coreGoal())return;
  G.cores-=coreGoal();
  if(G.level<baseRules.weaponCap){
    G.level++;
    pop('Lv.'+G.level+' '+guns[G.level-1],'#9dffff',.44);
  }else{
    G.overdrive=Math.max(G.overdrive,baseRules.coreBoostSeconds);
    gain(10);pop('核心超载 · 双倍伤害','#ffe676',.44);
  }
}
function raiseLevel(){
  G.cores++;
  if(G.cores<coreGoal()){pop(coreMeter(),'#a1fbff',.44);return}
  checkCores();
  [441,588,880].forEach((v,i)=>note(v,v*1.28,.21,.045,'triangle',.073*i));
}
function transform(){
  if(G.state!=='race'||G.super||G.energy<100)return;
  G.super=G.superDuration;G.ultCount++;G.energy=0;G.ultFlash=.7;G.ifr=0;G.inked=G.slip=G.claw=0;
  G.gliding=G.glided=false;G.vy=0;G.trick=false;G.saved=0;
  warn('超级鹈鹕 · 海神炮',1.56,false,'feather');sound('gold');musicNext=0;
  burst(0,2.1,-1,3.7,0xffdb29);
}
function take(kind){
  sound('loot');const info=lootInfo[kind];
  if(bayCoinKinds[kind]){
    const n=bayCoinKinds[kind];G.spoils+=n;pop('+'+n+' 金币','#ffe04e',.37);return;
  }
  if(kind==='fish'){fishCredit();G.fish++;G.caught++;gain(6+boostOf('feast'));points(35);G.nitro=Math.min(G.maxNitro,G.nitro+6);return}
  if(kind==='box')return take(pick(premium));
  if(kind==='feather'){
    if(G.super){pop('彩虹羽毛 +'+points(300),'#ffe676');return}
    G.energy=100;transform();return;
  }
  if(kind==='core'){raiseLevel();return}
  if(kind==='shield'){G.shield=1;R.shieldTime=0}
  if(kind==='heart'){if(G.hp<G.maxHp)G.hp++;else points(350)}
  if(kind==='clock'){
    if(endless){G.overdrive=baseRules.clockDoubleDamageSeconds;pop('超载 · '+G.overdrive+' 秒双倍伤害','#a5faff');return}
    G.time+=5;
  }
  if(kind==='magnet')G.mag=12;
  if(kind==='boost'){G.nitro=G.maxNitro;G.nitroLock=0}
  if(kind==='gem')points(1000);
  if(kind==='star')G.inv=5;
  if(kind==='duck'){if(G.pet)points(650);G.pet=true}
  if(specials.includes(kind)){G.fxMode=kind;G.special=[8,8,10,6,8][specials.indexOf(kind)]}
  pop(info[0],kind==='gem'?'#67fdff':'#ffea67',.436);
}
function hurt(amount,msg,force=false){
  if(G.ifr||G.super||G.inv||G.saved||G.bossWon||(!force&&G.dodge))return false;
  if(!amount&&G.bumpGuard)return false;
  if(amount&&G.shield){G.shield=0;R.shieldTime=0;mirrorVolley();G.ifr=1.25;pop('护盾抵挡','#69f5ff');sound('glass');return false}
  if(G.state!=='race')return false;
  if(amount>0){R.shieldTime=0;G.wounds+=amount;G.lastWound=msg;G.lastHitTime=G.elapsed}
  G.hp=Math.max(0,G.hp-amount);G.combo=G.comboLife=0;
  if(amount)G.ifr=1.22+boostOf('tough');else G.bumpGuard=.55;
  G.v=Math.max(2.28,G.v*((amount?.26:.52)+boostOf('frame')/100));
  G.slow=(amount?.85:.45)*(1+boostOf('shocks')/100);
  G.damage=amount?.62:.31;G.flash=amount?.6:.34;G.jolt=.39;pop(amount?msg+'  −'+amount+' ♥':msg,amount?'#ff6361':'#ffbf60',.56);sound('bump');
  if(amount)drawHud();
  if(!G.hp)endGame('体力耗尽');
  return true;
}
function jump(power=0){
  if(G.state!=='race'||G.super||G.saved)return;
  if(G.air>.03&&!power){
    if(!G.glided&&!G.trick){
      G.glided=G.gliding=true;G.vy=Math.max(G.vy,-.68);sound('wing');
    }
    return;
  }
  if(!power&&G.vy>0)return;
  if(!R.wingActive)R.air=0;
  R.wingActive=true;
  G.vy=power||8.89;G.gliding=G.glided=false;G.air=Math.max(G.air,.016);G.skid=G.claw=G.brake=0;
  if(power){
    G.trick=true;G.spinTotal=2*power/17.8;G.spin=0;pop('空中翻转！','#fcf975',.36);
  }
  sound('jump');
}
function dodge(s){
  if(G.state!=='race'||G.dodgeCD||G.saved)return;
  G.dodge=.275;G.dodgeCD=dodgeCooldown();G.dodgeDir=s;G.dodgeX=G.x;
  G.slip=G.claw=G.inked=0;G.dodgeFrom=G.x;G.dodgeTo=clamp(G.x+3.18*s,-widthAt(0)+.68,widthAt(0)-.68);
  let near=hazards.some(h=>h.live&&!h.passed&&h.d>.17&&h.d<1.23+G.v*.32&&abs(h.x-G.x)<h.w+.48&&
    !['ramp','gap','portal','wave','bird','squid'].includes(h.kind)&&h.height>G.air);
  const perfect=near&&abs(G.dodgeTo-G.dodgeFrom)>1.7;
  startDash(perfect);
  if(perfect){
    G.slomo=.55;G.nitro=Math.min(G.maxNitro,G.nitro+36);gain(15);combo();G.perfect++;points(400,true);
    G.overdrive=Math.max(G.overdrive,baseRules.dodgeBoostSeconds);
    pop('极限闪避 · 双倍反击','#91ffff');sound('gold');
  }else sound('wing');
}
function moveRider(dt){
  const key=(k,a)=>keys.has(k)||keys.has(a)?1:0;
  const turn=clamp(key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')+G.steer,-1,1);
  const throttle=clamp(key('KeyW','ArrowUp')-key('KeyS','ArrowDown')+G.throttle,-1,1);
  if(throttle<-.68&&G.v>7&&!G.brake&&!G.boosting)G.brake=.67;
  G.boosting=(keys.has('ShiftLeft')||keys.has('ShiftRight')||G.touchBoost)&&!G.nitroLock&&G.nitro>0&&!G.claw;
  G.nitro=clamp(G.nitro+dt*(G.boosting?-31:9.5+G.pressure*4.5+boostOf('hub')),0,G.maxNitro);
  if(!G.nitro)G.nitroLock=1.54;
  const targetV=G.saved?4.5:G.claw?2:G.slow?4.1:G.boosting?17.8+boostOf('turbo'):G.super?14:8.1+3.34*G.pressure+throttle*4.04+(G.tailwind?3.3:0);
  G.v=approach(G.v,targetV,throttle<0?5*(1+boostOf('brake')/100):3.76*(1+boostOf('pedal')/100),dt);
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
  if(G.saved>0){
    const rescue=1-G.saved/1.2;
    G.air=rescue<.36?-.92*sin(PI*rescue/.36):1.46*sin(PI*(rescue-.36)/.64);
    G.vy=0;
  }else if(G.super){G.air=approach(G.air,1.77+.14*sin(sim*4),6,dt);G.vy=0}
  else if(G.air>0||G.vy>0){
    G.vy-=dt*(G.gliding?6.3:17.8);
    if(G.gliding)G.vy=Math.max(-2.28*(1+boostOf('glide')/100),G.vy);
    G.air+=G.vy*dt;
    if(G.trick)G.spin+=dt;
    if(G.air<=0){
      landAbilities();
      if(G.glided||G.trick){
        G.tailwind=1.58;gain(G.trick?14:8);combo();points(G.trick?550:200,true);
        pop(G.trick?'空翻落地！':'完美落地！','#ffea66',.38);sound('gold');
      }
      if(G.trick){
        G.flips++;burst(G.x,.19,0,6.33,0x6ffbff);blast(new V(G.x,.56,0),6.33,5);
      }
      G.air=G.vy=0;G.gliding=G.trick=G.glided=false;G.land=.18;
    }
  }
  G.land=Math.max(0,G.land-dt);
  if(G.charging)G.charge=Math.min(1,G.charge+dt*G.cadence*(1+boostOf('chargeSpeed')/100)/.94);
}
