let drill56=null;
function launchMode56(mode){
  if(!['home','end'].includes(G.state)||window.PRBoard?.isOpen())return;
  if($('harbor56').open)$('harbor56').close();
  rapidStart58=mode==='rapid'&&!profile.fair&&profile.maxVoyages54>=8;
  if(mode!=='rush')rushMode58=null;
  if(mode!=='replay')drillKit58=null;
  weekly56=mode==='weekly';practice56=mode==='practice'||mode==='replay';solo56=mode==='solo'||mode==='rush'||rapidStart58;
  fairRide=weekly56||practice56||mode==='rush'||profile.fair;
  modeSelect('endless');start();
}
function startWeekly56(){launchMode56('weekly')}
function quitMode56(restart){
  if(!weekly56&&!practice56)return leaveBayRide(restart);
  if(G.state!=='paused')return;
  askBay(restart?'从头开始？':'结束本局？',practice56?'试炼不计入排行和基地。':'本次三岛未完赛，成绩不会上榜。',restart?'重新出发':'确定',()=>{
    $('draft').hidden=true;G.retired=true;endGame('已退出');
    if(restart)start();
  });
}
function routePreview57(){
  const week=weekNumber53(),ids=weeklyRoute56(week);
  $('weekTrail57').dataset.week=String(week);
  // 首页用短名给 3D 骑手留出空间。厅内保留首领全名、弱点与完整路线。
  $('weekTrail57').innerHTML=ids.map(id=>'<span><b>'+regions[id].name+'</b><small>'+CONFIG.bosses[id].name.split('·').at(-1)+'</small></span>').join('<i>›</i>');
  $('weekTicket57').setAttribute('aria-label','每周三岛 · '+ids.map(id=>regions[id].name+' 对战 '+CONFIG.bosses[id].name).join('，')+'，查看弱点和参赛方式');
  $('week56').textContent='北京时间周一换线 · '+(league.offline?'离线体验':league.player?'已登记骑手证':'出发前登记骑手才能上榜');
  $('routeGuide57').innerHTML=ids.map((id,i)=>{
    const boss=CONFIG.bosses[id];
    return '<details><summary><i>0'+(i+1)+'</i><b>'+regions[id].name+'</b><span>'+boss.name+'</span></summary>'+
      '<p>'+boss.weakness+'</p></details>';
  }).join('');
}
function checkpointNote57(){
  const slot=readCheckpoint56(),note=$('resumeNote57');
  $('rapid58').hidden=profile.fair||profile.maxVoyages54<8;
  $('oldSlot58').hidden=true;
  try{
    const old=JSON.parse(localStorage.getItem('pelican.rush.suspended.v5.8'));
    $('oldSlot58').hidden=!(old?.rules==='5.8'&&old.expires>Date.now());
  }catch{}
  note.hidden=!slot;$('resume56').hidden=!slot;
  if(!slot){
    $('dockNote56').textContent=(profile.fair?'公平':'成长')+'装备规则 · 当前没有续玩点';
    note.textContent='';return;
  }
  const minutes=Math.max(1,Math.ceil((slot.expires-Date.now())/60000));
  const remaining=(minutes>=60?Math.floor(minutes/60)+'时':'')+String(minutes%60).padStart(2,'0')+'分';
  const lap='第 '+(slot.game.voyages+1)+' 圈';
  note.textContent=lap+' · 剩 '+remaining;
  $('dockNote56').textContent=(slot.fair?'公平':'成长')+'组 · 已通关 '+slot.game.voyages+' 圈，用时 '+timeLabel(slot.game.elapsed)+'。从'+lap+'选岛处继续，存档剩余 '+remaining+'。';
}
function openHarbor56(review=false){
  const drillOnly=review===true;
  if((drillOnly?!['paused','end'].includes(G.state):G.state!=='home')||bayOpen||window.PRBoard?.isOpen())return;
  refreshBay();
  const panel=$('harbor56');
  panel.classList.toggle('drillOnly57',drillOnly);
  panel.querySelector('.routes56').hidden=drillOnly;
  $('rushPanel58').hidden=drillOnly;
  if(!drillOnly)refreshRush58();
  $('routes56').textContent=drillOnly?'首领试炼':'远征厅';
  if(!drillOnly){checkpointNote57();routePreview57()}
  function select(id,items){
    const el=$(id);el.replaceChildren();
    for(const [value,label] of items)el.add(new Option(label,value));
    el.disabled=!items.length;
  }
  const bosses=CONFIG.bosses.flatMap((b,i)=>canPractice56(i)?[[i,b.name]]:[]);
  select('enemy56',bosses);
  const lap=!drillOnly?1:practice56?drill56.lap:Math.max(1,G.voyages+(G.secret||G.bossWon?0:1));
  const laps=[1,8,16,24,48,49,57,65];
  if(drillOnly&&endless&&!laps.includes(lap))laps.push(lap);
  select('lap56',laps.sort((a,b)=>a-b).map(n=>[n,'第 '+n+' 圈']));
  select('depth56',risk56.map((label,n)=>[n,n+' · '+label]));
  const gear=arsenal54.weapons.filter(w=>w.bosses<=profile.maxVoyages54);
  select('weapon56',gear.map(w=>[w.level,w.level+' · '+w.name]));
  $('weapon56').value=String(gear.at(-1).level);
  select('build56',[['','仅主炮'],...recipes.map(r=>[r.id,r.name])]);
  if(drillOnly&&!endless&&canPractice56(0))$('enemy56').value='0';
  if(drillOnly&&endless){
    const boss=practice56?drill56.boss:bossNumber53();
    if(canPractice56(boss))$('enemy56').value=String(boss);
    else if(canPractice56(G.lastWin?.n))$('enemy56').value=String(G.lastWin.n);
    $('lap56').value=String(lap);
    $('depth56').value=String(G.tide56);
    $('weapon56').value=String(Math.min(G.level,gear.at(-1).level));
    $('build56').value=R.evolved[0]||'';
  }
  $('practice56').disabled=!bosses.length;
  function advise(){
    const boss=CONFIG.bosses[+$('enemy56').value];
    const tide=+$('depth56').value;
    const gate=tide?'　潮位 '+tide+' 在主线第 '+CONFIG.pacts.tideLaps57[tide-1]+' 圈开放。':'';
    $('bossTip56').textContent=!bosses.length?'先去无限远征，遇见第一位首领即可开启。':
      boss.weakness+((+$('lap56').value>16||tide>=4)?'　组合技 · '+boss.combo56.moves:'')+gate;
  }
  $('enemy56').onchange=$('lap56').onchange=$('depth56').onchange=advise;
  advise();
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
}
$('voyages56').onclick=$('weekTicket57').onclick=()=>openHarbor56();
$('back56').onclick=()=>$('harbor56').close();
$('weekly56').onclick=startWeekly56;
$('solo56').onclick=()=>launchMode56('solo');
$('rapid58').onclick=()=>launchMode56('rapid');
$('resume56').onclick=resumeCheckpoint56;
$('practice56').onclick=()=>{
  const boss=+$('enemy56').value;
  if(!canPractice56(boss))return;
  const choice={boss,lap:+$('lap56').value,tide:+$('depth56').value,weapon:+$('weapon56').value,build:$('build56').value};
  function enter(){
    if(!canPractice56(boss))return;
    if($('harbor56').open)$('harbor56').close();
    if(G.state==='paused'){
      G.retired=true;$('draft').hidden=true;
      if(!bayExcluded56()&&G.elapsed>=BAY.earn.minimumExit)endGame('主动返航');
      else home();
    }
    drill56=choice;
    launchMode56('practice');
  }
  if(G.state!=='paused'){enter();return}
  const note=bayExcluded56()?'本局不计养成，未完赛不上榜。':G.elapsed>=BAY.earn.minimumExit?
    '按主动返航结算本局，预计获得 '+bayNum(bayRewards().coins)+' 枚基础金币。':'本局未满 '+BAY.earn.minimumExit+' 秒，离开将没有奖励。';
  askBay('结束本局，练习'+CONFIG.bosses[boss].name+'？',note+' 试炼不能返回当前对局。','结束并练习',enter);
};
function beginDrill56(){
  const {boss,lap,tide,weapon,build}=drill56;
  G.secret=boss>=8?CONFIG.bosses[boss].id:'';
  G.voyages=lap-1+Number(!!G.secret);
  G.cycle=1+Math.floor((lap-1)/8);G.variant=variantFor53(G.map,G.cycle);
  G.level=weapon;G.tide56=tide;G.rank=lap*routeLength/unitTime;
  G.strength=1+rankDamage(G.rank)/100;
  startTide54();G.cadence=(1+rate54(G.rank)/100)*(G.surge54===3?1.14:1);
  if(build){
    const route=recipeMap.get(build);
    for(const id of route.requires)for(let l=0;l<buildRules.maxLevel;l++)applyCard(spec(id));
  }
  if(isDrill58())restoreKit58(drillKit58);
  resetPower54();updateBar();setExpeditionScenery();firstWave(false);nextStage(3);setScreen(true);
  cameraRace(0);actorStep(0,0);coast(0,0,false);roadFrame();
  say('练习 · '+CONFIG.bosses[boss].name+' · 第 '+lap+' 圈',3.5);
  drawHud();render();resumeFrames();captureMouse();
}
function runReport56(page='all'){
  const attempts=G.attempts56,counts=G.counterTypes56;
  const hits=counts.reduce((sum,n)=>sum+n,0);
  const boss=G.bossTime56;
  const name=legendSpec56();
  const report=document.createElement('section');
  report.className='report56';
  const add=(label,content)=>{
    const row=document.createElement('p');row.textContent=label+'　'+content;report.appendChild(row);
  };
  const overview=page==='all'||page==='overview';
  if(overview&&!practice56&&!weekly56&&!(isRush58()&&rushMode58.bosses)&&G.tide56&&!G.secret)add(pactName56(G.map),'潮位 '+G.tide56+' · '+(G.pactReady56?'公路已达标':pactGoal56(G.map,G.tide56)));
  if(overview&&!practice56&&!weekly56&&!isRush58())add('契约',G.pactTotal56+' 份 · 最高 '+G.topTide56+' 级 · 高阶 '+G.pacts56+' 份 · 奖金 '+G.pactCoins56);
  if(overview&&name)add('当前专精',name);
  if((page==='all'||page==='damage')&&boss){
    add('首领战',boss.toFixed(1)+' 秒 · 可攻击 '+G.exposedTime56.toFixed(1)+' 秒（'+Math.round(G.exposedTime56/boss*100)+'%）');
    add('反制',hits+' / '+attempts+'　射击 '+counts[0]+' · 极限 '+counts[1]+' · 环境 '+counts[2]);
  }
  if(page==='all'&&!G.hp&&G.lastWound)add('致命一击',G.lastWound);
  if(page==='all'||page==='defense')for(const [label,data] of [['失血（心）',G.taken56],['恢复（心）',G.recovery56],['格挡和免伤（次）',G.guards56]]){
    const top=Object.entries(data).sort((a,b)=>b[1]-a[1]).slice(0,6);
    if(top.length)add(label,top.map(([k,n])=>k+' '+n).join(' · '));
  }
  if(overview&&G.laps56.length){
    const section=document.createElement('details'),caption=document.createElement('summary');
    caption.textContent='逐圈回顾 · 战后补给前的生命';section.appendChild(caption);
    for(const [i,r] of G.laps56.entries()){
      const line=document.createElement('div');
      line.textContent=(i+1)+'　'+regions[r.map].name+' · '+r.hp+' ♥ · '+(r.ms/1000).toFixed(2)+' 秒'+(r.clean?' · 无伤':'')+(r.tide?' · 潮位 '+r.tide+(r.won?' ✓':' 未达标'):'');
      section.appendChild(line);
    }
    report.appendChild(section);
  }
  return report.childElementCount?report.outerHTML:'';
}
