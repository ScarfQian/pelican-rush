// 三条赛程共用敌人波次。锁定时记下车道，之后不再追踪，给横闪留窗口。
const raids=CONFIG.encounters;
const seaNames={crab:'追击蟹',squid:'墨炮乌贼',shark:'突击鲨',bird:'盗鱼海鸥'};
function monster(kind,x,d,extra={}){
  const h=spawn(kind,x,d,{raid:true,cy:kind==='crab'?.78:0,...extra});
  const hp=raids.health[kind]*(1+.18*G.rank+.16*G.stage);
  h.max=h.hp=Math.ceil(hp);
  return h;
}
function firstWave(){
  G.wave=0;G.waveIn=raids.firstVolley;
  monster('crab',0,raids.opening,{dv:1});
  warn('追击蟹 · 射击、跳跃或横闪',2.4,true,'crosshair');
}
function enemyWaves(dt){
  G.waveIn-=dt;
  if(G.waveIn>0||G.stage===3)return;
  const incoming=hazards.filter(h=>h.live&&h.raid&&h.d>0);
  if(incoming.length>=3||rainbowH(0)>0||rainbowH(18)>0||split(16)||eventIs(1)||eventIs(5)||eventIs(9))return;
  const index=G.wave++,kind=raids.waves[index%raids.waves.length],side=index%2?1:-1;
  const pressure=Math.min(1,G.pressure+G.stage*.13);
  G.waveIn=Math.max(raids.minimum,raids.interval-pressure*2.65-(quick?.65:0));
  const reach=clamp(G.v*2.5,26,45);
  if(kind==='squid')monster(kind,side*2.45,reach,{y:2.52,fireAt:raids.lockSeconds});
  else if(kind==='shark')monster(kind,clamp(G.x,-3,3),Math.max(31,reach),{dv:1.7});
  else monster(kind,clamp(G.x+side*1.55,-3.3,3.3),reach,{dv:1.7});
  if((G.rank>=2||G.stage===2)&&index%3===1&&incoming.length<2){
    monster('crab',-side*3.2,reach+9,{dx:side*1.25,flank:true});
  }
}
function chase(h,step){
  const gap=h.d/Math.max(6,G.v+h.dv);
  if(h.kind==='crab'){
    if(!h.flank&&gap>.78)h.x=approach(h.x,G.x,2.65,step);
    h.o.scale.setScalar(h.flank?1.12:1.31);
  }
  if(h.kind==='squid'){
    h.d=Math.max(12,h.d);
    h.y=2.46+.41*sin(3.5*h.age);
    h.o.rotation.z=.14*sin(h.age*3);
    h.o.rotation.y+=Math.atan2(G.x-h.x,Math.max(1,h.d));
    if(!h.fired){
      h.o.scale.setScalar(1+.13*Math.min(1,h.age/h.fireAt));
      if(h.age>=h.fireAt){
        h.fired=true;h.lockX=G.x;
        const duration=raids.boltSeconds-.38*G.pressure;
        spawn('ball',h.x,h.d,{startY:h.y,toX:h.lockX,duration,y:h.y});
        sound('tick');
      }
    }else{
      h.y+=Math.pow(h.age-h.fireAt,2)*1.28;
      if(h.age-h.fireAt>1.82)h.live=false;
    }
  }
}
function drawEnemy(h){
  const ball=h.kind==='ball',named=seaNames[h.kind];
  if(!h.live||h.hp<=0||h.d<.6||h.d>48||(!named&&!ball&&h.hp>=h.max))return;
  const p=poolPoint(h);
  p.y+=h.kind==='shark'?2.35:h.kind==='crab'?1.32:1.14;p.project(view);
  if(p.z< -1||p.z>1)return;
  const x=(p.x+1)*W/2,y=(1-p.y)*H/2,w=clamp(1250/h.d,42,81);
  ctx.save();
  if(named||ball){
    const msg=ball?'！水弹':h.kind==='squid'&&!h.fired?'锁定中':named;
    ctx.font='900 '+clamp(Math.min(W,H)*.021,12,18)+'px sans-serif';
    ctx.textAlign='center';ctx.lineJoin='round';ctx.strokeStyle='#42182f';ctx.lineWidth=4;
    ctx.strokeText(msg,x,y-6);ctx.fillStyle=ball?'#ffdc62':'#fff';ctx.fillText(msg,x,y-6);
  }
  ctx.fillStyle='#0d294a';ctx.fillRect(x-w/2-2,y-2,w+4,9);
  ctx.fillStyle=h.ice>0?'#57e9ff':named||ball?'#ff4354':'#ffca25';ctx.fillRect(x-w/2,y,w*h.hp/h.max,5);
  if(ball&&h.d>1.5){
    const at=new V(deltaX(3)+h.toX,levelY(3)+.15,-3).project(view);
    if(at.z<=1&&at.z>=-1){
      ctx.beginPath();ctx.ellipse((at.x+1)*W/2,(1-at.y)*H/2,clamp(W*.06,27,92),11,0,0,TAU);
      ctx.fillStyle='rgba(255,43,37,.48)';ctx.fill();ctx.strokeStyle='#ffdf6c';ctx.lineWidth=2;ctx.stroke();
    }
  }
  ctx.restore();
}
