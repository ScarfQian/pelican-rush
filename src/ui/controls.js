let audio=null,muted=false,best=0;
try{muted=localStorage.getItem('pelican.rush.mute')==='1'}catch{}
$('record').textContent=String(best);
function audioOn(){
  if(muted)return;
  try{
    if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
    if(audio.state==='suspended')audio.resume().catch(()=>{});
  }catch{}
}
function note(start,end,dur,volume=.042,type='sine',delay=0){
  if(!audio||muted||audio.state!=='running')return;
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay;
  o.type=type;o.frequency.setValueAtTime(start,t);o.frequency.exponentialRampToValueAtTime(end,t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+dur+.016);
}
function sound(name,m=1){
  switch(name){
    case 'jump':note(272,864,.263,.056,'triangle');break;
    case 'loot':note(979,1568,.121,.039);break;
    case 'glass':note(944,270,.321,.049);break;
    case 'wing':note(148,429,.146,.049,'triangle');break;
    case 'boom':note(214,61,.262,.069,'triangle');note(537,1611,.116,.043);break;
    case 'go':note(744,756,.18);note(1091,1110,.33,.047,'sine',.10);break;
    case 'spray':note(293,1260,.093,.036,'sine');note(400,122,.131,.019,'triangle',.032);break;
    case 'hit':note(707+48*m,923+63*m,.117,.058);note(1031+m*43,1363,.122,.04,'sine',.068);break;
    case 'gold':for(let i=0;i<3;i++)note([740,927,1250][i],[832,1001,1566][i],.23,.049,'sine',.072*i);break;
    case 'bump':note(132,37,.43,.104,'triangle');note(88,53,.26,.055,'sawtooth');break;
    case 'tick':note(572,481,.08,.042);break;
    case 'finish':[523.25,659.25,783.99,1046.5].forEach((v,i)=>note(v,v*1.012,.46,.058,'triangle',i*.122));break;
    default:note(790,972,.132,.031);
  }
}
let musicNext=0,musicIndex=0;
function music(){
  if(!audio||muted||G.state!=='race'||sim<musicNext)return;
  const hot=G.super>0||G.stage===3;
  const seq=hot?[330,415,494,660,587,494,415,392,330,494,587,784,740,660,494,392]:[294,370,440,494,440,370,330,247,262,330,392,494,440,392,330,262];
  const j=musicIndex++%16,v=seq[j],beat=hot?.128:.19;
  musicNext=sim+beat;
  if(j%2===0)note(seq[j-j%4]/4,seq[j-j%4]/4,beat*1.83,.024,'triangle');
  if(j%4!==3||hot)note(v,v*.999,beat*1.58,hot?.024:.014,hot?'triangle':'sine');
  if(j%4===0)note(129,46,.14,.042);
}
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
  $('camera').hidden=$('pause').hidden=!inGame;
  for(const id of ['sound','full'])$(id).classList.toggle('playing',inGame);
  world.classList.toggle('aim',inGame);
  gameCoast.visible=actors.visible=inGame;
  road.visible=rails.visible=verges.visible=!inGame;stripes.visible=false;
  menuCoast.visible=!inGame;
  bike.visible=groundShadow.visible=!inGame||game.chase;
  renderer.shadowMap.enabled=bike.visible&&!lowGraphics;
}
let stickPointer=null,aimPointer=null;
function clearInput(){
  keys.clear();releaseFire55();game.touchBoost=false;game.charge=0;game.charging=false;game.fire=false;game.throttle=game.steer=0;stickPointer=aimPointer=null;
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
    (endless?'<p><b>无限远征</b>　每圈一座岛，骑完三个赛段后迎战当地首领。成长组可自选航线，公平组每周按同一路线出发。开局、升阶和击败首领各得一次三选一。升阶立刻加战力，卡片存到补给区、首领前或战后再选。暂停时可开启本局自动精通，长期偏好在海湾基地的存档页设置。重复选卡升到 '+buildRules.maxLevel+' 级。两项搭档各到 '+buildRules.levelForEachIngredient+' 级自动进化。双双满级并通关 4 圈后，升级时可从两条觉醒路线中选择。第 16 圈后每对可改选一次。最多携带 '+slots56()+' 项技能、'+pairs56()+' 对进化。</p>':'<p>自行车自动前进。冒险模式要在倒计时结束前击败机械章鱼。挑战模式中，尽量在 60 秒内拿到高分。</p>')+controls.map(r=>row(...r)).join(''),
    (endless?'<p><b>战力成长</b>　每 '+unitTime+' 秒升阶。第 '+baseRules.damageBreaks.join('、')+' 次升级后增幅逐段放缓，五段每阶伤害分别增加 '+baseRules.damageSteps.join('、')+' 个百分点，射速增加 '+baseRules.fireRateSteps.join('、')+' 个百分点，最高 +'+rateLimit+'%。每过一圈再增加 '+baseRules.bossRewardPct+'% 基础伤害。</p><p>每 '+baseRules.autoWeaponSeconds+' 秒自动升级，达到 Lv.'+baseRules.autoWeaponCap+' 后改为补 '+baseRules.energyAtAutoCap+' 点能量。Lv.6 起需要通关和核心，提前收集的核心会保留。高级炮保留前级能力，独立冷却。10 级可选毁灭重炮、极光穿甲或雷霆弹幕。后续核心可升级专精，也可保持超载，每 '+arsenal54.overdrive.cores+' 枚核心触发 '+arsenal54.overdrive.seconds+' 秒双倍伤害。</p>':'<p>满级后每 '+baseRules.coresPerOverdrive+' 枚核心触发 '+baseRules.coreBoostSeconds+' 秒双倍伤害。</p>')+'<p>蓄力超过半圈后松开，发射高压水弹。</p>'+
    arsenal54.weapons.slice(0,endless?arsenal54.weapons.length:baseRules.weaponCap).map(w=>row('Lv.'+w.level+' '+w.name,(w.cores?w.cores+' 核心':'')+(w.bosses?' ＋ '+w.bosses+' 圈':'')+'　'+w.desc)).join('')+
    mods.map((v,i)=>row(v,['冰冻弹 8 秒','连锁电击 8 秒','自动追踪 10 秒','持续穿透 6 秒','聚拢飞靶 8 秒'][i])).join(''),
    Object.keys(lootInfo).slice(0,12).map((k,i)=>row(icon(lootInfo[k][2])+(endless&&k==='clock'?'超载时钟':lootInfo[k][0]),['加能量、氮气与积分','积攒升级，满级后可锻造或超载','抵挡一次碰撞','吸附道具 12 秒','立即补满氮气','恢复 1 点生命',endless?'双倍伤害 '+baseRules.clockDoubleDamageSeconds+' 秒':'延长本局时间','无敌 '+impactRules.starSeconds+' 秒','随机高级补给','获得 1,000 分','立即触发超级变身','自动跟随射击'][i])).join('')+
    '<p>带数字的圆形金币可拾取 1、10 或 30 枚，结束时一起结算。成长组可使用永久升级和骑手被动，公平组只保留外观。两组的金币和经验进入同一存档，纪录分开保存。</p>'+
    '<p>收集小鱼、连击、特技和极限闪避都能充能。变身基础时长 '+impactRules.transformSeconds+' 秒，可悬浮、吸附道具和撞碎障碍，火力至少达到 5 级，积分翻倍。</p>',
    '<p>瞄准红靶得 100 分，金靶得 250 分。起跳射击有双倍基础分，3.2 秒内连续命中可延续连击。</p>'+
    (endless?'<p><b>远征厅</b>　每周三岛固定 5 级炮起步，通关后比较用时和得分。练习已遇见的首领，或开非排位，在选岛页保存并回港，24 小时内续玩。</p><p><b>深潮契约</b>　第 3 圈起，选岛后可以签约，随时可选常规航线。潮位 1 至 6 分别从第 3、5、9、17、25、41 圈开放。第 90 秒会出现备用目标。达标再过关，赚 10% 至 60% 的基础航段收入。第三周目或潮位 4 起，首领会用组合技。在红区即将命中的最后 0.22 秒横闪，可以打出极限反击。</p>':'')+
    '<p><b>赛段委托</b>　完成上方目标，向左骑回 1 心，满血时获得护盾。居中或向右骑获得 5 秒双倍伤害。金色精英携带武器核心。海湾的机械章鱼破甲后瞄准双眼，打断蓄力可获得 2.4 秒易伤机会。看首领提示集火指定弱点，或利用炸药桶、灯带等机关。来不及就驶进安全区。</p>'+
    row('5 / 10 / 20 / 40 连击','×2 / ×3 / ×5 / ×8')+
    '<p><b>受伤与恢复</b>　路锥、香蕉皮、护栏、普通怪物和敌弹命中扣 1 心。货车、断桥落水、鲨鱼、触手重击、自爆怪、炸药桶和精英本体撞击扣 2 心。红心回 1 心，普通护盾抵挡一次。生命归零且没有保命遗物时结束本局。</p>'+
    (endless?'<p>第 3 圈起受伤后新怪停发 0.8 秒。第 5 圈起远近两敌有机会协同，先看标线再选躲法。第 8 圈起，标有三颗心的高危招式会扣 3 心。屏幕会提前标明方向和躲法。同一轮弹幕不会连续扣血。蓝盾或雨林水幕可解毒，横闪破冰，幽灵海域的灯塔可解除诅咒。</p>':'')+
    '<p>受伤后基础保护 '+impactRules.hitProtection+' 秒，破盾保护 '+impactRules.shieldProtection+' 秒。受伤保护最多 1.05 秒，横闪前 0.18 秒避伤，冷却最短 0.42 秒。超过上限的强化补充氮气。右上角显示剩余保护时间，扣血和格挡会在准星下方提示。追击蟹锁定后可横闪，敌弹可射落，鲨鱼可冲刺甩开。</p>'+
    '<p><b>越障</b>　按高度与车速提示起跳，贴地通过低广告牌。起跳后前 0.15 秒忽略重复按键，之后空中再按可滑翔，上升时提前按会在最高处展翼。滑翔中再按收翼下落。跳台自动空翻，真正越障并安全落地才有越障奖励。临撞前横闪可恢复氮气，触发慢动作和 1.6 秒双倍伤害。</p>'+
    (quick?'<p>限时挑战初始 60 秒。首只精英计划在第 23 秒出现，危险路况下顺延。每枚时钟延长 5 秒。</p>':endless?'<p>每段 '+baseRules.stageSeconds+' 秒，首领战单独计时。每次打赢首领都可以选择遗物，最多携带 8 件，重复选择可以升至 3 级。也能跳过奖励。第 9 圈起，主线首领战后在修复和护航之间选一项。第 8、16、24 圈通关后各加一个共鸣槽，三级遗物配同流派觉醒可启用第四级效果。暂停页可调整共鸣与专精。</p><p>通关 32 圈后按 V 标记破甲，40 圈后极限闪避可唤雷，48 圈后按 B 切换专精。触屏在左侧点相应动作。56 圈起每 8 圈可选传奇强化。</p><p>一周目游历八座岛，最后在天空之城决战。空中用'+(touch?'摇杆上下':'W / S')+'升降。第二周目起地图出现变体。成长组完成第一周目后可在基地开启随机起点。</p><p>在雨林、沙漠或幽灵海域射中同一圈的三枚青色菱形符文可进入深海遗迹。连续完成三份委托有机会登上黄金岛。第二、第三周目起还可能分别遇到镜像世界、时空裂缝。隐藏首领只计入首领数。</p>':'<p>冒险每 45 秒换一段赛道。最终战先击破四处发光关节，削弱触手、墨汁、水球和巨浪，再瞄准双眼。拾取时钟能延长决战时间。</p>')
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
  if($('modal').hidden)rememberFocus=document.activeElement;
  $('modal').hidden=false;$('home').inert=$('tools').inert=$('hud').inert=true;
  $('back').hidden=kind==='help';$('restart').hidden=kind!=='paused';$('resultPort').hidden=kind!=='end';
  $('back').title=kind==='paused'?'结束本局':'主菜单';$('close').hidden=kind==='end';
  const copy=$('copy');
  const line=(a,b)=>'<div class="stat"><span>'+a+'</span><b>'+b+'</b></div>';
  const pointsDiv='<div id="points">'+G.score+'</div>';
  if(kind==='help'){
    $('heading').textContent='玩法指南';guideTab(0);primary('play','开始游戏');
  }else if(kind==='paused'){
    $('heading').textContent=practice56?'暂停试炼':weekly56?'每周三岛':solo56?'非排位远征':'暂停骑行';
    copy.innerHTML=pointsDiv+(endless?line('第 '+G.cycle+' 周目 · '+regionName53(),timeLabel(G.elapsed))+line('第 '+(G.voyages+(G.secret?0:1))+' 圈 · 遗物',Object.keys(G.runRelics).length+' / '+tourRules.relicSlots)+line('当前难度 / 击败首领','Lv.'+(G.rank+1)+' / '+G.bossCount)+line('伤害 / 射速','+'+rankDamage(G.rank)+'% / +'+rate54(G.rank)+'%'):line(stages[G.stage],Math.ceil(G.time)+'s'))+line('武器等级','Lv.'+G.level+' · '+coreMeter())+line('命中次数',G.hits)+
    '<div id="pauseOptions"><button id="pauseSound">'+icon(muted?'speaker-slash':'speaker-high')+'音效</button><button id="pauseView">'+icon('camera-rotate')+(G.chase?'第一人称':'第三人称')+'</button></div>'+
    '<p style="text-align:center">'+(touch?'拖动摇杆骑行，点按怪物射击。':'空格跳跃，Q / E 闪避，Shift 冲刺，R 变身。')+'</p>';
    const leave=document.createElement('button');leave.className='catalogAction';
    leave.textContent=G.elapsed>=BAY.earn.minimumExit?'结束并结算 · +'+bayRewards().coins+' 金币起':'结束骑行 · 未满 '+BAY.earn.minimumExit+' 秒无奖励';
    if(weekly56||practice56)leave.textContent=practice56?'结束试炼 · 无奖励':'退出三岛 · 本局不上榜';
    leave.onclick=()=>quitMode56(false);copy.appendChild(leave);
    $('pauseSound').onclick=()=>{toggleSound();$('pauseSound').innerHTML=icon(muted?'speaker-slash':'speaker-high')+'音效'};
    $('pauseView').onclick=()=>{resume();switchView()};
    primary('play','继续游戏');
  }else{
    const higher=G.score>best;
    const survived=Math.floor(G.elapsed)>longestRun;
    const payout=bayExcluded56()?'':bayReceipt();
    $('heading').textContent=reason+' · '+(fairRide?'公平':'成长');
    copy.innerHTML=payout+pointsDiv+(endless?line('生存时间'+(survived?' · 新纪录！':''),timeLabel(G.elapsed))+line('最长生存时间',timeLabel(longestRun))+line('完成圈数 / 首领 / 无伤',G.voyages+' / '+G.bossCount+' / '+G.flawless)+line('最高周目 / 携带遗物',G.tourLog.cycle+' / '+Object.keys(G.runRelics).length):'')+line((endless?'无限模式':quick?'快速挑战':'海湾冒险')+(higher?' · 新纪录！':' · 最高分'),best)+
      line('完成委托 / 击破精英',G.contractsDone+' / '+G.elites)+line('击败怪物 / 损失生命',G.defeated+' / '+G.wounds+' ♥')+line('护盾格挡 / 恢复生命',G.blocks+' / '+G.healed+' ♥')+(!G.hp&&G.lastWound?line('最后一次受伤',G.lastWound):'')+line('命中次数 / 射击次数',G.hits+' / '+G.shots)+line('最长连击',G.longest)+line('极限闪避 / 空翻',G.perfect+' / '+G.flips)+
      line('武器等级 / 变身次数','Lv.'+G.level+' / '+G.ultCount)+line('骑行距离',Math.round(G.distance)+' m')+
      (!endless&&!quick&&!champion?'<p style="text-align:center">'+(G.hp?'击破关节后，集中火力攻击双眼。':'留意红心、护盾和无敌星。')+'</p>':'');
    if(bayExcluded56()){
      $('resultPort').hidden=true;
      $('heading').textContent=(practice56?'首领试炼':'每周三岛')+' · '+reason;
      copy.innerHTML=pointsDiv+line('本局用时',timeLabel(G.elapsed))+line(practice56?'首领':'完成岛屿',practice56?CONFIG.bosses[drill56.boss].name:G.voyages+' / 3')+
        line('无伤首领 / 格挡',G.flawless+' / '+G.blocks)+line('受伤 / 恢复',G.wounds+' / '+G.healed)+
        line('极限闪避 / 命中次数',G.perfect+' / '+G.hits)+'<p>'+(practice56?'练习不消耗资源，不计入榜单或养成。':'三岛挑战独立计分，不计入基地成长。')+'</p>';
    }
    onlineReceipt(copy);
    primary('arrow-counter-clockwise','再来一局');
  }
  if(endless){
    if(kind!=='help'){
      const stats=gunStats54();
      const crit=((perk('crit')||perk('critPower'))?4+boostOf('crit'):0)+relicPower53('thunder');
      copy.insertAdjacentHTML('beforeend','<section class="powerPanel54">'+
        line('主炮单发 / 蓄力',stats.power.toFixed(1)+' / '+stats.charged.toFixed(1))+
        line('每秒射击 / 暴击率',stats.rate.toFixed(1)+' / '+Math.min(100,crit).toFixed(1)+'%')+
        '<small>此刻的主炮面板，不含命中后的弱点、护甲与追加伤害。</small>'+
        line('首领打断 / 自动精通',G.breaks55+' / '+R.autoCount55)+
        (kind==='paused'&&R.pending.length?line(R.cards.length?'本次剩余选卡':'休整时选卡',R.pending.length+' 次'):'')+
        runReport56()+powerSummary54()+awakeSummary54()+'</section>');
    }
    const viewButton=document.createElement('button');viewButton.className='catalogAction';
    viewButton.innerHTML=icon('sparkle')+(kind==='help'?'技能与进化图鉴':'查看本局搭配');
    viewButton.onclick=()=>inspectBuild(kind);
    if(kind!=='help'){
      const summary=document.createElement('div');summary.className='own';
      summary.innerHTML=inventory()+(R.evolved.length?'<p>进化 · '+R.evolved.map(id=>recipeMap.get(id).name).join('、')+'</p>':'');
      copy.appendChild(summary);
    }
    copy.appendChild(viewButton);
    if(kind==='paused'){
      const auto=document.createElement('button');auto.className='catalogAction';
      const label=()=>{
        auto.textContent='本局自动精通 · '+(R.auto55?'开':'关')+'（仅全精通时）';
        auto.setAttribute('aria-pressed',String(R.auto55));
      };
      label();auto.onclick=()=>{R.auto55=!R.auto55;label()};
      copy.appendChild(auto);
      if(R.defer56){
        const ask=document.createElement('button');ask.className='catalogAction';
        ask.textContent='下一次升级时重新询问觉醒改选';
        ask.onclick=()=>{R.defer56=false;ask.remove()};copy.appendChild(ask);
      }
      legendMenu56(copy);
    }
    if(kind==='paused'&&R.cards.length){
      primary('play','返回选卡');$('pauseView').hidden=true;
    }
  }
  $('primary').focus({preventScroll:true});document.querySelector('.sheet').scrollTop=0;
}
function start(){
  if(window.PRBoard?.isOpen())return;
  if(!$('bayAsk').open&&bayOpen)closePort();
  if($('bayAsk').open||!['home','end'].includes(G.state))return;
  eventOff();hideDialog();audioOn();clearInput();initRun();startOnline();
  musicNext=0;G.bossDrop=138;
  $('tools').hidden=false;$('draft').hidden=true;
  if(practice56){beginDrill56();return}
  roadStream53('road',()=>{firstWave();
  for(const d of [32,50])spawnTarget(d);
  spawn('cone',-2.78,18);spawn('crate',2.81,26);spawn('rail',-2.62,39);
  loot('coin',0,15.5);loot('coin',0,18.1);loot('core',0,11.8);loot('fish',0,6);loot('fish',0,8.3);loot('shield',-2.84,27);
  });
  setScreen(true);
  if(!endless||!offerRules.start){captureMouse();sound('go')}
  say(endless?(regionName53()+' · '+region53().advice):(touch?'摇杆控制骑行 · 点按射击 · 起跳后再按展翼':'左键射击 · 空格跳跃 · Q / E 闪避 · R 变身'),4.22);
  cameraRace(0);actorStep(0,0);coast(0,0,false);roadFrame();drawHud();
  if(endless){queueReward('start',offerRules.start);render();startChoices()}
  if(G.state==='race')resumeFrames();
}
function pause(){
  if(G.state!=='race')return;
  G.state='paused';rememberRun();release();showDialog('paused');
}
function resume(){
  if(R.cards.length){returnToDraft();return}
  if(endless)autoPicks55();
  hideDialog();G.state='race';resumeFrames();clearInput();captureMouse();audioOn();sound('tap');
}
function home(){
  weekly56=practice56=solo56=false;
  $('draft').hidden=true;cleanBattle();clearBuild();updateBar();
  release();eventOff();G.state='home';G.chase=false;G.x=0;G.dx=0;G.lean=0;G.v=8;
  G.super=G.special=G.air=G.charge=0;G.level=1;G.faceWin=false;G.boltFlash=0;
  bike.position.set(0,0,0);bike.rotation.set(0,0,0);groundShadow.position.set(0,0,0);
  travel=0;hideDialog();setScreen(false);$('tools').hidden=false;
  $('journey').hidden=true;G.map=G.variant=0;G.cycle=1;G.flying=false;G.secret='';
  resetHazards53();setExpeditionScenery();hideRelicDrones53();
  water.position.y=-.75;islands.position.y=0;stageFx(0);pose(0,true);
  refreshBay();fairRide=profile.fair;showBayHome();paintGarage(profile.equipped);
  ctx.clearRect(0,0,W,H);previewCamera();updateSun();resumeFrames();
}
function endGame(result){
  if(G.state==='end')return;
  R.pending.length=0;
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
  if(window.PRBoard?.isOpen()||$('bayAsk').open||$('harbor56').open)return;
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
    if((k==='Space'||k==='Enter')&&!e.repeat&&!(document.activeElement instanceof HTMLButtonElement)){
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
  if(game.wait<=0)spray();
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
bindPad('charge',chargeStart,chargeEnd);bindPad('ult',transform);
