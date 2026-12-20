// 冒险和快速挑战沿用海湾委托。远征每个赛段单独计数，金币和经验仍由 bayRewards 结算。
const bayJobs={
  defeated:['击败怪物','crosshair',2,2],
  caught:['收集小鱼','fish',6,3],
  targetHits:['击破飞靶','target',4,2],
  combo:['本段连击','lightning',5,3],
  perfect:['极限闪避','wind',1,1]
};
const bayRotation=['defeated','caught','targetHits','combo','perfect'];
// 每项依次为计数、名称、图标和目标值。时间目标按有效骑行秒数向下取整。
const expeditionJobs53=[
  [['crabs','击败追击蟹','crosshair',3],['caught','收集小鱼','fish',6],['targetHits','击破飞靶','target',4]],
  [['jumps','起跳','feather',3],['series','连续空翻','feather',3],['intercepts','射断毒箭','target',2]],
  [['drifts','刹车漂移','wind',2],['passes','穿越冰隙','snowflake',2],['dodged','避开冰锥','snowflake',2]],
  [['temperate','持续不过热','fire',20],['chilled','穿过水幕','waves',2],['intercepts','击碎陨石','target',2]],
  [['clearSand','避开流沙','wind',2],['blasted','炸桶杀敌','fire',3],['passes','穿过石门','sun',2]],
  [['fast','时速 47+','lightning',7],['flips','空翻落地','feather',2],['rockets','拦截导弹','target',5]],
  [['revealed','揭露幽灵','anchor',4],['dodged','避开船锚','anchor',2],['beacons','穿过灯标','star',2]],
  [['passes','越过云台','wind',2],['airShots','空中命中','target',3],['glide','累计滑翔','feather',12]]
];
const timedJobs53=new Set(['temperate','fast','glide']);
const limitedJobs53=new Set(['crabs','series','flips','intercepts','passes','dodged','chilled',
  'clearSand','blasted','rockets','revealed','beacons']);
const bayTotals={};
let bayJob=null,baySupply=null,bayMarks=null;

function rememberBayTotals(){
  for(const key of bayRotation)bayTotals[key]=G[key];
  bayTotals.comboLife=G.comboLife;
  bayTotals.damage=G.damage;
}
function beginContract(){
  const stage=G.stage,lap=G.voyages;
  if(stage===3||G.secret){bayJob=null;return}
  if(endless){
    const [key,label,symbol,goal]=expeditionJobs53[G.map][stage];
    bayJob={stage,lap,key,label,symbol,goal,base:bayTotals[key]||0,value:0,done:false,
      unit:timedJobs53.has(key)?'s':'',limited:limitedJobs53.has(key)};
    return;
  }
  const key=(quick?['defeated','targetHits','perfect']:['defeated','caught','combo'])[stage];
  const [label,symbol,normal,short]=bayJobs[key];
  bayJob={stage,lap,key,label,symbol,goal:quick?short:normal,
    base:bayTotals[key],value:0,done:false};
}
function resetContracts(){
  if(!endless||G.voyages===0)G.contractsDone=G.targetHits=0;
  baySupply=null;
  if(bayMarks)bayMarks.visible=false;
  rememberBayTotals();
  beginContract();
}

// 第三段结束后冒险进入首领战，挑战则以实际剩余时间为准（含加时）。
function bayRoadLeft(){
  if(endless)return routeLength-G.roadSeconds;
  return quick?G.time:Math.min(G.time,135-G.elapsed);
}
function baySide(){
  return G.x<-.55?-1:G.x>.55?1:0;
}
function takeBaySupply(side){
  if(!baySupply)return;
  baySupply=null;
  if(bayMarks)bayMarks.visible=false;
  // 左道主动修复，居中或右道拿火力，不在玩家未选择时自动补血。
  if(!side)side=1;
  let message;
  if(side>0){
    G.overdrive=Math.max(G.overdrive,5);
    message='双倍伤害 · '+Math.ceil(G.overdrive)+'s';
  }else if(G.hp<G.maxHp){
    healRider(1,'委托补给');
  }else{
    G.shield=1;R.shieldTime=0;
    impactNote('护盾就绪 · 可挡一次','shield');
  }
  if(message)pop(message,'#ffe04e',.58);
  sound('loot');
}

