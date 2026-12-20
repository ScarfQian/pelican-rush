let audio=null,muted=false,best=0;
try{muted=localStorage.getItem('pelican.rush.mute')==='1'}catch{}
$('record').textContent=String(best);
function updateSound(){
  $('sound').innerHTML=icon(muted?'speaker-slash':'speaker-high');$('sound').setAttribute('aria-label',muted?'开启声音':'关闭声音');
}
function toggleSound(){
  muted=!muted;updateSound();audioOn();sound('tap');
  try{localStorage.setItem('pelican.rush.mute',muted?'1':'0')}catch{}
}
function fullscreen(){
  try{
    const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
    p?.catch(()=>{});
  }catch{}
}
if(!document.fullscreenEnabled)$('full').hidden=true;
document.addEventListener('fullscreenchange',()=>{
  $('full').innerHTML=icon(document.fullscreenElement?'arrows-in':'arrows-out');
  resize();
});
function say(msg,seconds=2.5){$('tip').textContent=msg;game.toast=seconds;$('tip').style.opacity='1'}
function switchView(){
  if(game.state!=='race')return;
  game.chase=!game.chase;world.focus?.({preventScroll:true});game.aimX=0;game.aimY=0;game.yaw=game.pitch=0;game.fire=false;if(!keys.has('KeyJ'))releaseFire55();
  bike.visible=groundShadow.visible=game.chase;renderer.shadowMap.enabled=game.chase&&!lowGraphics;
  if(game.chase)updateSun();
  say(game.chase?'第三人称':'第一人称',1.06);sound('tap');
}
function setScreen(inGame){
  $('home').hidden=inGame;$('hud').hidden=!inGame;
  $('settingsOpen57').hidden=inGame;
  $('camera').hidden=$('pause').hidden=!inGame;
  for(const id of ['sound','full'])$(id).classList.toggle('playing',inGame);
  world.classList.toggle('aim',inGame);
  gameCoast.visible=actors.visible=inGame;
  road.visible=rails.visible=verges.visible=!inGame;stripes.visible=false;
  menuCoast.visible=!inGame;
  bike.visible=groundShadow.visible=!inGame||game.chase;
  if(renderer)renderer.shadowMap.enabled=bike.visible&&!lowGraphics;
}
let stickPointer=null,aimPointer=null,chargePointer58=null;
let slideAim58=true;
try{slideAim58=localStorage.getItem('pelican.rush.chargeAim58')!=='off'}catch{}
function clearInput(){
  keys.clear();releaseFire55();cancelShot59();game.touchBoost=false;game.charge=0;game.charging=false;game.fire=false;game.throttle=game.steer=0;stickPointer=aimPointer=chargePointer58=null;
  $('stick').style.transform='translate(0,0)';
}
function release(){
  document.body.classList.remove('held');
  if(locked())document.exitPointerLock();
  lockActive=false;clearInput();
}
function captureMouse(){
  if(touch||!world.requestPointerLock||locked())return;
  try{
    const promise=world.requestPointerLock();
    if(promise?.catch)promise.catch(()=>{});
  }catch{}
}
function hideDialog(){
  $('modal').hidden=true;
  $('home').inert=$('tools').inert=$('hud').inert=false;
  if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
}
let currentDialog='',rememberFocus=null;
const primary=(name,text)=>{$('primary').innerHTML=icon(name)+text};

