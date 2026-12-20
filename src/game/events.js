const poolPoint=(e)=>new V(e.o.position.x,e.o.position.y+(e.cy||0),e.o.position.z);
function spawn(kind,x,d,extra={}){
  const [w,height,hp]=hazardTypes[kind];
  const h={o:grab(kind),kind,x,x0:x,d,d0:d,w,height,hp,max:hp,cy:['shark','ball','bird'].includes(kind)?0:kind==='van'?1.63:kind==='crab'?.59:.757,
    live:true,age:0,ice:0,dx:0,dv:0,y:0,phase:fxRandom58()*TAU,...extra};
  if(endless){
    h.dx*=1+.54*G.pressure;
    h.dv*=1+.36*G.pressure;
    // 怪物由正式波次设置耐久，首领水弹由发射者按本圈装甲设置。
  }
  hazards.push(h);position(h);return h;
}
function loot(kind,x,d,y=1.15,extra={}){
  const item={kind,x,d,y,o:grab('item:'+kind),age:0,live:true,phase:range(0,TAU),...extra};
  items.push(item);position(item);return item;
}
function position(h){
  const d=h.d;h.o.position.set(deltaX(d)+h.x,levelY(d)+(h.y||0),-d);
}
function eventIs(i){return G.event&&G.event.id===i&&G.event.t>=0}
function between(a,b,v){return v>=a&&v<=b}
function storm(){
  return eventIs(6)?1:G.stage===2?.72:0;
}
function eventOff(){
  const e=G.event;if(!e)return;
  if(e.prop)retire(e.prop);if(e.chute)retire(e.chute);
  if(e.id===8)for(const t of targets)setGold(t,t.originalGold);
  G.event=null;
}
function chooseEvent(){
  if(!G.bag.length){
    const a=[0,1,2,3,4,5,6,7,8,9];
    while(a.length)G.bag.push(a.splice(Math.floor(rand()*a.length),1)[0]);
  }
  let id=G.bag.pop();
  // 第一次事件只从入门威胁和奖励中抽，避免连续抽到高压事件。
  if(G.eventCount===0&&![0,3,7,8].includes(id)){
    G.bag.unshift(id);
    id=G.bag.splice(G.bag.findIndex(i=>[0,3,7,8].includes(i)),1)[0];
  }
  G.eventCount++;
  G.event={id,t:-2,next:0,count:0,length:[5,6.6,6.8,6.5,6,6,8,7,6.5,7][id]};
  warn(eventNames[id]+' · '+advices[id],2,!([3,7,8].includes(id)),['waves','seal-warning','seal-warning','fish','tornado','seal-warning','cloud-rain','parachute','star','seal-warning'][id]);
}
function nextStage(n){
  G.stage=n;
  if(n===3){
    eventOff();G.fork=-9999;G.skyStart=-9999;
    for(const h of hazards)h.live=false;
    for(const t of targets){t.active=false;t.pivot.visible=false}
    if(endless){
      cleanBattle();resetBoss();G.bossDrop=G.elapsed+3;G.roadSeconds=routeLength;
      for(const e of items)e.live=false;
      for(const m of missiles){retire(m)}missiles.length=0;
    }
    if(endless){resetHazards53();recordBossStart53()}
    startBoss();return;
  }
  warn(endless?region53().stages[n]:stages[n],2.2,false,n===1?'anchor':'cloud-rain');
}
function progress(dt,dz){
  const newStage=endless?(G.stage===3||G.roadSeconds>=routeLength?3:Math.floor(G.roadSeconds/baseRules.stageSeconds)):quick?(G.elapsed<21?0:G.elapsed<41?1:2):Math.min(3,Math.floor(G.elapsed/45));
  if(endless&&newStage===3&&G.stage!==3&&R.pending.length){
    R.waitForBoss=true;
    return;
  }
  if(G.stage!==newStage)nextStage(newStage);
  roadBeat54();
  G.narrow=approach(G.narrow,G.stage===2?1:0,1.72,dt);
  if(G.stage===3){bossStep(dt);return}
  if(!endless&&G.elapsed>=G.eventDue&&!G.event&&!raidRecovering()&&!hazards.some(h=>h.live&&h.elite&&!h.passed)&&(quick?G.time>6:G.elapsed<128)){
    chooseEvent();G.eventDue=G.elapsed+range(12.3,15.29)-G.pressure*3.82;
  }
  const e=G.event;
  if(e){
    e.t+=dt;
    if(e.t>=0){
      if(!e.started){
        e.started=true;
        say(eventNames[e.id]+' · '+advices[e.id],2.15);
        if(e.id===0){
          spawn('wave',0,27,{dv:5.85});
          if(G.stage===2)spawn('wave',0,51,{dv:4.1});
        }
        if(e.id===2||e.id===4||e.id===7)e.prop={o:grab(e.id===2?'wreck':e.id===4?'cyclone':'heli')};
        if(e.id===7){
          const x=pick([-2.6,0,2.6]);e.crate=loot(pick(['feather','duck','laser','core','star','bolt']),x,34,1.38,{drop:8.3});
          e.chute={o:grab('chute')};
        }
        if(e.id===8)for(const t of targets)setGold(t,true);
        if(e.id===9)spawn('shark',G.x,26,{dv:1.6,fromSea:true});
      }
      if(e.t>=e.next){
        const i=e.count++;
        if(e.id===1&&i<10)spawn('crab',i%2?4.43:-4.43,22+rand()*7,{dx:(i%2?-1:1)*range(1.23,3.1)});
        if(e.id===2&&i<7)spawn('drop',range(-3.68,3.68),26,{fall:3.45});
        if(e.id===3&&i<36)loot('fish',range(-3.83,3.83),range(8,31),i%3===0?3.82:1.23,{drop:6});
        if(e.id===5&&i<4)spawn('slap',clamp(G.x+range(-1.41,1.41),-3.33,3.33),Math.max(12,G.v*1.97),{countdown:1.96});
        if(e.id===9&&i===1)spawn('shark',G.x,26,{dv:1.4,fromSea:true});
        e.next+=[5,.59,.88,.175,6,1.56,8,7,7,3.65][e.id];
      }
      if(e.id===2){
        const p=e.prop.o;p.position.set(deltaX(27)-3.21,levelY(27)+1.26,-27);
        p.rotation.z=PI*.5*ease(e.t/.74);p.rotation.y=.33;
      }
      if(e.id===4){
        const p=e.prop.o;p.position.set(-5.68+1.8*sin(sim*2),-1.1,-8-5*cos(e.t));p.rotation.y=sim*7.66;
      }
      if(e.id===7){
        const p=e.prop.o;p.position.set(e.crate.x+e.t*2.88,8.62,-e.crate.d-5);p.userData.prop.rotation.y=sim*28;
        if(e.chute?.o){
          if(e.crate.live&&e.crate.drop>0)e.chute.o.position.copy(e.crate.o.position);
          else retire(e.chute);
        }
      }
      if(e.t>e.length){if(e.chute)retire(e.chute);eventOff()}
    }
  }
  roadStream53('combat',()=>enemyWaves(dt));
  if(!endless&&G.elapsed>G.thiefDue){
    if(G.fish>0){spawn('bird',0,24);G.thiefDue+=range(29,37)}
    else G.thiefDue+=4;
  }
  G.nextWall-=dz;G.nextLoot-=dz;G.spawn-=dz;
  if(G.spawn<=0){spawnTarget(57);G.spawn+=range(18,24)-G.stage*.67-G.pressure*2.25}
  if(!roadFree54()){
    G.rampDue=Math.max(G.rampDue,travel+53);
    G.forkDue=Math.max(G.forkDue,travel+64);
    G.nextWall=Math.max(4,G.nextWall);
  }
  if(travel+46>=G.rampDue){
    const d=G.rampDue-travel;
    const secret=G.paths++%2===0,x=pick([-2.72,2.72]);
    spawn(secret?'portal':'ramp',x,d);
    for(let i=1;i<=3;i++)loot('fish',x,d-3*i);
    for(let i=0;i<4;i++)loot(i===2?'box':'gem',x,d+6+2*i,4.55);
    G.rampDue+=range(151,186);
  }
  if(travel+55>=G.forkDue){
    if(abs(G.rampDue-G.forkDue)<49||rainbowH(50)>0)G.forkDue+=48;
    else{
      G.fork=G.forkDue;
      const x=pick([-1,1]);for(let j=0;j<5;j++){
        loot('fish',x*3.13,55+8+j*4);
        loot(j===3?'core':'gem',-x*3.19,55+8+j*4,j===3?3.27:1.28);
      }
      spawn('rail',-x*3.19,55+18);G.forkDue+=range(235,271);
    }
  }
  if(G.nextLoot<=0){
    const n=G.dropIdx++,x=pick([-3.04,0,3.04]),dist=48;
    const roll=rand();
    let k=n%5===3?'core':n%11===5?'duck':n%19===12?'feather':pick(roll<.12+.08*G.stage+boostOf('luck')/100?premium:regular);
    if((k==='feather'||k==='star')&&(G.elapsed<16||G.super||G.inv))k=pick(specials);
    if((k==='heart'&&G.elapsed-G.lastHealTime<12)||(k==='shield'&&G.shield))k=specials[n%specials.length];
    if(!split(dist)&&!rainbowH(dist)){
      loot(k,x,dist,n%7===4?3.38:1.19);
      // 单独的金币行不会替换原有武器核心和补给。
      if(n%2===1){
        const roll=rand(),kind=roll<.035?'chest':roll<.19?'stack':'coin';
        loot(kind,x,dist-4,1.29);
        if(kind==='coin')loot('coin',x,dist-6.55,1.29);
      }
      if(n%2===0)for(let i=1;i<=3;i++)loot('fish',x,dist-2.33*i);
    }
    G.nextLoot+=range(15,21);
  }
  if(G.nextWall<=0&&!raidRecovering()&&roadFree54()){
    const d=48,stage=G.stage;
    if(!(hazards.some(h=>['portal','ramp'].includes(h.kind)&&abs(h.d-d)<16)||split(d)||rainbowH(d)||abs(G.rampDue-travel-d)<13)){
      const levelPools=[
        ['cone','crate','rail','peel','barrel','tire','sign'],
        ['van','barrel','peel','tire','crate','crab','sign','van','rail'],
        ['gap','tire','crab','rail','gap','van','barrel','crate','sign']
      ];
      const pool=endless&&rand()<G.pressure*.75?levelPools[2]:levelPools[stage];
      const safePool=endless?pool.filter(o=>{
        if(o==='crab'||(G.map&&o==='van'))return false;
        const span=Math.max(14,G.v*1.15);
        if(o==='gap'||o==='sign')return !hazards.some(h=>h.live&&!h.passed&&abs(h.d-d)<span);
        return !hazards.some(h=>h.live&&!h.passed&&abs(h.d-d)<span&&['gap','sign','wave'].includes(h.kind));
      }):pool;
      if(!safePool.length){G.nextWall=12;return}
      const k=pick(safePool),x=pick([-3.02,0,3.02]),j=G.obIdx++;
      if(k==='gap'){
        spawn(k,0,d);for(let i=0;i<4;i++)loot('fish',G.x*.36,d-4+i*2,2.75+.58*sin(i));
      }else{
        spawn(k,x,d,{dx:k==='crab'||k==='tire'?(x>=0?-1:1)*range(1.12,2.89):0,dv:k==='van'?1.42:0});
        if((!endless||band54()>1)&&!(endless?eventDanger53():raidEventBusy())&&((stage&&j%3===1)||(endless&&rand()<G.pressure*.52))&&!['sign','rail','van'].includes(k))spawn('crate',x===0?-3.1:0,d+.44);
      }
    }
    G.nextWall=Math.max(13.6,range(18,26)-stage*2.23-G.pressure*4.68);
  }
}
function setGold(t,active){
  t.isGold=active;
  t.normal.visible=!active;t.bonus.visible=active;
}
function spawnTarget(d){
  const t=targets.find(t=>!t.active);if(!t)return;
  const i=G.serial++;t.active=true;t.pivot.visible=true;t.d=d;t.x=i<3?[0,-2.5,2.48][i]:range(-3.75,3.75);
  t.y=i===0?2.65:range(1.85,4.02);t.bob=range(0,TAU);t.drift=i<2?.218:range(.34,.9);t.spin=range(.83,1.46)*(1+.63*G.pressure);
  t.generation=(t.generation||0)+1;t.chillUntil=0;t.originalGold=i%5===4;t.ice=0;t.offset=0;t.phase=0;t.rune=false;if(t.runic)t.runic.visible=false;setGold(t,t.originalGold||eventIs(8));return t;
}
// 先撤掉上一帧额外的形变，再让怪物更新自身的冲刺、膨胀和转身。
// 缓存属于本次生成的实体。复用池中的模型时 grab 会复原根节点。
function restoreKick58(h){
  const base=h.restPose58;
  if(!base?.active)return;
  h.o.scale.set(base.x,base.y,base.z);
  h.o.rotation.set(base.pitch,base.yaw,base.roll);
  base.active=false;
}
function materialKick58(h){
  if(reduced||h.kick57==null||!h.live||!h.monsterId)return;
  const kind=h.kickType58,ice=kind==='ice',plate=kind==='armor',broken=kind==='break';
  const t=(sim-h.kick57)/(broken?.26:ice?.21:plate?.14:.19);
  if(t<0||t>=1)return;
  const o=h.o,r=o.rotation,s=o.scale,base=h.restPose58??={};
  base.x=s.x;base.y=s.y;base.z=s.z;base.pitch=r.x;base.yaw=r.y;base.roll=r.z;base.active=true;
  const strength=clamp(h.kickSize57??.068,.025,.21);
  const side=h.x<G.x?-1:1,decay=(1-t)*(1-t);
  const rebound=sin(PI*1.62*t)*(1-t),tremor=sin(t*TAU*(ice?3.75:2.25))*decay;
  // 软体受压时向两侧鼓起，硬甲只短震，冻结时抖动，破甲则有更长的回摆。
  const squash=strength*(ice?.10*tremor:plate?.16*tremor:broken?.54*rebound:1.24*rebound);
  s.set(base.x*(1+squash*.55),base.y*(1-squash),base.z*(1+squash*.39));
  const twist=strength*(ice?.38*tremor:plate?.68*tremor:rebound+(broken?.47*tremor:0));
  r.set(base.pitch+.5*twist,base.yaw+side*twist,base.roll-side*twist*(broken?.94:.45));
}
function actorStep(dt,dz){
  for(const t of targets){
    if(!t.active)continue;
    t.d-=dz;t.z=-t.d;
    if(t.d<-.5){t.active=false;t.pivot.visible=false;continue}
    t.ice-=dt;if(t.ice<0)t.phase+=dt*speedRatio(t);
    const p=t.phase;
    t.pivot.position.set(deltaX(t.d)+t.x+t.drift*sin(p*t.spin+t.bob),levelY(t.d),-t.d);
    t.disc.position.y=t.y+.31*sin(p*1.96+t.bob);
    t.disc.rotation.set(.042*sin(p*2+t.bob),Math.atan2(view.position.x-t.pivot.position.x,Math.max(1,view.position.z+t.d)),.12*sin(p*2.7+t.bob));
  }
  const reach=G.super?10.8:G.mag?5.98:0;
  for(const e of items){
    if(!e.live)continue;
    e.d-=dz;e.age+=dt;
    if(e.drop>0)e.drop=Math.max(0,e.drop-dt*(e.kind==='fish'?4.45:4));
    const distance=Math.hypot(e.x-G.x,e.d-.23,e.y-1.52-G.air);
    if(reach&&distance<reach){e.x=approach(e.x,G.x,8,dt);e.d=approach(e.d,.36,6,dt);e.y=approach(e.y,G.air+1.36,7,dt);e.drop=0}
    position(e);e.o.position.y+=.132*sin(sim*3.3+e.phase)+(e.drop||0);
    e.o.rotation.set(.054*sin(sim*4),Math.atan2(G.x-e.o.position.x,Math.max(1,e.d))+.38*sin(sim*3+e.phase),.124*sin(sim*2+e.phase));
    if(e.kind==='fish')e.o.rotation.y+=sim*2;
    if(abs(e.d-.19)<1.19&&abs(G.x-e.x)<1.07&&abs(e.o.position.y-G.air-1.56)<1.47){
      e.live=false;take(e.kind);
    }
    if(e.d< -2.8)e.live=false;
  }
  sweep(items);
  for(const h of hazards){
    if(!h.live)continue;
    restoreKick58(h);
    const k=h.kind,frozen=h.ice>0,previousD=h.d;
    const previousX=h.x+(k==='tire'?.76*sin(h.o.rotation.z):0);
    h.ice-=dt;
    const step=frozen?0:dt*speedRatio(h);
    h.age+=step;
    h.d-=dz+h.dv*step;
    h.x+=h.dx*step;
    if(h.dx&&abs(h.x)>4.32&&h.dx*h.x>0)h.dx=-h.dx;
    h.o.rotation.y=yawAt(h.d);
    if(h.raid){
      // 旋风弹在 chase 内完成命中结算。保留扣血、护盾及异常状态，驾驶方向由玩家控制。
      if(h.bolt53==='gust'){
        const x=G.x,dx=G.dx;chase(h,step);G.x=x;G.dx=dx;
      }else chase(h,step);
      if(G.state!=='race')break;
      if(!h.live)continue;
    }
    if(k==='drop')h.y=Math.max(0,h.fall-4.9*h.age*h.age);
    if(k==='crab')h.o.rotation.z=.12*sin(h.age*17);
    if(k==='van')h.x=clamp(h.x0+.89*sin(h.age*1.4),-3.28,3.28);
    if(k==='tire'){
      h.o.rotation.z=-h.age*h.dx*1.45;h.y=.756*(1-cos(h.o.rotation.z));
    }
    if(k==='bird'){
      h.o.rotation.z=.26*sin(h.age*4.5);
      if(h.escape){
        h.d=6+3*sin(h.age*1.48);h.y=2.38+.42*sin(h.age*5.85);
        h.x=G.x+2.27*sin(h.age*2.66);h.escape-=step;
        if(h.escape<=0)h.live=false;
      }else{
        if(h.d>Math.max(6,G.v*.65))h.x=approach(h.x,G.x,2.2,step);
        h.y=mix(1.12,2.38+.42*sin(h.age*5.85),clamp((h.d-1)/6,0,1));
      }
    }
    if(k==='shark'){
      if(h.age<1.36){h.x=mix(-8.4,h.x0,ease(h.age/1.36));h.y=1.53+2.7*sin(h.age*PI/1.36)}
      else{h.y=1.57+.39*sin(h.age*5.7);if(h.d>.85*G.v)h.x=approach(h.x,G.x,.95,step)}
      if(G.boosting&&h.d<15){h.flee=(h.flee||0)+dt;if(h.flee>.42){h.live=false;pop('甩开鲨鱼！');points(350)}}
    }
    if(k==='slap'){
      h.countdown-=dt;
      if(h.countdown>0){
        h.d=Math.max(1.1,G.v*h.countdown);h.o.userData.arm.position.y=6.85;
      }else{
        h.d=1.12;h.o.userData.arm.position.y=6.85*(1-ease(-h.countdown/.18));if(h.countdown<-.47)h.live=false;
      }
    }
    if(k==='ball'){
      if(h.age>h.duration+.32){h.live=false;continue}
      const flight=Math.min(1,h.age/h.duration);
      h.d=h.d0*(1-flight);h.x=mix(h.x0,h.toX,flight);
      h.y=mix(h.startY,1.28,flight)+sin(PI*flight)*1.98;
    }
    position(h);
    materialKick58(h);
    if(k==='tire')h.o.position.x+=.76*sin(h.o.rotation.z);
    if(!h.live)continue;
    if(!h.notified&&h.d<G.v*1.86+1.52&&h.d>2){
      h.notified=true;
      if(k==='gap'||k==='wave')say(k==='gap'?'断桥 · 起跳后再按一次滑翔':'巨浪 · 准备起跳',1.53);
      if(k==='portal')say('彩虹跳台 · 对准光圈进入隐藏路线',1.86);
      if(k==='sign')say('低空广告牌 · 贴地通过',1.54);
    }
    if(k==='gap'&&!h.passed&&h.d<=1.14){
      const startY=previousD>1.14?crossing(h,previousD,1.14).y:G.prevAir;
      const exit=h.d<=-1.45?crossing(h,previousD,-1.45):null;
      if(Math.min(startY,exit?exit.y:G.air)<.25){
        h.passed=true;
        if(hurt(impactCost(h),'断桥落水',true,h.family54,h.x)&&G.state==='race'){
          resetAir();G.saved=1.2;G.air=0;
        }
      }else if(exit){
        h.passed=true;gain(5);points(125);cleanJump(h);
      }
    }
    // 只在目标抵达时结算一次。不要用骑手已经落地的位置去补算身后的障碍。
    const front=k==='van'?2.75:k==='slap'?1.95:k==='ramp'||k==='portal'?1.34:h.detonated?1.44:k==='ball'?0:.96;
    const contact=k!=='gap'&&!h.passed&&crossing(h,previousD,front);
    if(contact&&!(k==='slap'&&h.countdown>-.1)){
      h.passed=true;
      const x=mix(previousX,h.x+(k==='tire'?.76*sin(h.o.rotation.z):0),contact.u);
      const overlaps=abs(x-contact.x)<h.w+impactRules.riderRadius;
      const low=contact.y<(k==='ball'?1.45:k==='bird'?1.5:h.height+h.y);
      if(!overlaps){
        if(k==='ball')h.live=false;
      }else if(k==='ramp'||k==='portal'){
        if(contact.y<.78&&!G.super)jump(jumpRules.rampSpeed);
        if(k==='portal'){
          G.skyStart=travel+1.2;G.fork=-999;G.forkDue=Math.max(G.forkDue,travel+111);
          for(let i=0;i<19;i++)loot(i%5===4?pick(premium):i%2?'gem':'fish',clamp(h.x*cos(i*.422),-3,3),16+i*2.38,1.52);
          for(const other of hazards)if(other!==h&&between(3,66,other.d)&&other.kind!=='bird')other.live=false;
          warn('隐藏路线 · 彩虹海桥',2,false,'sparkle');
        }
      }else if(G.super||G.inv){
        impactNote(guardName()+' · 未受伤','safe',.58);
        if(k!=='slap'){h.live=false;splash(poolPoint(h),true);points(100+defeatEnemy(h))}
      }else if(k==='sign'?contact.y<=.29:!low){
        if(k!=='sign')cleanJump(h);
      }else if(!h.monsterId||!monsterHit53(h)){
        const labels={cone:'撞上路锥',crate:'撞上木箱',drop:'撞上货箱',van:'货车重撞',wave:'巨浪冲击',slap:'触手重击',sign:'撞到广告牌',peel:'踩中香蕉皮',tire:'轮胎撞击',crab:'被蟹钳夹住',rail:'撞到护栏',shark:'鲨鱼突袭',ball:'水球命中',barrel:'水桶爆炸',bird:'海鸥俯冲'};
        const hit=hurt(impactCost(h),labels[k]||seaNames[k]||'怪物撞击',k==='wave'||k==='sign',h.family54,h.shooter?.x??h.x);
        if(hit&&G.state==='race'){
          if(endless&&h.monsterId)afterContact54(h);
          if(k==='bird'){
            h.stolen=Math.min(3,G.fish);G.fish-=h.stolen;G.energy=Math.max(0,G.energy-h.stolen*3);
            if(h.stolen)pop('海鸥偷鱼 ×'+h.stolen,'#ffe893',.36);
            h.escape=3.64;
          }
          if(k==='peel')G.slip=1.3;
          if(k==='crab')G.claw=.56;
          if(k==='van')G.brake=.67;
          if(k==='crate'||k==='drop')G.dizzy=1.26;
          if(k==='barrel')burst(h.x,.5,-h.d,4,0xff9b32);
        }
        if(k==='ball'||(['cone','crate','drop','barrel','peel'].includes(k)&&hit)){splash(poolPoint(h),true);h.live=false}
      }
    }
    if(k==='ball'&&h.age>=h.duration)h.live=false;
    if(h.d< -8)h.live=false;
    if(G.state!=='race')break;
  }
  sweep(hazards);
}
