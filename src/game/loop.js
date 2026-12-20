function updateSun(){
  sun.target.position.set(game.x,1.35,0);sun.position.set(game.x+5.4,9.5,-4.72);
}

function drive(frameDt,visualDt=frameDt){
  const before=Math.ceil(G.time);
  const rate=G.slomo?.38:1;
  const dt=frameDt*rate;
  if(endless){
    G.elapsed+=frameDt;
    if(weekly56)G.sprintMs57=(G.sprintMs57||0)+(G.stage===3?dt:frameDt)*1000;
  }else{
    G.elapsed+=frameDt*rate;G.time=Math.max(0,G.time-frameDt*rate);
  }
  if(endless&&G.voyages>=8)G.deepSeconds59+=frameDt;
  grow(frameDt);
  if(!endless&&!G.time){
    drawHud();endGame(quick?'挑战结束':'决战超时');return;
  }
  sim+=dt;
  if(!endless&&Math.ceil(G.time)<before&&before<=6)sound('tick');
  for(const k of timerKeys)G[k]=Math.max(0,G[k]-(k==='slomo'?frameDt:dt));
  G.toast-=dt;G.comboLife-=dt;if(G.comboLife<=0)G.combo=0;
  G.flash=Math.max(0,G.flash-dt*1.82);
  G.hit=Math.max(0,G.hit-dt);G.recoil*=Math.exp(-18*dt);
  tickTide54(dt);
  if(G.state!=='race')return;
  G.prevX=G.x;G.prevAir=G.air;
  moveRider(dt);
  if(G.state!=='race')return;
  const dz=G.v*dt;
  G.distance+=dz;travel+=dz;
  if(G.secret==='gold')goldStep53(frameDt,dz);
  else{
    roadStream53(G.stage===3?'titan':'road',()=>progress(dt,dz));
    if(G.state!=='race')return;
    if(endless&&G.stage!==3&&!G.secret){
      roadStream53('events',()=>hazardStep53(dt,dz));
      if(G.state==='race')roadStream53('road',expeditionRune53);
    }
  }
  if(G.state!=='race')return;
  stageFx(dt);
  pedal(dt,G.v*(G.boosting?1.161:1),sim,-G.lean*.034);
  pose(dt);cameraRace(dt);
  const draw=!!visualDt||draftWindow55();
  if(draw)coast(0,dt,false);
  sceneryStep(dt,dz,draw);
  actorStep(dt,dz);
  invalidateTargets57();
  if(G.state!=='race')return;
  if(draw)roadFrame();
  if(G.chase)updateSun();
  if(endless){
    powerTick54(dt);
    if(G.state!=='race')return;
    awakeTick54(dt);
  }
  if(G.state!=='race')return;
  weaponTick(dt,dz);
  if(G.state!=='race')return;
  abilityFrame(dt,dz);
  if(G.state!=='race')return;
  if(endless)relicStep53(dt);
  if(G.state!=='race')return;
  if(endless&&G.stage===3&&B.dead){completeBoss53();return}
  if(!G.secret)contractStep(dt,dz);
  sampleReplay59();
  if(G.state!=='race')return;
  const draft=draftWindow55();
  updateSplash(dt,dz,draw||draft);music();
  if(draw||draft){drawHud();drawEffects((visualDt||frameDt)*rate)}
  if(draft)startChoices();
}
// 文字和准星最多比世界画布多采样 20%，DOM 和输入坐标始终使用屏幕尺寸。
function worldScale57(width,height){
  const q=fxQuality57(),budget=[480000,900000,1680000,2800000][q];
  return Math.min(window.devicePixelRatio||1,[.84,1,1.45,1.85][q],Math.sqrt(budget/(width*height)));
}
let bufferWidth57=0,bufferHeight57=0,bufferScale57=0;
function sizeWorld(){
  const scale=worldScale57(W,H);
  if(W!==bufferWidth57||H!==bufferHeight57||scale!==bufferScale57){
    renderer.setDrawingBufferSize(W,H,scale);
    bufferWidth57=W;bufferHeight57=H;bufferScale57=scale;
  }
  renderer.shadowMap.enabled=!lowGraphics&&bike.visible;
  pixelRatio=Math.min(window.devicePixelRatio||1,1.65,scale*1.2,Math.sqrt(2600000/(W*H)));
  const w=Math.max(1,Math.round(W*pixelRatio)),h=Math.max(1,Math.round(H*pixelRatio));
  if(fx.width!==w)fx.width=w;
  if(fx.height!==h)fx.height=h;
  ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);
}
let lastNow=0,frameId=null,nextMenu57=0,stopped=false,contextLost=false;
let nextRace58=0,lastRaf58=0,slowest58=0;
let still591=rescue591.safe||renderQuery57.get('quality')==='lite';
let retried591=false,renderRetry591=false,stage591='start',restoreTimer591=0;
let warmAllowed591=!still591&&graphics57.mode()!=='eco',firstMenu591=true;
const scene591=kind=>{if(document.body.dataset.scene591!==kind)document.body.dataset.scene591=kind};
function gpuLost591(){
  // 诊断上下文失败时也要保留原始绘制异常，不能让检查本身截断恢复流程。
  try{return !!renderer?.getContext()?.isContextLost()}catch{return false}
}
const graphicIssue591=()=>contextLost||gpuLost591();
function measure591(){
  W=Math.max(1,window.innerWidth);H=Math.max(1,window.innerHeight);aspect=W/H;
  view.aspect=firstCam.aspect=aspect;
}
function stopTasks591(){
  cancelWarm59();
  if(frameId!==null)cancelAnimationFrame(frameId);
  frameId=null;
}
function lower591(){
  warmAllowed591=false;cancelWarm59();graphics57.emergency();bufferScale57=0;
  if(renderer)renderer.shadowMap.enabled=false;
}
function staticMenu591(error,phase){
  if(error)rescue591.record(phase,error);
  still591=true;stopTasks591();lower591();scene591('cover');
  rescue591.note('静态封面 · 诊断','海湾动画已暂停。菜单和存档仍然可用，开赛时会单独启用 3D 赛道。');
}
function noGraphics591(){
  staticMenu591();
  rescue591.note('3D 不可用 · 诊断','浏览器未能创建 3D 画面。可继续查看基地与存档。请重试 3D，或开启浏览器的图形加速后重新打开。');
}
function menuFailure591(error,phase){
  if(graphicIssue591()){lost591();return}
  if(retried591||still591){staticMenu591(error,phase);return}
  rescue591.record(phase,error);
  retried591=true;stopTasks591();lower591();scene591('cover');
  rescue591.note('省电 · 诊断','海湾动画遇到问题，已自动降低画质。你可以继续开赛。');
  // 下一帧单独重绘，不递归调用失败的渲染或再执行首页初始化。
  resumeFrames();
}
function renderWorld591(){
  renderer.clear();renderer.render(scene,view);
  if((G.state!=='home'&&!G.chase)||(bayOpen&&portFirst)){
    renderer.clearDepth();renderer.render(cockpit,firstCam);
  }
}
function render(){
  if(contextLost||stopped)return;
  if(G.state==='home'){
    if(still591||!renderer)return;
    renderWorld591();scene591('menu');return;
  }
  // 只重画当前场景。严禁重跑 drive，否则会重复计算伤害、计时和掉落。
  stage591='race';
  try{renderWorld591()}
  catch(error){
    if(graphicIssue591()||renderRetry591)throw error;
    renderRetry591=true;rescue591.record('race',error);lower591();sizeWorld();renderWorld591();
    rescue591.note('省电 · 诊断','画面已按省电档恢复，比赛进度未重置。');
  }
  scene591('ride');
}
function drawMenu591(dt){
  if(still591||contextLost)return;
  if(!renderer&&!createRenderer591()){noGraphics591();return}
  if(!bufferScale57){stage591='resize';measure591();sizeWorld()}
  stage591='motion';
  const hdt=reduced?0:dt;
  homeT+=hdt;previewCamera();pedal(hdt,4.52,homeT,0);pose(hdt,true);
  stage591='coast';coast(hdt*4.52,hdt,true);
  if(bayOpen){stage591='wardrobe';garagePreview(portFirst,portAngle)}
  stage591='menu';render();
  if(firstMenu591){
    firstMenu591=false;
    if(warmAllowed591)try{warmHarbor57()}catch(error){disableWarm591(error)}
  }
}
function disableWarm591(error){
  warmAllowed591=false;cancelWarm59();rescue591.record('preload',error);
  rescue591.note('按需加载 · 诊断','已停止预加载，进入赛道时再准备所需模型。');
}
function ensureRide591(){
  cancelWarm59();renderRetry591=false;
  if(graphicIssue591()){lost591();rescue591.show();return false}
  try{
    if(!renderer&&!createRenderer591()){noGraphics591();rescue591.show();return false}
    measure591();sizeWorld();updateSun();return true;
  }catch(error){
    staticMenu591(error,'resize');rescue591.show();return false;
  }
}
function resize(){
  measure591();
  if(stopped||contextLost||!renderer||G.state==='home'&&still591)return;
  try{
    stage591='resize';sizeWorld();
    if(G.state==='home'){drawMenu591(0);return}
    if(G.state==='victory'||champion)view.updateProjectionMatrix();
    else{cameraRace(0);drawEffects(0)}
    render();
  }catch(error){handleFrame591(error)}
}
function scheduleFrame(){
  if(frameId===null&&!stopped&&!contextLost&&!document.hidden&&!(G.state==='home'&&still591))
    frameId=requestAnimationFrame(frame);
}
function resumeFrames(){
  if(frameId!==null)cancelAnimationFrame(frameId);
  frameId=null;lastNow=performance.now();nextMenu57=0;
  nextRace58=slowest58=0;lastRaf58=lastNow;
  graphics57.reset(lastNow);scheduleFrame();
}
function retryMenu591(){
  if(G.state!=='home'||stopped)return;
  if(contextLost){
    if(!renderer||gpuLost591()){rescue591.show();return}
    restore591();return;
  }
  retried591=true;still591=false;bufferScale57=0;
  try{
    drawMenu591(0);
    if(still591){rescue591.show();return}
    rescue591.note('','3D 菜单已恢复，可继续开赛。');resumeFrames();
  }catch(error){staticMenu591(error,stage591);rescue591.show()}
}
function rideFailure591(error,phase){
  if(graphicIssue591()){lost591();return}
  if(G.state==='home'){menuFailure591(error,phase);return}
  stopTasks591();rescue591.record(phase,error);
  stopped=true;G.state='interrupted';release();
  rescue591.fatal();
  $('loading').textContent='比赛更新遇到异常。已保存的进度会保留，可查看诊断或用兼容模式回到菜单。';
  rescue591.note('诊断',$('loading').textContent);
}
function handleFrame591(error){
  if(G.state==='home')menuFailure591(error,stage591);
  else rideFailure591(error,stage591);
}
function lost591(){
  if(contextLost||stopped)return;
  contextLost=true;stopTasks591();lower591();
  rescue591.record('lost',{name:'ContextLost'});
  if(G.state==='home')scene591('cover');
  else if(G.state==='race')pause();
  rescue591.note('正在恢复 · 诊断','浏览器正在重建 3D 画面，菜单和已保存的进度仍然可用。');
  clearTimeout(restoreTimer591);
  restoreTimer591=setTimeout(()=>{
    if(!contextLost)return;
    rescue591.record('wait',{name:'Timeout'});
    rescue591.note('等待 3D · 诊断','3D 画面暂未恢复。可以等待浏览器重建，或用兼容模式重新打开。');
    if(G.state!=='home')rescue591.show();
  },6500);
}
function restore591(){
  if(stopped||!contextLost)return;
  clearTimeout(restoreTimer591);contextLost=false;bufferScale57=0;
  resetDeckWarm58();graphics57.recover();
  rescue591.note('省电 · 诊断',G.state==='paused'?'画面已恢复，确认后可继续比赛。':'3D 画面已恢复，当前使用省电画质。');
  try{
    if(G.state==='home')still591=false;
    resize();resumeFrames();
  }catch(error){stage591='restore';handleFrame591(error)}
}
function frame(now){
  frameId=null;
  if(document.hidden||stopped||contextLost)return;
  if(now<=lastNow){scheduleFrame();return}
  try{
    stage591=G.state==='home'?'menu':'step';
    graphics57.cadence(now);
    if(game.state==='home'){
      // 菜单和比赛各自保留跨帧余量。
      const cap=bayOpen?30:reduced?12:lowGraphics?20:30;
      const step=1000/cap;
      if(now+.5<nextMenu57){scheduleFrame();return}
      nextMenu57=(nextMenu57>now-step?nextMenu57:now)+step;
    }else if(game.state==='race'){
      // 统计原生 RAF 的最长间隔，主动跳过的帧不算卡顿。lastNow 留给原有比赛时间步。
      const step=graphics57.frameMS();
      slowest58=Math.max(slowest58,now-lastRaf58);lastRaf58=now;
      if(now+.6<nextRace58){scheduleFrame();return}
      nextRace58=(nextRace58>now-step?nextRace58:now)+step;
    }
    const interval=(now-lastNow)/1000,dt=Math.min(.075,interval);
    lastNow=now;
    if(game.state==='home'){
      drawMenu591(dt);
    }else if(G.state==='victory'){
      celebration(dt);render();
    }else if(game.state==='race'){
      graphics57.sample(slowest58,now);slowest58=0;
      const started58=performance.now();
      // 卡顿期间至多补两小步。生存、升级和路程共用有效时间，不让事件跳到车前。
      const elapsed=Math.min(interval,.15),steps=elapsed>.075?2:1;
      for(let i=0;i<steps&&G.state==='race';i++)drive(elapsed/steps,i===steps-1?elapsed:0);
      render();
      if(G.state==='race')slowest58=performance.now()-started58;
    }
  }catch(error){
    handleFrame591(error);
    return;
  }
  if(G.state==='race'||G.state==='home'||G.state==='victory')scheduleFrame();
}
world.addEventListener('webglcontextlost',e=>{e.preventDefault();lost591()});
// 引擎的恢复监听器可能后注册，等当前事件分发完再重建画面。
world.addEventListener('webglcontextrestored',()=>setTimeout(restore591,0));
window.addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelWarm59();else resumeFrames()});
window.addEventListener('pageshow',e=>{if(e.persisted)resumeFrames()});
// 预热不占用比赛帧。两个候选岛轮流执行，每帧最多准备一个资源，面板先获得一次绘制机会。
let warmTask59=null;
function cancelWarm59(){
  const task=warmTask59;
  if(!task)return;
  warmTask59=null;
  if(task.frame!=null)cancelAnimationFrame(task.frame);
  if(task.idle!=null)window.cancelIdleCallback?.(task.idle);
  if(task.timer!=null)clearTimeout(task.timer);
  task.plans.length=0;
}
function queueWarm59(state,plans){
  cancelWarm59();
  if(!warmAllowed591||!renderer||!plans.length||harborPreview57||stopped||document.hidden||contextLost)return;
  const task=warmTask59={plans,frame:null,idle:null,timer:null};
  function active(){
    if(task!==warmTask59)return false;
    if(G.state===state&&!stopped&&!document.hidden&&!contextLost)return true;
    cancelWarm59();return false;
  }
  function run(deadline){
    task.idle=task.timer=null;
    if(!active())return;
    if(!deadline||deadline.didTimeout||deadline.timeRemaining()>2){
      const plan=plans.shift();
      try{if(!plan.next().done)plans.push(plan)}
      catch(error){disableWarm591(error);return}
    }
    if(plans.length)task.frame=requestAnimationFrame(enqueue);
    else warmTask59=null;
  }
  function enqueue(){
    task.frame=null;
    if(!active())return;
    if(window.requestIdleCallback)task.idle=window.requestIdleCallback(run,{timeout:80});
    else task.timer=setTimeout(run,0);
  }
  task.frame=requestAnimationFrame(()=>{
    if(active())task.frame=requestAnimationFrame(enqueue);
  });
}
function primeModel59(kind,count=1){
  const free=bins.get(kind);
  if(!free?.length){retire({o:grab(kind)});return}
  if(free.length>=count)return;
  const extra=build(kind);extra.userData.pool=kind;
  retire({o:extra});
}
// 模型的基础几何和材质与其他实体共用。只回收空闲弹体独有的实例缓冲，不限制场上的弹幕。
function trimProjectiles59(){
  const low=touch||lowGraphics;
  for(const [kind,free] of bins){
    if(kind!=='torpedo'&&kind!=='ball'&&!kind.startsWith('bolt53:'))continue;
    const keep=kind==='torpedo'?(low?4:8):(low?1:3);
    while(free.length>keep){
      const o=free.pop();
      o.removeFromParent();
      o.traverse(part=>{if(part.isInstancedMesh)part.dispose()});
    }
  }
}
function warmHarbor57(){
  const mode=renderQuery57.get('mode');
  const first=mode==='weekly'?weeklyRoute56(weekNumber53())[0]:0;
  function* models(){
    renderer.compile(cockpit,firstCam);
    for(const kind of ['item:core','crab','squid','cone','ghost','ball','torpedo']){
      yield;primeModel59(kind);
    }
    for(let i=2;i<=(lowGraphics?2:4);i++){yield;primeModel59('torpedo',i)}
    yield;renderer.compile(actors,view,scene);
  }
  const road=mode==='quick'||mode==='adventure'?warmDeck58(decks[0]):archipelago53.warm(first);
  queueWarm59('home',[road,models()]);
}
// 由 cockpit.js 在创建游戏状态之前进入，只引用 scene、rider、coast 和 track 已建立的对象。
// 使用独立时钟和尺寸，不能读取后面才初始化的 G、存档、音频、控件或比赛帧状态。
function previewLoop57(){
  const motion=matchMedia('(prefers-reduced-motion: reduce)'),step=1000/24;
  let t=0,last=0,next=0,id=null,lost=false,ratio=1,width=0,height=0,scale=0;
  gameCoast.visible=bike.visible=groundShadow.visible=stripes.visible=false;
  menuCoast.visible=true;renderer.shadowMap.enabled=false;
  menuPalmL.position.set(-10.7,0,-2);menuPalmR.position.set(-11.5,0,21);
  menuPalmL.scale.setScalar(1.13);menuPalmR.scale.setScalar(1.29);
  makePedestal57().position.copy(menuPalmL.position);makePedestal57().position.copy(menuPalmR.position);
  $('boot').hidden=true;
  function draw(){
    try{
      bayAerial57(t,ratio);coastalSky57(t,t*.1);
      renderer.clear();renderer.render(scene,view);
      if(document.body.dataset.scene591!=='preview')document.body.dataset.scene591='preview';
    }catch{
      lost=true;document.body.dataset.scene591='cover';
    }
  }
  function tick(now){
    id=null;
    if(lost||document.hidden||motion.matches)return;
    if(now+.5>=next){
      t+=Math.max(0,Math.min(.09,(now-last)/1000));last=now;
      next=(next>now-step?next:now)+step;
      draw();
    }
    id=requestAnimationFrame(tick);
  }
  function refresh(){
    if(id!==null)cancelAnimationFrame(id);
    id=null;
    if(document.hidden||lost)return;
    const w=Math.max(1,window.innerWidth),h=Math.max(1,window.innerHeight);
    const resolution=worldScale57(w,h);
    if(w!==width||h!==height||scale!==resolution){
      width=w;height=h;scale=resolution;ratio=w/h;
      renderer.setDrawingBufferSize(w,h,scale);
    }
    draw();
    if(!motion.matches){last=performance.now();next=last+step;id=requestAnimationFrame(tick)}
  }
  world.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;document.body.dataset.scene591='cover';refresh()});
  world.addEventListener('webglcontextrestored',()=>{lost=false;scale=0;refresh()});
  window.addEventListener('resize',refresh);window.addEventListener('pageshow',refresh);
  document.addEventListener('visibilitychange',refresh);motion.addEventListener?.('change',refresh);
  refresh();
}
measure591();modeSelect('endless');updateSound();home();
if(still591&&$('health591').hidden)rescue591.note('静态封面 · 诊断','兼容模式已暂停菜单动画。开赛后启用省电画质的 3D 赛道。');
rescue591.ready(()=>({
  state:contextLost?'等待图形恢复':stopped?'对局中断':G.state==='home'?(still591?'静态主菜单':'海湾主菜单'):'比赛界面',
  quality:({auto:'自动',eco:'省电',smooth:'流畅',hd:'高清',high:'高刷新率'})[graphics57.mode()],
  canRetry:G.state==='home'&&(still591||contextLost),inRide:G.state!=='home'&&!stopped&&!contextLost
}),retryMenu591);
try{launchOnline()}catch(error){
  rescue591.record('online',error);
  rescue591.note('在线入口 · 诊断','在线面板暂时不可用，你仍可从主菜单进入游戏。');
}