// 两侧箭头共用一个过线判定，不进 items，磁铁、变身和跳跃均不改变选择。
function showBayMarks(d){
  if(!bayMarks){
    bayMarks=group(actors);
    for(const side of [-1,1]){
      const color=flat(side<0?0x22cfff:0xffd334);
      for(const x of [1.65,2.51])for(const z of [-1,1]){
        box(bayMarks,ink,side*x,0,z*.38,1.02,.055,.34).rotation.y=side*z*.81;
        box(bayMarks,color,side*x,.038,z*.38,1.01,.05,.22).rotation.y=side*z*.81;
      }
    }
    batch(bayMarks);
  }
  bayMarks.visible=d>.35&&!split(d)&&!hazards.some(h=>h.live&&!h.passed&&abs(h.d-d)<2.7);
  bayMarks.position.set(deltaX(d),levelY(d)+.11,-d);
  bayMarks.rotation.set(Math.atan2(levelY(d+1)-levelY(d-1),2),0,0);
}
function bayBlocked(){
  const near=Math.max(4,G.v*.6);
  if(endless&&eventDanger53())return true;
  if(G.saved||G.lockedLane||G.slip||G.claw||split(0)||split(near))return true;
  return hazards.some(h=>h.live&&!h.passed&&h.kind!=='ramp'&&h.kind!=='portal'&&
    h.d>-.7&&h.d<near+Math.max(0,h.dv)*.6+(h.kind==='van'?2:0));
}
function stepBaySupply(dt,dz){
  const s=baySupply;
  if(!s)return;
  s.blocked=bayBlocked();
  if(s.blocked){
    s.wait+=dt;
    if(bayMarks)bayMarks.visible=false;
  }else{
    s.left-=dt;
    s.side=baySide();
  }
  // 让出危险路段。临近截止或长时间不能换道时按最后的安全位置送达。
  if(s.left<=0||s.wait>=3.5||bayRoadLeft()<=.25||G.stage===3){
    takeBaySupply(s.side);
    return;
  }
  if(!s.blocked){
    // 加减速时让地标随路面前进，并给手机玩家保留完整的预告时间。
    s.d=clamp(s.d-dz,s.left*5,s.left*17);
    showBayMarks(s.d);
  }
}
function finishContract(){
  if(!bayJob||bayJob.done)return;
  bayJob.done=true;
  G.contractsDone++;boostWave58('goal');
  if(endless)countTask53(true);
  if(baySupply)takeBaySupply(baySupply.side);
  pop(practice56?'委托达成 · 练习补给':'委托达成 · '+BAY.earn.contract+' 金币 + '+BAY.earn.contractXp+' 经验','#ffea78',.39);
  sound('gold');
  const left=Math.min(2.8,bayRoadLeft()-.3);
  baySupply={left,duration:left,d:G.v*left,wait:0,side:0,blocked:false};
  if(left<1.8)takeBaySupply(bayBlocked()?0:baySide());
  else stepBaySupply(0,0);
}

