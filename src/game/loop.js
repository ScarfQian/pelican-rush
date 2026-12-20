function updateSun(){
  sun.target.position.set(game.x,1.35,0);sun.position.set(game.x+5.4,9.5,-4.72);
}

function drive(frameDt,wallDt){
  const before=Math.ceil(G.time);
  const rate=G.slomo?.38:1;
  const dt=frameDt*rate;
  if(endless){
    G.elapsed+=wallDt;
  }else{
    G.elapsed+=wallDt*rate;G.time=Math.max(0,G.time-wallDt*rate);
  }
  grow(wallDt);
  if(!endless&&!G.time){
    drawHud();endGame(quick?'挑战结束':'决战超时');return;
  }
  sim+=dt;
  if(!endless&&Math.ceil(G.time)<before&&before<=6)sound('tick');
  for(const k of timerKeys)G[k]=Math.max(0,G[k]-(k==='slomo'?frameDt:dt));
  G.toast-=dt;G.comboLife-=dt;if(G.comboLife<=0)G.combo=0;
  G.wait=Math.max(0,G.wait-dt*G.cadence);G.flash=Math.max(0,G.flash-dt*1.82);
  G.hit=Math.max(0,G.hit-dt);G.recoil*=Math.exp(-18*dt);
  moveRider(dt);const dz=G.v*dt;
  G.distance+=dz;travel+=dz;
  if(G.secret==='gold')goldStep53(wallDt,dz);
  else{
    roadStream53(G.stage===3?'titan':'road',()=>progress(dt,dz));
    if(endless&&G.stage!==3&&!G.secret){
      roadStream53('events',()=>hazardStep53(dt,dz));
      roadStream53('road',expeditionRune53);
    }
  }
  if(G.state!=='race')return;
  stageFx(dt);
  pedal(dt,G.v*(G.boosting?1.161:1),sim,-G.lean*.034);
  pose(dt);cameraRace(dt);coast(0,dt,false);sceneryStep(dt,dz);
  actorStep(dt,dz);
  if(G.state!=='race')return;
  roadFrame();
  if(G.chase)updateSun();
  weaponTick(dt,dz);
  abilityFrame(dt,dz);
  if(G.state!=='race')return;
  if(endless)relicStep53(dt);
  if(G.state!=='race')return;
  if(endless&&G.stage===3&&B.dead){completeBoss53();return}
  if(!G.secret)contractStep(dt,dz);
  if(G.state!=='race')return;
  updateSplash(dt,dz);music();
  drawHud();drawEffects(dt);
  if(endless&&R.pending.length)startChoices();
}
function resize(){
  W=Math.max(1,window.innerWidth);H=Math.max(1,window.innerHeight);aspect=W/H;
  pixelRatio=Math.min(window.devicePixelRatio||1,touch?1.65:2,Math.sqrt(3600000/(W*H)));
  renderer.setPixelRatio(pixelRatio);renderer.setSize(W,H,false);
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
let lastNow=0;
function frame(now){
  const wallDt=Math.max(0,(now-lastNow)/1000),dt=Math.min(.075,wallDt);lastNow=now;
  if(!document.hidden){
    if(game.state==='home'){
      const hdt=reduced?0:dt;
      homeT+=hdt;previewCamera();pedal(hdt,4.52,homeT,0);pose(hdt,true);
      coast(hdt*4.52,hdt,true);
      if(bayOpen)garagePreview(portFirst,portAngle);
      render();
    }else if(G.state==='victory'){
      celebration(dt);render();
    }else if(game.state==='race'){
      drive(dt,wallDt);render();
    }
  }
  requestAnimationFrame(frame);
}
world.addEventListener('webglcontextlost',e=>{
  e.preventDefault();pause();$('loading').textContent='3D 画面暂时中断，正在等待浏览器恢复…';$('boot').hidden=false;
});
world.addEventListener('webglcontextrestored',()=>{resize();$('boot').hidden=true});
window.addEventListener('resize',resize);
modeSelect('endless');updateSound();home();pedal(0,4.52,0,0);updateSun();resize();coast(0,0,true);
$('boot').hidden=true;
requestAnimationFrame(frame);
launchOnline();
