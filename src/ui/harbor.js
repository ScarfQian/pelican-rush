let drill56=null;
function launchMode56(mode){
  if(!['home','end'].includes(G.state)||window.PRBoard?.isOpen())return;
  if($('harbor56').open)$('harbor56').close();
  weekly56=mode==='weekly';practice56=mode==='practice';solo56=mode==='solo';
  fairRide=weekly56||practice56||profile.fair;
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
function openHarbor56(){
  if(G.state!=='home'||bayOpen||window.PRBoard?.isOpen())return;
  refreshBay();
  const slot=readCheckpoint56();
  $('dockNote56').textContent=slot?'已停在第 '+(slot.game.voyages+1)+' 圈 · '+timeLabel(slot.game.elapsed)+' · 剩余 '+Math.ceil((slot.expires-Date.now())/60000)+' 分钟':
    (profile.fair?'公平':'成长')+'装备规则 · 当前没有续玩点';
  $('resume56').hidden=!slot;
  $('week56').textContent=weeklyRoute56(weekNumber53()).map(i=>regions[i].name).join(' → ')+
    (league.offline?' · 离线体验':league.player?' · 北京时间周一更新':' · 出发前登记骑手才能上榜');
  function select(id,items){
    const el=$(id);el.replaceChildren();
    for(const [value,label] of items)el.add(new Option(label,value));
    el.disabled=!items.length;
  }
  const bosses=CONFIG.bosses.flatMap((b,i)=>canPractice56(i)?[[i,b.name]]:[]);
  select('enemy56',bosses);
  select('lap56',[1,8,16,24,48].map(n=>[n,'第 '+n+' 圈']));
  select('depth56',risk56.map((label,n)=>[n,n+' · '+label]));
  const gear=arsenal54.weapons.filter(w=>w.bosses<=profile.maxVoyages54);
  select('weapon56',gear.map(w=>[w.level,w.level+' · '+w.name]));
  $('weapon56').value=String(gear.at(-1).level);
  select('build56',[['','仅主炮'],...recipes.map(r=>[r.id,r.name])]);
  $('practice56').disabled=!bosses.length;
  function advise(){
    const boss=CONFIG.bosses[+$('enemy56').value];
    $('bossTip56').textContent=!bosses.length?'先去无限远征，遇见第一位首领即可开启。':
      boss.weakness+((+$('lap56').value>16||+$('depth56').value>=4)?'　组合技 · '+boss.combo56.moves:'');
  }
  $('enemy56').onchange=$('lap56').onchange=$('depth56').onchange=advise;
  advise();
  if(!$('harbor56').open)$('harbor56').showModal();
}
$('voyages56').onclick=openHarbor56;
$('back56').onclick=()=>$('harbor56').close();
$('weekly56').onclick=startWeekly56;
$('solo56').onclick=()=>launchMode56('solo');
$('resume56').onclick=resumeCheckpoint56;
$('practice56').onclick=()=>{
  const boss=+$('enemy56').value;
  if(!canPractice56(boss))return;
  drill56={boss,lap:+$('lap56').value,tide:+$('depth56').value,weapon:+$('weapon56').value,build:$('build56').value};
  launchMode56('practice');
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
  resetPower54();updateBar();setExpeditionScenery();firstWave(false);nextStage(3);setScreen(true);
  cameraRace(0);actorStep(0,0);coast(0,0,false);roadFrame();
  say('练习 · '+CONFIG.bosses[boss].name+' · 第 '+lap+' 圈',3.5);
  drawHud();render();resumeFrames();captureMouse();
}
function runReport56(){
  const attempts=G.attempts56,counts=G.counterTypes56;
  const hits=counts.reduce((sum,n)=>sum+n,0);
  const boss=G.bossTime56;
  const name=legendSpec56();
  const report=document.createElement('section');
  report.className='report56';
  const add=(label,content)=>{
    const row=document.createElement('p');row.textContent=label+'　'+content;report.appendChild(row);
  };
  if(!practice56&&!weekly56&&G.tide56&&!G.secret)add(pactName56(G.map),'潮位 '+G.tide56+' · '+(G.pactReady56?'公路已达标':pactGoal56(G.map,G.tide56)));
  if(!practice56&&!weekly56)add('契约',G.pactTotal56+' 份 · 最高 '+G.topTide56+' 级 · 高阶 '+G.pacts56+' 份 · 奖金 '+G.pactCoins56);
  if(name)add('当前专精',name);
  if(boss){
    add('首领战',boss.toFixed(1)+' 秒 · 可攻击 '+G.exposedTime56.toFixed(1)+' 秒（'+Math.round(G.exposedTime56/boss*100)+'%）');
    add('反制',hits+' / '+attempts+'　射击 '+counts[0]+' · 极限 '+counts[1]+' · 环境 '+counts[2]);
  }
  if(!G.hp&&G.lastWound)add('致命一击',G.lastWound);
  for(const [label,data] of [['失血（心）',G.taken56],['恢复（心）',G.recovery56],['格挡和免伤（次）',G.guards56]]){
    const top=Object.entries(data).sort((a,b)=>b[1]-a[1]).slice(0,6);
    if(top.length)add(label,top.map(([k,n])=>k+' '+n).join(' · '));
  }
  if(G.laps56.length){
    const section=document.createElement('details'),caption=document.createElement('summary');
    caption.textContent='逐圈回顾 · 战后补给前的生命';section.appendChild(caption);
    for(const [i,r] of G.laps56.entries()){
      const line=document.createElement('div');
      line.textContent=(i+1)+'　'+regions[r.map].name+' · '+r.hp+' ♥ · '+(r.ms/1000).toFixed(2)+' 秒'+(r.clean?' · 无伤':'')+(r.tide?' · 潮位 '+r.tide+(r.won?' ✓':' 未达标'):'');
      section.appendChild(line);
    }
    report.appendChild(section);
  }
  return report.outerHTML;
}
