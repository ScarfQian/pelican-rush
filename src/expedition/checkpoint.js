// 只挂起已完成战利品选择、尚未进入新岛的非排位对局。候选及随机序列一同封存。
const checkpointKey56='pelican.rush.suspended.v5.9';
const checkpointFields56=`trueHits59 weakHits59 perfectDodges59 cannonHits59 stolen59 imprint59 lights59 mimic59 style59 steps59 deepSeconds59 rapid58 pressureShot58 surges58 elapsed time v level hp maxHp energy nitro maxNitro superDuration shield cores rank strength cadence pressure
  combo longest hits shots comboLife score distance fish usedFish kills perfect flips ultCount caught defeated spoils elites damage
  contractsDone targetHits lastHitTime lastHealTime wounds breaks55 lastWound healed blocks lastFire wait pet petWait fxMode chase
  voyages cycle variant map week53 tourSeed streams remaining routeHistory bossCount flawless times tourLog routeBonus questChain
  runRelics revived53 relicShots relicFish droneWait shellDue armDue tourBase54 cosmetic54 totalDamage54 peakDamage54 sources54
  tide56 preferTide56 topTide56 pacts56 pactTotal56 pactCoins56 counters56 attempts56 counterTypes56 exposedTime56 bossTime56
  cloakNext56 guards56 taken56 recovery56 laps56`.split(/\s+/).concat(timerKeys);
const checkpointBuild56=`mods58 order levels pairs evolved masteries rolls random shieldTime elapsed hits shots fish next duckClock
  splitShots shoalHits sparkHits eddyHits auto55 autoCount55 defer56`.split(/\s+/);
