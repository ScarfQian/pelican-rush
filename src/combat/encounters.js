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
// 开局后按当前岛和变体读取节拍，首页加载时不访问赛道状态。
const tideRules54={...raids.tide54,reaction:CONFIG.progression.tide.warningSeconds};
const raidTactics55=raids.hunt55;
const raidTactics56=raids.tactics56;
const raidDepth56=()=>endless&&!G.secret&&G.stage<3?pactDepth56(G.tide56):0;
const foeRoles56=new Map(Object.entries(raidTactics56.roles).flatMap(([role,ids])=>ids.map(id=>[id,role])));
const foeTips56={'先锋':'横闪','狙击':'拦弹','重装':'破甲','支援':'优先打','控制':'先躲','自爆':'离圈','召唤':'打断','猎杀':'变向'};
function roleFor56(kind,elite,extra,depth){
  if(extra.support56&&extra.pair55?.dual58)return '支援';
  if(!depth||(!elite&&depth<2)||extra.opener||extra.roadRisk||extra.minion54)return '';
  if(extra.pair55)return extra.support56?'支援':extra.slot54===0?'狙击':'先锋';
  const role=foeRoles56.get(kind);
  if(role==='支援'&&!extra.team54)return monsterMoves53[kind].shot?'狙击':'先锋';
  return role;
}
// 只预测落点，锁定后不追着骑手改道。跳起、滑翔、横闪都可用反向操作骗开攻击。
function landingAim56(){
  if(G.dodge)return raidLane53(G.dodgeTo);
  const air=G.air>0?(G.vy+Math.sqrt(G.vy*G.vy+2*jumpRules.fallGravity*G.air))/jumpRules.fallGravity:0;
  return raidLane53(G.x+G.dx*clamp(G.gliding?.68:air,.24,.72));
}
function outsideLane56(h,aim,radius){
  if(h.safe56===undefined)return aim;
  const gap=radius+impactRules.riderRadius+raidTactics56.laneBuffer;
  if(abs(aim-h.safe56)>=gap)return aim;
  const side=h.safe56?-Math.sign(h.safe56):Math.sign(aim)||h.side;
  return raidLane53(h.safe56+side*gap);
}
const hasTrait54=(h,name)=>!!h?.traits54?.includes(name);
const foeOrder54=(h,salt)=>stream53(G.tourSeed,lap54()*503+h*23+salt);
const foeDelay54=damage=>tideRules54.reaction[damage]+tideRules54.warningMargin;
function calmSea54(){
  const t=G.roadSeconds,ends=phaseEnds55();
  return G.stage===3||!!G.secret||G.flying||t>=ends[5]||t>=ends[2]&&t<ends[3];
}
function traitSet54(elite,extra,token,move,role){
  if(!endless||extra.minion54||extra.roadRisk||extra.opener||G.roadSeconds<phaseEnds55()[0])return [];
  const w=world54(),b=band54();
  const baseCount=elite?(w>=5?2+foeOrder54(token,3)%2:w>=3?2:w>=2||b>=5?1:0):
    w>=5?1+foeOrder54(token,5)%3:w>=4?1:w>=2&&token%3===0?1:0;
  // 夹击只允许防御类强化，不追加反击、控制、幼体或改变两路的攻击时刻。
  const chosen=role==='召唤'?['召唤']:role==='支援'?['守护']:[];
  const count=Math.max(chosen.length,baseCount,elite&&raidDepth56()>=5?2:0);
  const pool=extra.pair55?(extra.pair55.ids.length===3?['坚甲','吸血']:['坚甲','守护','吸血']):tideRules54.traits.slice();
  // 单体没有守护对象。召唤、分裂和死亡爆炸互斥，不让衍生单位继续繁殖。
  if(!extra.team54){
    pool.splice(pool.indexOf('守护'),1);
    if(!move.shot)pool.splice(pool.indexOf('吸血'),1);
  }
  while(pool.length&&chosen.length<Math.min(count,3,tideRules54.maxTraits)){
    const id=pool.splice(foeOrder54(token,19+pool.length)%pool.length,1)[0];
    if(chosen.includes(id))continue;
    if(tideRules54.exclusions.some(group=>group.includes(id)&&chosen.some(t=>group.includes(t))))continue;
    chosen.push(id);
  }
  return chosen;
}
function monster(kind,x,d,extra={}){
  if(extra.elite&&kind==='crab')kind='goldCrab';
  if(extra.elite&&kind==='squid')kind='crownSquid';
  const m=fieldGuide53.get(kind),elite=m.elite,b=endless?band54():1;
  const token=endless?++G.reefWave54.token:0;
  const depth=raidDepth56(),role56=roleFor56(kind,elite,extra,depth);
  const traits=traitSet54(elite,extra,token,monsterMoves53[kind],role56);
  const advanced=endless&&!extra.minion54&&!extra.roadRisk&&!extra.opener&&
    (elite?b>=5:b>=3&&G.roadSeconds>=phaseEnds55()[0]||world54()>=2);
  let move=advanced?{...monsterMoves53[kind],...advancedFoes54[kind]}:monsterMoves53[kind];
  if(role56==='狙击'&&!extra.pair55)move={...move,beam:true,wind:Math.max(1.13,move.wind||0)};
  if(role56==='自爆')move={...move,blast:Math.min(2,move.blast+.1)};
  // 耐久倍率已含圈数和周目。spawn 对旧海湾路障的修正不能再次加在正式波次上。
  const tuning=endless?tune54():null;
  const scale=endless?(elite?tuning.elite*raidTactics56.eliteHealth[depth]:tuning.normal):1+.48*G.pressure;
  const hp=Math.max(1,Math.round(m.hp*scale*(elite?raids.elite.healthFactor:1)*(extra.minion54?.42:1)));
  const armored=role56==='重装'||endless&&b>=4&&!extra.minion54&&!extra.roadRisk&&!extra.opener&&
    (elite||extra.vanguard54||token%3===0);
  const armor=(armored?.31:0)+(traits.includes('坚甲')?.27:0)+(armored&&G.variant===2&&elite?.09:0);
  const mutation=traits.join('·');
  const h=spawn(kind,x,d,{
    dv:move.action?1.7:0,delay:0,side:x<0?-1:1,...extra,
    raid:true,monsterId:kind,spec:m,move,elite,mutation,w:m.w,height:m.height,cy:m.cy,y:m.y,
    plateFloor:1-armor,hidden53:m.map===6&&!G.lit,visibleUntil:0,exposed53:false,
    shotIndex:0,wind:0,attack:0,locked:false,fired:false,
    token54:token,traits54:traits,role56,advanced54:advanced,bodyFront54:move.blast?1.44:.96
  });
  h.hp=h.max=hp;
  const fast=hasTrait54(h,'迅捷');
  h.windTime=Math.max(.67,(move.wind||raids.lockSeconds)-(fast?.14:0));
  h.chargeSpeed=(move.dash||0)+(fast?1.72:0);
  if(role56==='先锋'&&!extra.pair55)h.chargeSpeed=Math.max(h.chargeSpeed,2.1)+1.16;
  if(endless){
    h.family54=extra.family54||'foe:'+lap54()+':'+token;
    const blade=G.surge54===1&&world54()>=6&&extra.vanguard54&&!elite&&move.action&&!move.shot;
    h.cost54=extra.minion54?1:elite||blade||impactRules.heavy.includes(kind)?2:1;
    h.crusher54=!!(extra.captain54&&move.crusher&&b>=8&&G.roadSeconds>=phaseEnds55()[4]);
    if(h.crusher54)h.cost54=3;
    if(fast)h.dv+=1.1;
    if(extra.minion54){h.w*=.74;h.height*=.74;h.cy*=.74;h.o.scale.setScalar(.74)}
  }
  if(h.o.userData.pose53)h.o.userData.pose53(0,0,0,h.hidden53);
  seeMonster(kind);
  return h;
}
function firstWave(spawnOpening=true){
  const map=endless?G.map:0,roster=islandFoes53[map];
  trimMonsterPool53(map);
  G.wave=0;G.waveIn=raids.firstVolley;G.eliteIndex=0;
  if(endless)G.reefWave54={token:0,phase:-1,next:raids.firstVolley,serial:0,eliteSent:false,
    notices:new Set(),adds:[],spawned:0,pair55:null,squads56:0,stormUntil56:0,controlUntil55:0};
  G.raidOrder=roster.common.slice(1);
  G.eliteDue=endless?phaseEnds55()[1]:quick?raids.elite.quickFirst:raids.elite.first;
  // 试炼跳过开场怪，首领援军仍需同一套计数和出怪队列。
  if(!spawnOpening)return;
  const id=roster.common[0];
  G.lastMonster=id;
  monster(id,0,raids.opening,{dv:1,opener:true});
  warn(seaNames[id]+' · '+(id==='crab'?'射击、跳跃或横闪':monsterMoves53[id].hint),2.4,true,'crosshair');
}
function raidRecovering(){
  const rest=endless&&lap54()>=raidTactics55.recoveryLap?raidTactics55.hitRest:raids.hitRest;
  return G.elapsed-G.lastHitTime<rest;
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
// 冒险和快速挑战保留海湾的原始波次、精英周期与难度。
function enemyWaves(dt){
  if(G.stage===3||G.secret||G.flying)return;
  if(endless){enemyWaves54();return}
  const now=G.elapsed;
  G.waveIn-=dt;
  if(G.waveIn>0||raidRecovering())return;
  if(quick?G.time<4:now>=135-raids.bossBuffer)return;
  const until=G.eliteDue-now,elite=until<=0&&G.wave>0;
  if(G.wave>0&&until>0&&until<raids.minimum-.01)return;
  const roster=islandFoes53[0],side=G.wave%2?1:-1;
  const id=elite?roster.elite[(1+G.eliteIndex)%2]:nextCommon53(roster);
  const move=monsterMoves53[id],reach=clamp(G.v*2.65,elite?36:31,48);
  if(G.wave>0){
    if(raidEventBusy()||rainbowH(0)||rainbowH(18)||split(0)||split(16)||G.lockedLane)return;
    if(hazards.some(h=>h.live&&!h.passed&&h.d>0&&(h.kind==='ball'||h.bolt53||h.raid&&!h.fired)))return;
    const eta=raidETA53(id,reach),last=eta+((move.lanes?.length||1)-1)*(move.gap||0);
    if(raidRoadBusy(eta)||last>eta&&raidRoadBusy(last)){
      G.nextWall=Math.max(G.nextWall,G.v*(elite?1.85:1.03));return;
    }
  }
  raidSpawn53(id,side,reach);
  if(elite){
    G.eliteIndex++;
    G.eliteDue=Math.max(G.eliteDue+raids.elite.period,now+raids.elite.spacing);
    G.waveIn=raids.restSeconds;
    warn(seaNames[id]+' · '+move.hint,2.25,true,'crosshair');
    G.nextWall=Math.max(G.nextWall,G.v*4-48);
    G.eventDue=Math.max(G.eventDue,G.elapsed+4);
  }else{
    G.wave++;G.lastMonster=id;
    const sprint=until<=raids.sprintSeconds;
    const interval=raids.interval-1.15*G.pressure-(quick?.55:0)-(sprint?1.3:0);
    G.waveIn=Math.max(raids.minimum,interval);
    if(until<2*raids.minimum)G.waveIn=Math.max(raids.minimum,until);
    else G.waveIn=Math.min(G.waveIn,until-raids.minimum);
  }
}

function fieldCount54(bolts){
  let count=0;
  for(const h of hazards)if(h.live&&(!h.passed||h.drill56)&&(bolts?h.bolt53:h.monsterId))count++;
  return count;
}
function activeFoe54(h){
  return h.live&&!h.passed&&h.d>0&&(h.bolt53||h.kind==='ball'||h.monsterId&&!h.fired);
}
function blocked54(h,eta){
  // 受击恢复由 chase 暂停蓄力，只有真正的赛道冲突才放弃本次攻击。
  return G.lockedLane||split(0)||rainbowH(0)||
    h.safe56!==undefined&&pairRoadBusy55(h.safe56,eta+.35,h.wave54)||
    (!h.roadRisk&&(raidEventBusy()||baySupply))||raidRoadBusy(eta);
}
function tideHint54(id,msg,seconds=1.9){
  const s=G.reefWave54;
  if(!s||calmSea54())return false;
  if(s.notices.has(id))return true;
  if(G.notice>0)return false;
  const ends=phaseEnds55(),end=G.roadSeconds<ends[2]?ends[2]:ends[5];
  if(G.roadSeconds+seconds>=end)return false;
  s.notices.add(id);warn(msg,seconds,true,'crosshair');
  return true;
}
// 先选出不同攻击方式的搭档，再允许跨岛。海鸥和鲨鱼由赛道控制起飞，不做等待中的僚机。
function partner54(ids,wantShot,token,elite=false,foreign=false){
  const map=foreign?(G.map+1+foeOrder54(token,43)%7)%8:G.map;
  const pool=islandFoes53[map][elite?'elite':'common'];
  const allowed=pool.filter(k=>!ids.includes(k)&&k!=='bird'&&k!=='shark');
  const preferred=allowed.filter(k=>!!monsterMoves53[k].shot===wantShot);
  const choices=preferred.length?preferred:allowed;
  return choices[foeOrder54(token,27)%choices.length];
}
function formation54(s,roster,elite,phase){
  const b=band54(),w=world54(),index=s.serial,late=phase===4;
  const ids=[elite?roster.elite[G.eliteIndex%2]:nextCommon53(roster)];
  let title='',vanguard=-1;
  if(elite){
    if(b>=6){
      ids.push(roster.elite[(G.eliteIndex+1)%2]);
      title='双精英接力';
    }
    if(b>=7){
      const guard=partner54(ids,false,index+17,false,w>=3);
      if(guard){ids.unshift(guard);title='前哨 → 双精英';vanguard=0}
    }
    if(w>=4){
      const captain=partner54(ids,true,index+41,true,true);
      if(captain){ids.push(captain);title='精英军团'}
    }
  }else if(phase!==0&&b>=2){
    const foreign=w>=3&&(late||index%2===0);
    const other=partner54(ids,!monsterMoves53[ids[0]].shot,index,false,foreign);
    if(other){
      ids.push(other);
      title=foreign?'跨岛夹击':monsterMoves53[ids[0]].shot?'掩护射击 → 近袭':'前锋 → 远射';
    }
    if(b>=3&&(late||index%2===1)){
      const extra=partner54(ids,!!monsterMoves53[ids[0]].shot,index+9,false,w>=3);
      if(extra){ids.push(extra);title=foreign?'跨岛混编':'混合突袭'}
    }
    if(late&&b>=7&&index%2===0){
      const escort=roster.elite[index%roster.elite.length];
      ids[ids.length-1]=escort;title='精英前哨';
      vanguard=ids.findIndex(k=>!fieldGuide53.get(k).elite&&monsterMoves53[k].action&&!monsterMoves53[k].shot);
    }
  }
  return {ids,title,vanguard};
}
function formationMember54(id,slot,total,side,base,lead,vanguard,captain,pair55){
  const move=monsterMoves53[id],wing=slot%2?-side:side;
  const edge=['snap','cross','swoop'].includes(move.action);
  const x=edge?wing*3.62:move.shot?wing*2.55:
    slot>0?wing*(slot===2?1.54:3.13):raidLane53(G.x+wing*(move.action==='breach'?0:1.32));
  const d=Math.min(47,base+slot*4.3);
  return monster(id,x,d,{side:wing,lead:pair55?null:lead,team54:total>1,slot54:slot,vanguard54:vanguard,
    pair55,support56:!!pair55&&slot===2,family54:pair55?.family,delay:pair55?0:slot*tideRules54.escortDelay,
    escort:slot>0&&!vanguard&&!captain,captain54:captain});
}
function riderBound55(){
  return G.frozen54>0||G.saved||G.stun||G.slip||G.claw;
}
// 标出的空道必须能横移抵达，不能要求连续闪避。分叉、强制跳跃及横穿空道的路障优先。
function pairRoadBusy55(safe,seconds,wave){
  const v=Math.max(5,G.v),reach=v*seconds;
  if(G.lockedLane||split(0)||split(reach*.5)||split(reach)||rainbowH(0)||rainbowH(reach))return true;
  for(const h of hazards){
    if(!h.live||h.passed||h.d<=0||h.pair55)continue;
    if(wave!==undefined&&(h.wave54===wave||h.shooter?.wave54===wave))continue;
    if(h.roadRisk||h.elite||h.bolt53||h.kind==='ball'||h.raid&&h.locked)return true;
    if(h.raid)continue;
    const eta=h.kind==='slap'?h.countdown:h.d/Math.max(5,v+h.dv);
    if(eta>seconds)continue;
    if(h.dx||['gap','sign','slap','wave','rail','van','portal','ramp'].includes(h.kind))return true;
    const entry=eta<1.1?clamp(h.x,Math.min(G.x,safe),Math.max(G.x,safe)):safe;
    if(abs(h.x-entry)<h.w+impactRules.riderRadius+.55)return true;
  }
  return false;
}
// 灾害只交接下一波的出场顺序。事件、危区及飞弹全部离开后才可释放，不插入额外波次。
function afterDisaster56(){
  const s=G.reefWave54,t=G.roadSeconds,r=raidTactics56;
  if(!s||raidDepth56()<3||s.phase!==4||phaseEnds55()[4]-t<5)return;
  s.stormUntil56=Math.min(phaseEnds55()[4],t+r.postStormWindow);
  s.next=t+r.postStormDelay;
  G.nextWall=Math.max(G.nextWall,G.v*3.35);
}
function safeMix56(){
  const lane=raidTactics55.laneWidth,side=G.x<0?-1:1;
  const lanes=abs(G.x)<lane*.5?[side*lane,-side*lane,0]:[0,side*lane];
  return lanes.find(x=>!pairRoadBusy55(x,3.15));
}
function planPair55(s,phase,left){
  const r=raidTactics55,span=r.pairWind+r.pairFlight+r.pairGap;
  const depth=raidDepth56(),storm=s.stormUntil56>G.roadSeconds;
  const limit=phase===1&&depth<5?1:raidTactics56.squads[depth];
  if((phase!==1&&phase!==4)||s.squads56>=limit||
      (lap54()<r.pairLap&&depth<2)||left<span+r.pairBuffer||
      G.trick||G.dodge||G.notice||riderBound55())return null;
  const pair=r.pairs[G.map];
  if(!pair||!monsterMoves53[pair[0]].shot||!monsterMoves53[pair[1]].action)return null;
  const veteran58=endless&&!weekly56&&!G.secret&&lap54()>=33;
  const triple=storm||depth>=6||depth===5&&s.squads56===1||veteran58&&phase===4&&!s.squads56;
  const ids=depth>=5&&s.squads56===1?raidTactics56.secondLine[G.map]:
    triple?[...pair,raidTactics56.support[G.map]]:pair;
  const lane=r.laneWidth,side=G.x<0?-1:G.x>0?1:s.serial%2?1:-1;
  const center=abs(G.x)<lane*.5;
  // 在边道时留中道；在中道时留较近的边道。第一发锁近道，第二击封另一道。
  const safe=center?side*lane:0;
  if(pairRoadBusy55(safe,span+.45)||raidRoadBusy(r.pairWind+r.pairFlight)||raidRoadBusy(span))return null;
  const escape=safe<0?'左道':safe>0?'右道':'中道';
  const dual58=veteran58&&triple;
  const echo57=(depth>=7||dual58)&&left>=span+.8+r.pairFlight+r.pairBuffer;
  const hint=dual58?'标记或击破支援 · 走'+escape:echo57?'支援会回射 · 优先击破 · 走'+escape:
    triple?(storm?'灾后夹击':'三怪夹击')+' · 先打支援 · 走'+escape:'① 红圈远射 · ② 橙圈近冲 · 走'+escape;
  return {ids,span,safe,escape,hint,echo57,echoAt57:0,dual58,
    shotX:center?0:side*lane,rushX:-side*lane,family:'pair:'+lap54()+':'+s.serial,
    cutoff:phaseEnds55()[phase]-.5,gun:null,blade:null,bolt:null};
}
function armPair55(p,h){
  h.introduced54=true;
  if(h.support56){
    p.support=h;h.visibleUntil=p.span+5;
    if(p.dual58)p.probe58={type:'object',ref:h};
    if(p.echo57)p.echoMove57={shot:monsterMoves53[p.ids[0]].shot,lanes:[0],track:0,flight:raidTactics55.pairFlight};
  }else if(h.move.shot){
    p.gun=h;
    // 仅本次协同改为单发直线弹，绝不把普通招式的追踪、热区或散射带到空道。
    h.move={...h.move,lanes:[0],track:0,zone:0,flight:raidTactics55.pairFlight};
    h.windTime=raidTactics55.pairWind;h.marks=[p.shotX];
  }else{
    p.blade=h;
    commitRaid53(h);
    h.toX=p.rushX;h.lockAt54=h.age;h.hold54=h.left55=p.span;
    if(h.move.slam)h.w=h.move.slam;
  }
}
// 支援只复现第一发的弹种和原落点。等两击都已结束再蓄力，始终保留同一条空道。
function supportShot57(p,t){
  const h=p.support;
  if(!p.echo57||!h?.live||h.passed||riderBound55()||raidRecovering()||G.trick||
     fieldCount54(true)>=tideRules54.maxBolts)return false;
  if(!p.echoAt57){
    h.move=p.echoMove57;h.marks=[p.shotX];h.safe56=p.safe;
    p.echoAt57=t+.8;
    p.echoFlight57=flightTime54(h,0);
  }
  const remaining=Math.max(0,p.echoAt57-t)+p.echoFlight57;
  if(t+remaining+.15>=p.cutoff||pairRoadBusy55(p.safe,remaining+.45))return false;
  G.nextWall=Math.max(G.nextWall,G.v*(remaining+.45));
  if(t<p.echoAt57)return true;
  launchBolt53(h,0);
  p.bolt.echo57=true;
  p.echo57=false;
  withdrawFoe54(h);
  return true;
}
function pairActive55(s,t){
  const p=s.pair55;
  if(!p)return false;
  // 标记只拆掉本次支援的守护和未发射的回射。飞弹一旦离膛，仍须按原标记拦截或闪避。
  if(p.dual58&&p.support?.live&&!p.support.passed&&!p.disarmed58&&legendKit56.marked(p.probe58)){
    p.disarmed58=true;p.echo57=false;p.echoAt57=0;
    pop('标记生效 · 守护与回射解除','#98ffdb',.42);
  }
  const bolt=p.bolt?.live&&!p.bolt.passed;
  const shooter=p.gun.live&&!p.gun.fired,blade=p.blade.live&&!p.blade.passed;
  const left=blade?p.blade.left55:bolt?p.bolt.duration-p.bolt.age:
    p.gun.windTime-p.gun.age+p.gun.delay+raidTactics55.pairFlight;
  // 已挡下或吃到一击，整对消耗。即便冰冻使第二击晚于同源表的有效期，也不会补扣。
  const done=!bolt&&!shooter&&!blade;
  const cancel=G.families54.has(p.family)||t>=p.cutoff||raidEventBusy()||baySupply;
  if(done&&!cancel&&supportShot57(p,t))return true;
  if(done||cancel||pairRoadBusy55(p.safe,left+.45)){
    if(bolt)p.bolt.live=false;
    if(shooter)withdrawFoe54(p.gun);
    if(blade)withdrawFoe54(p.blade);
    if(p.support?.live)withdrawFoe54(p.support);
    if($('tip').textContent===p.hint)G.toast=0;
    if(raidDepth56()>=2)s.next=Math.max(s.next,t+.82);
    s.pair55=null;return false;
  }
  G.nextWall=Math.max(G.nextWall,G.v*(left+.45));
  return true;
}
function enemyWaves54(){
  const t=G.roadSeconds,s=G.reefWave54,r=tideRules54;
  const depth=raidDepth56();
  if(pairActive55(s,t))return;
  const ends=phaseEnds55(),one=ends[1],two=ends[4];
  const phase=ends.findIndex(end=>t<end);
  if(phase<0)return;
  const elite=phase===2||phase===5;
  if(s.phase!==phase){
    s.phase=phase;s.eliteSent=false;s.squads56=0;s.stormUntil56=0;s.spawned=0;s.adds.length=0;
    s.next=phase===0?raids.firstVolley:t;
    // 让地图先登记开段事件，避免在事件预告出现前一帧抢占攻击位置。
    if((phase===1||phase===4)&&(lap54()>=raidTactics55.pairLap||depth>=2))s.next+=1.05;
    G.eliteDue=phase<=2?one:two;
  }
  // 补给和首领前的引导由主流程发布。队列在边界清空，绝不把上一段待机的怪物带到下一段。
  if(phase===3||phase===6)return;
  const left=ends[phase]-t;
  if(left<=2.7&&phase!==0){
    if(!elite)G.nextWall=Math.max(G.nextWall,G.v*2.25);
    return;
  }
  if(elite&&!s.eliteSent){
    G.nextWall=Math.max(G.nextWall,G.v*1.94);
    G.eventDue=Math.max(G.eventDue,G.elapsed+1.26);
  }
  if(raidRecovering()||riderBound55())return;
  if(s.adds.length){runReinforcement54(s,t);return}
  G.waveIn=Math.max(0,s.next-t);
  if(t<s.next||elite&&s.eliteSent)return;
  const busy=hazards.some(activeFoe54);
  if(busy||baySupply||raidEventBusy()||G.lockedLane||rainbowH(0)||split(0)||split(15))return;
  if(!phase&&fieldCount54(false))return;
  const roster=islandFoes53[G.map];
  const pair=planPair55(s,phase,left);
  if(!pair&&s.stormUntil56>t+1&&s.squads56<raidTactics56.squads[depth]){
    // 灾害的最后一道预警还在消退时稍候；留给普通波次的时间不足就取消配合。
    s.next=t+.16;return;
  }
  const {ids,title,vanguard}=pair?{ids:pair.ids,title:'',vanguard:-1}:formation54(s,roster,elite,phase);
  if(fieldCount54(false)+ids.length>r.maxBodies)return;
  // 第九圈后的普通混编与高潮位战术组同样预留一条能到达的车道。没有空道就顺延。
  const reserveLane=!pair&&!elite&&ids.length>1&&(lap54()>=9||depth>=5||s.stormUntil56>t);
  const safe=reserveLane?safeMix56():undefined;
  if(reserveLane&&safe===undefined){
    G.nextWall=Math.max(G.nextWall,G.v*1.46);s.next=t+.18;return;
  }
  const reach=clamp(G.v*2.56,elite?34:29,ids.length>=3?35:42);
  if(!elite&&!pair&&raidRoadBusy(raidETA53(ids[0],reach))){
    G.nextWall=Math.max(G.nextWall,G.v*1.24);return;
  }
  let lead=null;
  const side=s.serial%2?1:-1;
  for(let i=0;i<ids.length;i++){
    const h=formationMember54(ids[i],i,ids.length,side,reach,lead,i===vanguard,elite&&i===vanguard+1,pair);
    h.wave54=s.serial;
    if(reserveLane)h.safe56=safe;
    if(pair)armPair55(pair,h);
    lead=h;
  }
  s.serial++;s.spawned=0;s.stormUntil56=0;
  if(elite){
    s.eliteSent=true;G.eliteIndex++;
    G.eliteDue=phase===2?two:routeLength;
    tideHint54('elite'+phase,(title||seaNames[ids[0]])+' · 依红圈依次闪避',2.2);
  }else if(pair){
    s.pair55=pair;s.squads56++;G.wave++;G.lastMonster=ids[0];
    G.nextWall=Math.max(G.nextWall,G.v*(pair.span+.45));
    // 双线自带地面倒计时，使用次级提示，给同帧开启的地图事件保留预警栏。
    say(pair.hint,2.45);
    sound('tick');
  }else{
    G.wave++;G.lastMonster=ids[0];G.raidOrder.shift();
    if(reserveLane){
      const name=safe<0?'左道':safe>0?'右道':'中道';
      if(!G.notice)say('混编来袭 · 走'+name+'避开攻击',2.1);
    }else if(title)tideHint54(title,title+' · 优先打掉待攻目标');
  }
  const interval=Math.max(2.42,tune54().interval*raidTactics56.intervalScale[depth]);
  s.next=t+interval;G.waveIn=interval;
  if(ids.length>1||elite){
    const reserve=2.2+ids.length*1.17;
    G.nextWall=Math.max(G.nextWall,G.v*reserve-34);
    G.eventDue=Math.max(G.eventDue,G.elapsed+reserve);
  }
}
// 锁定后的攻击共享落点。只有导弹在飞行前段能修正方向。
function aimVolley53(h){
  const x=lureTarget59(h,h.role56==='猎杀'?landingAim56():G.x),side=abs(x)<.45?-h.side:-Math.sign(x);
  h.marks=(h.move.lanes||[0]).map((n,i)=>{
    const aim=abs(n)===2?Math.sign(n)*2.92:n===0?x:raidLane53(x+side*2.67);
    return outsideLane56(h,aim,shotZone54(h,i)?h.move.zone:boltTypes53[h.move.shot].w);
  });
}
function shotZone54(h,i){
  return !!(endless&&h.move.zone&&(h.move.both||i===(h.move.lanes?.length||1)-1));
}
function shotCost54(h,i){
  if(!endless)return 1;
  if(shotZone54(h,i))return h.move.heavyZone&&h.captain54&&band54()>=8&&G.roadSeconds>=phaseEnds55()[4]?3:2;
  return h.elite&&band54()>=5&&i===0?2:1;
}
function flightTime54(h,i){
  const m=h.move;
  const base=raidFlight53(m,hasTrait54(h,'迅捷')?'迅捷':h.mutation);
  if(!endless)return base;
  // 以最重的一发决定整组的飞行时长，后发轻弹不能先于重弹抵达。
  const cost=Math.max(shotCost54(h,0),shotCost54(h,(m.lanes?.length||1)-1));
  return Math.max(base,(m.track||0)+foeDelay54(cost));
}
function launchBolt53(h,index){
  const m=h.move,key=m.shot,kind='bolt53:'+key;
  const arm=h.marks.length>1?(index%2?1:-1):0;
  const y=h.y+({polarBear:2.57,blastGolem:2.41,monkey:1.84,seal:1.32,
    goldScorpion:1.75,rocketBot:1.56,heavyMech:1.58,railSniper:1.49,skyGuard:2.08}[h.kind]??h.cy);
  const d=Math.max(9,h.d-.7),x=h.x+arm*(h.kind==='ghostCaptain'?.8:.49);
  const shot=spawn(kind,x,d,{
    raid:true,bolt53:key,roadBolt:key,sourceId:h.kind,shooter:h,roadRisk:h.roadRisk,
    startY:y,y,cy:0,toX:h.marks[index],duration:flightTime54(h,index),track:m.track||0
  });
  if(endless){
    shot.family54=h.roadRisk||h.pair55?h.family54:h.family54+':volley';
    shot.safe56=h.safe56;
    if(h.pair55){shot.pair55=h.pair55;h.pair55.bolt=shot}
    shot.cost54=shotCost54(h,index);
    shot.zone54=shotZone54(h,index);
    shot.arc54=m.arc;
    if(shot.zone54)shot.w=m.zone;
    shot.max=shot.hp=boltHealth54(key,h);
  }
  sound('tick');
}
function flyBolt53(h,step){
  const b=boltTypes53[h.bolt53];
  if(endless&&!h.armed54){
    h.armed54=true;
    h.cost54=impactCost(h);
    h.duration=Math.max(h.duration,(h.track||0)+foeDelay54(h.cost54));
    if(!h.family54)h.family54='event:'+lap54()+':'+h.bolt53+':'+Math.floor(G.roadSeconds);
  }
  const f=clamp(h.age/h.duration,0,1),arc=h.arc54??b.arc;
  if(h.age<h.track){
    const aim=h.shooter?.role56==='猎杀'?landingAim56():G.x;
    const next=approach(h.toX,aim,4.2,step);
    h.toX=h.shooter?outsideLane56(h.shooter,next,h.w):next;
    if(endless&&h.shooter?.move?.track&&h.shooter.marks)h.shooter.marks.fill(h.toX);
  }
  // 预警之后新出现的强控和窄道也必须避开。已被打碎的弹体不再进入此分支。
  if(endless&&h.shooter&&(f<1||h.safe56!==undefined)&&
      (G.frozen54>0||G.lockedLane||G.saved||G.flying||
       h.safe56!==undefined&&(raidEventBusy()||pairRoadBusy55(h.safe56,h.duration-h.age+.25,h.shooter.wave54))||
       h.cost54===3&&(G.stun||G.claw||G.slip||raidEventBusy()||raidRoadBusy(h.duration-h.age)))){
    h.passed=true;h.live=false;return;
  }
  // 飞行中无接触伤害。末帧在前轮 0.96 m 或爆心 1.44 m 处插值，拦截、冰冻、横闪作用到最后一刻。
  const front=endless?h.zone54?1.44:.96:1.45;
  h.d=mix(h.d0,front,f);
  h.x=mix(h.x0,h.toX,f);
  h.y=mix(h.startY,b.y,f)+sin(PI*f)*arc;
  h.o.rotation.y=yawAt(h.d)+Math.atan2(h.toX-h.x0,h.d0);
  h.o.rotation.x=Math.atan2(h.startY-b.y-PI*arc*cos(PI*f),h.d0);
  h.o.rotation.z=h.age*(h.bolt53==='gust'?9:3.3);
  if(f<1)return;
  h.passed=true;h.live=false;
  if(h.drill56)return;
  const u=step?clamp((h.duration-h.age+step)/step,0,1):1;
  if(h.zone54)burst(deltaX(front)+h.x,levelY(front)+.3,-front,h.w,h.bolt53==='snow'?0x74ffff:0xff7432);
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
  const next=h.windTime+h.shotIndex*(m.gap||0)*(h.fury54?.87:1);
  if(t>=next){
    const flight=flightTime54(h,h.shotIndex);
    const blocked=endless?(blocked54(h,flight)||fieldCount54(true)>=tideRules54.maxBolts||
      (!h.roadRisk&&calmSea54())||hazards.some(v=>v.live&&!v.passed&&v.bolt53&&v.shooter!==h)):
      raidRecovering()||!h.roadRisk&&(raidEventBusy()||!h.opener&&raidRoadBusy(flight));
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
  if(endless)orbitFoe54(h,t);
  if(kind==='cactus')h.o.rotation.z=.11*sin(11*t);
  if(kind==='squid'||kind==='crownSquid')h.o.scale.setScalar((h.elite?1.16:1)+.13*h.wind);
  if(kind==='seal')h.o.rotation.x=-.21*h.wind;
  h.o.rotation.y+=Math.atan2((h.marks?.[0]??G.x)-h.x,h.d);
  if(h.volleyEnd===undefined)volley53(h,t);
  if(endless&&plateIntact53(h)&&h.wind>.53)h.exposed53=true;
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
  let target=lureTarget59(h,G.x),follow=2.65;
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
  h.toX=lureTarget59(h,G.x);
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
  h.exposed53=!!m.expose||endless&&plateIntact53(h)&&f>.09;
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
  if(h.spec.y||action==='zigzag'||m.lift)h.height=h.spec.height*(h.minion54?.74:1)-h.y;
}
function withdrawFoe54(h){
  h.fired=h.passed=true;h.withdraw=h.age;h.dv=0;
}
// 射手被提前击破时近战仍按原预告冲锋。冰冻、减速把第一发拖慢时，第二击跟着顺延。
function rushPair55(h,step){
  const p=h.pair55,b=p.bolt,g=p.gun,r=raidTactics55;
  const first=b?.live&&!b.passed?b.duration-b.age:
    g.live&&!g.fired?Math.max(0,g.windTime-g.age+g.delay)+r.pairFlight:0;
  h.left55=Math.max(0,h.left55-step,first>0?first+r.pairGap:0);
  h.d=mix(h.bodyFront54,h.startD,clamp(h.left55/h.hold54,0,1));
  strikeRaid53(h);
  if(h.left55<=0){
    h.fired=true;
    if(h.move.slam)burst(deltaX(h.bodyFront54)+h.x,levelY(h.bodyFront54)+.25,-h.bodyFront54,h.w,0xff8a3e);
  }
}
function rushFoe54(h,t,step){
  const m=h.move,breach=m.action==='breach',bird=m.action==='steal';
  if(h.passed||h.escape)return;
  if(h.pair55){rushPair55(h,step);return}
  const front=h.bodyFront54,hearts=impactCost(h);
  if(!h.locked){
    if(!breach&&!bird)stalk53(h,t,step);
    approachFoe54(h,t,step);
    const speed=Math.max(4,G.v+Math.max(h.dv,h.chargeSpeed));
    const required=foeDelay54(hearts);
    const wind=Math.max(required,raidLock53-(hasTrait54(h,'迅捷')?.13:0));
    const eta=(h.d-front)/speed;
    h.wind=clamp(wind+.58-eta,0,1);
    if(eta>wind)return;
    if((breach&&h.age<1.36)||((m.action==='feint'||m.action==='zigzag')&&t<.84)){
      h.d=Math.max(h.d,front+speed*wind);
      return;
    }
    if(blocked54(h,wind)||hazards.some(q=>q!==h&&q.live&&!q.passed&&(q.bolt53||q.raid&&q.locked))){
      withdrawFoe54(h);return;
    }
    h.d=Math.max(h.d,front+4);
    commitRaid53(h);
    // 两个旧海湾模型仍由 events.js 表演起飞和逃逸，最后一段不再追着骑手修正方向。
    if(breach||bird)h.toX=h.x;
    if(m.slam)h.w=m.slam;
    if(h.minion54)h.w=Math.min(h.w,h.spec.w*.74);
    h.toX=outsideLane56(h,h.role56==='猎杀'?landingAim56():h.toX,h.w);
    h.lockAt54=h.age;h.hold54=required;
    if(hearts===3)tideHint54('crusher:'+h.kind,'红色重击 −3 ♥ · 立即离圈',1.82);
  }
  // 加速、解冻和低帧跨越都不能缩短已经承诺的预警。用敌人的动作时钟计时，暂停时冻结。
  const remain=h.hold54-(h.age-h.lockAt54);
  if(remain>0)h.d=Math.max(h.d,front+(h.startD-front)*remain/h.hold54);
  if(breach)h.d=Math.min(h.d,Math.max(front+.45,G.v*.84));
  if(bird)h.d=Math.min(h.d,Math.max(6,G.v*.64));
  if(h.safe56!==undefined&&pairRoadBusy55(h.safe56,Math.max(.3,remain+.3),h.wave54)){
    withdrawFoe54(h);return;
  }
  if(remain>0&&(G.lockedLane||G.frozen54>0||(!h.roadRisk&&raidEventBusy())||
    hearts===3&&(G.stun||G.slip||G.claw||raidRoadBusy(remain)))){
    withdrawFoe54(h);return;
  }
  strikeRaid53(h);
  if(h.d<=front){
    h.fired=true;
    if(m.slam)burst(deltaX(front)+h.x,levelY(front)+.25,-front,h.w,h.spec.map===2?0x81ffff:0xff8a3e);
  }
}
function rush53(h,t,step){
  if(endless){rushFoe54(h,t,step);return}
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
  if(endless&&calmSea54()&&!h.passed&&!h.escape&&(!h.roadRisk||G.roadSeconds>=phaseEnds55()[5])){
    if(!h.locked||h.d>Math.max(5,G.v*1.25)){withdrawFoe54(h)}
  }
  if(h.withdraw!==undefined){
    h.x=approach(h.x,h.side*7.65,3.1,step);
    if(h.age-h.withdraw>.78)h.live=false;
    return;
  }
  if(h.support56){
    // 支援在队友身后护卫。潮位 7 起若仍存活，由整队的时序调度最后一发。
    const p=h.pair55;
    if(G.reefWave54.pair55!==p){withdrawFoe54(h);return}
    const near=p.blade.live&&!p.blade.passed?p.blade.d:p.gun.d;
    h.d=clamp(near+4,14,h.d0);h.prevD53=h.d;
    h.y=h.spec.y+.15*sin(h.age*3.5);h.wind=.55+.32*sin(h.age*4.1);
    monsterPose53(h);return;
  }
  if(h.safe56!==undefined&&!h.fired&&!h.passed)G.nextWall=Math.max(G.nextWall,G.v*1.48);
  let t=h.age-h.delay;
  if(endless&&h.lead){
    // 即使中间一只被提前击破，后卫也要等待所有排在它前面的攻击完成。
    const pending=hazards.some(v=>v!==h&&activeFoe54(v)&&
      (v===h.lead||v.bolt53&&v.shooter?.wave54===h.wave54||
       v.wave54===h.wave54&&(v.slot54??0)<(h.slot54??0)));
    // 前卫被提前击破后不必等完整的编队延时，后卫仍要完成自己的蓄力和预警。
    if(!pending&&!h.lead.live&&t<-.18){h.delay=h.age+.18;t=-.18}
    if(t<0||pending||raidRecovering()||riderBound55()){
      h.d=h.d0;h.y=h.spec.y+(h.spec.y?.17*sin(h.age*3):0);
      if(t>=0)h.delay=h.age+.18;
      monsterPose53(h);return;
    }
    h.lead=null;h.delay=h.age;t=0;
  }
  // 同组第二只可提前射击。第一只仍在近战、或最后一发尚在飞行时，延后出手。
  if(!endless&&h.lead&&(t<0||h.lead.live&&!h.lead.fired&&!h.lead.passed||
      hazards.some(q=>q.live&&q.shooter===h.lead)||raidRecovering())){
    if(t>=0)h.delay=h.age+.12;
    h.d=h.d0;
    h.y=h.spec.y+(h.spec.y?.17*sin(h.age*3):0);
    monsterPose53(h);
    return;
  }
  h.lead=null;
  if(!step&&(endless||h.ice>0)){h.d=h.prevD53??h.d0;monsterPose53(h);return}
  if(endless){
    // 停发时保留尚未发出的弹、瞄点和出招进度。已锁定的普通冲锋仍按原预警结算。
    // 蟹钳由赛道在撞击后直接施加，提前让开上一轮控制尚未结束的时段。
    const waitClaw=h.kind==='crab'&&G.reefWave54.controlUntil55>sim+foeDelay54(1);
    if(!h.fired&&!h.passed&&(!h.locked||h.pair55)&&(raidRecovering()||riderBound55()||waitClaw)){
      h.delay+=step;h.d=h.prevD53??h.d0;
      monsterPose53(h);return;
    }
    // 其他来源的来弹先落地，保留本体蓄力。同一射手的连续弹幕不互相阻塞。
    if(!h.locked&&!h.fired&&!h.passed&&!h.roadRisk&&hazards.some(v=>v.live&&!v.passed&&v.bolt53&&
        (v.traitBolt54||v.shooter!==h))){
      h.delay+=step;h.d=h.prevD53??h.d0;
      monsterPose53(h);return;
    }
    foeTraits54(h,t);
    if(h.advanced54&&!h.fired&&!h.passed&&!h.locked&&!h.marks&&!h.introduced54){
      h.introduced54=tideHint54('move:'+h.kind,seaNames[h.kind]+' · '+h.spec.tell54);
    }
    if(h.move.shot&&h.move.action&&h.volleyEnd!==undefined&&
       hazards.some(v=>v.live&&v.shooter===h)){
      h.d=Math.max(h.d,23);h.prevD53=h.d;monsterPose53(h);return;
    }
  }
  if(h.move.shot&&(!h.move.action||h.volleyEnd===undefined||t-h.volleyEnd<.45)){
    shooter53(h,t);
  }else{
    rush53(h,t,step);
  }
  h.prevD53=h.d;
  if(h.kind==='crab'||h.kind==='goldCrab'){
    h.o.scale.setScalar((h.elite?1.46:1.31)*(h.minion54?.74:1));
    h.o.rotation.z=.12*sin(t*17);
  }
  monsterPose53(h);
}
function plateIntact53(h){return h.plateFloor<1&&h.hp>h.max*h.plateFloor}
function monsterScale53(h){
  if(!h?.spec||!h.move)return 1;
  const m=h.move;
  let scale=h.exposed53?(m.expose||1):(m.guard||1);
  if(plateIntact53(h)){
    if(endless&&h.exposed53)scale*=1.27;
    else scale*=.69;
  }
  if(endless&&shieldMate54(h))scale*=tideRules54.guardScale;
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
  if(endless&&!h.bolt53)return false;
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
  if(endless&&h.zone54)message=(h.traitBolt54||boltTypes53[key].name)+'热区';
  if(!hurt(impactCost(h),message,false,h.family54,h.x)||G.state!=='race')return true;
  if(endless)afterContact54(h);
  else monsterEffect54(h,key);
  return true;
}
function monsterEffect54(h,key){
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
function raidMark53(x,radius,tracking,beam,cost=1,hot=false,left=null,line55=0){
  const d=(G.chase?4.2:6.65)+G.air*1.13;
  const mid=deltaX(d)+x,y=levelY(d)+.11;
  const p=new V(mid,y,-d).project(view);
  if(p.z< -1||p.z>1)return;
  const edge=new V(mid+radius+(endless?impactRules.riderRadius:.285),y,-d).project(view);
  const cx=(p.x+1)*W/2,cy=(1-p.y)*H/2,rx=clamp(abs(edge.x-p.x)*W/2,12,W*.36);
  const lethal=cost>=3,ry=clamp(rx*.24,6,19);
  ctx.fillStyle=tracking?'rgba(255,175,28,.29)':lethal?'rgba(239,0,31,.72)':hot?'rgba(255,67,24,.58)':'rgba(255,45,35,.43)';
  ctx.strokeStyle=lethal?'#ff1029':tracking?'#ffc740':'#ffeb8e';ctx.lineWidth=lethal?4:2;
  if(line55){
    ctx.fillStyle=line55===1?'rgba(255,33,76,.66)':'rgba(255,134,8,.62)';
    ctx.strokeStyle=line55===1?'#ff9eae':'#ffdc80';ctx.lineWidth=3;
  }
  ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,TAU);
  ctx.fill();ctx.stroke();
  if(endless&&(line55||hot||cost>1)){
    ctx.save();
    ctx.strokeStyle=line55===1?'#ffc6d3':lethal?'#ff8791':'#fff8ac';ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(cx,cy,rx*.79,ry*.7,0,0,TAU);ctx.stroke();
    const label=line55===1?'① 远射':line55===2?'② 近冲':line55===3?'③ 回射':(hot?'热区 ':'')+'−'+cost+' ♥';
    const message=label+(left!==null?' '+Math.max(0,left).toFixed(1)+'s':'');
    ctx.font='900 '+clamp(Math.min(W,H)*.023,13,20)+'px sans-serif';ctx.textAlign='center';
    const w=ctx.measureText(message).width/2+4,tx=clamp(cx,w,W-w),ty=cy-ry-(line55===2?28:6);
    ctx.lineWidth=4;ctx.strokeStyle=lethal?'#890418':'#391622';ctx.strokeText(message,tx,ty);
    ctx.fillStyle=line55===1?'#ffb5c6':lethal?'#ffb3b3':'#ffeb90';ctx.fillText(message,tx,ty);
    ctx.restore();
  }
  if(beam){
    const muzzle=poolPoint(beam).project(view);
    ctx.beginPath();ctx.moveTo((1+muzzle.x)*W/2,(1-muzzle.y)*H/2);ctx.lineTo(cx,cy);
    ctx.strokeStyle=tracking?'#ffb32f':'#ff275f';ctx.lineWidth=tracking?1.6:3;ctx.stroke();
  }
}
function markEscape55(p){
  const d=(G.chase?4.2:6.65)+G.air*1.13;
  const point=new V(deltaX(d)+p.safe,levelY(d)+.11,-d).project(view);
  if(point.z< -1||point.z>1)return;
  const x=clamp((point.x+1)*W*.5,42,W-42),y=clamp((1-point.y)*H*.5+9,72,H-43);
  const text=(abs(p.safe-G.x)<.85?'保持':'走')+p.escape;
  ctx.save();
  ctx.lineJoin='round';
  ctx.translate(x,y);ctx.scale(touch?1.1:1,touch?1.1:1);
  ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(14,0);ctx.lineTo(5,0);ctx.lineTo(5,8);
  ctx.lineTo(-5,8);ctx.lineTo(-5,0);ctx.lineTo(-14,0);ctx.closePath();
  ctx.lineWidth=4;ctx.strokeStyle='#053c33';ctx.stroke();ctx.fillStyle='#47ff9c';ctx.fill();
  ctx.restore();ctx.save();
  ctx.lineJoin='round';ctx.textAlign='center';ctx.font='900 '+clamp(Math.min(W,H)*.024,14,20)+'px sans-serif';
  ctx.lineWidth=5;ctx.strokeStyle='#073849';ctx.strokeText(text,x,y+24);
  ctx.fillStyle='#8affb8';ctx.fillText(text,x,y+24);ctx.restore();
}
function raidWarning53(h){
  if(h.passed||h.lead||h.d<(endless?.95:1.46))return;
  if(h.support56){
    const p=h.pair55;
    if(p.echoAt57){
      raidMark53(p.shotX,boltTypes53[h.move.shot].w,false,h,1,false,
        Math.max(0,p.echoAt57-G.roadSeconds)+p.echoFlight57,3);
      markEscape55(p);
    }
    return;
  }
  if(h.pair55&&!h.fired){
    const p=h.pair55,rush=h===p.blade;
    const left=rush?h.left55:h.bolt53?h.duration-h.age:
      Math.max(0,h.windTime-h.age+h.delay)+raidTactics55.pairFlight;
    const radius=rush||h.bolt53?h.w:boltTypes53[h.move.shot].w;
    raidMark53(rush?p.rushX:p.shotX,radius,false,h.move?.beam?h:null,1,false,left,rush?2:h.echo57?3:1);
    // 只有当前仍在进攻的一个对象画出空道，另一只被击破也不会丢失指示。
    if(rush||!p.blade.live||p.blade.passed)markEscape55(p);
    return;
  }
  if(h.kind==='ball'||h.bolt53){
    raidMark53(h.toX,h.w,h.age<h.track,null,endless?impactCost(h):1,!!h.zone54,h.duration-h.age);
  }else if(h.locked&&h.move){
    const left=endless?Math.max(h.hold54-(h.age-h.lockAt54),(h.d-h.bodyFront54)/Math.max(1,G.v+h.dv)):null;
    raidMark53(h.toX,h.w,false,null,endless?impactCost(h):1,!!(endless&&(h.move.blast||h.move.slam)),left);
  }else if(h.move?.shot&&h.volleyEnd===undefined){
    const beam=h.move.beam?h:null;
    if(h.marks){
      for(let i=h.shotIndex;i<h.marks.length;i++){
        if(h.marks.indexOf(h.marks[i],h.shotIndex)!==i)continue;
        const hot=shotZone54(h,i);
        raidMark53(h.marks[i],hot?h.move.zone:boltTypes53[h.move.shot].w,!!h.move.track,beam,shotCost54(h,i),hot);
      }
    }else if(beam)raidMark53(G.x,boltTypes53[h.move.shot].w,true,h);
  }
}
function raidLabel53(h){
  if(h.drill56)return h.bolt53==='rocket'?'备选 · 击落导弹':h.bolt53==='sting'?'训练 · 射断毒箭':'训练 · 击碎陨石';
  if(h.support56&&h.pair55.dual58&&!h.passed)return h.pair55.disarmed58?'支援已瓦解':
    h.pair55.echo57?'守护＋回射 · 可标记':'守护 · 可标记';
  if(h.support56&&!h.passed)return h.pair55.echo57?'支援 · 击破阻止回射':'支援 · 先击破守护者';
  if(h.pair55&&!h.fired&&!h.passed){
    if(h.bolt53)return (h.echo57?'③ 回射 · ':'① ')+boltTypes53[h.bolt53].name+' · 射碎';
    return h===h.pair55.blade?'② '+seaNames[h.kind]+' · 走'+h.pair55.escape:
      '① '+seaNames[h.kind]+' · 拦截来弹';
  }
  if(h.bolt53)return (h.age<h.track?'追踪 · ':'！')+(h.traitBolt54||boltTypes53[h.bolt53].name)+(h.zone54?' · 热区':'');
  if(h.kind==='ball')return '！水弹';
  const name=seaNames[h.kind];
  if(!name||!h.move)return name;
  if(h.lead)return name+' · 待攻';
  if(endless&&h.withdraw!==undefined)return name+' · 撤退';
  if(h.hidden53)return '幽光 · 射击显形';
  if(h.fired)return h.kind==='bird'&&h.stolen?'海鸥 · 追回小鱼':name;
  const prefix=plateIntact53(h)?'护甲 ':h.minion54?'幼体 ':h.vanguard54?'前哨 ':'';
  const hint=h.break54>h.age?'破甲':h.leech54>h.age?'吸血恢复':h.exposed53?'弱点开放':
    h.locked&&(h.move.blast||h.move.slam)?'离开热区':
    h.locked&&h.move.action!=='breach'?'已锁定 · 横闪':h.advanced54?h.spec.surge54:h.move.hint;
  const cost=h.move.action?impactCost(h):shotCost54(h,0);
  return prefix+name+(cost>1?' −'+cost+' ♥':'')+' · '+hint;
}
function drawEnemy(h){
  const bolt=h.kind==='ball'||h.bolt53,named=seaNames[h.kind];
  if(!h.live||!h.o||h.hp<=0||h.d<.6||h.d>(bolt||endless&&h.locked?75:48)||(!named&&!bolt&&h.hp>=h.max))return;
  ctx.save();
  raidWarning53(h);
  const p=poolPoint(h);
  p.y+=h.hidden53?.93:bolt?.91:h.kind==='shark'?2.35:h.elite?2.32:h.spec?.y?1.51:1.69;
  p.project(view);
  if(p.z>=-1&&p.z<=1&&abs(p.x)<1.19&&abs(p.y)<1.13){
    const x=(p.x+1)*W/2,w=clamp(1250/h.d,bolt?26:42,bolt?54:91);
    const offset=endless&&(h.lead||h.support56)?((h.slot54||1)%3)*clamp(H*.073,32,55):0;
    const y=endless?clamp((1-p.y)*H/2-offset,39,H-12):(1-p.y)*H/2;
    if(endless&&named&&!h.hidden53&&!h.passed)foeBadge54(h,x,y,w);
    const msg=raidLabel53(h);
    if(msg){
      const size=clamp(Math.min(W,H)*.021,12,18);
      ctx.font='900 '+size+'px sans-serif';
      ctx.textAlign='center';ctx.lineJoin='round';ctx.strokeStyle='#251636';ctx.lineWidth=4;
      const limit=Math.min(W*.45,size*14),half=Math.min(limit,ctx.measureText(msg).width)*.5;
      const tx=clamp(x,half+4,W-half-4);
      ctx.strokeText(msg,tx,y-7,limit);
      ctx.fillStyle=h.pair55&&!h.fired&&!h.passed?(h===h.pair55.blade?'#ffcc74':'#ff9eb4'):
        endless&&impactCost(h)===3?'#ff6477':h.hidden53?'#88ffde':h.exposed53?'#8cffff':bolt||h.elite?'#ffdc62':'#fff';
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

// 强化只向本圈的队列登记意图。投射物和小怪在主循环的战斗随机流中创建，
// 避免武器遍历爆炸范围时修改同一批目标，也避免分裂继续触发分裂。
function queueTrait54(h,type){
  const s=G.reefWave54;
  if(!s||calmSea54()||h.minion54||h.roadRisk||s.adds.length>=4)return;
  if(s.adds.some(q=>q.owner===h&&q.type===type))return;
  s.adds.push({type,owner:h,at:G.roadSeconds+.24,until:G.roadSeconds+6.5});
}
function runReinforcement54(s,t){
  const q=s.adds[0],h=q.owner;
  if(t>q.until||q.type==='召唤'&&!h.live||q.type==='雷电'&&!h.live){s.adds.shift();return false}
  if(t<q.at||s.pair55||baySupply||G.lockedLane||split(0)||rainbowH(0)||raidEventBusy())return false;
  const summon=q.type==='召唤'||q.type==='分裂';
  if(summon){
    const room=Math.min(tideRules54.maxChildren-s.spawned,tideRules54.maxBodies-fieldCount54(false));
    if(room<=0){s.adds.shift();return false}
    const ids=islandFoes53[h.spec.map].common.filter(id=>id!=='bird'&&id!=='shark');
    let lead=null;
    for(const other of hazards)if(activeFoe54(other)&&other.monsterId)lead=other;
    const count=Math.min(room,q.type==='分裂'?2:1);
    for(let i=0;i<count;i++){
      const id=ids[(h.token54+i)%ids.length],side=i?1:-1;
      const child=monster(id,side*2.98,33+i*8,{minion54:true,lead,side,delay:.62+i*1.2,escort:true,safe56:h.safe56});
      child.wave54=h.wave54;child.slot54=10+i;
      s.spawned++;lead=child;
    }
    tideHint54('add'+q.type,q.type+' · 幼体不会再繁殖');
  }else{
    if(fieldCount54(true)>=tideRules54.maxBolts||
       h.safe56!==undefined&&pairRoadBusy55(h.safe56,2.2,h.wave54)||
       hazards.some(v=>v.live&&!v.passed&&(v.bolt53||v.locked||v.marks&&!v.fired))||raidRoadBusy(1.57))return false;
    const blast=q.type==='爆裂',key=blast?'magma':q.type==='雷电'?'shock':'pulse';
    const d=clamp(h.d,15,36),x=raidLane53(h.x),height=blast?2.92:2.26;
    const shot=spawn('bolt53:'+key,x,d,{
      raid:true,bolt53:key,roadBolt:key,sourceId:h.kind,shooter:h,track:0,cy:0,
      y:height,startY:height,toX:outsideLane56(h,raidLane53(G.x),blast?1.52:boltTypes53[key].w),
      safe56:h.safe56,duration:blast?1.83:1.57,
      cost54:blast?2:1,family54:h.family54+':'+q.type,traitBolt54:q.type,zone54:blast
    });
    if(blast)shot.w=1.52;
    shot.hp=shot.max=boltHealth54(key,h);
    tideHint54('bolt'+q.type,q.type+' · 横闪或射碎来弹');
    sound('tick');
  }
  s.adds.shift();
  s.next=Math.max(s.next,t+1.37);
  return true;
}
function shieldMate54(h){
  if(!endless||h.wave54===undefined)return null;
  return hazards.find(v=>v!==h&&v.live&&!v.passed&&!v.fired&&v.hp>0&&v.wave54===h.wave54&&
    !(v.support56&&v.pair55?.disarmed58)&&hasTrait54(v,'守护')&&abs(v.d-h.d)<=tideRules54.guardRadius);
}
function foeTraits54(h,t){
  if(!endless||h.passed||h.fired||!h.traits54.length)return;
  if(!h.cast54&&t>=.42){
    h.cast54=true;
    if(hasTrait54(h,'召唤'))queueTrait54(h,'召唤');
    if(hasTrait54(h,'雷电'))queueTrait54(h,'雷电');
  }
  if(!h.fury54&&hasTrait54(h,'狂暴')&&(h.hp<=h.max*.55||t>=.52)){
    h.fury54=true;
    if(!h.locked){h.dv+=1.34;h.chargeSpeed+=2.6}
    h.windTime=Math.max(.68,h.windTime*.81);
  }
}
function hitFoe54(h,power,source){
  if(!endless||!h?.monsterId||!h.spec||power<=0||h.fell54||!G.reefWave54)return;
  if(h.plateFloor<1&&h.hp<=h.max*h.plateFloor){
    h.plateFloor=1;h.break54=h.age+.83;
    if(h.o)burst(h.o.position.x,h.o.position.y+h.cy,h.o.position.z,1.15,0x80efff);
  }
  if(!h.counter54&&!h.passed&&hasTrait54(h,'反击')){
    h.counter54=true;queueTrait54(h,'反击');
  }
  if(h.hp>0)return;
  h.fell54=true;
  if(hasTrait54(h,'分裂'))queueTrait54(h,'分裂');
  if(hasTrait54(h,'爆裂'))queueTrait54(h,'爆裂');
}
const foeControlKeys55=new Set(['crab','banana','penguin','penguinChief','ice','ghost','mummy',
  'shock','thunderBird','thunderEagle','skull','gust']);
function afterContact54(h){
  if(!endless||!h||h.effectApplied54||(!h.monsterId&&!h.bolt53)||G.state!=='race')return;
  h.effectApplied54=true;
  const owner=h.shooter||h;
  const key=h.bolt53||h.monsterId;
  let status=hasTrait54(owner,'冰霜')?'ice':owner.spec?.ailment54;
  if(!status){
    if(key==='ice'||key==='snow')status='ice';
    else if(key==='sting')status='poison';
    else if(key==='ghost'||key==='skull')status='curse';
  }
  // 第三圈缩短停发时间，单独给控制效果留恢复期。伤害、吸血、中毒仍按原规则处理。
  const wave=G.reefWave54,protect=wave&&(lap54()>=raidTactics55.recoveryLap||raidDepth56()>=2);
  const control=foeControlKeys55.has(key)||owner.role56==='控制',debuff=status==='ice'||status==='curse';
  const resisted=protect&&sim<wave.controlUntil55;
  if(!resisted||!control)monsterEffect54(h,key);
  if(!resisted&&owner.role56==='控制')G.nitroLock=Math.max(G.nitroLock,.65);
  if(status&&(!resisted||!debuff))ailment54(status);
  if(protect&&!resisted&&(control||debuff))wave.controlUntil55=sim+raidTactics55.controlRest;
  if(hasTrait54(owner,'吸血')&&!owner.drained54){
    owner.drained54=true;
    // 近身撞击后本体已过线，此时转给仍在路上的同队成员；已经阵亡的怪物不能复活。
    const recipient=owner.live&&!owner.passed&&owner.hp>0?owner:
      hazards.find(a=>a.live&&!a.passed&&a.hp>0&&a.monsterId&&a.wave54===owner.wave54);
    if(recipient){
      recipient.hp=Math.min(recipient.max,recipient.hp+Math.ceil(recipient.max*tideRules54.leech));
      recipient.leech54=recipient.age+.77;
    }
  }
}
function boltHealth54(key,h){
  const base=boltTypes53[key].hp||1;
  return base*Math.min(3,Math.sqrt(Math.max(1,tune54().normal)))*(h.fury54?1.35:1);
}

function foeBadge54(h,x,y,w){
  const guard=shieldMate54(h);
  ctx.save();
  if(guard?.o){
    const p=poolPoint(guard).project(view);
    if(p.z>-1&&p.z<1){
      ctx.lineWidth=1.8;ctx.strokeStyle='#7ceaffc7';ctx.setLineDash([5,5]);
      ctx.beginPath();ctx.moveTo(x,y+4);ctx.lineTo((p.x+1)*W*.5,(1-p.y)*H*.5);ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  if(hasTrait54(h,'幻影')&&!h.lead&&!h.locked&&!h.marks){
    // 虚影只跟随预备动作；实弹和碰撞圈始终只画在真身的锁定处。
    const p=poolPoint(h).project(view),cy=(1-p.y)*H*.5;
    for(const s of [-1,1]){
      const cx=x+s*w*(.48+.21*sin(h.age*5));
      ctx.fillStyle='#cd98ff52';ctx.strokeStyle='#dec9ff96';ctx.lineWidth=1.5;
      ctx.beginPath();ctx.ellipse(cx,cy,w*.24,w*.31,0,0,TAU);ctx.fill();ctx.stroke();
      for(const b of [-1,1])ctx.fillRect(cx+w*b*.081-1.5,cy-3,3,5);
    }
  }
  const role=h.role56&&!h.pair55?h.role56+'·'+foeTips56[h.role56]:'';
  const label=(role?role+' ':'')+(h.fury54?'暴走 ':'')+(h.mutation||'')+(guard?' 受守护':'');
  if(label){
    const size=clamp(Math.min(W,H)*.018,11,15);
    ctx.textAlign='center';ctx.font='900 '+size+'px sans-serif';ctx.lineWidth=3;
    const cap=Math.min(W*.44,168),r=Math.min(cap,ctx.measureText(label).width)/2+4;
    const tx=clamp(x,r,W-r),ty=Math.max(size+1,y-size-15);
    ctx.strokeStyle='#161631';ctx.strokeText(label,tx,ty,cap);
    ctx.fillStyle=h.fury54?'#ff9964':guard?'#94ffff':'#ffc8ff';ctx.fillText(label,tx,ty,cap);
  }
  ctx.restore();
}