function closeContract53(){
  if(!bayJob)return;
  if(endless&&!bayJob.done)countTask53(false);
  bayJob=null;
}
// 选卡结束可能直接进入首领。此时只结算一次末段委托，隐藏航线与车库不改变连胜。
function endRoadContracts53(){
  if(!G.secret&&G.stage===3&&G.state==='race'){
    closeContract53();
    if(baySupply)takeBaySupply(baySupply.side);
  }else bayJob=null;
  baySupply=null;
  if(bayMarks)bayMarks.visible=false;
}
function expeditionProgress53(job){
  const key=job.key;
  const value=key==='caught'||key==='targetHits'?G[key]-job.base:routeHazards53.value(key);
  job.value=clamp(Math.floor(value),0,job.goal);
  if(job.value===job.goal)return true;
  // 仅在实际出现的机会不足时补发金靶。仍可按原委托完成，二者共用一次奖励。
  const left=(job.stage+1)*baseRules.stageSeconds-G.roadSeconds;
  if(job.limited&&left<=10&&left>1.5&&job.altBase===undefined&&routeHazards53.chances(key)<job.goal){
    job.altBase=G.targetHits;
    job.extraDue=G.roadSeconds;
    say('本段机会不足 · 额外击破 1 个飞靶也可完成委托',3.2);
  }
  if(job.altBase!==undefined){
    if(G.targetHits>job.altBase){job.value=job.goal;return true}
    if(G.roadSeconds>=job.extraDue&&left>1.42){
      roadStream53('events',()=>{if(routeHazards53.extraTarget())job.extraDue=G.roadSeconds+2.92});
    }
  }
  return false;
}
function contractStep(dt,dz){
  if(G.state!=='race'||G.secret)return;
  stepBaySupply(dt,dz);
  if(G.stage===3){
    closeContract53();
    return;
  }
  if(endless){
    routeHazards53.afterCombat();
    if(G.state!=='race')return;
    // 机关、武器和伙伴的当帧结果已齐，契约按岛累计，赛段委托仍按段结算。
    stepPact56(dt);
  }
  // 普通换段用上一帧末的基数，保留新段首帧的拾取和击破。换圈排除首领战。
  if(!bayJob||bayJob.lap!==G.voyages){
    rememberBayTotals();
    beginContract();
  }else if(bayJob.stage!==G.stage){
    closeContract53();
    beginContract();
  }
  const job=bayJob;
  if(endless){
    if(!job.done&&expeditionProgress53(job))finishContract();
  }else if(!job.done){
    if(job.key==='combo'&&(G.combo<bayTotals.combo||bayTotals.comboLife<=dt||
        G.damage>bayTotals.damage))job.base=0;
    job.value=clamp(G[job.key]-job.base,0,job.goal);
    if(job.value>=job.goal)finishContract();
  }
  rememberBayTotals();
}

function drawContract(){
  const el=$('place'),job=bayJob,s=baySupply;
  const hide=G.stage===3||!job||(!endless&&G.time<=0)||!!G.secret;
  if(el.hidden!==hide)el.hidden=hide;
  if(hide)return;
  if(!el.classList.contains('bay-contract'))el.classList.add('bay-contract');
  const course=endless?routeHazards53.display():'';
  const tide=endless?'<span class="bc-tide56">潮位'+pactDepth56(G.tide56)+'</span>':'';
  const route=course?'live':endless?'tour':'bay';
  if(el.dataset.course!==route)el.dataset.course=route;
  if(s){
    const full=G.hp>=G.maxHp;
    const hint=s.blocked?'先避障 · 补给等候':(s.side?'过线领取':'居中领火力')+' · '+(Math.ceil(s.left*10)/10).toFixed(1)+'s';
    const left=icon(full?'shield':'heart')+(full?'护盾':'+1');
    htmlIf(el,'<div class="bc-head">'+hint+tide+'</div>'+
      '<div class="bc-lanes"><b>←'+left+'</b><b>'+icon('fire')+'×2 →</b></div>'+
      '<div class="bc-meter"><i></i></div>'+course);
    const lane=s.blocked?'hold':s.side<0?'left':s.side>0?'right':'center';
    if(el.dataset.lane!==lane)el.dataset.lane=lane;
    el.style.setProperty('--bc-fill',s.left/s.duration);
    return;
  }
  const name=endless?region53().stages[G.stage]:rainbowH(0)>.21?'彩虹海桥':stages[G.stage];
  const lane=job.done?'done':'job';
  if(el.dataset.lane===lane&&job.shown===job.value&&job.place===name&&
    job.course===course&&job.tide56===tide&&job.altShown===job.altBase)return;
  job.shown=job.value;job.place=name;job.course=course;job.tide56=tide;job.altShown=job.altBase;
  const lap=endless?'<span>'+(G.voyages+1)+'圈</span>':'';
  const title='<div class="bc-head">'+name+lap+tide+'<span class="bc-title">'+(endless?'远征':'海湾')+'委托</span></div>';
  const line=job.done?icon('trophy')+(practice56?'练习委托达成':'达成 '+icon('coins')+BAY.earn.contract+' · '+BAY.earn.contractXp+' XP'):
    icon(job.symbol)+job.label+'<b>'+job.value+'/'+job.goal+(job.unit||'')+'</b>';
  const alt=!job.done&&job.altBase!==undefined?'<div class="bc-alt">或再击破 1 个飞靶</div>':'';
  el.dataset.lane=lane;
  htmlIf(el,title+'<div class="bc-goal">'+line+'</div>'+alt+'<div class="bc-meter"><i></i></div>'+course);
  el.style.setProperty('--bc-fill',job.value/job.goal);
}
