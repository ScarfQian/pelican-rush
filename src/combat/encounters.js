// 三条赛程共用敌人波次。锁定时记下车道，之后不再追踪，给横闪留窗口。
const raids=CONFIG.encounters;
const seaNames={crab:'追击蟹',squid:'墨炮乌贼',shark:'突击鲨',bird:'盗鱼海鸥'};
// 一次只出一只精英。金冠随当前模型移动，普通路障复用模型时不继承标记。
let raidCrown;
function crownElite(h){
  if(!raidCrown){
    raidCrown=group(h.o);
    const shine=flat(0xffdf39);
    torus(raidCrown,shine,0,0,0,.79,.135,'y',24,6);
    for(let i=0;i<6;i++){
      const a=i*TAU/6,x=.76*sin(a),z=.76*cos(a);
      cyl(raidCrown,gold,x,.21,z,.28,.58,.045,5);
      egg(raidCrown,shine,x,.51,z,.105,.105,.105,8);
    }
    batch(raidCrown);
  }else h.o.add(raidCrown);
  raidCrown.position.y=h.kind==='crab'?1.28:1.36;
  raidCrown.visible=true;
}
function monster(kind,x,d,extra={}){
  const h=spawn(kind,x,d,{raid:true,cy:kind==='crab'?.78:0,...extra});
  // 只跟随生存阶数，玩家提前升级武器或完成进化时仍能获得优势。
  const armorPerRank=h.elite?raids.eliteArmorPerRank:raids.endlessArmorPerRank;
  const armor=1+.48*G.pressure+(endless?armorPerRank*G.rank:0);
  const hp=raids.health[kind]*armor*(h.elite?raids.elite.healthFactor:1);
  h.max=h.hp=Math.round(hp);
  if(h.elite)crownElite(h);
  return h;
}
function firstWave(){
  G.wave=0;G.waveIn=raids.firstVolley;
  G.raidLap=0;G.eliteIndex=0;
  G.eliteDue=quick?raids.elite.quickFirst:raids.elite.first;
  if(raidCrown)raidCrown.visible=false;
  monster('crab',0,raids.opening,{dv:1});
  warn('追击蟹 · 射击、跳跃或横闪',2.4,true,'crosshair');
}
function raidRecovering(){
  return G.elapsed-G.lastHitTime<raids.hitRest;
}
function raidEventBusy(){
  // 包括事件开始前的预警期，补给、鱼群和金靶仍可同行。
  return G.event&&[0,1,2,4,5,9].includes(G.event.id);
}
function raidRoadBusy(eta){
  // 按预计抵达时间避开整排路障，也给相邻两次操作留出空隙。
  let blockers=0;
  for(const h of hazards){
    if(!h.live||h.passed||h.d<=0||h.raid||h.kind==='bird'||h.kind==='ball')continue;
    const arrival=h.kind==='slap'?h.countdown:h.d/Math.max(5,G.v+h.dv);
    if(abs(arrival-eta)>.68)continue;
    if(['gap','wave','slap','sign','rail','portal','ramp','shark','van'].includes(h.kind))return true;
    if(++blockers>=2||abs(h.x-G.x)<h.w+.7)return true;
  }
  return false;
}
function enemyWaves(dt){
  if(raidCrown)raidCrown.visible=false; // 仅由仍在场的精英在 chase 中点亮
  if(G.stage===3)return;
  const now=endless?G.roadSeconds:G.elapsed;
  if(endless&&G.raidLap!==G.voyages){
    G.raidLap=G.voyages;G.eliteDue=raids.elite.first;
  }
  G.waveIn-=dt;
  if(G.waveIn>0||raidRecovering())return;
  if(quick?G.time<4:now>=(endless?routeLength:135)-raids.bossBuffer)return;
  const until=G.eliteDue-now,elite=until<=0&&G.wave>0;
  if(G.wave>0&&until>0&&until<raids.minimum-.01)return;
  const side=G.wave%2?1:-1;
  const kind=elite?(G.eliteIndex%2?'crab':'squid'):raids.waves[G.wave%raids.waves.length];
  const reach=clamp(G.v*2.65,elite?36:31,48);
  const dv=kind==='crab'&&elite?0:1.7;
  if(G.wave>0){
    if(raidEventBusy()||rainbowH(0)||rainbowH(18)||split(0)||split(16))return;
    if(hazards.some(h=>h.live&&h.d>0&&(h.kind==='ball'||h.raid&&!h.fired)))return;
    let eta=reach/(G.v+dv*(endless?1+.36*G.pressure:1));
    if(kind==='squid')eta=raids.lockSeconds+raidBoltTime();
    else if(elite){
      const speed=G.v+raids.elite.dashSpeed,run=Math.min(reach,speed*1.48+4);
      eta=(reach-run)/G.v+run/speed;
    }
    if(raidRoadBusy(eta)||elite&&kind==='squid'&&raidRoadBusy(eta+raids.elite.doubleDelay)){
      // 密集路段延后下一排，等现有路障通过后再让精英入场。
      if(elite)G.nextWall=Math.max(G.nextWall,G.v*1.2);
      return;
    }
  }
  if(kind==='squid')monster(kind,side*2.45,reach,{elite,opener:G.wave===0,y:2.52,fireAt:raids.lockSeconds});
  else monster(kind,clamp(G.x+(kind==='crab'&&!elite?side*1.55:0),-3.3,3.3),reach,{elite,dv});
  if(elite){
    G.eliteIndex++;
    G.eliteDue=Math.max(G.eliteDue+raids.elite.period,now+raids.elite.spacing);
    G.waveIn=raids.restSeconds;
    // 只推迟即将刷新的障碍和事件，不移除玩家已经看见的路障。
    G.nextWall=Math.max(G.nextWall,G.v*4-48);
    G.eventDue=Math.max(G.eventDue,G.elapsed+3);
    warn(kind==='squid'?'金冠乌贼 · 双发可拦截':'金甲追击蟹 · 锁定后横闪',2,true,'crosshair');
  }else{
    G.wave++;
    const sprint=until<=raids.sprintSeconds;
    const interval=raids.interval-1.15*G.pressure-(quick?.55:0)-(sprint?1.3:0);
    G.waveIn=Math.max(raids.minimum,interval);
    // 精英接替下一波，不在精英之前补刷一批。
    if(until<2*raids.minimum)G.waveIn=Math.max(raids.minimum,until);
    else G.waveIn=Math.min(G.waveIn,until-raids.minimum);
  }
}
function raidBoltTime(){return raids.boltSeconds-.3*G.pressure}
function chase(h,step){
  const gap=h.d/Math.max(6,G.v+h.dv);
  if(h.elite){
    raidCrown.visible=true;
    raidCrown.rotation.y=h.age*2;
  }
  if(h.kind==='crab'){
    if(h.elite){
      // 先锁道再突进。把加速距离和一帧的余量算进预警距离。
      const speed=raids.elite.dashSpeed;
      if(!h.locked&&h.d<=(G.v+speed)*1.48+4){
        h.locked=true;h.toX=h.x;
        if(!raidRecovering()&&!raidEventBusy()&&!raidRoadBusy(h.d/(G.v+speed)))h.dv=speed;
      }
      if(!h.locked)h.x=approach(h.x,G.x,2.4,step);
      else h.x=h.toX;
    }else if(gap>1.05)h.x=approach(h.x,G.x,2.65,step);
    h.o.scale.setScalar(h.elite?1.46:1.31);
  }
  if(h.kind==='squid'){
    h.d=Math.max(12,h.d);
    h.y=2.46+.41*sin(3.5*h.age);
    h.o.rotation.z=.14*sin(h.age*3);
    h.o.rotation.y+=Math.atan2(G.x-h.x,Math.max(1,h.d));
    if(!h.fired){
      h.o.scale.setScalar((h.elite?1.16:1)+.13*Math.min(1,h.age/h.fireAt));
      if(h.age>=h.fireAt){
        const duration=raidBoltTime();
        h.fired=true;h.fireAt=h.age;
        if(!raidRecovering()&&!raidEventBusy()&&(h.opener||!raidRoadBusy(duration))){
          // 双发共用首次锁定的位置，闪出一次即可避开两发。
          if(h.lockX===undefined){
            h.lockX=G.x;
            if(h.elite){h.fired=false;h.fireAt+=raids.elite.doubleDelay}
          }
          spawn('ball',h.x,h.d,{startY:h.y,toX:h.lockX,duration,y:h.y});
          sound('tick');
        }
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
  p.y+=h.elite?2.89:h.kind==='shark'?2.35:h.kind==='crab'?1.32:1.14;p.project(view);
  if(p.z< -1||p.z>1)return;
  const x=(p.x+1)*W/2,y=(1-p.y)*H/2,w=clamp(1250/h.d,42,81);
  ctx.save();
  if(named||ball){
    const msg=h.elite?(h.kind==='crab'?(h.locked?'金甲蟹 · 横闪':'金甲蟹 · 蓄力'):(h.fired?'金冠乌贼':'金冠乌贼 · 双发')):
      ball?'！水弹':h.kind==='squid'&&!h.fired?'锁定中':named;
    ctx.font='900 '+clamp(Math.min(W,H)*.021,12,18)+'px sans-serif';
    ctx.textAlign='center';ctx.lineJoin='round';ctx.strokeStyle='#42182f';ctx.lineWidth=4;
    ctx.strokeText(msg,x,y-6);ctx.fillStyle=ball||h.elite?'#ffdc62':'#fff';ctx.fillText(msg,x,y-6);
  }
  ctx.fillStyle='#0d294a';ctx.fillRect(x-w/2-2,y-2,w+4,9);
  ctx.fillStyle=h.ice>0?'#57e9ff':h.elite?'#ffca25':named||ball?'#ff4354':'#ffca25';ctx.fillRect(x-w/2,y,w*h.hp/h.max,5);
  if((ball||h.elite&&h.locked)&&h.d>1.5){
    const at=new V(deltaX(3)+h.toX,levelY(3)+.15,-3).project(view);
    if(at.z<=1&&at.z>=-1){
      ctx.beginPath();ctx.ellipse((at.x+1)*W/2,(1-at.y)*H/2,clamp(W*.06,27,92),11,0,0,TAU);
      ctx.fillStyle='rgba(255,43,37,.48)';ctx.fill();ctx.strokeStyle='#ffdf6c';ctx.lineWidth=2;ctx.stroke();
    }
  }
  ctx.restore();
}
