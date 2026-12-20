function updateSun(){
  sun.target.position.set(game.x,1.35,0);sun.position.set(game.x+5.4,9.5,-4.72);
}

function drive(frameDt,visualDt=frameDt){
  const before=Math.ceil(G.time);
  const rate=G.slomo?.38:1;
  const dt=frameDt*rate;
  if(endless){
    G.elapsed+=frameDt;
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
  G.wait=Math.max(0,G.wait-dt*G.cadence);G.flash=Math.max(0,G.flash-dt*1.82);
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
  const draw=!!visualDt||R.pending.length>0;
  if(draw)coast(0,dt,false);
  sceneryStep(dt,dz,draw);
  actorStep(dt,dz);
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
  updateSplash(dt,dz);music();
  if(draw||R.pending.length){drawHud();drawEffects((visualDt||frameDt)*rate)}
  if(endless&&R.pending.length)startChoices();
}
// 只压低 3D 渲染分辨率，准星、文字和鼠标坐标继续用屏幕尺寸。
function sizeWorld(){
  const budget=lowGraphics?650000:2100000;
  const scale=Math.min(window.devicePixelRatio||1,lowGraphics?1:1.65,Math.sqrt(budget/(W*H)));
  renderer.setDrawingBufferSize(W,H,scale);
  renderer.shadowMap.enabled=!lowGraphics&&bike.visible;
}
function resize(){
  W=Math.max(1,window.innerWidth);H=Math.max(1,window.innerHeight);aspect=W/H;
  sizeWorld();
  pixelRatio=Math.min(window.devicePixelRatio||1,1.65,Math.sqrt(2600000/(W*H)));
  fx.width=Math.round(W*pixelRatio);fx.height=Math.round(H*pixelRatio);
  ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);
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
let lastNow=0,frameId=null,slowFrames=0,stopped=false,contextLost=false;
function scheduleFrame(){
  if(frameId===null&&!stopped&&!contextLost&&!document.hidden)
    frameId=requestAnimationFrame(frame);
}
// 开局、选卡和恢复时丢弃菜单帧，保证每次只有一个比赛回调。
function resumeFrames(){
  if(frameId!==null)cancelAnimationFrame(frameId);
  frameId=null;lastNow=performance.now();slowFrames=0;
  scheduleFrame();
}
function interrupt(message){
  const link=$('recover');
  const url=new URL(location.href);
  url.searchParams.delete('go');url.searchParams.set('v','5.4.0');url.searchParams.set('lite','1');
  link.href=url.href;
  if(lightStart)link.textContent='重新打开游戏';
  link.hidden=false;
  $('loading').textContent=message;
  $('boot').hidden=false;
}
function stopFrame(error){
  console.error('Pelican Rush V5.4.0',error);
  stopped=true;
  G.state='interrupted';release();
  interrupt('画面更新中断，本局已停止。重新打开会返回主菜单，已保存的进度会保留。');
}
function frame(now){
  frameId=null;
  if(document.hidden||stopped||contextLost)return;
  if(now<=lastNow){scheduleFrame();return}
  const interval=(now-lastNow)/1000,dt=Math.min(.075,interval);
  lastNow=now;
  try{
    if(!lowGraphics&&(G.state==='race'||G.state==='home')){
      slowFrames=interval>.05?slowFrames+1:Math.max(0,slowFrames-1);
      if(slowFrames>=5||(interval>.45&&slowFrames>=2)){
        lowGraphics=true;
        sizeWorld();
      }
    }
    if(game.state==='home'){
      const hdt=reduced?0:dt;
      homeT+=hdt;previewCamera();pedal(hdt,4.52,homeT,0);pose(hdt,true);
      coast(hdt*4.52,hdt,true);
      if(bayOpen)garagePreview(portFirst,portAngle);
      render();
    }else if(G.state==='victory'){
      celebration(dt);render();
    }else if(game.state==='race'){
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
  contextLost=false;
  if(stopped)return;
  try{lowGraphics=true;resize();$('boot').hidden=true;resumeFrames()}catch(error){stopFrame(error)}
});
window.addEventListener('resize',()=>{if(!stopped&&!contextLost)resize()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)resumeFrames()});
window.addEventListener('pageshow',e=>{if(e.persisted)resumeFrames()});
modeSelect('endless');updateSound();home();pedal(0,4.52,0,0);updateSun();resize();coast(0,0,true);
$('boot').hidden=true;
launchOnline();
