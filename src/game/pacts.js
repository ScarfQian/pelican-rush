// 岛屿契约独立于三个赛段的委托。这里只记公路表现，战胜主线首领后由航程结算。
const pactRules56=CONFIG.pacts;
const pactDepth56=tide=>clamp(Math.floor(Number(tide)||0),0,pactRules56.tideLaps57.length);
const pactTime56=key=>key==='fastTime'||key==='coolTime'||key==='glideTime';
const pactSpeed57=()=>pactRules56.speedKmh+pactRules56.pressureKmh57*clamp(G.pressure,0,1);
function pactName56(mapIndex){
  return pactRules56.islands[mapIndex]?.name||'';
}
function pactGoal56(mapIndex,tide=0){
  const row=pactRules56.islands[mapIndex];
  if(!row)return '';
  const n=pactDepth56(tide);
  const describe=([key,,label,needs])=>label+needs[n]+(pactTime56(key)?'秒':'次');
  const sprint=mapIndex===5?'（≥ '+pactRules56.speedKmh+' + '+pactRules56.pressureKmh57+' × 压力 km/h，受伤后重新冲刺）':'';
  return row.goals.map(describe).join('，')+sprint+'。'+pactRules56.alternateAt+'秒后也可'+describe(row.alternate);
}
function resetPact56(){
  G.pactReady56=false;
  G.pact56=null;
  // 换岛时立即清掉上一岛的进度条，保留赛段委托及其补给。
  clearPactPanel56($('place'));
  if(!endless||G.secret||weekly56||practice56||isRush58()&&rushMode58.bosses||!pactDepth56(G.tide56))return;
  const map=G.map,tide=pactDepth56(G.tide56),row=pactRules56.islands[map];
  if(!row)return;
  // 配置行依次是事件键、仪表短名、选岛描述、以潮位为下标的需求值。
  const task=([key,label,,needs])=>({key,label,need:needs[tide],value:0});
  G.pact56={map,tide,goals:row.goals.map(task),alternate:task(row.alternate),via:'',
    altOpen:false,window:0,flash:0,hits:G.hits,defeated:G.defeated,targets:G.targetHits||0,
    wounds57:G.wounds,blocked57:false,sprinting57:false,nextTarget:pactRules56.alternateAt,shown:''};
}
function activePact56(){
  return endless&&!weekly56&&!practice56&&G.tide56>0&&!G.secret&&G.stage<3&&G.state==='race'&&!G.pactReady56&&
    G.pact56?.map===G.map?G.pact56:null;
}
function needPact56(key){
  const p=activePact56();
  return !!p&&(p.goals.some(t=>t.key===key&&t.value<t.need)||
    p.altOpen&&p.alternate.key===key&&p.alternate.value<p.alternate.need);
}
function addPact56(p,task,n){
  if(n<=0||task.value>=task.need)return;
  const prev=Math.floor(task.value);
  task.value=Math.min(task.need,task.value+n);
  if(Math.floor(task.value)!==prev)p.flash=sim+.38;
}
// 由机关自己的通过/拦截回调触发，录入成功结果，不以生成数量代替玩家操作。
function pactEvent56(key,n=1){
  const p=activePact56();
  if(!p)return;
  if(key==='surf'||key==='drift'){
    p.window=sim+(key==='surf'?pactRules56.surfSeconds:pactRules56.driftSeconds);
    return;
  }
  for(const task of p.goals)if(task.key===key)addPact56(p,task,n);
  if(p.alternate.key===key&&G.roadSeconds>=pactRules56.alternateAt)addPact56(p,p.alternate,n);
}
function stepPact56(dt){
  const p=activePact56();
  if(!p)return;
  const hits=Math.max(0,G.hits-p.hits),kills=Math.max(0,G.defeated-p.defeated);
  const targetCount=Math.max(0,G.targetHits-p.targets);
  p.hits=G.hits;p.defeated=G.defeated;p.targets=G.targetHits;
  const cool=p.map===3&&routeHazards53.heat()<pactRules56.coolPercent;
  // 不重置换段前累计的进度。射击按主武器实际命中计，穿透和联动技能不会倍增。
  switch(p.map){
    case 0:if(kills&&sim<=p.window&&p.window)pactEvent56('surfKills',kills);break;
    case 2:if(hits&&sim<=p.window&&p.window)pactEvent56('driftHits',hits);break;
    case 3:if(cool)pactEvent56('coolTime',dt);break;
    case 5:
      // 只计氮气实际推进的时间。扣心终止这一次冲刺的计时，护盾格挡和前次的累计不受影响。
      p.blocked57=G.boosting&&(p.blocked57||G.wounds!==p.wounds57);
      p.wounds57=G.wounds;
      p.sprinting57=G.boosting&&!p.blocked57&&G.v*3.6>=pactSpeed57();
      if(p.sprinting57)pactEvent56('fastTime',dt);
      break;
    case 6:if(kills&&G.lit>0)pactEvent56('litKills',kills);break;
    case 7:if(hits&&G.gliding&&!G.flying&&!G.super)pactEvent56('glideHits',hits);break;
  }
  const primary=p.goals.every(t=>t.value>=t.need);
  if(!primary&&G.roadSeconds>=pactRules56.alternateAt){
    const a=p.alternate;
    // 保留原目标，备用路径只计最后一段的新操作。两条路径共享一个结算标志。
    p.altOpen=true;
    switch(a.key){
      case 'targets':addPact56(p,a,targetCount);break;
      case 'airHits':if(G.air>.28&&!G.super&&!G.saved)addPact56(p,a,hits);break;
      case 'brakeHits':if(G.driftPower54>0)addPact56(p,a,hits);break;
      case 'sideHits':if(Math.abs(G.x)>=1.8)addPact56(p,a,hits);break;
      case 'glideTime':if(G.gliding&&!G.flying&&!G.super&&!G.saved)addPact56(p,a,dt);break;
      case 'coolHits':if(cool)addPact56(p,a,hits);break;
      case 'darkHits':if(!G.lit)addPact56(p,a,hits);break;
    }
    // 不向赛道添加危险。缺少可射击物时，借用原委托的飞靶；给首领出场留出净空。
    if(a.key!=='rockets'&&a.key!=='glideTime'&&a.value<a.need&&G.roadSeconds>=p.nextTarget&&
        G.roadSeconds<phaseEnds55()[5]-1.5&&!eventDanger53()&&!baySupply&&!G.lockedLane&&
        !G.flying&&!targetsAhead56()){
      p.nextTarget=G.roadSeconds+(a.key==='targets'?2.35:3.4);
      roadStream53('events',()=>routeHazards53.extraTarget());
    }
  }
  if(!primary&&(!p.altOpen||p.alternate.value<p.alternate.need))return;
  G.pactReady56=true;
  p.via=primary?'primary':'alternate';
  pop(pactName56(p.map)+' · 契约达标','#93ffe2',.56);
  sound('gold');
}
function targetsAhead56(){
  return targets.some(t=>t.active&&t.d>5&&t.d<52);
}