function modeSelect(mode){
  endless=mode==='endless';quick=mode==='quick';best=0;longestRun=0;
  $('runBest').hidden=!endless;
  $('endless').setAttribute('aria-pressed',String(endless));
  $('clock').classList.toggle('endless',endless);
  $('endlessMark').hidden=$('rankBox').hidden=!endless;
  $('rankFlash').hidden=true;
  syncBayRecords();
  $('adventure').setAttribute('aria-pressed',String(!quick&&!endless));
  $('quick').setAttribute('aria-pressed',String(quick));
  $('startLabel57').textContent=endless?'立即开赛':quick?'限时开赛':'冒险开赛';
}
function guideTab(tab){
  const row=(a,b)=>'<div class="guideLine"><span>'+a+'</span><span>'+b+'</span></div>';
  const controls=touch?[
    ['转向 / 调速','左手拖动摇杆'],['瞄准连射','点按或按住画面拖动'],['跳跃 / 滑翔 / 收翼','点跳跃、空中再点、滑翔时再点'],
    ['横向闪避','左闪或右闪'],['氮气冲刺','按住冲刺'],['高压水弹','按住蓄力，松开发射'],['能量变身','能量满后点变身条'],['切换视角 / 暂停','右上角相机 / 暂停']
  ]:[
    ['转向 / 调速','A、D / W、S'],['跳跃 / 滑翔 / 收翼','空格起跳，再按展翼，滑翔时再按收翼'],['左闪 / 右闪','Q / E'],['氮气冲刺','按住 Shift'],
    ['瞄准 / 连射','移动鼠标 / 按住左键或 J'],['高压水弹','按住右键蓄力，松开发射'],['超级变身','能量满后按 R'],['视角 / 暂停','C / Esc 或 P'],['声音 / 全屏','M / F']
  ];
  const pages=[
    (endless?'<p><b>无限远征</b>　每圈一座岛，骑完三个赛段后迎战当地首领。成长组可自选航线，公平组每周按同一路线出发。开局、升阶和击败首领各得一次三选一。升阶立刻加战力，卡片存到补给区、首领前或战后再选。触屏点一下预选，再点同一张确认。暂停后在「构筑」页调整本局自动精通和共鸣，长期偏好在基地存档页设置。重复选卡升到 '+buildRules.maxLevel+' 级。两项搭档各到 '+buildRules.levelForEachIngredient+' 级自动进化。双双满级并通关 4 圈后，升级时可从两条觉醒路线中选择。第 16 圈后每对可改选一次。最多携带 '+slots56()+' 项技能、'+pairs56()+' 对进化。</p>':'<p>自行车自动前进。冒险模式要在倒计时结束前击败机械章鱼。挑战模式中，尽量在 60 秒内拿到高分。</p>')+controls.map(r=>row(...r)).join(''),
    (endless?'<p><b>战力成长</b>　每 '+unitTime+' 秒升阶。第 '+baseRules.damageBreaks.join('、')+' 次升级后增幅逐段放缓，五段每阶伤害分别增加 '+baseRules.damageSteps.join('、')+' 个百分点，射速增加 '+baseRules.fireRateSteps.join('、')+' 个百分点，最高 +'+rateLimit+'%。每过一圈再增加 '+baseRules.bossRewardPct+'% 基础伤害。</p><p>每 '+baseRules.autoWeaponSeconds+' 秒自动升级，达到 Lv.'+baseRules.autoWeaponCap+' 后改为补 '+baseRules.energyAtAutoCap+' 点能量。Lv.6 起需要通关和核心，提前收集的核心会保留。高级炮保留前级能力，独立冷却。10 级可选毁灭重炮、极光穿甲或雷霆弹幕。专精升满可二选一获得终极分支。可在暂停时查看每条路线的实际效果。后续核心可升级专精，也可保持超载，每 '+arsenal54.overdrive.cores+' 枚核心触发 '+arsenal54.overdrive.seconds+' 秒双倍伤害。</p>':'<p>满级后每 '+baseRules.coresPerOverdrive+' 枚核心触发 '+baseRules.coreBoostSeconds+' 秒双倍伤害。</p>')+'<p>按住右键或触屏蓄力，越过白色刻度（57%）松开发射重炮。全环亮起后 160 毫秒内松手，完美重炮强化破甲。金色准星表示弱点，蓝盾表示防御，侧边短线表示擦边。</p>'+
    arsenal54.weapons.slice(0,endless?arsenal54.weapons.length:baseRules.weaponCap).map(w=>row('Lv.'+w.level+' '+w.name,(w.cores?w.cores+' 核心':'')+(w.bosses?' ＋ '+w.bosses+' 圈':'')+'　'+w.desc)).join('')+
    mods.map((v,i)=>row(v,['冰冻弹 8 秒','连锁电击 8 秒','自动追踪 10 秒','持续穿透 6 秒','聚拢飞靶 8 秒'][i])).join(''),
    Object.keys(lootInfo).slice(0,12).map((k,i)=>row(icon(lootInfo[k][2])+(endless&&k==='clock'?'超载时钟':lootInfo[k][0]),['加能量、氮气与积分','积攒升级，满级后可锻造或超载','抵挡一次碰撞','吸附道具 12 秒','立即补满氮气','恢复 1 点生命',endless?'双倍伤害 '+baseRules.clockDoubleDamageSeconds+' 秒':'延长本局时间','无敌 '+impactRules.starSeconds+' 秒','随机高级补给','获得 1,000 分','立即触发超级变身','自动跟随射击'][i])).join('')+
    '<p>带数字的圆形金币可拾取 1、10 或 30 枚，结束时一起结算。成长组可使用永久升级和骑手被动，公平组只保留外观。两组的金币和经验进入同一存档，纪录分开保存。</p>'+
    '<p>收集小鱼、连击、特技和极限闪避都能充能。变身基础时长 '+impactRules.transformSeconds+' 秒，可悬浮、吸附道具和撞碎障碍，火力至少达到 5 级，积分翻倍。</p>',
    '<p>瞄准红靶得 100 分，金靶得 250 分。起跳射击有双倍基础分，3.2 秒内连续命中可延续连击。</p>'+
    '<p><b>潮压齐射</b>　射中弱点、破甲、打断、击破精英或极限闪避可充能。满 100 后，下一次主炮命中敌人可追加三束齐射。周赛关闭齐射。</p>'+
    (endless?'<p><b>逆潮反击</b>　起手选一种流派，再选第一张卡锁定。查看进化图鉴了解六项协同。首领战按左侧夺招提示破解攻击，获胜后选取招式带入公路。已有招式可以保留，换招会放弃原招式。查看基地「灯塔与职业」追踪 40 项挑战。</p><p><b>深海速战</b>　在远征厅选专精，直接挑战三岛、16 圈、49 圈或已遇见的首领。速战只记本机成绩。战报的构筑页可以收藏配装，在远征厅带入试炼。</p><p><b>后期反制</b>　第 17 圈起优先破左侧部件可削弱重击，右侧可延长打断时间。遇到逆潮水幕，直击弱点可缩短持续时间，打断即可破幕。战后可选最多两项双刃技能，请留意代价。</p><p><b>远征厅</b>　展开周赛航线查看首领弱点。每周三岛固定 5 级炮起步，通关后比较用时和得分。练习已遇见的首领，或开非排位，在选岛页保存并回港，24 小时内续玩。</p><p><b>深潮契约</b>　第 3 圈起，选岛后可以签约，随时可选常规航线。潮位 1 至 '+CONFIG.pacts.tideLaps57.length+' 分别从第 '+CONFIG.pacts.tideLaps57.join('、')+' 圈开放。第 '+CONFIG.pacts.alternateAt+' 秒会出现备用目标。达标再过关，每级潮位额外获得 10% 的基础航段收入。潮位 7 要留意支援回射，8 要留意岛屿回响，9 要警惕首领末击换道。第三周目或潮位 4 起，首领会用组合技。在红区即将命中的最后 0.22 秒横闪，可以打出极限反击。</p>':'')+
    '<p><b>赛段委托</b>　完成上方目标，向左骑回 1 心，满血时获得护盾。居中或向右骑获得 5 秒双倍伤害。金色精英携带武器核心。海湾的机械章鱼破甲后瞄准双眼，打断蓄力可获得 2.4 秒易伤机会。看首领提示集火指定弱点，或利用炸药桶、灯带等机关。来不及就驶进安全区。</p>'+
    row('5 / 10 / 20 / 40 连击','×2 / ×3 / ×5 / ×8')+
    '<p><b>受伤与恢复</b>　路锥、香蕉皮、护栏、普通怪物和敌弹命中扣 1 心。货车、断桥落水、鲨鱼、触手重击、自爆怪、炸药桶和精英本体撞击扣 2 心。红心回 1 心，普通护盾抵挡一次。生命归零且没有保命遗物时结束本局。</p>'+
    (endless?'<p>第 3 圈起受伤后新怪停发 0.8 秒。第 5 圈起远近两敌有机会协同，先看标线再选躲法。第 8 圈起，标有三颗心的高危招式会扣 3 心。屏幕会提前标明方向和躲法。同一轮弹幕不会连续扣血。蓝盾或雨林水幕可解毒，横闪破冰，幽灵海域的灯塔可解除诅咒。</p>':'')+
    '<p>受伤后基础保护 '+impactRules.hitProtection+' 秒，破盾保护 '+impactRules.shieldProtection+' 秒。受伤保护最多 1.05 秒，横闪前 0.18 秒避伤，冷却最短 0.42 秒。超过上限的强化补充氮气。右上角显示剩余保护时间，扣血和格挡会在准星下方提示。追击蟹锁定后可横闪，敌弹可射落，鲨鱼可冲刺甩开。</p>'+
    '<p><b>越障</b>　按高度与车速提示起跳，贴地通过低广告牌。起跳后前 0.15 秒忽略重复按键，之后空中再按可滑翔，上升时提前按会在最高处展翼。滑翔中再按收翼下落。跳台自动空翻，真正越障并安全落地才有越障奖励。临撞前横闪可恢复氮气，触发慢动作和 1.6 秒双倍伤害。</p>'+
    (quick?'<p>限时挑战初始 60 秒。首只精英计划在第 23 秒出现，危险路况下顺延。每枚时钟延长 5 秒。</p>':endless?'<p>每段 '+baseRules.stageSeconds+' 秒，首领战单独计时。每次打赢首领都可以选择遗物，最多携带 8 件，重复选择可以升至 3 级。也能跳过奖励。第 9 圈起，主线首领战后在修复和护航之间选一项。第 8、16、24 圈通关后各加一个共鸣槽，三级遗物配同流派觉醒可启用第四级效果。暂停或结算后在「防守」页查看最近受击，进入已解锁的首领试炼。</p><p>通关 32 圈后按 V 标记破甲，40 圈后极限闪避可唤雷，48 圈后按 B 切换专精。触屏在左侧点相应动作。56 圈起每 8 圈可选传奇强化。</p><p>一周目游历八座岛，最后在天空之城决战。空中用'+(touch?'摇杆上下':'W / S')+'升降。第二周目起地图出现变体。成长组完成第一周目后可在基地开启随机起点。</p><p>在雨林、沙漠或幽灵海域射中同一圈的三枚青色菱形符文可进入深海遗迹。连续完成三份委托有机会登上黄金岛。第二、第三周目起还可能分别遇到镜像世界、时空裂缝。隐藏首领只计入首领数。</p>':'<p>冒险每 45 秒换一段赛道。最终战先击破四处发光关节，削弱触手、墨汁、水球和巨浪，再瞄准双眼。拾取时钟能延长决战时间。</p>')
  ];
  $('copy').innerHTML='<div id="guidePanel">'+['操作','武器','道具','闯关'].map((n,i)=>'<button type="button" class="'+(i===tab?'selected':'')+'" data-tab="'+i+'">'+n+'</button>').join('')+'</div>'+pages[tab];
  $('guidePanel').querySelectorAll('button').forEach(b=>b.onclick=()=>{
    const atlasButton=$('copy').querySelector('.catalogAction');
    guideTab(+b.dataset.tab);
    if(atlasButton)$('copy').appendChild(atlasButton);
  });
  document.querySelector('.sheet').scrollTop=0;
}
function showDialog(kind){
  currentDialog=kind;
  const modal=$('modal'),copy=$('copy'),paused=kind==='paused';
  // 调整专精时会重新计算战斗面板。保留所在分页，不触发第二次结算或上报。
  const keep=paused&&!modal.hidden?copy.querySelector('[data-report57][aria-selected="true"]')?.dataset.report57:null;
  if(modal.hidden)rememberFocus=document.activeElement;
  modal.hidden=false;modal.classList.toggle('reportOpen57',kind!=='help');
  $('home').inert=$('tools').inert=$('hud').inert=true;
  $('back').hidden=kind==='help';$('restart').hidden=!paused;
  $('resultPort').hidden=kind!=='end'||bayExcluded56();$('close').hidden=kind==='end';
  $('back').title=paused?'结束本局':'主菜单';$('back').setAttribute('aria-label',$('back').title);
  if(kind==='help'){
    $('heading').textContent='玩法指南';guideTab(0);primary('play','开始游戏');
    if(endless){
      const viewButton=document.createElement('button');viewButton.className='catalogAction';
      viewButton.innerHTML=icon('sparkle')+'技能与进化图鉴';
      viewButton.onclick=()=>inspectBuild('help');copy.appendChild(viewButton);
    }
  }else{
    const mode=isRush58()?rushMode58.label:isDrill58()?'构筑复练':practice56?'首领试炼':weekly56?'每周三岛':solo56?'非排位远征':fairRide?'公平挑战':'成长';
    $('heading').textContent=paused?'暂停 · '+mode:reason+' · '+mode;
    reportPages57(copy,kind,keep);
    if(paused)primary('play',R.cards.length?'返回选卡':'继续游戏');
    else primary('arrow-counter-clockwise',practice56?'再练一次':'再来一局');
  }
  $('primary').focus({preventScroll:true});document.querySelector('.sheet').scrollTop=0;
}
function start(){
  if(window.PRBoard?.isOpen()||$('diagnosis591').open||!['home','end'].includes(G.state))return;
  if(!ensureRide591())return;
  try{startRide591()}catch(error){rideFailure591(error,'entry')}
}
function startRide591(){
  if(!$('bayAsk').open&&bayOpen)closePort();
  if($('bayAsk').open||!['home','end'].includes(G.state))return;
  eventOff();hideDialog();audioOn();clearInput();initRun();startOnline();
  musicNext=0;G.bossDrop=138;
  $('tools').hidden=false;$('draft').hidden=true;
  if(practice56){beginDrill56();return}
  if(isRush58()&&startRush58())return;
  if(G.rapid58){G.cores=3;checkCores();updateBar()}
  roadStream53('road',()=>{firstWave();
  for(const d of [32,50])spawnTarget(d);
  spawn('cone',-2.78,18);spawn('crate',2.81,26);spawn('rail',-2.62,39);
  loot('coin',0,15.5);loot('coin',0,18.1);loot('core',0,11.8);loot('fish',0,6);loot('fish',0,8.3);loot('shield',-2.84,27);
  });
  setScreen(true);
  const opening58=endless&&offerRules.start&&!(isRush58()&&R.order.length);
  if(!opening58){captureMouse();sound('go')}
  say(endless?(regionName53()+' · '+region53().advice):(touch?'摇杆控制骑行 · 点按射击 · 起跳后再按展翼':'左键射击 · 空格跳跃 · Q / E 闪避 · R 变身'),4.22);
  cameraRace(0);actorStep(0,0);coast(0,0,false);roadFrame();drawHud();
  if(opening58){queueReward('start',offerRules.start);render();startChoices()}
  if(G.state==='race')resumeFrames();
}
function pause(){
  if(G.state!=='race')return;
  G.state='paused';rememberRun();release();showDialog('paused');
}
function resume(){
  if(contextLost||stopped){rescue591.show();return}
  if(R.cards.length){returnToDraft();return}
  if(endless)autoPicks55();
  hideDialog();G.state='race';resumeFrames();clearInput();captureMouse();audioOn();sound('tap');
}
function home(){
  rushMode58=null;drillKit58=null;rapidStart58=false;
  weekly56=practice56=solo56=false;
  $('draft').hidden=true;cleanBattle();clearBuild();updateBar();
  release();eventOff();G.state='home';G.chase=false;G.x=0;G.dx=0;G.lean=0;G.v=8;
  G.super=G.special=G.air=G.charge=0;G.level=1;G.faceWin=false;G.boltFlash=0;
  bike.position.set(0,0,0);bike.rotation.set(0,0,0);groundShadow.position.set(0,0,0);
  travel=0;hideDialog();setScreen(false);$('tools').hidden=false;
  document.body.dataset.scene591='cover';
  $('journey').hidden=true;G.map=G.variant=0;G.cycle=1;G.flying=false;G.secret='';
  resetHazards53();
  try{
    setExpeditionScenery();hideRelicDrones53();
    water.position.y=-.75;islands.position.y=0;stageFx(0);
  }catch(error){staticMenu591(error,'coast')}
  refreshBay();fairRide=profile.fair;showBayHome();
  try{paintGarage(profile.equipped)}catch(error){staticMenu591(error,'wardrobe')}
  ctx?.clearRect(0,0,W,H);resumeFrames();
}
function endGame(result){
  if(G.state==='end')return;
  R.pending.length=0;
  if(isRush58())recordRush58();
  G.state='end';G.fire=false;reason=result;
  // 先让当前命中结算返回，避免遍历机关时提前释放整座岛。
  if(endless)queueMicrotask(()=>{if(G.state==='end')resetHazards53()});
  release();if(!champion)sound('finish');showDialog('end');
}
function dismiss(){
  if(currentDialog==='paused')resume();
  else if(currentDialog==='help'){hideDialog();rememberFocus?.focus?.({preventScroll:true})}
  else home();
}
$('endless').onclick=()=>{modeSelect('endless');audioOn();sound('tap')};
$('adventure').onclick=()=>{modeSelect('adventure');audioOn();sound('tap')};
$('quick').onclick=()=>{modeSelect('quick');audioOn();sound('tap')};
$('start').onclick=start;
$('guide').onclick=()=>{audioOn();sound('tap');showDialog('help')};
$('primary').onclick=()=>currentDialog==='paused'?resume():start();
$('close').onclick=dismiss;
$('back').onclick=()=>G.state==='paused'?quitMode56(false):home();
$('restart').onclick=()=>quitMode56(true);
$('resultPort').onclick=()=>{home();openPort('port')};
$('camera').onclick=switchView;$('pause').onclick=pause;
$('full').onclick=fullscreen;$('sound').onclick=toggleSound;
document.addEventListener('pointerlockchange',()=>{
  document.body.classList.toggle('held',locked()&&game.state==='race');
  if(locked()){
    if(game.state!=='race'){document.exitPointerLock();return}
    lockActive=true;game.aimX=game.aimY=0;
  }else{
    const lost=lockActive;lockActive=false;
    if(lost&&game.state==='race')pause();
  }
});
document.addEventListener('pointerlockerror',()=>{
  if(game.state==='race'&&!locked())say('移动鼠标瞄准，按住左键连射',2);
});
window.addEventListener('keydown',e=>{
  if($('diagnosis591').open||window.PRBoard?.isOpen()||$('bayAsk').open||$('harbor56').open||$('arsenal58').open||$('settingsPort57').open)return;
  if(bayOpen){if(e.code==='Escape'){e.preventDefault();closePort()}return}
  if(journeyKey53(e)||choiceKey(e))return;
  if(e.repeat&&['Space','Enter','KeyJ','KeyA','KeyD','KeyW','KeyS','ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].includes(e.code)&&!keys.has(e.code)){e.preventDefault();return}
  if(e.metaKey||e.ctrlKey||e.altKey||G.state==='victory')return;
  const k=e.code;
  if(k==='Escape'||k==='KeyP'){
    if(e.repeat)return;
    if(game.state==='race')pause();
    else if(k==='KeyP'&&game.state==='paused')resume();
    else if(!$('modal').hidden&&currentDialog==='help')dismiss();
    return;
  }
  if(k==='KeyM'&&!e.repeat){toggleSound();return}
  if(k==='KeyF'&&!e.repeat&&!$('full').hidden){fullscreen();return}
  if(game.state!=='race'){
    if((k==='Space'||k==='Enter')&&!e.repeat&&!document.activeElement?.matches('button,summary,input,select,textarea,[contenteditable]')){
      e.preventDefault();if(game.state==='paused')resume();else start();
    }
    return;
  }
  if(!e.repeat){
    if(k==='KeyC')switchView();
    if(k==='Space')jump();
    if(k==='KeyQ'||k==='KeyE')dodge(k==='KeyQ'?-1:1);
    if(k==='KeyR')transform();
  }
  if(['KeyA','KeyD','KeyS','KeyW','Space','KeyJ','ShiftLeft','ShiftRight','ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].includes(k)){
    e.preventDefault();keys.add(k);
    if(k==='KeyJ'&&!e.repeat&&!G.fire)spray();
  }
});
window.addEventListener('keyup',e=>{
  keys.delete(e.code);
  if(e.code==='KeyJ'&&!G.fire)releaseFire55();
});
window.addEventListener('blur',()=>{if(game.state==='race')pause();else clearInput()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
document.addEventListener('mousemove',e=>{
  if(game.state!=='race'||touch)return;
  if(locked()){
    game.aimX=clamp(game.aimX+e.movementX*.00264,-1.85,1.85);
    game.aimY=clamp(game.aimY+e.movementY*.0042,-1.37,1.65);
  }else if(e.target===world){
    game.aimX=2*e.clientX/W-1;game.aimY=2*e.clientY/H-1;
  }
});
function stick(e){
  const r=$('pad').getBoundingClientRect(),unit=r.width*.36;
  let x=(e.clientX-r.left-r.width*.5)/unit,y=(e.clientY-r.top-r.height*.5)/unit;
  const denom=Math.max(1,Math.hypot(x,y));x/=denom;y/=denom;
  game.steer=x;game.throttle=-y;
  $('stick').style.transform='translate('+x*unit+'px,'+y*unit+'px)';
}
function pointAt(e){
  game.aimX=clamp(e.clientX*2/W-1,-.993,.993);game.aimY=clamp(e.clientY*2/H-1,-.993,.993);
}
world.addEventListener('pointerdown',e=>{
  if(game.state!=='race')return;
  if(e.button===2){if(!locked())pointAt(e);chargeStart();return}
  if(e.button!==0)return;
  if(e.pointerType==='touch'||e.pointerType==='pen'){
    touch=true;document.body.classList.add('touch');
    world.setPointerCapture(e.pointerId);
    const r=$('pad').getBoundingClientRect();
    if(stickPointer===null&&e.clientX<r.right+22&&e.clientY>r.top-16){
      stickPointer=e.pointerId;stick(e);return;
    }
    if(aimPointer!==null)return;
    aimPointer=e.pointerId;pointAt(e);
  }else if(!locked())pointAt(e);
  game.fire=true;
  spray();
});
world.addEventListener('pointermove',e=>{
  if(game.state!=='race')return;
  if(e.pointerId===stickPointer)stick(e);
  if(e.pointerId===aimPointer)pointAt(e);
});
function endPointer(e){
  if(e.button===2)chargeEnd();
  if(e.pointerId===stickPointer){stickPointer=null;game.throttle=game.steer=0;$('stick').style.transform='none'}
  if(e.pointerId===aimPointer){aimPointer=null;game.fire=false}
  if(e.pointerType==='mouse'&&e.button<=0)game.fire=false;
  if(!game.fire&&!keys.has('KeyJ'))releaseFire55();
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(event,endPointer);
world.addEventListener('contextmenu',e=>e.preventDefault());

function bindPad(id,down,up){
  const b=$(id);
  b.addEventListener('pointerdown',e=>{
    e.preventDefault();e.stopPropagation();if(G.state!=='race')return;
    b.setPointerCapture(e.pointerId);down();
  });
  if(up)for(const evt of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(evt,up);
}
bindPad('slideL',()=>dodge(-1));bindPad('slideR',()=>dodge(1));
bindPad('jump',()=>jump());bindPad('boost',()=>G.touchBoost=true,()=>G.touchBoost=false);
// 拇指按住蓄力键即可相对拖瞄，避免用第三根手指控制准星。
$('charge').addEventListener('pointerdown',e=>{
  if(G.state!=='race'||chargePointer58)return;
  e.preventDefault();e.stopPropagation();
  chargePointer58={id:e.pointerId,x:e.clientX,y:e.clientY,ax:G.aimX,ay:G.aimY};
  $('charge').setPointerCapture(e.pointerId);chargeStart();
});
$('charge').addEventListener('pointermove',e=>{
  const p=chargePointer58;
  if(!p||p.id!==e.pointerId||!slideAim58||G.state!=='race')return;
  G.aimX=clamp(p.ax+(e.clientX-p.x)*3.6/W,-.985,.985);
  G.aimY=clamp(p.ay+(e.clientY-p.y)*3.6/H,-.985,.985);
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])$('charge').addEventListener(type,e=>{
  if(chargePointer58?.id!==e.pointerId)return;
  chargePointer58=null;
  if(type==='pointerup'&&G.state==='race')chargeEnd();
  else cancelShot59();
});
bindPad('ult',transform);
