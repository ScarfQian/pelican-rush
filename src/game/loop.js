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
function resize(){
  W=Math.max(1,window.innerWidth);H=Math.max(1,window.innerHeight);aspect=W/H;
  sizeWorld();
  view.aspect=firstCam.aspect=aspect;
  if(game.state==='home'){previewCamera();if(bayOpen)garagePreview(portFirst,portAngle)}
  else if(G.state==='victory'||champion){view.aspect=aspect;view.updateProjectionMatrix()}
  else{cameraRace(0);drawEffects(0)}
  render();
}
function render(){
  renderer.clear();renderer.render(scene,view);
  if((game.state!=='home'&&!game.chase)||(bayOpen&&portFirst)){renderer.clearDepth();renderer.render(cockpit,firstCam)}
}
let lastNow=0,frameId=null,nextMenu57=0,stopped=false,contextLost=false;
function scheduleFrame(){
  if(frameId===null&&!stopped&&!contextLost&&!document.hidden)
    frameId=requestAnimationFrame(frame);
}
// 开局、选卡和恢复时丢弃菜单帧，保证每次只有一个比赛回调。
function resumeFrames(){
  if(frameId!==null)cancelAnimationFrame(frameId);
  frameId=null;lastNow=performance.now();nextMenu57=0;
  graphics57.reset(lastNow);
  scheduleFrame();
}
function interrupt(message){
  const link=$('recover');
  const url=new URL(location.href);
  url.searchParams.delete('go');url.searchParams.set('v','5.7.0');url.searchParams.set('quality','lite');
  link.href=url.href;
  if(lightStart)link.textContent='重新打开游戏';
  link.hidden=false;
  $('loading').textContent=message;
  $('boot').hidden=false;
}
function stopFrame(error){
  console.error('Pelican Rush V5.7.0',error);
  stopped=true;
  G.state='interrupted';release();
  interrupt('画面更新中断，本局已停止。重新打开会返回主菜单，已保存的进度会保留。');
}
function frame(now){
  frameId=null;
  if(document.hidden||stopped||contextLost)return;
  if(now<=lastNow){scheduleFrame();return}
  if(game.state==='home'){
    // 保留跨帧余量，避免 60 Hz 屏上的 24 帧上限实际只画 20 帧。
    const cap=bayOpen?30:reduced?12:lowGraphics?20:30;
    const step=1000/cap;
    if(now+.5<nextMenu57){scheduleFrame();return}
    nextMenu57=(nextMenu57>now-step?nextMenu57:now)+step;
  }
  const interval=(now-lastNow)/1000,dt=Math.min(.075,interval);
  lastNow=now;
  try{
    if(game.state==='home'){
      const hdt=reduced?0:dt;
      homeT+=hdt;previewCamera();pedal(hdt,4.52,homeT,0);pose(hdt,true);
      coast(hdt*4.52,hdt,true);
      if(bayOpen)garagePreview(portFirst,portAngle);
      render();
    }else if(G.state==='victory'){
      celebration(dt);render();
    }else if(game.state==='race'){
      graphics57.sample(interval*1000,now);
      // 卡顿期间至多补两小步。生存、升级和路程共用有效时间，不让事件跳到车前。
      const elapsed=Math.min(interval,.15),steps=elapsed>.075?2:1;
      for(let i=0;i<steps&&G.state==='race';i++)drive(elapsed/steps,i===steps-1?elapsed:0);
      render();
    }
  }catch(error){
    if(!renderer.getContext().isContextLost())stopFrame(error);
    return;
  }
  if(G.state==='race'||G.state==='home'||G.state==='victory')scheduleFrame();
}
world.addEventListener('webglcontextlost',e=>{
  e.preventDefault();contextLost=true;pause();
  interrupt('3D 画面暂时中断，正在等待浏览器恢复…');
});
world.addEventListener('webglcontextrestored',()=>{
  contextLost=false;bufferScale57=0;
  if(stopped)return;
  try{graphics57.recover();resize();$('boot').hidden=true;resumeFrames()}catch(error){stopFrame(error)}
});
window.addEventListener('resize',()=>{if(!stopped&&!contextLost)resize()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)resumeFrames()});
window.addEventListener('pageshow',e=>{if(e.persisted)resumeFrames()});
// 菜单首帧之后分批准备车把着色器和第一段常用模型。只填充现有对象池，不创建比赛实体。
function warmHarbor57(){
  const jobs=['item:core','crab','squid','bolt53:water','cone','ghost'];
  let index=-1;
  function enqueue(){
    if('requestIdleCallback' in window)window.requestIdleCallback(warm,{timeout:480});
    else setTimeout(warm,64);
  }
  function warm(){
    if(G.state!=='home'||document.hidden||stopped||contextLost)return;
    if(index<0)renderer.compile(cockpit,firstCam);
    else if(index<jobs.length){
      const kind=jobs[index];
      if(!bins.get(kind)?.length)retire({o:grab(kind)});
    }else{
      renderer.compile(actors,view,scene);
      return;
    }
    index++;enqueue();
  }
  enqueue();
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
    bayAerial57(t,ratio);coastalSky57(t,t*.1);
    renderer.clear();renderer.render(scene,view);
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
  world.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;refresh()});
  world.addEventListener('webglcontextrestored',()=>{lost=false;scale=0;refresh()});
  window.addEventListener('resize',refresh);window.addEventListener('pageshow',refresh);
  document.addEventListener('visibilitychange',refresh);motion.addEventListener?.('change',refresh);
  refresh();
}
modeSelect('endless');updateSound();home();pedal(0,4.52,0,0);updateSun();resize();coast(0,0,true);
$('boot').hidden=true;
launchOnline();
if(G.state==='home')warmHarbor57();
