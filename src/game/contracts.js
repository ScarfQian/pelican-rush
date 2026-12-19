// 海湾委托只读比赛现有计数。金币和经验由 bayRewards 按完成数统一结算。
const bayJobs={
  defeated:['击败怪物','crosshair',2,2],
  caught:['收集小鱼','fish',6,3],
  targetHits:['击破飞靶','target',4,2],
  combo:['本段连击','lightning',5,3],
  perfect:['极限闪避','wind',1,1]
};
const bayRotation=['defeated','caught','targetHits','combo','perfect'];
const bayTotals={};
let bayJob=null,baySupply=null,bayMarks=null;

function rememberBayTotals(){
  for(const key of bayRotation)bayTotals[key]=G[key];
  bayTotals.comboLife=G.comboLife;
  bayTotals.damage=G.damage;
  bayTotals.bumpGuard=G.bumpGuard;
}
function beginContract(){
  const stage=G.stage,lap=G.voyages;
  const key=endless?bayRotation[(lap*3+stage)%bayRotation.length]:
    (quick?['defeated','targetHits','perfect']:['defeated','caught','combo'])[stage];
  const [label,symbol,normal,short]=bayJobs[key];
  const extra=endless&&key!=='perfect'?Math.min(2,lap):0;
  bayJob={stage,lap,key,label,symbol,goal:(quick?short:normal)+extra,
    base:bayTotals[key],value:0,done:false};
}
function resetContracts(){
  G.contractsDone=G.targetHits=0;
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
  // 居中或无法换道时优先保命，已有完整防护时给火力。
  if(!side)side=G.hp<G.maxHp||!G.shield?-1:1;
  let message;
  if(side>0){
    G.overdrive=Math.max(G.overdrive,5);
    message='双倍伤害 · '+Math.ceil(G.overdrive)+'s';
  }else if(G.hp<G.maxHp){
    G.hp++;
    message='修复 +1 心';
  }else{
    G.shield=1;R.shieldTime=0;
    message='护盾就绪';
  }
  pop(message,side>0?'#ffe04e':'#85f6ff',.58);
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
  if(G.saved||G.lockedLane||G.slip||G.claw||split(0)||split(near))return true;
  return hazards.some(h=>h.live&&!h.passed&&h.kind!=='bird'&&h.kind!=='ramp'&&h.kind!=='portal'&&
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
  bayJob.done=true;
  G.contractsDone++;
  if(baySupply)takeBaySupply(baySupply.side);
  pop('委托达成 · '+BAY.earn.contract+' 金币 + '+BAY.earn.contractXp+' 经验','#ffea78',.39);
  sound('gold');
  const left=Math.min(2.8,bayRoadLeft()-.3);
  baySupply={left,duration:left,d:G.v*left,wait:0,side:0,blocked:false};
  if(left<1.8)takeBaySupply(bayBlocked()?0:baySide());
  else stepBaySupply(0,0);
}

function contractStep(dt,dz){
  if(G.state!=='race')return;
  stepBaySupply(dt,dz);
  if(G.stage===3){
    bayJob=null;
    return;
  }
  // 普通换段用上一帧末的基数，保留新段首帧的拾取和击破。换圈排除首领战。
  if(!bayJob||bayJob.lap!==G.voyages){
    rememberBayTotals();
    beginContract();
  }else if(bayJob.stage!==G.stage)beginContract();
  const job=bayJob;
  if(!job.done){
    if(job.key==='combo'&&(G.combo<bayTotals.combo||bayTotals.comboLife<=dt||
        G.damage>bayTotals.damage||G.bumpGuard>bayTotals.bumpGuard))job.base=0;
    job.value=clamp(G[job.key]-job.base,0,job.goal);
    if(job.value>=job.goal)finishContract();
  }
  rememberBayTotals();
}

function drawContract(){
  const el=$('place'),job=bayJob,s=baySupply;
  const hide=G.stage===3||!job||(!endless&&G.time<=0);
  if(el.hidden!==hide)el.hidden=hide;
  if(hide)return;
  if(!el.classList.contains('bay-contract'))el.classList.add('bay-contract');
  if(s){
    const full=G.hp>=G.maxHp;
    const hint=s.blocked?'先避障 · 补给等候':(s.side?'过线领取':'骑向一侧')+' · '+(Math.ceil(s.left*10)/10).toFixed(1)+'s';
    const left=icon(full?'shield':'heart')+(full?'护盾':'+1');
    htmlIf(el,'<div class="bc-head">'+hint+'</div>'+
      '<div class="bc-lanes"><b>←'+left+'</b><b>'+icon('fire')+'×2 →</b></div>'+
      '<div class="bc-meter"><i></i></div>');
    const lane=s.blocked?'hold':s.side<0?'left':s.side>0?'right':'center';
    if(el.dataset.lane!==lane)el.dataset.lane=lane;
    el.style.setProperty('--bc-fill',s.left/s.duration);
    return;
  }
  const name=rainbowH(0)>.21?'彩虹海桥':stages[G.stage];
  const lane=job.done?'done':'job';
  if(el.dataset.lane===lane&&job.shown===job.value&&job.place===name)return;
  job.shown=job.value;job.place=name;
  const lap=endless?'<span>'+(G.voyages+1)+'圈</span>':'';
  const title='<div class="bc-head">'+name+lap+'<span class="bc-title"><span>海湾</span>委托</span></div>';
  const line=job.done?icon('trophy')+'达成 '+icon('coins')+BAY.earn.contract+' · '+BAY.earn.contractXp+' XP':
    icon(job.symbol)+job.label+'<b>'+job.value+'/'+job.goal+'</b>';
  el.dataset.lane=lane;
  htmlIf(el,title+'<div class="bc-goal">'+line+'</div><div class="bc-meter"><i></i></div>');
  el.style.setProperty('--bc-fill',job.value/job.goal);
}
