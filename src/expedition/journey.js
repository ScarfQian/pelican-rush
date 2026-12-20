const tourRules=CONFIG.expedition,regions=CONFIG.maps;
const region53=()=>regions[G.map||0];
const regionName53=()=>G.variant?region53().variants[G.variant-1]:region53().name;
const cycleTitle53=()=>tierLabel59(G.voyages+1);
const bossNumber53=()=>G.secret?CONFIG.bosses.findIndex(b=>b.id===G.secret):G.map;
const worldDeck53=()=>regions.slice(0,-1).map(m=>m.id);
const weekNumber53=()=>Math.floor((Date.now()+28800000+259200000)/604800000);
const stream53=(n,salt)=>((Math.imul(n+911,2654435761)^Math.imul(salt+107,2246822519))>>>0);
// 地图、技能、路障和事件各自取随机数，渲染帧数与粒子数量不消耗路线序列。
function tourRandom53(channel='route'){
  const x=G.streams[channel]=(Math.imul(G.streams[channel],1664525)+1013904223)>>>0;
  return x/4294967296;
}
function roadStream53(channel,fn){
  if(!endless||!fairRide)return fn();
  const before=seed;
  seed=G.streams[channel];
  try{return fn()}finally{G.streams[channel]=seed;seed=before}
}
function tourShuffle53(list,channel){
  const pool=list.slice();
  for(let j=pool.length-1;j>0;j--){
    const k=Math.floor(tourRandom53(channel)*(j+1));
    [pool[k],pool[j]]=[pool[j],pool[k]];
  }
  return pool;
}
function resetJourney53(){
  G.week53=weekNumber53();
  G.tourSeed=fairRide?G.week53:seed;
  G.streams={route:stream53(G.tourSeed,1),relic:stream53(G.tourSeed,2),secret:stream53(G.tourSeed,3)};
  if(fairRide&&endless)R.random=stream53(G.week53,4);
  Object.assign(G,{cycle:1,variant:0,map:0,secret:'',flying:false,remaining:worldDeck53(),bossCount:0,flawless:0,
    times:{},tourLog:emptyLog53(),routeBonus:0,questChain:0,goldReady:false,
    routeWait:false,secretQueue:[],relicReady:false,runRelics:{},routeHistory:[],bossPaid59:false,peak59:null,lastWin:null,lastPrize:undefined,relicMessage:''});
  resetRelics53();
  const start=weekly56?weeklyRoute56(G.week53)[0]:practice56?Math.min(7,drill56.boss):endless&&!fairRide&&profile.randomStart&&profile.expedition.cycle>=2?tourShuffle53(G.remaining)[0]:0;
  const preferred58=endless&&solo56&&!fairRide&&!isRush58()?startIsland58():-1;
  if(isRush58())prepareRush58(0);
  setRegion53(isRush58()?rushMode58.maps[0]:preferred58>=0&&preferred58<7?preferred58:start);
}
function variantFor53(index,cycle){
  if(cycle<=3)return cycle-1;
  // 每两周目都能遇到两种地形规则，顺序由本局种子和地图决定。
  const pair=Math.floor((cycle-4)/2),bit=stream53(G.tourSeed+pair,index+pair*7)>>>31;
  return 1+((cycle&1)^bit);
}
function setRegion53(index){
  G.wave58=G.extraRoad58=G.waveWeak58=0;G.cleanPaid58=false;G.cleanLeg58=G.wounds;
  G.map=index;G.variant=variantFor53(index,G.cycle);G.secret='';G.flying=false;
  G.remaining=G.remaining.filter(n=>n!==index);
  const m=region53();
  Object.assign(G,{runeStep:0,runes:0,flightLift:0,secretTime:0,routeStart:G.elapsed,routeHits:G.hits,routeSpoils:G.spoils});
  for(const [i,key] of ['road','events','combat','titan'].entries())G.streams[key]=stream53(G.tourSeed,G.voyages*16+5+i);
  if(endless){
    G.tourLog.maps[index]++;G.routeHistory.push(index);
    G.tourLog.cycle=G.cycle;
    if(m.heal)healRider(m.heal,'航路补给');
  }
  startTide54();resetHazards53();setExpeditionScenery();resetPact56();
}
function seeMonster(id){
  if(!endless||!G.tourLog)return;
  const i=CONFIG.monsters.findIndex(m=>m.id===id);
  if(i>=0)G.tourLog.seen[i]++;
}
function recordMonster53(h){
  if(!endless)return;
  const i=CONFIG.monsters.findIndex(m=>m.id===(h.monsterId||h.kind)&&!!m.elite===!!h.elite);
  if(i>=0){G.tourLog.kills[i]++;G.tourLog.seen[i]=Math.max(G.tourLog.seen[i],G.tourLog.kills[i])}
  if(h.elite&&G.variant===2)gain(15);
}
function countTask53(success){
  if(weekly56||practice56||isRush58())return;
  G.questChain=success?G.questChain+1:0;
  if(G.questChain>=3){
    G.questChain=0;
    if(tourRandom53('secret')<tourRules.goldChance){G.goldReady=true;pop('发现黄金岛航线','#ffde61',.66)}
  }
}
function expeditionRune53(){
  if(weekly56||isRush58()||!endless||G.secret||G.stage===3||!tourRules.runeMaps.includes(G.map))return;
  const due=tourRules.runeSeconds[G.runeStep];
  if(due===undefined||G.roadSeconds<due)return;
  const t=spawnTarget(45);if(!t)return;
  G.runeStep++;t.rune=true;t.x=G.x*.45;t.y=2.94;t.drift=.25;setGold(t,true);
  if(!t.runic){
    const halo=t.runic=group(t.disc);
    torus(halo,flat(0x52ffeb),0,0,.17,1.26,.087,'z',4,6);
    torus(halo,flat(0xffe578),0,0,.19,1.54,.05,'z',4,6);
  }
  t.runic.visible=true;
  say('射击青色菱形符文 · '+G.runes+'/3',2.5);
}
function collectRune53(t){
  if(!t.rune)return;
  G.runes++;t.rune=false;
  pop(G.runes===3?'深海遗迹已开启':'深海符文 '+G.runes+'/3','#87fff1',.35);
}
function prepareGates53(){
  G.secretQueue=[];
  if(weekly56||practice56)return;
  if(G.runes>=3)G.secretQueue.push('dragon');
  if(G.goldReady)G.secretQueue.push('gold');
  if(G.cycle>=2&&tourRandom53('secret')<tourRules.shadowChance)G.secretQueue.push('shadow');
  if(G.cycle>=tourRules.riftCycle&&(G.cycle>=5&&G.voyages%8===0||tourRandom53('secret')<tourRules.riftChance))G.secretQueue.push('time');
  G.goldReady=false;
}
function clearRoad53(){
  eventOff();cleanBattle();
  for(const arr of [hazards,items,missiles,ringFX,echoes]){
    for(const e of arr)retire(e);
    arr.length=0;
  }
  for(const t of targets){t.active=false;t.pivot.visible=false}
  for(const arr of [rays,floaters,particles,streaks])arr.length=0;
  resetBoss();G.burns53.clear();hideRelicDrones53();G.flying=false;G.air=G.vy=G.slip=G.inked=G.claw=G.lockedLane=G.dodge=G.notice=G.saved=0;
  resetAir();G.land=0;G.fork=G.skyStart=-9999;G.bossWon=false;
  G.x=G.dx=G.narrow=G.flightLift=0;G.ifr=2.5;G.toast=0;
}
function recordBossStart53(){
  G.bossPaid59=false;
  honorMeet56(bossNumber53());
  G.lastBoss58=bossNumber53();
  G.titanStart=G.elapsed;G.titanHurt=G.wounds;
}
function completeBoss53(){
  if(G.bossPaid59)return;
  G.bossPaid59=true;
  const n=bossNumber53(),main=!G.secret,clean=G.wounds===G.titanHurt;
  const ms=Math.max(1,Math.round((G.elapsed-G.titanStart)*1000));
  const steal59=main&&!weekly56&&!practice56&&!(isRush58()&&rushMode58.bosses);
  G.lastWin={n,clean,ms,secret:G.secret,steal59};
  // 夺招登记读取当前岛和当前圈。此时胜场与速战站次都尚未推进。
  if(steal59)clearedIsland59();
  G.bossCount++;G.tourLog.bosses[n]++;
  G.times[n]=Math.min(G.times[n]||Infinity,ms);G.tourLog.fastest[n]=G.times[n];
  if(clean){G.flawless++;G.tourLog.perfect[n]++}
  honorWin56(n,clean);
  if(isRush58()){finishRushBoss58();return}
  if(practice56){champion=true;sound('finish');endGame('试炼成功');return}
  if(main){
    // 仅正常关卡推进圈数。按本地图的实际收入计入路线奖金。
    const e=BAY.earn;
    const base=Math.floor((G.elapsed-G.routeStart)/e.timeStep)+G.spoils-G.routeSpoils+e.boss+
      Math.min(Math.floor((G.hits-G.routeHits)/e.hitsStep),Math.floor((G.elapsed-G.routeStart)/e.hitCapSeconds));
    G.routeBonus+=Math.floor(base*region53().coins/100);
    settlePact56(base);
    G.voyages++;
    if(weekly56&&G.voyages===3){champion=true;sound('finish');endGame('三岛完赛');return}
    G.strength=1+rankDamage(G.rank)/100;
    upgrade54();
    if(G.voyages%8===0)G.reviewReady54=true;
    if(G.voyages%8===0)G.tourLog.cycle=G.cycle+1;
    prepareGates53();
  }
  G.relicReady=true;G.routeWait=true;
  R.rolls=Math.min(offerRules.rerollCap,R.rolls+offerRules.rerollRewardPerBoss);
  queueReward('boss',offerRules.perBossDefeated);
  G.provision56=main&&G.voyages>8;
  if(!G.provision56){
    healRider(baseRules.afterBoss.heal,'首领补给');
    G.shield=baseRules.afterBoss.shield;R.shieldTime=0;
  }
  G.nitro=G.maxNitro;gain(baseRules.afterBoss.addEnergy);
  rememberRun();sound('finish');
  if(R.pending.length)startChoices();else afterDraft53();
}
function afterDraft53(){
  if(!G.routeWait)return false;
  const win=G.lastWin;
  if(win?.steal59){
    win.steal59=false;
    let advanced=false;
    offerSteal59(()=>{
      if(advanced||G.lastWin!==win||!G.routeWait)return;
      advanced=true;afterDraft53();
    });
    return true;
  }
  if(isRush58()){nextRush58();return true}
  if(G.reviewReady54){G.reviewReady54=false;showReview54();return true}
  if(G.provision56){G.provision56=false;provision56();return true}
  if(G.relicReady){
    G.relicReady=false;
    offerRelics53();
  }else offerGate53();
  return true;
}
function enterPassage53(key){
  clearRoad53();startTide54();G.secret=key;resetPact56();G.routeWait=false;G.stage=key==='gold'?0:3;
  resetHazards53();setExpeditionScenery();G.bossDrop=G.elapsed+3;
  if(key==='gold'){
    G.tourLog.gold++;G.secretTime=tourRules.goldSeconds;G.treasureAt=0;
    G.treasureBefore=G.spoils;G.mag=Math.max(G.mag,4);
    warn('黄金宝藏岛 · 追着金币走！',2.25,false,'coins');
  }else{recordBossStart53();startBoss()}
  returnRoad53();
}
function goldStep53(dt,dz){
  G.secretTime=Math.max(0,G.secretTime-dt);G.treasureAt-=dz;
  if(G.treasureAt<=0){
    G.treasureAt+=6;
    const i=Math.floor((tourRules.goldSeconds-G.secretTime)*2),x=2.79*sin(i*.45);
    loot(i%11===0?'chest':i%5===0?'stack':'coin',x,13);
    if(i%4===1)loot(i%8===1?'core':'box',-x,14);
    if(i%4===2)spawnTarget(28);
  }
  if(!G.secretTime){
    G.routeWait=true;G.lastPrize=G.spoils-G.treasureBefore;
    if(R.pending.length)startChoices();else offerGate53();
  }
}
function enterRegion53(index){
  clearRoad53();G.stage=0;G.roadSeconds=0;G.routeWait=false;
  G.rampDue=travel+79;G.forkDue=travel+152;G.serial=G.obIdx=G.dropIdx=0;
  G.spawn=11;G.nextWall=35;G.nextLoot=3;G.eventDue=G.elapsed+9;G.thiefDue=G.elapsed+29;
  G.narrow=0;G.waveIn=1.7;G.bossDrop=0;G.lastHitTime=-100;G.bag=[];G.eventCount=0;
  setRegion53(index);resetLapRelics53();
  resetContracts();
  roadStream53('road',()=>{
    firstWave();
    for(const d of [27,48])spawnTarget(d);
    loot('gem',0,10);loot('core',0,16);loot('box',0,22);
  });
  say(regionName53()+' · '+tierHint59(),4.6);musicNext=0;
  returnRoad53();
}
function returnRoad53(){
  $('journey').hidden=true;
  $('home').inert=$('tools').inert=$('hud').inert=false;
  if(G.relicMessage){pop('获得遗物 · '+G.relicMessage,'#ffe977',.39);G.relicMessage=''}
  G.state='race';clearInput();resumeFrames();audioOn();captureMouse();drawHud();
}
function flight53(dt,throttle){
  G.gliding=true;G.trick=false;G.air=clamp(G.air+(throttle*5.9+(G.flightLift>0?4:0))*dt,.18,6.35);
  G.flightLift=Math.max(0,G.flightLift-dt);G.vy=0;G.v=10;
}