const checkpointWake56=['switched','next','last','shieldAt','frostCount','gunStamp'];
const pickSafe56=(obj,keys)=>Object.fromEntries(keys.filter(k=>Object.hasOwn(obj,k)).map(k=>[k,obj[k]]));
function readCheckpoint56(){
  try{
    const s=JSON.parse(localStorage.getItem(checkpointKey56));
    if(!s||s.rules!=='5.9'||s.mode!=='solo'||typeof s.fair!=='boolean'||!(s.expires>Date.now())||s.expires>Date.now()+86400000)return null;
    const g=s.game,r=s.build;
    if(!g||!Object.hasOwn(CONFIG.styles59.styles,g.style59))return null;
    if(!Array.isArray(g.lights59)||g.lights59.length!==8||g.lights59.some(x=>!Number.isInteger(x)||x<0||x>31)||
      ![g.trueHits59,g.weakHits59,g.perfectDodges59,g.cannonHits59,g.stolen59,g.steps59].every(n=>Number.isSafeInteger(n)&&n>=0)||
      g.weakHits59>g.trueHits59||g.cannonHits59>g.trueHits59||g.stolen59>g.voyages||
      !Number.isFinite(g.deepSeconds59)||g.deepSeconds59<0||g.deepSeconds59>g.elapsed+1||
      !Number.isInteger(g.imprint59)||g.imprint59< -1||g.imprint59>7||
      (g.imprint59>=0)!==(g.stolen59>0)||
      (g.mimic59!==null&&(!Number.isInteger(g.mimic59?.id)||!CONFIG.counter59.moves[g.mimic59.id]||
       !Number.isInteger(g.mimic59.uses)||g.mimic59.uses<0||g.mimic59.uses>CONFIG.counter59.moves[g.mimic59.id].uses||!Number.isFinite(g.mimic59.at))))return null;
    const tide=n=>Number.isInteger(n)&&n>=0&&n<=CONFIG.pacts.tideLaps57.length;
    if(!Array.isArray(r?.mods58)||r.mods58.length>2||new Set(r.mods58).size!==r.mods58.length||
       r.mods58.some(k=>!['boost','berserk','glass','cold','storm','frame'].includes(k))||
       !Number.isFinite(g?.pressureShot58)||g.pressureShot58<0||g.pressureShot58>100||
       !Number.isSafeInteger(g.surges58)||g.surges58<0)return null;
    if(!Number.isFinite(s.sim)||s.sim<0||!Number.isFinite(g.elapsed)||g.elapsed<0||!tide(g.tide56)||!tide(g.topTide56)||
       (g.preferTide56!==null&&!tide(g.preferTide56))||!Array.isArray(g.laps56)||
       g.laps56.some(row=>!tide(row.tide))||s.honor?.version!==2||!Array.isArray(s.legend?.procs57)||
       s.legend.procs57.length>8||s.legend.procs57.some(age=>!Number.isFinite(age)||age<0||age>=1))return null;
    if(!Number.isSafeInteger(g.voyages)||g.voyages<1||g.hp<=0||!Array.isArray(s.cards)||s.cards.length<1||s.cards.length>2||
       !s.cards.every(n=>Number.isInteger(n)&&regions[n]&&(g.remaining.length?g.remaining.includes(n):n===7))||
       !g.streams||!g.tourLog||!s.gear||!s.honor||!s.legend||!s.wake||!s.active||
       !r.order.every(id=>skillMap.has(id)&&r.levels[id]>0&&r.levels[id]<=buildRules.maxLevel)||
       !r.evolved.every(id=>recipeMap.has(id))||!Object.keys(g.runRelics).every(id=>relicTable53.has(id))||
       !arsenal54.weapons[g.level-1])return null;
    return s;
  }catch{return null}
}
function offerSuspend56(cards){
  if(!endless||practice56||weekly56||isRush58()||!(solo56||league.offline)||raceTicket?.ready)return;
  const btn=document.createElement('button');
  btn.id='saveRun56';btn.textContent='保存并回港 · 可在 24 小时内续玩';
  $('journeyDock').after(btn);
  const save=()=>{
    if(isRush58()||G.state!=='expedition'||!btn.isConnected||raceTicket?.ready)return;
    try{
      const data={rules:'5.9',mode:'solo',expires:Date.now()+86400000,cards,fair:fairRide,
        game:pickSafe56(G,checkpointFields56),build:pickSafe56(R,checkpointBuild56),sim,travel,seed,
        gear:rideLoadout,look:G.startLook56,wake:pickSafe56(R.awake54,checkpointWake56),
        active:Object.fromEntries(Object.entries(R.awake54.active).map(([id,card])=>[id,card.side54])),
        clock:powerClock54.next,legend:legendDump56(),honor:honorDump56()};
      localStorage.setItem(checkpointKey56,JSON.stringify(data));
      home();
    }catch{btn.textContent='无法保存，请允许浏览器存储后重试。当前远征仍可继续。'}
  };
  btn.onclick=()=>{
    if(performance.now()<optionLock53)return;
    const old=readCheckpoint56();
    if(!old)return save();
    askBay('替换上次的续玩进度？','设备上还存有第 '+(old.game.voyages+1)+' 圈的航线。替换后只能继续本次远征。','替换进度',save);
  };
}
function resumeCheckpoint56(){
  const s=readCheckpoint56();
  if(!s||G.state!=='home'||!ensureRide591())return;
  $('harbor56').close();
  rushMode58=drillKit58=null;rapidStart58=!!s.game.rapid58&&!s.fair;
  weekly56=practice56=false;solo56=true;fairRide=!!s.fair;
  modeSelect('endless');hideDialog();clearInput();eventOff();initRun();raceTicket=null;
  try{
    if(!honorRestore56(s.honor))throw Error('honor');
    Object.assign(G,pickSafe56(s.game,checkpointFields56));
    Object.assign(R,pickSafe56(s.build,checkpointBuild56));
    Object.assign(R.awake54,pickSafe56(s.wake,checkpointWake56));
    for(const id of R.evolved){
      const path=awakeKit54.paths.get(id)?.[s.active[id]];
      if(path)R.awake54.active[id]=path;
    }
    sim=s.sim;travel=s.travel;seed=s.seed;
    G.armDue??=Infinity;G.shellDue??=Infinity;
    rideLoadout=fairRide?{perks:{},hero:-1}:s.gear;
    powerClock54.next=s.clock;powerClock54.last=G.voyages;powerClock54.form=combatForm54();
    legendRestore56(s.legend);
    if(s.look&&bayParts.every(k=>profile.owned[k]?.includes(s.look[k]))){G.startLook56=s.look;paintGarage(s.look)}
    paintHonors56();G.routeWait=true;G.secretQueue=[];G.bossWon=false;
    setScreen(true);updateBar();regionChoice53(s.cards);
    const current=readCheckpoint56();
    if(!current||current.expires!==s.expires)throw Error('changed');
    localStorage.removeItem(checkpointKey56);
  }catch{
    home();openHarbor56();$('dockNote56').textContent='续玩点已变化或无法读取。请重新选择航线。';
  }
}
