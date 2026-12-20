const tide54=CONFIG.progression.tide;
const lap54=()=>endless?Math.max(G.rapid58?3:1,1+(G.voyages||0)-(G.secret?1:0)):1;
const band54=()=>Math.min(8,lap54());
const world54=()=>endless?Math.max(1,G.cycle||1):1;
// 各岛与变体只移动两个精英窗口。休整、试飞和 120 秒首领门保持不变。
function eliteWindows55(map,variant){
  const [a,b]=map.hunt55.elite;
  const offset=variant===1?-3:variant===2?3:0;
  return [clamp(a+offset,29,43),clamp(b-offset,87,103)];
}
function phaseEnds55(){
  return endless&&G.routeEnds55?G.routeEnds55:tide54.phaseEnds;
}
function tune54(){
  // 第一周目按圈取表；之后在第八圈基础上平滑接续。配装及战斗时长不参与耐久计算。
  const t=tide54,i=band54()-1,extra=Math.max(0,lap54()-8);
  const tempo=region53().hunt55.interval[G.roadSeconds>=t.phaseEnds[3]?1:0];
  const mult=1+.104*Math.min(16,extra)+.063*Math.max(0,extra-16);
  return {
    normal:t.normal[i]*mult,elite:t.elite[i]*mult,boss:t.boss[i]*mult,
    interval:Math.max(2.42,(t.interval[i]-Math.min(.32,extra*.022))*
      tempo*(G.surge54===0||G.surge54===3?.91:1)/(G.variant===1?1.13:1))
  };
}
function pct54(n,steps){
  let v=0,from=0;
  for(const [i,step] of steps.entries()){
    const to=baseRules.damageBreaks[i]??n;
    v+=step*Math.max(0,Math.min(n,to)-from);from=to;
  }
  return Math.round(v*10)/10;
}
function rate54(n){return Math.min(rateLimit,pct54(n,baseRules.fireRateSteps))}
function surgeName54(){return tide54.endlessSurges[G.surge54]||''}
function startTide54(){
  G.routeEnds55=tide54.phaseEnds.slice();
  [G.routeEnds55[1],G.routeEnds55[4]]=eliteWindows55(region53(),G.variant);
  G.surge54=world54()<6?-1:stream53(G.tourSeed,Math.floor(G.voyages/4)+870)%4;
  if(world54()>=6)G.surge54=(G.surge54+G.voyages)%4;
  G.tidePhase54=-1;
  G.wash54=G.driftPower54=G.frozen54=G.chill54=G.poison54=G.curse54=G.iceLock54=0;
  G.families54=new Map();
}
function roadBeat54(){
  if(!endless||G.secret||G.stage===3)return;
  const n=phaseEnds55().findIndex(t=>t>G.roadSeconds);
  if(n<0||n===G.tidePhase54)return;
  G.tidePhase54=n;
  if(n===0&&G.surge54>=0)say(surgeName54(),3.3);
  if(n===3||n===6){
    // 休整只送一次。清走还在远处的进攻，保留已经抵达的碰撞。
    for(const h of hazards)if(h.live&&h.d>Math.max(5,G.v*1.25)&&!h.elite&&!h.bolt53&&h.kind!=='ball'&&!h.roadRisk)h.live=false;
    const x=clamp(G.x,-3.1,3.1);
    loot('core',x,11);
    if(n===3||G.surge54!==2){
      loot(G.hp<G.maxHp?'heart':G.shield?'boost':'shield',-2.9,17);
      loot('core',2.9,17);
    }
    if(n===3)warn('补给区 · 左侧修复，右侧核心',2,false,'gift');
    else warn((CONFIG.bosses[G.map]?.name||'首领')+' · 即将现身',2.4,true,'crosshair');
  }
}
function roadFree54(){
  if(!endless)return true;
  const now=G.roadSeconds;
  return !G.flying&&!G.frozen54&&now>=4&&(now<46||now>=65)&&now<108;
}
function ailment54(kind){
  if(!endless||G.state!=='race'||G.revived53&&G.ifr>2)return;
  if(kind==='poison'&&!G.poison54){
    G.poison54=4;say('中毒 · 穿过水幕或拾取蓝盾解毒',2.4);
    loot('shield',G.x<0?2.4:-2.4,Math.max(9,G.v*1.72),1.25,{cleanse54:true});
  }else if(kind==='ice'&&!G.iceLock54){
    G.chill54=Math.min(100,G.chill54+58);
    if(G.chill54>=100){
      G.chill54=0;G.frozen54=.6;G.iceLock54=3;
      say('冰冻 · 横闪解脱',1.25);
    }
  }else if(kind==='curse'){
    G.curse54=7;say('诅咒 · 灯塔光区可解除',1.82);
  }
}
function tickTide54(dt){
  if(!endless)return;
  const poison=G.poison54;
  for(const key of ['wash54','driftPower54','frozen54','iceLock54','poison54','curse54'])G[key]=Math.max(0,G[key]-dt);
  G.chill54=Math.max(0,G.chill54-3*dt);
  if(poison&&!G.poison54)hurt(1,'毒素发作');
  for(const [key,until] of G.families54)if(until<=sim)G.families54.delete(key);
}