let pactPanel56=null;
function clearPactPanel56(place){
  if(pactPanel56?.parentNode)pactPanel56.remove();
  if(place?.dataset.pact56)delete place.dataset.pact56;
}
function drawPact56(){
  const p=G.pact56,place=$('place');
  if(!endless||!p||!G.tide56||weekly56||practice56||G.stage===3||G.secret||place.hidden){
    clearPactPanel56(place);
    return;
  }
  if(!pactPanel56){
    pactPanel56=document.createElement('div');
    pactPanel56.id='pact56';
    pactPanel56.setAttribute('role','group');
    pactPanel56.innerHTML='<div class="pactLine56"></div><div class="pactExtra56" hidden></div>';
  }
  // 原委托换段、补给切换都会刷新 #place；复用同一个节点，保持两处进度互不覆盖。
  if(pactPanel56.parentNode!==place)place.appendChild(pactPanel56);
  const ready=G.pactReady56;
  const mode=ready?'ready':p.altOpen?'choice':p.flash>sim?'gain':'active';
  const left=Math.max(0,Math.ceil(p.window-sim));
  const speed=!ready&&p.map===5?(p.blocked57?'松开再冲':(p.sprinting57?'计时中 ≥ ':'冲刺 ≥ ')+pactSpeed57().toFixed(1)+' km/h'):'';
  const shown=t=>pactTime56(t.key)?Math.floor(t.value*10)/10:Math.floor(t.value);
  const stamp=mode+'|'+left+'|'+shown(p.goals[0])+'|'+(p.goals[1]?.value||0)+'|'+shown(p.alternate)+'|'+speed;
  if(p.shown===stamp&&place.dataset.pact56===mode)return;
  p.shown=stamp;place.dataset.pact56=mode;
  const report=t=>t.label+' '+shown(t)+'/'+t.need+(pactTime56(t.key)?'s':'');
  const top=pactPanel56.firstElementChild,extra=pactPanel56.lastElementChild;
  const head=ready?'✓ '+pactName56(p.map)+' · 已达标':'契约 '+p.goals.map(report).join(' · ');
  const second=ready?'':p.altOpen?(speed?speed+' · ':'')+'或 '+report(p.alternate):
    left?(p.map===0?'击敌窗口 ':'射击窗口 ')+left+'s':speed;
  top.textContent=head;extra.hidden=!second;extra.textContent=second;
  pactPanel56.setAttribute('aria-label',pactName56(p.map)+'。'+head+'。'+second);
  pactPanel56.title=pactGoal56(p.map,p.tide);
}
