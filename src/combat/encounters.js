// 计分、图鉴和出场统一使用配置中的实体编号。投射物仅计拦截分。
const seaNames=Object.fromEntries(CONFIG.monsters.map(m=>[m.id,m.name]));
const raids={...CONFIG.encounters,points:{
  ...CONFIG.encounters.points,
  ...Object.fromEntries(CONFIG.monsters.map(m=>[m.id,m.points])),
  ...Object.fromEntries(Object.keys(boltTypes53).map(k=>['bolt53:'+k,160]))
}};
const islandFoes53=CONFIG.maps.map(({id})=>{
  const local=CONFIG.monsters.filter(m=>m.map===id);
  return {common:local.filter(m=>!m.elite).map(m=>m.id),elite:local.filter(m=>m.elite).map(m=>m.id)};
});
const raidLane53=x=>clamp(x,-3.36,3.36);
const raidLock53=1.32;
function monster(kind,x,d,extra={}){
  if(extra.elite&&kind==='crab')kind='goldCrab';
  if(extra.elite&&kind==='squid')kind='crownSquid';
  const m=fieldGuide53.get(kind),move=monsterMoves53[kind];
  const elite=m.elite,cycle=endless?G.cycle:1;
  // 狂暴世界起强化招式。极限世界把不同的强化分给两名精英，不再无限缩短预警。
  const mutation=!elite||cycle<2?'':cycle<5?'狂暴':
    ['迅捷','坚甲','狂暴'][(G.raidAffix+G.eliteIndex+(extra.escort?1:0))%3];
  const plated=elite&&endless&&G.variant===2;
  const armorPerRank=elite?raids.eliteArmorPerRank:raids.endlessArmorPerRank;
  const armor=1+.48*G.pressure+(endless?armorPerRank*G.rank:0);
  const share=extra.escort?.84:1;
  const hp=Math.round(m.hp*armor*(elite?raids.elite.healthFactor:1)*share);
  const h=spawn(kind,x,d,{
    dv:move.action?1.7:0,delay:0,side:x<0?-1:1,...extra,
    raid:true,monsterId:kind,spec:m,move,elite,mutation,w:m.w,height:m.height,cy:m.cy,y:m.y,
    // 暗流的外甲削减伤害，击破后不再生。与收盾、张口等招式的弱点相互独立。
    plateFloor:1-(plated?.36:0)-(mutation==='坚甲'?.24:0),
    hidden53:m.map===6&&!G.lit,visibleUntil:0,exposed53:false,
    shotIndex:0,wind:0,attack:0,locked:false,fired:false
  });
  // spawn 对旧海湾障碍有独立的耐久修正，正式波次只应用一次阶数。
  h.hp=h.max=hp;
  h.windTime=Math.max(.62,(move.wind||raids.lockSeconds)-(mutation==='迅捷'?.14:0));
  h.chargeSpeed=(move.dash||0)+(mutation==='狂暴'?1.18:mutation==='迅捷'?1.72:0);
  if(h.o.userData.pose53)h.o.userData.pose53(0,0,0,h.hidden53);
  seeMonster(kind);
  return h;
}
function firstWave(){
  const map=endless?G.map:0,roster=islandFoes53[map];
  trimMonsterPool53(map);
  G.wave=0;G.waveIn=raids.firstVolley;G.eliteIndex=0;
  G.raidAffix=endless&&G.cycle>=5?stream53(G.tourSeed,G.voyages+73)%3:0;
  G.raidOrder=roster.common.slice(1);
  G.eliteDue=quick?raids.elite.quickFirst:raids.elite.first;
  const id=roster.common[0];
  G.lastMonster=id;
  monster(id,0,raids.opening,{dv:1,opener:true});
  warn(seaNames[id]+' · '+(id==='crab'?'射击、跳跃或横闪':monsterMoves53[id].hint),2.4,true,'crosshair');
}
function raidRecovering(){
  return G.elapsed-G.lastHitTime<raids.hitRest;
}
function raidEventBusy(){
  return endless?eventDanger53():G.event&&[0,1,2,4,5,9].includes(G.event.id);
}
function raidRoadBusy(eta){
  // 按预计抵达时间避开整排路障，也给相邻两次操作留出空隙。
  let blockers=0;
  for(const h of hazards){
    if(!h.live||h.passed||h.d<=0||h.raid||h.kind==='ball')continue;
    const arrival=h.kind==='slap'?h.countdown:h.d/Math.max(5,G.v+h.dv);
    if(abs(arrival-eta)>.68)continue;
    if(['gap','wave','slap','sign','rail','portal','ramp','shark','van'].includes(h.kind))return true;
    if(++blockers>=2||abs(h.x-G.x)<h.w+.7)return true;
  }
  return false;
}
function raidFlight53(move,mutation){
  const duration=move.flight||raids.boltSeconds-.3*G.pressure;
  // 追踪弹最后至少留 0.86 秒的直线飞行，预瞄激光不再追踪。
  return Math.max(move.track?move.track+.86:.8,duration-(mutation==='迅捷'?.12:0));
}
function nextCommon53(roster){
  if(!endless)return raids.waves[G.wave%raids.waves.length];
  if(!G.raidOrder.length){
    // 仅在整组出完时洗牌。被路障或事件推迟的波次不消耗随机数。
    const pool=roster.common.slice();
    while(pool.length)G.raidOrder.push(pool.splice(Math.floor(rand()*pool.length),1)[0]);
    if(G.lastMonster===G.raidOrder[0])G.raidOrder.push(G.raidOrder.shift());
  }
  return G.raidOrder[0];
}
function raidETA53(id,reach){
  const move=monsterMoves53[id];
  if(move.shot)return (move.wind||raids.lockSeconds)+raidFlight53(move);
  const speed=Math.max(4,G.v),dash=move.dash||0;
  const run=Math.min(reach,(speed+dash)*raidLock53+2);
  return (reach-run)/(speed+1.7)+run/(speed+dash);
}
function raidSpawn53(id,side,reach,delay=0){
  const m=monsterMoves53[id];
  const edge=m.action==='snap'||m.action==='cross'||m.action==='swoop';
  const x=edge?side*3.62:m.shot?side*2.45:raidLane53(G.x+side*(m.action==='breach'?0:1.42));
  return monster(id,x,reach,{side,delay,escort:delay>0,opener:G.wave===0});
}
function enemyWaves(dt){
  if(G.stage===3||G.secret||G.flying)return;
  const now=endless?G.roadSeconds:G.elapsed;
  G.waveIn-=dt;
  if(G.waveIn>0||raidRecovering())return;
  if(quick?G.time<4:now>=(endless?routeLength:135)-raids.bossBuffer)return;
  const until=G.eliteDue-now,elite=until<=0&&G.wave>0;
  if(G.wave>0&&until>0&&until<raids.minimum-.01)return;
  const roster=islandFoes53[endless?G.map:0];
  const side=G.wave%2?1:-1;
  const id=elite?roster.elite[(1+G.eliteIndex)%2]:nextCommon53(roster);
  const move=monsterMoves53[id];
  const reach=clamp(G.v*2.65,elite?36:31,48);
  const duo=endless&&elite&&G.cycle>=4;
  const patrol=endless&&!elite&&G.cycle>=3&&G.wave%4===2&&until>7;
  if(G.wave>0){
    if(raidEventBusy()||rainbowH(0)||rainbowH(18)||split(0)||split(16)||G.lockedLane)return;
    if(hazards.some(h=>h.live&&!h.passed&&h.d>0&&(h.kind==='ball'||h.bolt53||h.raid&&!h.fired)))return;
    const eta=raidETA53(id,reach);
    const last=eta+((move.lanes?.length||1)-1)*(move.gap||0);
    if(raidRoadBusy(eta)||last>eta&&raidRoadBusy(last)){
      // 给延后的队列留一个空档，避免高车速时路障无限挤掉整波敌人。
      G.nextWall=Math.max(G.nextWall,G.v*(elite?1.85:1.03));
      return;
    }
  }
  const lead=raidSpawn53(id,side,reach);
  let mate=null;
  if(duo||patrol){
    // 双精英同屏，从另一侧压阵。海鸥与鲨鱼的轨迹由赛道驱动，不作为延时护卫。
    const pool=duo?roster.elite:roster.common;
    const second=pool.find(k=>k!==id&&!['bird','shark'].includes(k)&&!!monsterMoves53[k].shot!==!!move.shot)||
      pool.find(k=>k!==id&&!['bird','shark'].includes(k));
    const delay=duo?2.36:1.84;
    mate=raidSpawn53(second,-side,Math.min(48,reach+6),delay);
    mate.lead=lead;
  }
  if(elite){
    G.eliteIndex++;
    G.eliteDue=Math.max(G.eliteDue+raids.elite.period,now+raids.elite.spacing);
    G.waveIn=raids.restSeconds+(duo?1.75:0);
    warn(duo?'双精英 · '+seaNames[id]+' → '+seaNames[mate.kind]:
      seaNames[id]+' · '+move.hint,2.25,true,'crosshair');
  }else{
    G.wave++;G.lastMonster=id;
    if(endless)G.raidOrder.shift();
    const sprint=until<=raids.sprintSeconds;
    const interval=raids.interval-1.15*G.pressure-(quick?.55:0)-(sprint?1.3:0);
    G.waveIn=Math.max(raids.minimum,interval);
    if(until<2*raids.minimum)G.waveIn=Math.max(raids.minimum,until);
    else G.waveIn=Math.min(G.waveIn,until-raids.minimum);
    if(patrol)G.waveIn=Math.max(G.waveIn,5.3);
  }
  if(elite||mate){
    const reserve=mate?6.35:4;
    G.nextWall=Math.max(G.nextWall,G.v*reserve-48);
    G.eventDue=Math.max(G.eventDue,G.elapsed+reserve);
  }
}
// 锁定后的攻击共享落点。只有导弹在飞行前段能修正方向。
function aimVolley53(h){
  const x=G.x,side=abs(x)<.45?-h.side:-Math.sign(x);
  h.marks=(h.move.lanes||[0]).map(n=>abs(n)===2?Math.sign(n)*2.92:
    n===0?x:raidLane53(x+side*2.67));
}
function launchBolt53(h,index){
  const m=h.move,key=m.shot,kind='bolt53:'+key;
  const arm=h.marks.length>1?(index%2?1:-1):0;
  const y=h.y+({polarBear:2.57,blastGolem:2.41,monkey:1.84,seal:1.32,
    goldScorpion:1.75,rocketBot:1.56,heavyMech:1.58,railSniper:1.49,skyGuard:2.08}[h.kind]??h.cy);
  const d=Math.max(9,h.d-.7),x=h.x+arm*(h.kind==='ghostCaptain'?.8:.49);
  const shot=spawn(kind,x,d,{
    raid:true,bolt53:key,roadBolt:key,sourceId:h.kind,shooter:h,
    startY:y,y,cy:0,toX:h.marks[index],duration:raidFlight53(m,h.mutation),track:m.track||0
  });
  // 普通弹体的耐久沿用射手后期每阶 5% 的成长，重弹与狂暴精英另有加成。
  const scale=endless?1+.05*G.rank:1;
  shot.max=shot.hp=shot.hp*scale*(h.mutation==='狂暴'?1.35:1);
  sound('tick');
}
function flyBolt53(h,step){
  const b=boltTypes53[h.bolt53],f=clamp(h.age/h.duration,0,1);
  if(h.age<h.track)h.toX=approach(h.toX,G.x,4.2,step);
  // 在车头处结束轨迹，避免低帧率穿过骑手，冰冻只暂停弹体自身的时间。
  h.d=mix(h.d0,1.45,f);
  h.x=mix(h.x0,h.toX,f);
  h.y=mix(h.startY,b.y,f)+sin(PI*f)*b.arc;
  h.o.rotation.y=yawAt(h.d)+Math.atan2(h.toX-h.x0,h.d0);
  h.o.rotation.x=Math.atan2(h.startY-b.y-PI*b.arc*cos(PI*f),h.d0);
  h.o.rotation.z=h.age*(h.bolt53==='gust'?9:3.3);
  if(f<1)return;
  h.passed=true;h.live=false;
  const u=step?clamp((h.duration-h.age+step)/step,0,1):1;
  if(abs(h.x-mix(G.prevX,G.x,u))<h.w+impactRules.riderRadius){
    if(mix(G.prevAir,G.air,u)>=h.height+h.y)cleanJump(h);
    else if(G.super||G.inv){points(100);impactNote(guardName()+' · 未受伤','safe',.58)}
    else monsterHit53(h);
  }
  splash(new V(deltaX(h.d)+h.x,levelY(h.d)+h.y,-h.d),true);
}
function volley53(h,t){
  const m=h.move;
  if(!h.marks&&t>=h.windTime*(m.beam?.4:.57))aimVolley53(h);
  h.wind=clamp(t/h.windTime,0,1);
  const next=h.windTime+h.shotIndex*(m.gap||0)*(h.mutation==='狂暴'?.87:1);
  if(t>=next){
    const flight=raidFlight53(m,h.mutation);
    const blocked=raidRecovering()||!h.roadRisk&&(raidEventBusy()||!h.opener&&raidRoadBusy(flight));
    if(!blocked)launchBolt53(h,h.shotIndex);
    h.shotIndex++;
    h.recoilAt=t;
    if(blocked||h.shotIndex===h.marks.length){
      h.volleyEnd=t;
      h.retreatX=h.x;
      h.fired=!m.action;
    }
  }
  if(h.recoilAt!==undefined)h.attack=clamp(1-(t-h.recoilAt)/.32,0,1);
  if(h.kind==='polarBear'||h.kind==='blastGolem')h.exposed53=h.wind>.28;
  if(h.kind==='heavyMech'||h.kind==='goldScorpion')h.exposed53=h.shotIndex>0;
}
function shooter53(h,t){
  const {kind,move:m,spec:s}=h;
  // 近射复合精英留出冲刺距离。其他远程怪放完一轮就退场，不产生无预警的碰撞。
  h.d=Math.max(m.action?Math.max(19,(G.v+h.chargeSpeed)*1.42+2):12,h.d);
  if(s.y){
    h.y=s.y+.32*sin(t*3.6);
    h.o.rotation.z=.14*sin(t*3);
  }
  if(kind==='fireDrake'||kind==='wispJelly'||kind==='patrolDrone'){
    h.x=h.x0-h.side*(1-cos(t*(kind==='fireDrake'?2.36:1.8)))*1.26;
    h.o.rotation.z=-h.side*.29*sin(t*2.1);
  }
  if(kind==='cactus')h.o.rotation.z=.11*sin(11*t);
  if(kind==='squid'||kind==='crownSquid')h.o.scale.setScalar((h.elite?1.16:1)+.13*h.wind);
  if(kind==='seal')h.o.rotation.x=-.21*h.wind;
  h.o.rotation.y+=Math.atan2((h.marks?.[0]??G.x)-h.x,h.d);
  if(h.volleyEnd===undefined)volley53(h,t);
  if(h.volleyEnd===undefined||m.action)return;
  const retreat=t-h.volleyEnd;
  h.wind=1-ease(retreat/.32);
  h.attack=kind==='polarBear'||kind==='monkey'||kind==='seal'?1:1-ease(retreat/.4);
  if(s.y)h.y+=retreat*retreat*1.25;
  else h.x=mix(h.retreatX,h.side*7.6,ease(retreat/1.57));
  if(retreat>1.75)h.live=false;
}
// 路面怪先横移或做假动作，锁定后只读 toX。随距离完成招式，
// 加速接近或突然刹车都不会把最终碰撞盒留在预警圈外。
function stalk53(h,t,step){
  const action=h.move.action,s=h.side;
  let target=G.x,follow=2.65;
  switch(action){
    case 'snap':
      target=h.x0;follow=3;break;
    case 'cross':case 'swoop':
      target=h.x0;follow=3;
      h.o.rotation.z=-s*(action==='swoop'?.42:.13);
      break;
    case 'feint':
      target+=s*2.25*sin(Math.min(1,t/.83)*TAU);
      h.o.rotation.x=.26*sin(Math.min(1,t/.83)*TAU);
      follow=9;break;
    case 'slalom':case 'flank':
      target+=s*2.7*sin(4.95*t);
      h.o.rotation.z=s*.29*cos(t*4.95);
      follow=6.7;break;
    case 'zigzag':
      target+=s*2.26*sin(TAU*clamp(t/.84,0,1));
      h.o.rotation.y+=s*.58*cos(TAU*clamp(t/.84,0,1));
      follow=13;break;
    case 'scuttle':case 'tail':
      target+=s*1.83*cos(t*3.27);follow=5;break;
    case 'dart':
      target+=s*1.35*sin(t*8.6);follow=6.6;break;
    case 'burrow':
      h.cy=.39;target+=s*1.2*sin(t*3.8);break;
    case 'dive':
      h.y=h.spec.y+.33*sin(t*4.1);
      h.o.rotation.z=.22*sin(t*3.1);
      break;
    case 'smash':case 'staff':
      target+=s*1.25;break;
    case 'pounce':case 'hug':case 'lance':
      follow=2.02;break;
    case 'anchor':
      h.o.rotation.z=.16*sin(t*4.2);break;
    case 'explode':
      h.o.scale.setScalar(1+.055*sin(t*9));
      follow=1.7;break;
  }
  h.x=approach(h.x,clamp(target,-3.7,3.7),follow,step);
}
function commitRaid53(h){
  const action=h.move.action;
  h.locked=true;h.startX=h.x;h.startD=h.d;h.startY=h.y;h.bank=h.o.rotation.z;
  h.toX=G.x;
  if(action==='follow'||action==='pounce'||action==='slalom')h.toX=h.x;
  if(action==='flank'){
    const mark=h.marks[0];
    h.toX=raidLane53(mark+(mark>0?-2.84:2.84));
  }
  if(action==='explode')h.w=h.move.blast;
  if(action==='smash'||action==='hug'||action==='staff')h.w=h.spec.w+.23;
  if(h.chargeSpeed)h.dv=h.chargeSpeed;
  if(h.elite)sound('tick');
}
function strikeRaid53(h){
  const {move:m,side:s}=h,action=m.action;
  const f=clamp((h.startD-h.d)/Math.max(1,h.startD-2.1),0,1);
  const lunge=action==='snap'||action==='swoop'||action==='cross';
  const p=lunge?ease(f/.9):ease(f/.61);
  h.x=mix(h.startX,h.toX,p);
  h.wind=1-ease(f/.46);
  h.attack=ease((f-.06)/.33);
  h.exposed53=!!m.expose;
  h.o.rotation.z=h.bank*(1-p);
  switch(action){
    case 'rush':case 'feint':case 'zigzag':
      h.o.rotation.x=.18*h.wind-.11*h.attack;
      if(action==='zigzag')h.y=.43*sin(PI*f);
      break;
    case 'snap':
      h.wind=1-ease((f-.52)/.43);
      h.exposed53=f<.93;
      break;
    case 'smash':case 'hug':case 'staff':
      h.attack=ease(f/.25)*(1-.82*ease((f-.68)/.31));
      h.o.rotation.z=action==='hug'?0:s*.34*sin(f*PI);
      h.exposed53=f<.9;
      break;
    case 'slalom':case 'flank':case 'dart':
      h.o.rotation.z=s*(action==='dart'?.14:.29)*sin(f*TAU);
      break;
    case 'dive':case 'swoop':
      h.y=mix(h.startY,.64,ease(f/.93));
      h.o.rotation.x=.6*sin(PI*f);
      h.o.rotation.z=(action==='swoop'?-.57*s:.16)*sin(PI*f);
      break;
    case 'burrow':
      h.cy=mix(.39,h.spec.cy,h.attack);
      h.exposed53=h.attack>.2;
      break;
    case 'lance':case 'ram':case 'anchor':
      h.o.rotation.x=.21*h.attack;
      if(action==='anchor')h.o.rotation.y+=.51*s*sin(f*PI);
      break;
    case 'explode':
      h.o.scale.setScalar(1+.85*ease(f)+.062*sin(21*h.age));
      if(h.d<=1.44&&!h.detonated){
        h.detonated=true;
        burst(deltaX(h.d)+h.x,h.y+levelY(h.d),-h.d,h.w,h.kind==='bombFish'?0x57ffd3:0xff7630);
      }
      break;
    case 'cross':
      h.o.rotation.y+=s*.64*sin(PI*f);
      break;
  }
  // events.js 在判碰时会加回 h.y。飞扑和贴地爆炸的高度以路面为基准。
  if(h.spec.y||action==='zigzag')h.height=h.spec.height-h.y;
}
function rush53(h,t,step){
  const action=h.move.action;
  // 鲨鱼跃出、氮气甩脱、海鸥偷鱼和回收道具由原赛道与武器流程处理。
  if(action==='breach'||action==='steal'){
    h.fired=!!h.escape||h.d<1.44;
    if(action==='breach'&&h.age>=1.36&&h.d<=.85*G.v&&!h.locked){
      h.locked=true;h.toX=h.x;
    }
    return;
  }
  if(!h.locked){
    stalk53(h,t,step);
    const speed=Math.max(5,G.v+Math.max(h.dv,h.chargeSpeed));
    const count=(h.d-2)/speed;
    h.wind=clamp(raidLock53+.64-count,0,1);
    if(count>raidLock53)return;
    // 冲刺前至少给佯冲和折返一次完整的展示机会。
    if((action==='feint'||action==='zigzag')&&t<.84){
      h.d=Math.max(h.d,speed*raidLock53+2);
      return;
    }
    if(raidRecovering()||raidEventBusy()&&!h.roadRisk||!h.opener&&raidRoadBusy(count)||G.lockedLane){
      // 遇到突发事件时撤到路外，保留可射击的退场动作。
      h.passed=h.fired=true;h.withdraw=h.age;h.dv=0;
      return;
    }
    commitRaid53(h);
  }
  strikeRaid53(h);
  if(h.d<1.44)h.fired=true;
}
function monsterPose53(h){
  // 等待、冰冻和冲刺的显形规则一致。灯塔与普通命中都能解除隐身。
  if(h.spec.map===6)h.hidden53=!G.lit&&h.age>=h.visibleUntil&&!h.locked&&!h.marks;
  h.o.userData.pose53?.(h.age,h.wind,h.attack,h.hidden53,h.x0-h.x);
}
function chase(h,step){
  if(h.bolt53){flyBolt53(h,step);return}
  if(!h.spec)return;
  if(h.detonated){h.live=false;return}
  const t=h.age-h.delay;
  // 同组第二只可提前射击。第一只仍在近战、或最后一发尚在飞行时，延后出手。
  if(h.lead&&(t<0||h.lead.live&&!h.lead.fired&&!h.lead.passed||
      hazards.some(q=>q.live&&q.shooter===h.lead)||raidRecovering())){
    if(t>=0)h.delay=h.age+.12;
    h.d=h.d0;
    h.y=h.spec.y+(h.spec.y?.17*sin(h.age*3):0);
    monsterPose53(h);
    return;
  }
  h.lead=null;
  if(h.withdraw!==undefined){
    h.x=approach(h.x,h.side*7.65,3.1,step);
    if(h.age-h.withdraw>.78)h.live=false;
    return;
  }
  if(h.ice>0&&!step){h.d=h.prevD53??h.d0;monsterPose53(h);return}
  if(h.move.shot&&(!h.move.action||h.volleyEnd===undefined||t-h.volleyEnd<.45)){
    shooter53(h,t);
  }else{
    rush53(h,t,step);
  }
  h.prevD53=h.d;
  if(h.kind==='crab'||h.kind==='goldCrab'){
    h.o.scale.setScalar(h.elite?1.46:1.31);
    h.o.rotation.z=.12*sin(t*17);
  }
  monsterPose53(h);
}
function plateIntact53(h){return h.plateFloor<1&&h.hp>h.max*h.plateFloor}
function monsterScale53(h){
  if(!h?.spec||!h.move)return 1;
  const m=h.move;
  let scale=h.exposed53?(m.expose||1):(m.guard||1);
  if(plateIntact53(h))scale*=.69;
  if(h.spec.map===6){
    if(!h.hidden53||G.lit)scale*=1.36;
    // 首次命中就显形。只在持续有光或继续命中时延长这段窗口。
    h.visibleUntil=h.age+1.78;
    if(h.hidden53)monsterPose53(h);
  }
  return scale;
}
// 仅在实际命中时施加附带状态，闪避、护盾和无敌均沿用 hurt 的判定。
// 返回 true 表示已消费这次碰撞，普通撞击返回 false 交给赛道按碰撞强度处理。
function monsterHit53(h){
  const key=h.bolt53||h.monsterId;
  let message;
  switch(key){
    case 'banana':message='踩中香蕉皮';break;
    case 'ice':case 'penguin':case 'penguinChief':message='轮胎打滑';break;
    case 'sting':case 'scorpion':case 'goldScorpion':message='中毒 · 氮气流失';break;
    case 'shock':case 'thunderBird':case 'thunderEagle':message='电击 · 氮气锁定';break;
    case 'ghost':case 'mummy':message='车轮被缠 · 起跳解脱';break;
    case 'skull':message='骷髅弹溅墨';break;
    case 'gust':message='旋风冲击';break;
    case 'bombFish':case 'fireOrb':message=seaNames[key]+'引爆';break;
    default:
      if(!h.bolt53)return false;
      message=boltTypes53[key].name+'命中';
  }
  if(key==='bombFish'||key==='fireOrb')h.live=false;
  if(!hurt(impactCost(h),message)||G.state!=='race')return true;
  switch(key){
    case 'banana':G.slip=Math.max(G.slip,1.24);break;
    case 'penguin':case 'penguinChief':case 'ice':
      G.slip=Math.max(G.slip,.81);break;
    case 'sting':case 'scorpion':case 'goldScorpion':
      G.nitro=Math.max(0,G.nitro-24);break;
    case 'shock':case 'thunderBird':case 'thunderEagle':
      G.nitroLock=Math.max(G.nitroLock,1.67);break;
    case 'ghost':case 'mummy':
      G.claw=Math.max(G.claw,1.12);break;
    case 'skull':G.inked=Math.max(G.inked,1.02);break;
    case 'gust':
      G.dx=(h.toX>=h.x0?1:-1)*11;
      G.x=clamp(G.x+Math.sign(G.dx)*.56,-widthAt(0)+.69,widthAt(0)-.69);
      break;
  }
  return true;
}
// 第一人称看不到车头正下方，预警画在前方同一车道上。圈宽按实际碰撞范围投影。
function raidMark53(x,radius,tracking,beam){
  const d=(G.chase?4.2:6.65)+G.air*1.13;
  const mid=deltaX(d)+x,y=levelY(d)+.11;
  const p=new V(mid,y,-d).project(view);
  if(p.z< -1||p.z>1)return;
  const edge=new V(mid+radius+.285,y,-d).project(view);
  const cx=(p.x+1)*W/2,cy=(1-p.y)*H/2,rx=clamp(abs(edge.x-p.x)*W/2,12,W*.36);
  ctx.fillStyle=tracking?'rgba(255,175,28,.29)':'rgba(255,45,35,.43)';
  ctx.strokeStyle=tracking?'#ffc740':'#ffeb8e';ctx.lineWidth=2;
  ctx.beginPath();ctx.ellipse(cx,cy,rx,clamp(rx*.24,6,19),0,0,TAU);
  ctx.fill();ctx.stroke();
  if(beam){
    const muzzle=poolPoint(beam).project(view);
    ctx.beginPath();ctx.moveTo((1+muzzle.x)*W/2,(1-muzzle.y)*H/2);ctx.lineTo(cx,cy);
    ctx.strokeStyle=tracking?'#ffb32f':'#ff275f';ctx.lineWidth=tracking?1.6:3;ctx.stroke();
  }
}
function raidWarning53(h){
  if(h.passed||h.lead||h.d<1.46)return;
  if(h.kind==='ball'||h.bolt53){
    raidMark53(h.toX,h.w,h.age<h.track);
  }else if(h.locked){
    raidMark53(h.toX,h.w,false);
  }else if(h.move?.shot&&h.volleyEnd===undefined){
    const beam=h.move.beam?h:null;
    if(h.marks){
      for(let i=h.shotIndex;i<h.marks.length;i++){
        if(h.marks.indexOf(h.marks[i],h.shotIndex)!==i)continue;
        raidMark53(h.marks[i],boltTypes53[h.move.shot].w,!!h.move.track,beam);
      }
    }else if(beam)raidMark53(G.x,boltTypes53[h.move.shot].w,true,h);
  }
}
function raidLabel53(h){
  if(h.bolt53)return (h.age<h.track?'追踪 · ':'！')+boltTypes53[h.bolt53].name;
  if(h.kind==='ball')return '！水弹';
  const name=seaNames[h.kind];
  if(!name||!h.move)return name;
  if(h.lead)return name+' · 待攻';
  if(h.hidden53)return '幽光 · 射击显形';
  if(h.fired)return h.kind==='bird'&&h.stolen?'海鸥 · 追回小鱼':name;
  const prefix=plateIntact53(h)?'护甲 ':h.mutation?h.mutation+' ':'';
  const hint=h.exposed53?'弱点开放':h.locked&&h.move.blast?'离开爆心':
    h.locked&&h.move.action!=='breach'?'已锁定 · 横闪':h.move.hint;
  return prefix+name+(h.move.action&&impactCost(h)>1?' −2 ♥':'')+' · '+hint;
}
function drawEnemy(h){
  const bolt=h.kind==='ball'||h.bolt53,named=seaNames[h.kind];
  if(!h.live||!h.o||h.hp<=0||h.d<.6||h.d>(bolt?75:48)||(!named&&!bolt&&h.hp>=h.max))return;
  ctx.save();
  raidWarning53(h);
  const p=poolPoint(h);
  p.y+=h.hidden53?.93:bolt?.91:h.kind==='shark'?2.35:h.elite?2.32:h.spec?.y?1.51:1.69;
  p.project(view);
  if(p.z>=-1&&p.z<=1&&abs(p.x)<1.19&&abs(p.y)<1.13){
    const x=(p.x+1)*W/2,y=(1-p.y)*H/2,w=clamp(1250/h.d,bolt?26:42,bolt?54:91);
    const msg=raidLabel53(h);
    if(msg){
      const size=clamp(Math.min(W,H)*.021,12,18);
      ctx.font='900 '+size+'px sans-serif';
      ctx.textAlign='center';ctx.lineJoin='round';ctx.strokeStyle='#251636';ctx.lineWidth=4;
      const limit=Math.min(W*.45,size*14),half=Math.min(limit,ctx.measureText(msg).width)*.5;
      const tx=clamp(x,half+4,W-half-4);
      ctx.strokeText(msg,tx,y-7,limit);
      ctx.fillStyle=h.hidden53?'#88ffde':h.exposed53?'#8cffff':bolt||h.elite?'#ffdc62':'#fff';
      ctx.fillText(msg,tx,y-7,limit);
    }
    ctx.fillStyle='#0d294a';ctx.fillRect(x-w/2-2,y-2,w+4,9);
    ctx.fillStyle=h.ice>0?'#57e9ff':h.elite?'#ffca25':named||bolt?'#ff4354':'#ffca25';
    ctx.fillRect(x-w/2,y,w*clamp(h.hp/h.max,0,1),5);
    if(plateIntact53(h)){
      ctx.fillStyle='#72e4ff';
      ctx.fillRect(x-w/2+h.plateFloor*w,y,(h.hp/h.max-h.plateFloor)*w,5);
    }
    if(h.wind>0&&!h.fired&&!h.locked){
      ctx.fillStyle='#fff1aa';ctx.fillRect(x-w/2,y+8,w*h.wind,2);
    }
  }
  ctx.restore();
}
