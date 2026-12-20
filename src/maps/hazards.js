// 远征赛道只在普通赛段运行。沿用场景的材质、几何缓存和战斗对象池。
// 每圈只保留本地图用过的路标。切入首领、隐藏航线、车库时统一释放。
const routeHazards53=(()=>{
  let road=null;
  const lane=()=>clamp(Math.round(G.x/2.8),-1,1)*2.8;
  const laneName=x=>x<-.9?'左':x>.9?'右':'中';
  const onRoad=()=>endless&&!G.secret&&G.stage<3&&G.state!=='home'&&G.state!=='end';
  const refill=n=>{G.nitro=Math.min(G.maxNitro,G.nitro+n)};
  const stat=(key,n=1)=>{road.stats[key]=(road.stats[key]||0)+n};
  const offer=key=>{road.chances[key]=(road.chances[key]||0)+1};
  const crabEntries=CONFIG.monsters.flatMap((m,i)=>m.id==='crab'||m.id==='goldCrab'?[i]:[]);
  const crabKills=()=>crabEntries.reduce((total,i)=>total+G.tourLog.kills[i],0);
  const safeKinds=['ramp','portal'];
  const protectedRoad=()=>G.saved||G.lockedLane||split(0)||rainbowH(0)>.1;
  const phase54=()=>phaseEnds55().findIndex(end=>G.roadSeconds<end);
  const battle54=phase=>phase===1||phase===4||phase===5;
  // 先按种类安排时段，再在时段内随机抽取。相同周次不消耗与画面或玩家操作有关的随机数。
  function itinerary54(){
    const all=CONFIG.events[G.map],pool=tourShuffle53(all.filter(e=>!e.world),'events');
    const trial=pool.find(e=>e.kind==='trial'),prizes=pool.filter(e=>e.kind==='reward');
    const depth=raidDepth56();
    const attacks=pool.filter(e=>e.kind==='danger'),storm=all.find(e=>e.world&&(world54()>=e.world||depth>=3));
    const slots=[];
    const slot=(entry,start,end)=>{
      if(entry)slots.push({entry,start:start+tourRandom53('events')*.45,end});
    };
    // 天空补给段留给飞行训练。避免彩虹桥盖住试飞，入场时只安排可选奖励。
    if(G.map===7||prizes.length>1)slot(prizes.pop(),5,14.6);
    const [,early,,,late]=phaseEnds55();
    // 每岛一项标志事件留给中段。变体交替安排事件与灾害，抽取走独立的每周事件序列。
    const index=attacks.findIndex(e=>e.id===region53().hunt55.signature);
    const signature=attacks.splice(Math.max(0,index),1)[0];
    if(early<34){
      slot(trial,15,Math.min(early-.2,27));
    }else{
      slot(attacks.shift(),15,23.2);
      slot(trial,23.4,Math.min(early-.2,36.8));
    }
    if(G.map!==7)slot(prizes.shift(),52.2,63.8);
    const challenge=storm||attacks.shift()||prizes.shift();
    // 高潮位把本岛灾害放到中段第一槽，让下一波有完整的预告时间。保留另一槽的标志事件。
    const swap=depth>=3&&storm||G.variant===2&&late>=91&&challenge;
    slot(swap?challenge:signature,depth>=8?69.35:65.45,76.8);
    const second=swap?signature:challenge;
    // 提前出精英时，中段第二件事挪到精英之后，避开 80 秒的强制换景。
    const earlyRaid=late<90;
    if(!earlyRaid)slot(second,80.55,Math.min(late-.25,94.5));
    slot((earlyRaid&&second)||attacks.shift()||prizes.shift(),late+4,111.7);
    return slots;
  }
  function reset(){
    G.lit=G.fogPulse=G.stormPulse=0;
    if(road){
      if(road.training)landSky54(false);
      road.layer.removeFromParent();
      road.layer.traverse(o=>{if(o.isInstancedMesh)o.dispose()});
      for(const h of road.props)retire(h);
      for(const h of road.actors)if(h.live)h.live=false;
      road=null;
    }
    if(!onRoad()){endRoadContracts53();return}
    // 一圈洗一次牌。公平组在 reset 时单独用事件种子，不受碰撞或开火次数影响。
    road={layer:group(actors),models:new Map(),marks:[],props:[],actors:[],watch:[],
      slots:itinerary54(),slot:0,event:null,stage:-1,serial:0,next:0,stats:{},guard:0,
      config:region53().course54,phase:-1,phaseSerial:0,impact:0,
      heat:0,overheat:0,warned:false,skate:0,slide:0,brake:0,brakeLock:0,light:0,
      training:false,trained:false,flightIndex:0,ringHits:0,
      rescueAt:0,empFx:0,disaster:0,barrels:0,
      power:0,shallow:0,gravity:false,airborne:false,
      hint:'',tone:'',hold:0,airHits:G.hits,seen:new WeakSet()};
    changeStage();
  }
  function changeStage(){
    const s=road;
    // 净化水幕不因 40 / 80 秒的换景而消失，避免中毒倒计时先于救援结束。
    for(const m of s.marks)if(!m.rescue)m.o.visible=false;
    s.marks=s.marks.filter(m=>m.rescue);
    s.stage=G.stage;s.serial=0;s.next=G.roadSeconds+(G.map===0&&G.stage===0?4.5:1.75);
    s.stats={};s.chances={};s.seen=new WeakSet();s.airborne=G.air>.1;
    s.lastFlips=G.flips;s.lastWounds=G.wounds;s.crabBase=crabKills();
    s.airHits=G.hits;s.hold=0;s.guard=0;
    s.skate=0;s.slide=0;s.brake=0;s.shallow=0;s.gravity=false;
    s.event=null;
    for(const p of s.props)retire(p);
    s.props.length=0;
    s.watch.length=0;
    for(const h of s.actors)if(h.live)h.live=false;
    s.actors.length=0;
    G.lit=s.light=G.fogPulse=G.stormPulse=0;
  }
  function danger(){
    if(!road||!onRoad()||!battle54(phase54()))return false;
    return !!(road.guard>0||road.overheat>0||road.event?.kind==='danger'||
      road.event?.kind==='trial'&&['pirates','drones'].includes(road.event.id)||
      road.marks.some(m=>m.risk)||road.actors.some(h=>h.live&&!h.passed&&h.roadRisk));
  }
  function hint(text,time=2,tone='info'){
    road.hint=text;road.hold=time;road.tone=tone;
  }
  function speak(text,time=2,tone='info'){
    hint(text,time,tone);
    if(!G.notice)say(text,time);
  }
  // 预留反应时间，整路跳跃与低门不会和精英、断桥、分叉或补给选择叠放。
  function clearWay(d,wide=false){
    if(raidRecovering()||protectedRoad()||G.frozen54||G.claw||G.slip||baySupply||split(d)||rainbowH(d))return false;
    const gap=Math.max(5,G.v*(wide?.94:.64));
    return !hazards.some(h=>h.live&&!h.passed&&h.d>0&&
      (h.elite||h.bolt53&&abs(h.duration-h.age-d/Math.max(5,G.v))<.85||
       h.locked&&!h.fired||abs(h.d-d)<gap&&(wide||['gap','wave','sign','slap','van','ramp','portal'].includes(h.kind))));
  }
  function actor(kind,x,d,extra={},risk=true){
    const h=spawn(kind,x,d,{family54:risk?road.volley:'',...extra,roadRisk:risk});
    road.actors.push(h);
    return h;
  }
  // 共享同一轮的伤害编号。最后一刻遇到普通路障、已锁定敌弹或冰冻时，地图机关退让。
  function conflict54(){
    if(!battle54(phase54())||protectedRoad()||G.frozen54||G.claw||G.slip||G.trick||raidRecovering())return true;
    return !!baySupply||hazards.some(h=>h.live&&!h.passed&&h.d>-.5&&!h.roadRisk&&!safeKinds.includes(h.kind)&&
      (h.bolt53?h.duration-h.age<.75:h.kind==='slap'?h.countdown<.75:
        (!h.raid||h.locked)&&h.d<2.8+.72*Math.max(5,G.v+h.dv)));
  }
  function hit54(m,msg,status){
    if(conflict54()||!hurt(m.cost||1,msg,false,m.family,m.x)||G.state!=='race')return false;
    if(status)ailment54(status);
    return true;
  }
  // 观察战斗系统的实际击破结果。到期离场、碰撞、换段回收都不计为射击。
  function watch(h,onHit){
    road.watch.push({h,onHit,generation:h.generation});
    return h;
  }
  function resolve(){
    if(!road||!onRoad()||road.stage!==G.stage)return;
    for(let i=road.watch.length-1;i>=0;i--){
      const {h,onHit,generation}=road.watch[i],target=generation!==undefined;
      if(target?h.active&&generation===h.generation:h.live)continue;
      road.watch.splice(i,1);
      if(target?generation===h.generation&&h.d>-.5:h.hp<=0)onHit(h);
      if(G.state!=='race')return;
    }
  }
  function projectile(style,x,toX,seconds,onHit,startY=2.6){
    if(!battle54(phase54())||fieldCount54(true)>=raids.tide54.maxBolts)return null;
    if(G.roadSeconds+seconds>=phaseEnds55()[phase54()])return null;
    const d=Math.max(18,G.v*seconds);
    const h=actor('bolt53:'+style,x,d,{raid:true,bolt53:style,roadBolt:style,cy:0,
      family54:road.volley,cost54:1,
      y:startY,startY,toX,duration:seconds,track:style==='rocket'?.42:0});
    h.hp=h.max=h.hp*(1+.1*G.pressure);
    if(onHit)watch(h,onHit);
    return h;
  }
  function goldTarget(x,onHit,y=2.5){
    const t=spawnTarget(clamp(G.v*3.35,26,48));
    if(!t)return false;
    t.x=x;t.y=y;t.drift=.16;setGold(t,true);watch(t,onHit);
    return true;
  }
  function fieldProp(kind,step){
    const p={o:grab(kind),step};p.o.visible=false;
    road.props.push(p);
    return p;
  }
  function positionAt(o,x,d,y=0){
    o.position.set(deltaX(d)+x,levelY(d)+y,-d);
  }

  // 青色标出可走区域或补给，红色标出落点，金色光圈是自愿参加的挑战。
  function roadModel(id){
    let pool=road.models.get(id);
    if(!pool)road.models.set(id,pool=[]);
    const old=pool.find(o=>!o.visible);
    if(old){old.visible=true;old.rotation.set(0,0,0);return old}
    const o=group(road.layer),a=flat(0x67ffff),red=flat(0xff422d),amber=flat(0xffde44);
    const light=flat(0xf1ffff),violet=flat(0x9664ff);
    pool.push(o);
    const pad=(c,r=1.28)=>torus(o,c,0,.105,0,r,.075,'y',18,5);
    const arrow=(c,x,y,z)=>{
      for(const side of [-1,1])box(o,c,x+side*.29,y,z,.78,.081,.18).rotation.y=-side*.57;
    };
    const across=(c,y,w=10)=>box(o,c,0,y,0,w,.14,.19);
    if(id==='surf54'||id==='ice54'){
      // 开口的真实宽度与过线判断一致。浪花不遮住青色通道，冰墙可见缺口两侧的迎面棱线。
      const water=id==='surf54';
      for(const side of [-1,1]){
        for(let j=0;j<9;j++){
          const x=side*(1.83+j*.77),rise=.11*sin(j*3.4);
          if(water){
            egg(o,0x0873b6,x,.38,0,.72,.69+rise,.72,9);
            egg(o,0x1dd5e9,x,.78+rise,.19,.7,.36,.48,8);
            egg(o,light,x,1+rise,.43,.52,.17,.22,8);
          }else{
            const top=2.7+.49*sin(j*2.17);
            cyl(o,j%2?0x3c8dd4:0x74cffa,x,top*.5,0,.57,top,.45,5);
            cyl(o,light,x,top+.23,0,.47,.58,.02,5);
          }
          box(o,red,x,.16,.89,.65,.08,.18);
        }
        box(o,a,side*1.36,.14,0,.11,.12,3.1);
      }
      arrow(a,0,.2,.81);
    }else if(id==='wash54'||id==='purify54'){
      const c=id==='wash54'?a:flat(0x70ff98);
      for(const side of [-1,1]){
        box(o,ink,side*1.62,1.51,0,.24,3.08,.32);
        box(o,c,side*1.62,1.5,.19,.15,2.93,.08);
        box(o,c,side*1.45,.12,.15,.13,.08,2.71);
      }
      box(o,c,0,3.05,0,3.44,.21,.23);
      for(let i=-4;i<=4;i++){
        const len=1.35+.54*sin(i*3.7);
        rod(o,i%2?c:light,[i*.35,3,0],[i*.35,3-len,.12],.07,.017,5);
        egg(o,c,i*.35,.18,.16,.31,.12,.23,8);
      }
      if(id==='purify54'){
        box(o,c,0,3.63,0,.82,.21,.18);box(o,c,0,3.63,0,.21,.82,.18);
      }
      arrow(c,0,.15,1.18);
    }else if(id==='air54'){
      torus(o,ink,0,0,-.1,1.65,.17,'z',20,5);
      torus(o,a,0,0,.075,1.57,.12,'z',20,5);
      for(const side of [-1,1]){
        for(let i=0;i<3;i++)egg(o,light,side*(1.76+i*.33),.28*i,0,.51,.13,.12,8).rotation.z=side*.59;
        rock(o,amber,0,side*1.56,.19,.18,.33,.15);
      }
    }else if(id==='trial'||id==='glide'||id==='speed'){
      const c=id==='trial'?amber:a;
      torus(o,c,0,1.56,0,1.48,.104,'z',24,6);
      torus(o,ink,0,1.56,-.08,1.65,.068,'z',24,6);
      if(id==='trial')rock(o,amber,0,3.45,0,.33,.49,.33);
      else for(const side of [-1,1])for(let j=0;j<3;j++)
        egg(o,light,side*(1.48+.22*j),1.87+.32*j,0,.5,.12,.14,8).rotation.z=.54*side;
      arrow(c,0,.12,.76);
    }else if(id==='vine'||id==='snow'||id==='low'||id==='high'){
      if(id==='vine'){
        for(let i=-5;i<=5;i++){
          rod(o,0x165937,[i-.55,.54,.05],[i+.55,.76,-.06],.31,.22,7);
          cyl(o,0xd6f15a,i,.98,0,.16,.53,.015,5);
          egg(o,0x74c936,i+.25,.62,.17,.38,.11,.21,8).rotation.z=.55;
        }
      }else if(id==='snow'){
        for(let i=-5;i<=5;i++)rock(o,i%2?snow:0xaff4ff,i,.4,0,.89,.73,.72);
      }else{
        for(const side of [-1,1]){
          box(o,ink,side*5,1.8,0,.36,3.6,.47);
          box(o,violet,side*5,1.8,.24,.19,3.35,.08);
        }
        across(red,id==='high'?2.65:.52);
        across(light,id==='high'?3.02:.92);
      }
      for(let i=-1;i<=1;i++)arrow(id==='high'?a:amber,i*2.8,.12,1.14);
    }else if(['floe','plank','cloud','moon','door'].includes(id)){
      const hue={floe:0x9ae3ff,plank:0xb87641,cloud:0xfbffff,moon:0x159fae,door:0x947050}[id];
      for(let j=-2;j<=2;j++)box(o,hue,0,.072,j*.51,2.67,.13,.45);
      for(const side of [-1,1]){
        box(o,a,side*1.33,.16,0,.13,.092,2.81);
        for(let j=0;j<9;j++){
          const x=side*(1.73+j*.75);
          if(id==='door')box(o,hue,x,1.5,0,.72,3,.69);
          else if(id==='moon')box(o,violet,x,.09,0,.64,.14,1.78);
          else box(o,ink,x,.07,0,.74,.12,2.54);
          box(o,red,x,.18,1.27,.56,.074,.18);
        }
      }
      arrow(a,0,.21,.37);
    }else if(id==='boulder'||id==='icicle'||id==='ridge'||id==='spikes'){
      pad(red);
      if(id==='boulder'){
        const body=o.userData.roll=group(o,0,1.08,0);
        rock(body,0x785441,0,0,0,1.1,1.12,1.06);
        for(const side of [-1,1])rock(body,0xb88d64,side*.54,-.16,.74,.32,.36,.24);
      }else if(id==='icicle'){
        const needles=o.userData.fall=group(o);
        for(let j=-1;j<=1;j++)cyl(needles,j?a:light,j*.5,1.27,0,.03,2.35,.36,5);
      }else if(id==='ridge'){
        for(let i=-3;i<=3;i++)rock(o,0xd69d43,0,.16,i*.48,.88,1.04-.12*abs(i),.54);
        cyl(o,0x6a3240,0,.69,.86,.35,1.2,.67,9);
        for(let j=-2;j<=2;j++)cyl(o,pearl,j*.21,1.36,.86,.13,.57,.011,5);
      }else{
        for(let i=-2;i<=2;i++)cyl(o,alloy,i*.46,.68,0,.21,1.18,.013,6);
      }
    }else if(id==='heat'||id==='jet'||id==='cool'||id==='oasis'||id==='aurora'){
      const hot=id==='heat'||id==='jet',c=hot?red:a;
      pad(c);
      cyl(o,hot?0x762515:0x1487cd,0,.056,0,1.28,.085,1.28,14);
      for(let i=-3;i<=3;i++){
        const h=id==='heat'?.19:id==='oasis'?.46:1.4+1.06*abs(sin(i*3.78));
        const color=id==='aurora'?[violet,flat(0x62ffac),a][(i+3)%3]:i%2?c:hot?amber:light;
        if(id==='heat')box(o,color,i*.32,.16,0,.21,.1,1.32).rotation.y=i*.14;
        else rod(o,color,[i*.34,.11,0],[i*.46,h,.13],.11,.024,6);
      }
    }else if(id==='cart'){
      box(o,ink,0,.65,0,2.15,.9,2.11);
      for(const s of [-1,1]){
        for(const t of [-1,1])rod(o,alloy,[s*.91,.32,t*.65],[s*1.19,.32,t*.65],.34);
        rock(o,0x56404a,s*.42,1.21,0,.58,.45,.84);
        box(o,amber,s*.66,.74,1.08,.27,.32,.13);
      }
      box(o,red,0,.41,1.08,2.14,.13,.05);
    }else if(id==='sink'||id==='twister'||id==='dust'){
      pad(red);
      for(let j=0;j<7;j++){
        const r=id==='twister'?.38+j*.16:1.35-j*.16;
        torus(o,j%2?light:0xf6aa42,.18*sin(j*2),id==='twister'?.29+j*.52:.14+j*.027,0,r,.081,'y',14,5);
      }
    }else if(id==='anchor'){
      torus(o,alloy,0,1.62,0,.36,.12,'z',14,6);
      rod(o,ink,[0,-1.16,0],[0,1.29,0],.16);
      box(o,alloy,0,.81,0,1.57,.19,.2);
      for(const side of [-1,1]){
        rod(o,alloy,[0,-1.12,0],[1.11*side,-.55,0],.15);
        cyl(o,0xfc5454,side*1.16,-.45,0,.35,.62,.01,5);
      }
    }else if(id==='bolt'||id==='emp'){
      pad(red,1.21);pad(amber,.76);
      if(id==='bolt'){
        const flash=o.userData.fall=group(o);
        rod(flash,amber,[0,4.03,0],[-.48,2.98,0],.15,.28,5);
        rod(flash,light,[-.48,2.98,0],[.42,2.87,0],.21,.23,5);
        rod(flash,amber,[.42,2.87,0],[0,1.11,0],.23,.02,5);
      }else for(let j=-1;j<=1;j++)torus(o,violet,0,.28+.22*j,0,.84,.068,'y',8,5);
    }else if(id==='beacon'||id==='wisp'){
      pad(a);
      if(id==='beacon'){
        for(const side of [-1,1]){
          cyl(o,0x154763,side*1.28,1.04,0,.16,2.1,.099,6);
          egg(o,light,side*1.28,2.21,0,.25,.36,.25,8);
          rod(o,a,[side*1.28,2.36,0],[0,3.44,0],.074);
        }
        arrow(a,0,.14,.39);
      }else{
        egg(o,flat(0x82ffdc),0,1.38,0,.61,.72,.52,12);
        for(const side of [-1,1])egg(o,ink,side*.21,1.39,.48,.079,.16,.055,8);
      }
    }else if(id==='banana'||id==='fruit'||id==='parcel'){
      if(id==='banana'){
        for(let i=-1;i<=1;i++){
          rod(o,amber,[i*.17,.56,0],[i*.46,-.29,0],.081,.19,7);
          rod(o,amber,[i*.46,-.29,0],[i*.73,-.41,.24],.19,.053,7);
        }
        cyl(o,0x56853a,0,.66,0,.09,.42,.13,6);
      }else if(id==='fruit'){
        egg(o,gold,0,0,0,.63,.7,.6,12);
        egg(o,0x9cff5a,.24,.77,0,.41,.15,.18,8).rotation.z=.73;
      }else{
        box(o,0xb73ef1,0,0,0,1.17,1.16,1.15);
        box(o,amber,0,0,0,.25,1.21,1.2);box(o,amber,0,0,0,1.2,.23,1.21);
      }
      torus(o,amber,0,0,0,.99,.072,'z',16,5);
    }
    // 运动部件不能合并到父节点，否则实例矩阵会锁住落下或滚动动画。
    if(o.userData.fall||o.userData.roll)batch(o.userData.fall||o.userData.roll);
    else batch(o);
    return o;
  }

  function mark(id,x,seconds,pass,options={}){
    if(options.risk&&(!battle54(phase54())||G.flying||G.roadSeconds+seconds>=phaseEnds55()[phase54()]))return null;
    const o=roadModel(id),d=clamp(G.v*seconds,12,46);
    const m={id,o,x,d,pass,y:0,age:0,seconds,width:1.29,risk:false,cost:1,...options};
    if(m.risk)m.family='island:'+G.voyages+':'+(++road.impact);
    if(m.risk)road.guard=Math.max(road.guard,seconds+.38);
    road.marks.push(m);
    positionAt(o,x,d,m.y);
    return m;
  }
  function moveFields(dt,dz){
    const s=road;
    for(let i=s.props.length-1;i>=0;i--){
      const p=s.props[i];
      p.o.visible=true;
      if(!p.step(p.o,dt,dz)){retire(p);s.props.splice(i,1)}
    }
    for(let i=s.marks.length-1;i>=0;i--){
      const m=s.marks[i],o=m.o;
      m.age+=dt;
      // 预告按秒倒数，车速变化时平滑修正前方距离，避免冲刺直接越过提示。
      const left=Math.max(0,m.seconds-m.age);
      m.d=clamp(m.d-dz,left*5,Math.min(m.d,left*19));
      if(m.follow)m.x=m.follow(m.age/m.seconds);
      if(m.id==='anchor')o.rotation.z=m.age*3.8;
      if(m.id==='sink'||m.id==='twister'||m.id==='dust')o.rotation.y=m.age*4.6;
      if(o.userData.roll)o.userData.roll.rotation.x=m.age*6.2;
      if(m.id==='boulder'&&G.map===4)crushWithRock54(m);
      if(m.id==='air54'&&!reduced)o.rotation.z=.16*sin(m.age*3);
      if(m.id==='wisp'||m.id==='fruit'||m.id==='banana')o.rotation.y=.46*sin(m.age*3);
      const drop=m.id==='icicle'||m.id==='bolt'?Math.min(6,left*5.4):0;
      const lift=m.id==='spikes'||m.id==='ridge'?-Math.min(.9,left*.72):0;
      positionAt(o,m.x,m.d,m.y+lift);
      if(o.userData.fall)o.userData.fall.position.y=drop;
      if(!m.called&&left<=.56&&m.jump){
        m.called=true;hint(m.jump,.72,m.risk?'danger':'jump');sound('tick');
      }
      if(left>0)continue;
      o.visible=false;s.marks.splice(i,1);
      // 安全路段外，已预警的机关按实际接触结算，重复受伤由统一保护时间限制。
      if(!m.risk||!conflict54()){
        if(m.offer)offer(m.offer);
        m.pass(abs(G.x-m.x)<=m.width,m);
      }
      if(G.state!=='race')return;
    }
    for(let i=s.actors.length-1;i>=0;i--)if(!s.actors[i].live)s.actors.splice(i,1);
  }
  function avoid(id,label,x=lane(),seconds=2.1,options={}){
    const {height=1.31,width=1.28,score,follow}=options;
    const heavy=G.surge54===1&&['anchor','icicle','boulder','jet','bolt'].includes(id);
    const m=mark(id,x,seconds,(inside,item)=>{
      if(!inside||G.air>=height||G.dodge>.095||G.super||G.inv){
        if(score)stat(score);
        if(!G.super)points(65);
      }else if(id==='emp'){
        if(hit54(item,'电磁干扰'))G.nitroLock=Math.max(G.nitroLock,1.48);
      }else if(id==='twister'){
        if(hit54(item,'卷入旋风'))G.slip=.76;
      }else hit54(item,label,id==='icicle'?'ice':id==='anchor'?'curse':'');
    },{risk:true,width,follow,offer:score,cost:heavy?2:1,y:id==='anchor'?1.35:0});
    return m;
  }
  function hurdle(id,high=false,seconds=2.2,practice=false){
    const name={vine:'带刺藤墙',snow:'雪崩',low:'低位激光',high:'上层激光'}[id];
    mark(id,0,seconds,(_,item)=>{
      const cleared=high?G.air<.38:G.air>=1.04;
      if(cleared){if(!high)cleanJump({kind:id});stat('hurdles');gain(4);points(110)}
      else if(!practice)hit54(item,name,id==='vine'?'poison':id==='snow'?'ice':'');
    },{risk:!practice,jump:high?'贴地穿过！':'现在起跳！'});
    hint((practice?'练习 · ':'')+name+(high?' · 贴地':' · 准备跳'),seconds,practice?'info':'danger');
  }
  function passage(id,x,seconds=2.36,practice=false){
    const door=id==='door',drift=id==='moon'||door;
    const side=x<0?-1:1;
    const end=drift?side*2.32:x;
    const names={floe:'浮冰',plank:'木桥',moon:'真桥',cloud:'云台',door:'石门'};
    const name=names[id];
    mark(id,x,seconds,(inside,item)=>{
      if(inside||(!door&&G.air>.51)){
        stat('passes');gain(5);points(140);if(id==='moon')illuminateRoad(3.6);
      }else if(!practice)hit54(item,door?'石门夹击':name+'踏空',id==='moon'?'curse':'');
    },{risk:!practice,width:1.41,offer:'passes',follow:drift?t=>mix(0,end,ease(t/.58)):null,
      jump:door?'穿过青色石门':'踏上青板或起跳'});
    hint((practice?'练习 · ':'')+laneName(end)+'道'+name+(door?' · 穿门':' · 可跳'),seconds,practice?'info':'danger');
  }
  function illuminateRoad(seconds){
    road.light=Math.max(road.light,seconds);G.lit=road.light;
    if(road.event?.id==='blackout')road.event.lamp=true;
    G.fogPulse=0;
    if(G.curse54>0){G.curse54=0;pop('灯光驱散诅咒','#a2ffdc',.47)}
    for(const h of hazards)if(h.live&&h.spec?.map===6){
      h.hidden53=false;
      h.visibleUntil=Math.max(h.visibleUntil||0,h.age+seconds);
    }
  }
  function lightGate(x,seconds=2.17,moving=false,rescue=false){
    mark('beacon',x,seconds,inside=>{
      if(!inside)return;
      illuminateRoad(road.config.litSeconds);stat('beacons');pactEvent56('beacons');gain(7);
      burst(G.x,.25,-1,3.3,0x74ffdb);pop('灯塔照明 · 幽灵显形','#84ffea',.41);
    },{rescue,width:1.56,offer:'beacons',follow:moving?t=>mix(-x,x,ease(t/.68)):null});
    hint(laneName(x)+'道灯标 · 显形解咒',seconds,'reward');
  }
  function purify54(x,seconds=2.1,rescue=false){
    mark('purify54',x,seconds,inside=>{
      if(!inside)return;
      const sick=G.poison54>0;
      G.poison54=0;pactEvent56('wash');refill(12);
      burst(G.x,1,-1,2.5,0x64ffb0);
      pop(sick?'水幕净化 · 已解毒':'穿过水幕 · 氮气 +12','#91ffce',.42);
    },{rescue,width:road.config.washWidth});
    hint(laneName(x)+'道绿幕 · 解毒',seconds,'reward');
  }
  function rescue54(){
    const s=road,remaining=G.map===1?G.poison54:G.map===6?G.curse54:0;
    if(!remaining){s.rescueAt=0;return}
    if(G.map===6&&s.light>0){illuminateRoad(s.light);return}
    if(sim<s.rescueAt||s.marks.some(m=>m.rescue))return;
    // 从首次发现中毒的这一帧开始计时。首道水幕错过后，在剩余时间内再给一次机会。
    const lead=Math.min(G.map===1?s.config.washLead:s.config.rescueLead,remaining-.32);
    if(lead<.82)return;
    const x=G.lockedLane?G.lockedLane*2.8:lane();
    if(G.map===1)purify54(x,lead,true);
    else lightGate(x,lead,false,true);
    s.rescueAt=sim+lead+.18;
  }
  function breaker54(x,practice=false){
    const cfg=road.config;
    mark('surf54',x,2.28,(inside,item)=>{
      const jumped=G.air>=cfg.waveHeight;
      if(!inside&&!jumped){if(!practice)hit54(item,'白浪拍击');return}
      if(jumped)cleanJump(item);
      pactEvent56('surf');
      refill(cfg.surfNitro);points(jumped?180:95);
      burst(G.x,.36,-1,2.7,0x6ceaff);
      pop(jumped?'跃浪成功':'穿浪成功','#acfaff',.43);
    },{width:cfg.gapWidth,risk:!practice,jump:'走青道或起跳'});
    hint((practice?'练习 · ':'')+laneName(x)+'道浪口 · 可跳',2.28,practice?'info':'danger');
  }
  function iceWall54(x,practice=false,from57=x){
    mark('ice54',x,2.55,(inside,item)=>{
      if(inside){
        stat('passes');gain(6);points(145);burst(G.x,.75,-1,2.2,0x98f9ff);
      }else if(!practice)hit54(item,'撞上冰墙','ice');
    },{risk:!practice,width:1.43,offer:'passes',
      follow:from57===x?null:t=>mix(from57,x,ease(t/.37))});
    hint((practice?'练习 · ':'')+laneName(x)+'道缺口 · 刹车控向',2.55,practice?'info':'danger');
  }
  function coolDown(full,water=true){
    road.heat=full?0:Math.max(0,road.heat-50);
    road.overheat=0;road.warned=false;
    if(water){
      stat('chilled');
      G.wash54=Math.max(G.wash54||0,road.config.rapidSeconds);
    }
    refill(full?46:18);gain(5);
    burst(G.x,.14,-1,2.9,0x49ecff);pop((full?'热量归零':'冷却 −50')+(water?' · 射速提升':''),'#93f8ff',.4);
  }
  function cooling(x,full=false,seconds=2){
    mark('wash54',x,seconds,inside=>{if(inside)coolDown(full)},{width:1.51,offer:'chilled'});
    hint(laneName(x)+'道水幕 · 冷却快射',seconds,'reward');
  }
  function coolingCrystal(x,d){
    // 用实体冰晶作为可射击的冷却点。它没有攻击动作，也不计入拦截和穿水幕的次数。
    const h=actor('bolt53:ice',x,d,{kind:'coolant53',passed:true,y:2.57,cy:0,w:.86},false);
    h.o.rotation.x=PI/2;h.o.scale.set(1.81,1.81,1.24);
    watch(h,()=>coolDown(false,false));
  }
  function heatPatch(x,seconds=2.08){
    mark('heat',x,seconds,inside=>{
      if(inside&&G.air<.53&&!(G.dodge>.095)&&!G.super&&!G.inv){
        road.heat=Math.min(100,road.heat+32);hint('踩到熔岩 · 热量 +32',1.4,'danger');
      }
    },{risk:true});
  }
  function quicksand(x,practice=false){
    mark('sink',x,2.12,inside=>{
      if(inside&&G.air<.22&&!(G.dodge>.095)&&!G.inv&&!G.super){
        if(!practice){road.shallow=1.68;hint('流沙 · 跳跃脱困',1.68,'danger')}
      }else{stat('clearSand');refill(6)}
    },{risk:!practice,width:1.5,offer:'clearSand'});
    hint((practice?'练习 · ':'')+'沙涡 · 横移或跳跃',2.1,practice?'info':'danger');
  }
  function ramp(x,high=false){
    const d=clamp(G.v*2.18,19,42);
    actor('ramp',x,d,{},false);
    for(let i=0;i<3;i++)loot('fish',x,d-3-i*2.2);
    const reach=clamp(G.v*.59,4,12);
    loot(high?'core':'gem',x,d+reach,4.32);
    hint('对准'+laneName(x)+'道跳台空翻',2,'reward');
  }
  function lightning(x,seconds=2){
    avoid('bolt','落雷',x,seconds,{height:7,width:1.31,score:'dodged'});
    hint(laneName(x)+'道落雷 · 横闪',seconds,'danger');
  }
  function intercept(style,x,seconds=2.23){
    return projectile(style,x,lane(),seconds,null,style==='magma'?6:2.42);
  }

  // 只有本段亲自接管过的试飞才可释放，不能清掉凤凰战或隐藏战的高度。
  function landSky54(reward){
    const s=road;
    if(!s?.training)return;
    s.training=false;s.trained=true;
    G.flying=false;G.air=G.flightLift=0;resetAir();
    for(const m of s.marks)if(m.flight54)m.o.visible=false;
    s.marks=s.marks.filter(m=>!m.flight54);
    if(reward){
      hint('着陆 · 穿环 '+s.ringHits+'/'+s.config.rings.length,1.85,'reward');
      if(s.ringHits===s.config.rings.length){refill(38);gain(12);points(460);sound('gold')}
    }
  }
  function skyTrial54(dt,throttle){
    const s=road;
    if(!s)return false;
    if(!onRoad()||G.map!==7||G.stage!==1){landSky54(false);return false}
    const t=G.roadSeconds,{takeoff,landing}=s.config;
    if(t>=landing){landSky54(true);return false}
    if(t<takeoff||s.trained)return false;
    if(!s.training){
      if(G.flying||protectedRoad()||G.frozen54||G.claw||t>landing-3)return false;
      resetAir();s.training=true;s.flightStart=t;
      G.flying=true;G.grounded=false;G.flightLift=.4;
      sound('wing');say('试飞 · W 升 S 降，跳跃抬高',2.2);
    }
    flight53(dt,throttle);
    // 松开升降即可平飞。最后一秒逐渐收翼，落地后恢复跳跃与滑翔。
    if(landing-t<1){
      if(s.descent===undefined)s.descent=G.air;
      G.air=s.descent*ease(landing-t);G.flightLift=0;
    }
    return true;
  }
  function flightGate54(){
    const s=road,{rings,landing}=s.config;
    const i=s.flightIndex;
    if(i>=rings.length||G.roadSeconds-s.flightStart<i*2.32||G.roadSeconds>landing-2.95)return;
    const [x,alt]=rings[i];
    s.flightIndex++;
    mark('air54',x,1.96,inside=>{
      if(!s.training||!inside||abs(G.air-alt)>1.32)return;
      s.ringHits++;pactEvent56('rings');points(190);gain(5);refill(9);
      burst(G.x,G.air+1.2,-1,2.4,0x79faff);sound('loot');
    },{width:1.5,y:alt+1.48,flight54:true,alt});
    goldTarget(x,()=>gain(3),alt+1.53);
  }
  function pulseEMP54(){
    const s=road;
    s.power=0;s.empFx=.62;gain(14);
    G.overdrive=Math.max(G.overdrive,2.6);
    // 先登记这一帧的来弹，后续由正常拦截观察器结算。玩家自己的追踪导弹不在 hazards 中。
    observeActors();
    let cleared=0,stunned=0;
    for(const h of hazards){
      if(!h.live||h.passed)continue;
      if(h.bolt53||h.kind==='ball'){
        h.live=false;h.hp=0;cleared++;
        if(!reduced)burst(h.o.position.x,h.o.position.y,-h.d,1.52,0x61faff);
      }else if(h.spec?.map===5){
        h.ice=Math.max(h.ice||0,h.elite?s.config.stunElite:s.config.stunSeconds);
        stunned++;
      }
    }
    burst(G.x,1.45,-1,4.5,0x59faff);sound('wing');
    pop('EMP · 清弹 '+cleared+' · 击晕 '+stunned,'#a0ffff',.4);
  }

  function lavaRide54(dt,ground,id){
    const s=road,c=s.config,phase=phase54();
    const hot=ground&&(abs(G.x)>widthAt(0)-1.64||id==='magma'&&abs(G.x)>1.34);
    let warming=hot?15:ground?2.66:-7;
    if(id==='magma')warming=abs(G.x)<1.34?-18:hot?24:-7;
    if(id==='caldera54'&&ground)warming+=6;
    // 精英、休整、收尾与救援时暂停热伤，水幕仍有效。倒计时绝不跨进下一阶段。
    const safe=!battle54(phase)||baySupply||G.saved||G.frozen54||
      hazards.some(h=>h.live&&!h.passed&&h.elite);
    if(safe)warming=-6;
    if(G.super||G.inv)warming=-16;
    s.heat=clamp(s.heat+warming*dt,0,100);
    if(s.heat<c.warning-6)s.warned=false;
    if(!safe&&s.heat>=c.warning&&!s.warned){
      s.warned=true;warn('热量预警 · 跳跃或穿蓝幕降温',2.1,true,'fire');
      if(!s.marks.some(m=>m.id==='wash54'))cooling(lane(),false,1.98);
    }
    if(safe||s.heat<97)s.overheat=0;
    if(s.heat>=100&&!s.overheat&&!safe){
      if(phaseEnds55()[phase]-G.roadSeconds<=c.countdown){s.heat=96;return}
      s.overheat=c.countdown;s.thermalId='heat:'+lap54()+':'+(++s.impact);
      warn('热量满格 · 立即跳跃或进蓝幕',2.1,true,'fire');
      if(!s.marks.some(m=>m.id==='wash54'))cooling(lane(),false,1.75);
    }
    if(!s.overheat){stat('temperate',dt);return}
    s.overheat=Math.max(0,s.overheat-dt);
    if(s.overheat)return;
    s.heat=38;s.stats.temperate=0;
    hit54({family:s.thermalId,cost:1},'岩浆过热');
  }

  // 骑行修正发生在 moveRider 限位之后。横风和冰面不改闪避轨迹、分叉选道与救援。
  function ride(dt){
    const s=road;
    if(!s||!onRoad()||s.stage!==G.stage)return;
    const e=s.event,id=e?.started?e.id:'',ground=G.air<.07&&!G.saved;
    const free=!G.dodge&&!G.saved&&!G.frozen54&&!G.flying&&!G.claw&&!G.super&&!G.lockedLane&&!split(0);
    let wind=0;
    if(id==='blizzard')wind=sin(sim*2.64)*2.18;
    if(id==='dust'){
      wind=sin(sim*2.12)*(ground?.56:2.27);
      if(!ground&&!G.super)G.v=approach(G.v,6.04,1.8,dt);
    }
    if(G.map===7&&G.stage===0)wind+=1.48*sin(G.roadSeconds*1.33);
    if(world54()>=3&&G.variant===1)wind+=.65*sin(sim*1.94);
    if(G.surge54===0&&battle54(phase54()))wind+=.72*sin(sim*1.51);
    if(G.map===2){
      // 刹车并转弯蓄力，松开刹车时把漂移能量换成顺风与氮气。
      const brake=keys.has('KeyS')||keys.has('ArrowDown')||G.throttle<-.42;
      const turn=abs(G.steer)>.32||['KeyA','KeyD','ArrowLeft','ArrowRight'].some(k=>keys.has(k));
      s.brakeLock=Math.max(0,s.brakeLock-dt);
      if(!s.brakeLock&&brake&&free&&ground&&!G.boosting){
        s.brake+=dt;
        if(s.brake>=s.config.brakeSeconds){
          s.brake=0;s.brakeLock=s.config.recharge;
          G.driftPower54=s.config.powerSeconds;
          pop('冰刹蓄力 · 伤害提升','#8deaff',.43);
        }
      }else s.brake=0;
      s.slide=approach(s.slide,free&&ground?G.dx:0,ground?3.27:12,dt);
      if(ground&&free)wind+=clamp((s.slide-G.dx)*.59,-2.72,2.72);
      if(brake&&turn&&ground&&free&&!G.boosting){
        s.skate=Math.min(1,s.skate+dt*1.46);
        G.skid=.19;
      }else if(!brake){
        if(s.skate>=1&&free){
          stat('drifts');pactEvent56('drift');G.tailwind=Math.max(G.tailwind,1.68);refill(26);
          gain(8);points(160);sound('wing');pop('漂移加速 · 氮气 +26','#82faff',.4);
        }
        s.skate=0;
      }else if(!free||!ground)s.skate=0;
    }
    if(free&&wind&&!baySupply&&!s.marks.some(m=>m.rescue)){
      const limit=widthAt(0)-.69;
      G.x=clamp(G.x+wind*dt,-limit,limit);
    }
    if(G.map===3){
      lavaRide54(dt,ground,id);
      if(G.state!=='race')return;
    }
    if(G.map===4){
      if(s.shallow>0){
        s.shallow=ground&&free?Math.max(0,s.shallow-dt):0;
        if(s.shallow)G.v=approach(G.v,3.45,5,dt);
      }
      if(G.stage===0&&ground&&free&&!G.boosting&&abs(G.x)>1.54)G.v=approach(G.v,5.2,2.12,dt);
      if(G.stage===1&&abs(G.x)>2.94&&ground&&free)G.v=approach(G.v,5.9,2.6,dt);
    }
    if(G.map===5){
      const drive=clamp((G.v-9)/8,0,1);
      // 这是首段的常规时速委托。跨三段的「极速突围」在受伤结算之后由 stepPact56 单独计时。
      if(Math.round(G.v*3.6)>=47)stat('fast',dt);
      s.empFx=Math.max(0,s.empFx-dt);
      const charge=s.config.chargeRate*(id==='overclock'?1.9:id==='barrage54'?1.5:1);
      s.power=clamp(s.power+drive*dt*charge,0,100);
      if(s.power>=100)pulseEMP54();
      if(id==='overclock'){
        G.wait-=dt*(.52+drive*.42);
        G.charge=Math.min(1,G.charge+(G.charging?dt*drive*.88:0));
      }
    }
    if(G.map===7&&!G.flying){
      if(G.gliding&&!G.super&&!G.saved){
        stat('glide',dt);
        G.vy=Math.max(G.vy,G.stage===2?-.88:-1.41);
      }
      if(id==='gravity'&&G.air>0&&!G.super&&!G.trick&&!G.saved){
        if(!G.gliding)G.vy+=6.65*dt;
        else if(!s.gravity){
          s.gravity=true;G.vy=Math.max(G.vy,3.05);sound('wing');
        }
      }
      if(!G.air)s.gravity=false;
    }
    if(!ground&&!s.airborne&&G.vy>0&&!G.saved&&!G.super){stat('jumps');s.airborne=true}
    if(G.wounds!==s.lastWounds)s.stats.series=0;
    if(G.flips>s.lastFlips){stat('series',G.flips-s.lastFlips);stat('flips',G.flips-s.lastFlips)}
    else if(G.air===0&&s.airborne)s.stats.series=0;
    s.lastWounds=G.wounds;s.lastFlips=G.flips;
    if(G.air===0)s.airborne=false;
  }

  function weather(dt){
    const s=road,e=s.event,id=e?.started?e.id:'';
    let fog=0,storm=0;
    s.light=Math.max(0,s.light-dt);
    if(G.map===6){
      if(id==='blackout'&&!e.lamp)s.light=0;
      G.lit=s.light;
      fog=G.lit?.04:id==='mist'||id==='blackout'?.92:[.56,.32,.45][G.stage];
    }
    if(G.map===0&&G.stage===2||G.map===2&&G.stage===2||G.map===7&&G.stage===1)storm=.49;
    if(id==='blizzard'||id==='thunder'||id==='twister'||id==='eruption')storm=1;
    if(id==='dust'||id==='blizzard')fog=.77;
    s.disaster=approach(s.disaster,e?.world&&e.started?1:0,4.6,dt);
    if(world54()>=3||raidDepth56()>=3&&e?.world){
      const gust=.5+.5*sin(G.roadSeconds*.71);
      if(G.variant===1)storm=Math.max(storm,.3+.32*gust);
      if(G.variant===2&&!G.lit)fog=Math.max(fog,.19+.21*gust);
      storm=Math.max(storm,s.disaster*(G.surge54===3?1:.76));
      if(!G.lit&&[1,2,4,6].includes(G.map))fog=Math.max(fog,.68*s.disaster);
    }
    G.fogPulse=clamp(approach(G.fogPulse,fog,3.8,dt),0,1);
    G.stormPulse=clamp(approach(G.stormPulse,storm,3.4,dt),0,1);
  }

  function observeActors(){
    const s=road;
    if(G.map===0)s.stats.crabs=crabKills()-s.crabBase;
    if(G.map===7&&G.air>.28&&G.hits>s.airHits)stat('airShots',G.hits-s.airHits);
    s.airHits=G.hits;
    for(const h of hazards){
      if(s.seen.has(h))continue;
      // 只记亮区照出的幽灵和被真正打中的幽灵，出招时自行显形的不算。
      if(G.map===6&&h.spec?.map===6){
        if(!h.lightChance53){offer('revealed');h.lightChance53=true}
        if(h.visibleUntil>0||G.lit&&h.live){s.seen.add(h);stat('revealed')}
      }
      if(G.map===5&&h.bolt53==='rocket'){
        s.seen.add(h);offer('rockets');watch(h,()=>{
          stat('rockets');
          pactEvent56('rockets');
        });
      }
      if(G.map===1&&h.bolt53==='sting'||G.map===3&&h.bolt53==='magma'){
        s.seen.add(h);offer('intercepts');watch(h,()=>{
          stat('intercepts');refill(7);
          pactEvent56(h.bolt53==='sting'?'stings':'meteors');
        });
      }
      if(G.map===0&&(h.kind==='crab'||h.kind==='goldCrab')){
        s.seen.add(h);offer('crabs');
      }
      if(h.kind==='portal'||h.kind==='ramp'){s.seen.add(h);offer('series');offer('flips')}
    }
  }
  function visitor(id,x,d,options={}){
    if(fieldCount54(false)>=raids.tide54.maxBodies)return null;
    const h=monster(id,x,d,{roadRisk:true,...options});
    road.actors.push(h);
    return h;
  }
  // 三种机关共用正常击杀和掉落结算。滚石每颗只命中同一只怪一次，精英可抵挡部分冲击。
  function desertHit54(h,source){
    const power=h.max*(h.elite?.31:1.3)/Math.max(1,G.strength);
    damage({type:'object',ref:h,p:poolPoint(h),r:h.w+.1},power,source);
    return !h.live&&h.hp<=0;
  }
  function detonate54(x,d,radius,barrel){
    const origin=new V(deltaX(d)+x,levelY(d)+(barrel?.86:1.35),-d);
    burst(origin.x,origin.y,origin.z,radius,barrel?0xff8a40:0xffde55);sound('boom');
    let kills=0;
    for(const h of hazards){
      if(!h.live||h.passed||!h.monsterId||h.d<=0||abs(h.d-d)>radius)continue;
      if(poolPoint(h).distanceTo(origin)<=radius&&desertHit54(h,barrel?'powder':'seal54'))kills++;
    }
    if(!kills)return;
    if(barrel){stat('blasted',kills);pactEvent56('blasted',kills)}
    else refill(6*kills);
    pop((barrel?'炸桶击败':'金印击败')+' ×'+kills,'#ffea89',.38);
  }
  function crushWithRock54(m){
    const r=road.config.rockRadius;
    for(const h of hazards){
      if(!h.live||h.passed||!h.monsterId||h.d<=0||abs(h.d-m.d)>r||h.y>2.2)continue;
      if(Math.hypot(h.x-m.x,h.d-m.d)>r||m.struck.has(h))continue;
      m.struck.add(h);
      burst(h.o.position.x,h.o.position.y+.9,-h.d,1.92,0xffb844);
      if(desertHit54(h,'boulder54')){refill(9);pop('滚石击败 · 氮气 +9','#ffea89',.39)}
    }
  }
  function seal54(x,credit){
    const foe=hazards.find(h=>h.live&&!h.passed&&h.monsterId&&h.d>10&&h.d<40);
    const d=foe?foe.d:clamp(G.v*2.32,22,34);
    const t=spawnTarget(d);
    if(!t)return;
    t.x=x;t.y=2.75;t.drift=.13;setGold(t,true);
    watch(t,target=>{
      detonate54(target.x,target.d,road.config.sealRadius,false);
      if(credit)credit();
    });
    if(!credit)hint('射击金印 · 机关爆破',2.1,'reward');
  }
  // 借用桶的模型。随敌群出现的支援桶只可射击，不额外封路。
  function powder(x,d,support=false){
    offer('blasted');
    const h=actor('barrel',x,d,{kind:'powder53',cy:.86,w:.85,passed:support,
      family54:road.volley,cost54:1},!support);
    h.o.scale.setScalar(1.18);
    watch(h,can=>{
      pactEvent56('barrels');
      detonate54(can.x,can.d,road.config.barrelRadius,true);
    });
    if(!support)visitor('scorpion',x+(x>0?-2.3:2.3),d+3.85,{dv:.6});
    hint('远射红桶 · 爆破敌群',2.46,'trial');
  }
  function supportBarrel54(){
    const s=road;
    if(G.map!==4)return;
    // 原委托保留中段四次支援桶。若契约未完成，首尾段再各给一次只可射击的桶。
    const extra=G.stage!==1;
    if(extra){
      if(s.extraBarrel56===G.stage||G.roadSeconds>=phaseEnds55()[5]-3||
        !needPact56('blasted')||s.event||baySupply||danger())return;
    }else if(G.roadSeconds>=77||s.barrels>=4||s.stats.blasted>=3)return;
    if(s.actors.some(h=>h.live&&h.d>0&&h.kind==='powder53'))return;
    const near=hazards.find(h=>h.live&&!h.passed&&!h.elite&&h.spec?.map===4&&
      h.d>=17&&h.d<=40&&!h.pairedBarrel54);
    if(!near)return;
    near.pairedBarrel54=true;
    if(extra)s.extraBarrel56=G.stage;else s.barrels++;
    powder(clamp(near.x+(near.x>0?-1.9:1.9),-3.2,3.2),near.d-1.38,true);
  }
  function driftRing(x){
    mark('speed',x,2.36,inside=>{
      if(!inside)return;
      refill(18);gain(4);
      if(G.v>=13){points(240);stat('speedGates');G.tailwind=Math.max(G.tailwind,1.42)}
    });
    hint('赛段青环 · 时速 47+ 穿过',2.14,'reward');
  }
  function gateFlight(x,seconds=2.3){
    mark('glide',x,seconds,inside=>{
      if(!inside||!G.gliding)return;
      pactEvent56('rings');
      G.vy=Math.max(G.vy,2.91);gain(8);points(160);refill(11);
      burst(G.x,G.air,-.48,2.5,0x8afaff);pop('上升气流','#bffffd',.41);
    },{width:1.67,y:1.4});
    hint('跳起再按一次 · 滑翔穿环',seconds,'reward');
  }
  function rollingRock(x){
    const rockMark=avoid('boulder','滚石',x,2.31,{height:1.94,follow:t=>mix(-x,x,ease(t/.64))});
    if(!rockMark)return;
    if(G.map===4){
      rockMark.struck=new WeakSet();
      // 没有现成目标时，把毒蝎放在滚石的起点，允许借落石消灭它。
      if(!hazards.some(h=>h.live&&h.monsterId&&!h.passed)&&rockMark.d>=19)
        visitor('scorpion',-x,rockMark.d+1.42,{dv:.42});
    }
    hint('滚石滑向'+laneName(x)+'道',2.24,'danger');
  }
  function roadAction(){
    const s=road,n=s.serial,side=n%2?-1:1,x=side*2.66,d=clamp(G.v*2.5,31,43);
    const path=G.map*3+G.stage;
    // 首尾留出起步和切段空间。优先放置能完成本路段委托的目标。
    switch(path){
      case 0: // 阳光海岸
        if(n%3===1)breaker54(x);
        else if(n%2===0&&!(s.stats.crabs>=3)){
          visitor('crab',x,d,{dv:1});
          hint('瞄准追击蟹 · 别撞上钳子',2.09);
        }else{
          for(let j=0;j<5;j++)loot('fish',x*cos(j*.46),d+j*2.13);
          goldTarget(-x,()=>gain(5));
        }
        break;
      case 1: // 混乱港口
        if(n%3===0)actor('van',x,d,{dv:1.33});
        else if(n%3===1)actor('drop',lane(),d,{fall:8.55});
        else visitor('crab',x,d,{dv:1.1});
        for(let j=0;j<4;j++)loot('fish',-x,d-6+j*2);
        hint('港口绕行 · 跟小鱼走',2.12);
        break;
      case 2: // 风暴栈桥
        if(n%3===0)breaker54(x);
        else if(n%3===1)actor('slap',lane(),d,{countdown:2.17});
        else actor('gap',0,d);
        goldTarget(-x,()=>refill(12),3.18);
        if(n%3)hint(n%3===1?'触手拍击 · 换道':'断桥 · 再按跳跃滑翔',2.17,'danger');
        break;
      case 3: // 丛林小径
        if(n%3===2)rollingRock(x);else if(n%3===1)purify54(x);else hurdle('vine');
        break;
      case 4: // 瀑布峡谷
        if(n%4===3)passage('plank',x);
        else ramp(n%3?x:0);
        break;
      case 5: // 失落神庙
        if(n%3===2){
          avoid('spikes','神庙地刺');
          hint('地刺升起 · 侧移',2.15,'danger');
        }else{
          intercept('sting',side*4.35);
          hint('射断毒箭或侧移',2.12,'danger');
        }
        break;
      case 6: // 冰封海岸
        driftRing(x);
        if(!s.stats.drifts)hint('刹车转向蓄满后松刹车',2.63);
        break;
      case 7: // 冰川裂谷
        if(n%2)passage('floe',x);else iceWall54(x);
        break;
      case 8: // 极光雪山
        if(n%2)hurdle('snow');
        else{
          avoid('icicle','冰锥',lane(),2.24,{height:4.5,score:'dodged'});
          hint('冰锥坠落 · 换道',2.19,'danger');
        }
        break;
      case 9: // 黑曜石公路
        if(n%3===2)rollingRock(x);
        else{
          const hot=lane();
          heatPatch(hot);
          cooling(hot?0:x);
        }
        break;
      case 10: // 熔岩矿洞
        if(n%2===0)cooling(x);
        else{
          avoid('cart','矿车',lane(),1.97,{height:1.52});
          coolingCrystal(-x,d);
          hint('躲矿车 · 射蓝晶降温',1.97,'danger');
        }
        break;
      case 11: // 火山之巅
        if(n%3===2){
          const vent=lane();
          avoid('jet','火柱',vent,2.22,{height:3.22});
          cooling(vent*x>0?-x:x);
        }else{
          intercept('magma',x,2.53);
          hint('打碎陨石 · 或绕开',2.39,'danger');
        }
        break;
      case 12: // 无尽沙丘
        if(n%2)driftRing(x);else quicksand(lane());
        break;
      case 13: // 仙人掌峡谷
        if(n%4===3)rollingRock(x);
        else if(!s.actors.some(h=>h.live&&h.kind==='powder53'))powder(x,d);
        else seal54(x);
        break;
      case 14: // 法老遗迹
        if(n%3===2)rollingRock(x);
        else{passage('door',x);seal54(x)}
        break;
      case 15: // 霓虹街区
        if(n%2===0)driftRing(x);
        else{
          actor('van',x,d,{dv:2.49});actor('rail',-x,d+6);
          hint('立交封道 · 走中路',2.13,'danger');
        }
        break;
      case 16: // 高速立交
        if(n%3===2){
          actor('portal',x,d,{},false);
          hint('驶入彩环 · 上层快车道',2.24,'reward');
        }else ramp(x);
        break;
      case 17: // 能源核心
        if(n%4===3){
          if(n%8===3)hurdle('low');
          else avoid('emp','电磁圈');
        }else{
          const lock=lane();
          projectile('rocket',x,lock,2.12);
          projectile('rocket',-x,lock,2.88);
          hint('两枚导弹 · 射击拦截',2.59,'danger');
        }
        break;
      case 18: // 迷雾码头
        lightGate(x);
        if(n%2===0&&!hazards.some(h=>h.live&&h.spec?.map===6))
          visitor('spectralSailor',-x,d+6);
        break;
      case 19: // 沉船墓地
        if(n%3===2)passage('plank',x);
        else{
          avoid('anchor','旋转船锚',lane(),2.2,{height:2.44,width:1.61,score:'dodged'});
          hint('旋转船锚 · 横移',2.16,'danger');
        }
        break;
      case 20: // 月光幽海
        if(n%3===2)passage('moon',x);
        else lightGate(x,2.72,true);
        break;
      case 21: // 云端公路
        if(n%2===0)passage('cloud',x);
        else gateFlight(-x);
        break;
      case 22: // 雷暴空域
        lightning(lane());
        goldTarget(x,()=>gain(6),3.81);
        if(n%2&&!hazards.some(h=>h.live&&h.spec?.map===7))
          visitor('cloudSprite',-x,d+5);
        break;
      case 23: // 天空神殿
        gateFlight(n%3?x:0);
        for(let j=0;j<4;j++)loot(j===3?'gem':'fish',n%3?x:0,d+j*2.76,3.63);
        break;
    }
  }

  // 一个赛段内不会并行运行两个事件。挑战先给金色入口，绕开就跳过，不扣分。
  const trialGoals={pirates:2,heist:2,penguin:1,chase:3,ruins:2,drones:2,curse:3,skybox:2};
  function winTrial(e,n=1){
    if(road.event!==e||e.won||!e.started)return;
    e.done=Math.min(e.goal,e.done+n);
    if(e.done<e.goal)return;
    e.won=true;take('chest');points(450);gain(10);
    pop(e.name+'达成 · +450 分','#ffea72',.33);
    sound('gold');
  }
  function startEvent(slot){
    const s=road,{entry,end}=slot;
    const e=s.event={...entry,side:pick([-1,1]),t:0,next:0,n:0,started:false,
      end,done:0,goal:trialGoals[entry.id],won:false,combo:G.combo,wounds:G.wounds};
    G.eventCount++;
    if(e.kind==='trial'){
      e.gate=abs(G.x)>1.58?0:e.side*2.64;
      const label='可选 · 过'+laneName(e.gate)+'道金环参加';
      mark('trial',e.gate,2.1,inside=>{
        if(s.event!==e)return;
        if(!inside||G.saved||G.lockedLane){
          s.event=null;hint('已绕过'+e.name,1.35);s.next=G.roadSeconds+.45;
          return;
        }
        e.started=true;e.t=0;e.combo=G.combo;e.wounds=G.wounds;
        sound('gold');speak(e.name+' · '+e.hint,2.83,'trial');
      },{width:1.35});
      if(!G.notice)warn(e.name+' · '+label,1.84,false,'gift');
    }else{
      e.t=-1.05;
      if(!G.notice)warn(e.name+' · '+e.hint,2.14,e.kind==='danger',e.kind==='danger'?'seal-warning':region53().icon);
    }
  }
  function isActive(e){return road?.event===e&&!e.won&&e.t<=e.seconds}
  function fallingSupply(x){
    const box=loot('core',x,clamp(G.v*2.96,24,46),1.31,{drop:7.61});
    fieldProp('chute',o=>{
      if(!box.live||!box.o||box.drop<=0)return false;
      positionAt(o,box.x,box.d,box.y+box.drop);return true;
    });
  }
  function airbornePrize(id,x,seconds,award){
    mark(id,x,seconds,inside=>{
      if(!inside||G.air<1.05)return;
      burst(G.x,G.air+1.26,-.4,2.32,0xffe65b);
      award();
    },{y:3.65,width:1.35,jump:id==='fruit'?'起跳摘果！':'起跳接货！'});
  }
  function startRace(e){
    e.gap=9;refill(32);
    fieldProp('penguin',(o,dt,dz)=>{
      if(!isActive(e))return false;
      e.gap+=12.65*dt-dz;
      if(e.gap<=0){winTrial(e);return false}
      positionAt(o,3.53*e.side,e.gap);
      o.userData.pose53?.(e.t,0,0,false);
      return true;
    });
  }
  function startChase(e){
    refill(40);
    for(const side of [-1,1]){
      fieldProp('bolt53:fire',o=>{
        if(!isActive(e))return false;
        const d=clamp(4.3+e.done*2.2-e.t*.55,1.8,10);
        positionAt(o,side*2.97,d,.82+.31*sin(sim*6));
        o.scale.setScalar(1.27);o.rotation.z=sim*3.7;
        return true;
      });
    }
  }
  function taskCombo(e){
    const broken=G.combo<e.combo||G.wounds>e.wounds||G.comboLife<=0;
    if(broken)e.done=0;
    if(G.combo>e.combo)winTrial(e,G.combo-e.combo);
    e.combo=G.combo;e.wounds=G.wounds;
  }
  // 每次脉冲只消费已经开始的事件。弹道、拾取和击破复用正常的武器和碰撞逻辑。
  function eventPulse(e){
    const i=e.n++,side=e.side*(i%2?-1:1),x=side*2.63,d=clamp(G.v*2.28,30,41);
    const lock=lane(),active=()=>isActive(e),credit=()=>winTrial(e);
    switch(e.id){
      // 阳光海湾
      case 'surf':
        breaker54(i?x:0);
        for(let j=-1;j<=1;j++)loot('fish',j*1.59,d-2,3.02);
        return 2.85;
      case 'tide54':
        breaker54(x);
        for(let j=1;j<=3;j++)loot('fish',x,d-j*2.4,1.58);
        return 2.82;
      case 'shoal':
        for(let j=0;j<4;j++)loot('fish',2.85*sin((i*4+j)*.48)*e.side,d+j*1.93,1.38);
        return .89;
      case 'pirates':
        projectile('water',side*4.28,lock,1.89,credit);
        return 2.08;
      case 'airdrop':
        fallingSupply(x);
        return 2.55;
      case 'sharks':
        visitor('shark',lock,Math.max(31,d+6),{dv:1.25});
        return 3.29;
      // 翡翠雨林
      case 'slide':rollingRock(x);return 2.88;
      case 'heist':
        if(!i)fieldProp('monkey',o=>{
          if(!active())return false;
          positionAt(o,3.65*sin(e.t*1.39),15.5,1.7+.45*sin(e.t*4));
          o.userData.pose53?.(e.t,1,.59,false);return true;
        });
        mark('banana',i===1?0:x,1.78,inside=>{
          if(inside&&active()){refill(12);sound('loot');credit()}
        },{y:1.48,width:1.45});
        return 2.18;
      case 'thorns':hurdle('vine');return 2.91;
      case 'canopy54':
        if(i%2){purify54(lock,1.42);return 1.52}
        hurdle('vine',false,2.03);return 2.49;
      case 'swarm':
        projectile('sting',x,lock,1.72);projectile('sting',x+.27,lock,2.27);
        return 2.96;
      case 'fruit':
        airbornePrize('fruit',i?x:0,2.09,()=>{take('heart');refill(20)});
        return 2.68;
      // 极地冰原
      case 'avalanche':hurdle('snow');return 2.73;
      case 'fissure':
        if(i)passage('floe',x);else iceWall54(x);
        return 3.04;
      case 'shelf54':
        if(i)avoid('icicle','冰锥',lock,2.28,{height:4.5,score:'dodged'});
        else iceWall54(x);
        return 3.08;
      case 'blizzard':
        for(let k=0;k<4;k++)loot('fish',x*.34,d+k*2);
        return 2.4;
      case 'penguin':startRace(e);return Infinity;
      case 'aurora':
        mark('aurora',x,2.26,inside=>{
          if(inside){take('shield');refill(55);gain(10)}
        });
        return 2.86;
      // 熔岩火山
      case 'eruption':
        avoid('jet','火山喷发',lock,2.03,{height:3.02,width:1.42});
        return 2.66;
      case 'meteors':intercept('magma',x,2.31);return 2.65;
      case 'magma':
        heatPatch(-2.62);heatPatch(2.62);loot('boost',0,d);
        return 2.7;
      case 'caldera54':
        heatPatch(-x,2.1);cooling(x,false,2.18);return 2.77;
      case 'fountain':cooling(i?x:0,true,2.11);return 2.72;
      case 'chase':startChase(e);return Infinity;
      // 黄金沙漠
      case 'dust':
        for(let j=0;j<3;j++)loot('coin',x*.48,d+j*2.2,.84);
        return 1.64;
      case 'sink':quicksand(lock);return 2.62;
      case 'ruins':seal54(i===1?0:x,credit);return 1.72;
      case 'quarry54':
        rollingRock(x);return 2.99;
      case 'worms':
        avoid('ridge','穿行沙虫',lock,2.06,{height:1.39,width:1.5});
        return 2.69;
      case 'oasis':
        mark('oasis',x,2.14,inside=>{
          if(inside){take('heart');refill(G.maxNitro);road.shallow=0}
        });
        return 2.8;
      // 霓虹都市
      case 'traffic':
        actor('van',x,d,{dv:1.64});
        actor('van',x,d+6.75,{dv:1.22});
        for(let j=0;j<3;j++)loot('fish',-x,d+j*2.6);
        return 3.27;
      case 'drones':
        {const drone=visitor('patrolDrone',x,d);if(drone)watch(drone,credit)}
        return 2.02;
      case 'barrage54':
        projectile('rocket',x,lock,2.12);
        projectile('rocket',-x,lock,2.78);
        hint(laneName(lock)+'道追踪弹 · 横闪或满充',2.4,'danger');
        return 3.21;
      case 'grid':hurdle(i%2?'high':'low',!!(i%2),1.94);return 2.85;
      case 'overclock':refill(39);driftRing(x);return 2.73;
      case 'maglev':ramp(i?x:0,true);return 3.35;
      // 幽灵海域
      case 'fleet':
        projectile('skull',side*4.32,lock,1.89);
        projectile('skull',-side*4.32,lock,2.38);
        return 3.05;
      case 'mist':lightGate(x);return 2.73;
      case 'phantom54':
        if(!i)lightGate(x,1.94);else passage('moon',x,2.54);
        return 2.7;
      case 'curse':
        goldTarget(i%3?x:0,()=>{},2.71);
        return 1.27;
      case 'blackout':
        if(!e.lamp)goldTarget(i?x:0,()=>{
          if(!active()||e.lamp)return;
          e.lamp=true;illuminateRoad(6);gain(12);pop('灯塔重新点亮','#92fff0',.38);
        });
        return 2.04;
      case 'revive':
        mark('wisp',x,1.98,inside=>{
          if(inside){take('shield');illuminateRoad(3.6)}
        },{width:1.41});
        return 2.63;
      // 天空之城
      case 'thunder':lightning(lock,1.98);return 2.61;
      case 'eye54':
        if(i%2)gateFlight(lock,2.03);else lightning(lock,1.98);
        return 2.57;
      case 'twister':avoid('twister','龙卷风',lock,2.02,{height:4.2,width:1.5});return 2.59;
      case 'rainbow':actor('portal',x,d,{},false);return Infinity;
      case 'skybox':
        airbornePrize('parcel',i===1?x:0,2,()=>{if(active()){sound('loot');credit()}});
        return 2.24;
      case 'gravity':
        for(let j=0;j<4;j++)loot(j===2?'box':'gem',x*.58,d+j*2.47,4.71);
        return 2.81;
    }
  }

  function runEvent(dt){
    const s=road,e=s.event;
    if(e.started)e.t+=dt;
    else if(e.kind!=='trial'){
      e.t+=dt;e.started=e.t>=0;
    }
    if(e.won||e.t>=e.seconds||G.roadSeconds>=e.end){
      if(e.won)hint(e.name+' · 宝箱到手',1.58,'reward');
      else if(e.kind==='trial')hint('挑战结束 · 继续骑行',1.55);
      if(e.world&&e.started&&e.n>0)afterDisaster56();
      s.event=null;s.next=G.roadSeconds+.52;
      return;
    }
    if(!e.started)return;
    if(e.id==='chase'&&Math.round(G.v*3.6)>=51)winTrial(e,dt);
    if(e.id==='curse')taskCombo(e);
    if(e.t<e.next||e.won)return;
    const risk=e.kind==='danger'||e.id==='drones'||e.id==='pirates';
    if(risk){
      if(!battle54(s.phase)||baySupply||s.guard>0||s.overheat||G.frozen54||G.claw||
        protectedRoad()||G.slip||raidRecovering()||hazards.some(h=>h.live&&!h.passed&&h.elite))return;
      // 可拦截来弹也要给已在场的敌弹和跳跃动作让路。场景风沙和补给不占用攻击时隙。
      if(!['mist','blackout','blizzard','dust'].includes(e.id)){
        const d=clamp(G.v*2.21,12,43);
        if(!clearWay(d,false)||G.trick||hazards.some(h=>!h.roadRisk&&activeFoe54(h)))return;
      }
    }
    const remaining=Math.min(e.seconds-e.t,e.end-G.roadSeconds);
    const lead=e.id==='shoal'?0:e.kind==='trial'?1.93:risk?2.25:1.72;
    if(remaining<lead)return;
    s.volley='island:'+lap54()+':'+(++s.impact);
    const gap=eventPulse(e);
    e.next=e.t+gap*(G.surge54===2&&e.kind==='reward'?2:1);
  }

  // 拦截训练沿用真实弹体和击破回调。未打碎则飞离，不会扣血或施加异常。
  function pactDrill56(x){
    const style=G.map===1?'sting':G.map===3?'magma':G.map===5?'rocket':'';
    const key=style==='sting'?'stings':style==='magma'?'meteors':'rockets';
    if(!style||!needPact56(key)||fieldCount54(true)||raidRecovering()||G.frozen54||
       G.roadSeconds+2.8>=phaseEnds55()[road.phase])return;
    const height=style==='magma'?4.6:2.25;
    const h=actor('bolt53:'+style,x,clamp(G.v*2.65,22,41),{
      raid:true,bolt53:style,drill56:true,passed:true,cy:0,y:height,startY:height,
      duration:2.65,toX:lane(),track:0,cost54:1
    },false);
    h.hp=h.max=1;
    if(style==='rocket')refill(14);
    return true;
  }
  // 练习和补给不造成伤害，也不重复发放普通补给。成功通过仍计入原赛段委托。
  function lesson54(now){
    const s=road,first=s.phase===0,start=first?3.8:51.1;
    if(G.map===7&&!first||now<start||now<s.next||s.phaseSerial>=3||baySupply||protectedRoad())return;
    const i=s.phaseSerial,x=i===0?0:i===1?-2.55:2.55;
    if(!first||i===2)pactDrill56(x);
    if(first){
      switch(G.map){
        case 0:
          if(!i)breaker54(0,true);
          else if(!s.event)goldTarget(x,()=>refill(6));
          break;
        case 1:if(i===1)purify54(x);else hurdle('vine',false,2.2,true);break;
        case 2:if(i===1)iceWall54(x,true);else driftRing(x);break;
        case 3:if(!i)cooling(0);else if(i===1)coolingCrystal(x,28);break;
        case 4:if(i===1)seal54(x);else quicksand(lane(),true);break;
        case 5:if(i!==1)driftRing(x);break;
        case 6:lightGate(x);break;
        case 7:if(i===1)gateFlight(0);else passage('cloud',x,2.27,true);break;
      }
    }else{
      switch(G.map){
        case 0:
          for(let j=0;j<4;j++)loot('fish',x,16+j*2.24);
          if(i===2&&needPact56('surfKills'))breaker54(x,true);
          break;
        case 1:case 5:
          if(G.map===1&&!i&&needPact56('wash'))purify54(x);
          if(s.event?.id!=='maglev'&&!hazards.some(h=>h.live&&!h.passed&&h.kind==='ramp'&&h.d>3))ramp(x);
          break;
        case 2:iceWall54(x,true);break;
        case 3:if(s.event?.id!=='fountain')cooling(x);break;
        case 4:if(i!==1)seal54(x);break;
        case 6:
          if(i===1)lightGate(0);
          else{
            mark('anchor',x,2.2,inside=>{
              if(!inside||G.air>=2.44||G.dodge>.095){stat('dodged');refill(9)}
            },{width:1.61,y:1.35,offer:'dodged'});
            hint('练习 · 绕开'+laneName(x)+'道船锚',2.2,'info');
          }
          break;
      }
    }
    s.phaseSerial++;s.next=now+3.55;
  }
  // 休整后独占一段赛道，一次只给一个危险判定。奖品可放弃，安全道和落点在出招时确定。
  function islandSurge57(){
    const s=road,lock=lane(),exit=lock?0:(G.voyages+G.variant)%2?2.7:-2.7;
    const route=laneName(exit)+'道';
    s.volley='surge57:'+lap54();
    switch(G.map){
      case 0:
        breaker54(exit);
        goldTarget(lock,()=>refill(24),3.34);
        speak('穿'+route+'浪口 · 或跃浪射金靶',2.28,'danger');
        break;
      case 1:
        purify54(exit,2.32);
        hurdle('vine',false,2.32);
        speak('跳过毒藤 · '+route+'有绿幕',2.32,'danger');
        break;
      case 2:
        iceWall54(exit,false,lock);
        speak('冰隙移向'+route+' · 松刹穿过',2.55,'danger');
        break;
      case 3:
        cooling(exit,true,2.42);
        heatPatch(lock,2.42);
        speak('跳过熔岩或进'+route+'蓝幕清热',2.42,'danger');
        break;
      case 4:{
        // 打中金印即可解除本次封门。错过金印仍可直接通过青色门洞。
        const gate=mark('door',exit,2.6,(inside,m)=>{
          if(inside||m.open57){gain(6);stat('passes');points(145)}
          else hit54(m,'金印石门');
        },{risk:true,width:1.48,offer:'passes'});
        if(!gate)break;
        seal54(lock,()=>{
          if(!s.marks.includes(gate))return;
          gate.open57=true;gate.o.visible=false;gate.jump='';
          hint('石门已开 · 全道通行',1.2,'reward');
        });
        speak('射金印开门 · 或走'+route+'门洞',2.6,'danger');
        break;
      }
      case 5:
        mark('speed',exit,2.4,inside=>{
          if(inside&&G.boosting&&G.v*3.6>=pactSpeed57()){
            refill(36);stat('speedGates');points(240);pop('冲刺穿环 · 氮气 +36','#8cffee',.45);
          }
        });
        avoid('emp','电磁脉冲',lock,2.4,{width:1.24});
        speak('避开电磁圈 · 冲刺穿'+route+'青环',2.4,'danger');
        break;
      case 6:
        lightGate(exit,2.48);
        avoid('anchor','沉船巨锚',lock,2.48,{height:2.44,width:1.6,score:'dodged'});
        speak('避开船锚 · '+route+'点灯解咒',2.48,'danger');
        break;
      case 7:
        gateFlight(exit,2.52);
        lightning(lock,2.52);
        speak('横移避雷 · 可在'+route+'滑翔穿环',2.52,'danger');
        break;
    }
  }
  function beginPhase54(phase){
    const s=road;
    s.phase=phase;s.phaseSerial=0;s.guard=0;s.event=null;
    s.surgeDue57=phase===4&&raidDepth56()>=8;
    s.next=G.roadSeconds+(phase===5?5.21:.26);
    // 切换节奏时仅撤销本模块的进攻，保留已经给出的净化、照明和普通奖励。
    for(const m of s.marks)if(m.risk||m.id==='trial')m.o.visible=false;
    s.marks=s.marks.filter(m=>!m.risk&&m.id!=='trial');
    for(const h of s.actors)if(h.live&&h.roadRisk)h.live=false;
    for(const h of hazards)if(h.live&&h.shooter?.roadRisk)h.live=false;
    if(phase===6)s.hold=0;
  }
  function schedule(dt){
    const s=road,now=G.roadSeconds,phase=s.phase;
    if(phase<0||phase===6)return;
    if(s.training){flightGate54();return}
    if(phase===2)return;
    if(phase===0||phase===3)lesson54(now);
    // 一张牌仅在自己的时段内有效。错过了窗口就跳过，绝不顺延到精英或收尾段。
    while(s.slot<s.slots.length&&s.slots[s.slot].end<=now)s.slot++;
    const slot=s.slots[s.slot];
    const busy=baySupply||G.slip||G.claw||G.frozen54||s.overheat||protectedRoad();
    if(s.surgeDue57){
      // 不够完整预警时直接让出时段，绝不把机关推迟到灾害、精英或换景时刻。
      if(now>66.25)s.surgeDue57=false;
      else{
        if(busy||G.trick||G.flying||G.reefWave54?.pair55||hazards.some(activeFoe54)||
           !clearWay(clamp(G.v*2.55,12,46),true)||!clearWay(G.v*1.3,true))return;
        s.surgeDue57=false;
        islandSurge57();
        s.guard=Math.max(s.guard,69.28-now);
        G.nextWall=Math.max(G.nextWall,G.v*3.23);
        return;
      }
    }
    // 最后一段给拦截契约留出可击破的训练弹。避开危险事件和夹击，弹体即使漏掉也不扣心。
    if(G.map===5&&!busy&&!danger()&&!G.reefWave54?.pair55&&needPact56('rockets')&&
       now>=G.pact56.nextTarget&&pactDrill56(lane()))G.pact56.nextTarget=now+3.1;
    const elite=phase===5&&(!G.reefWave54.eliteSent||
      hazards.some(h=>h.live&&!h.passed&&h.elite));
    if(s.event){runEvent(dt);return}
    if(slot&&now>=slot.start){
      const e=slot.entry,risk=e.kind==='danger',trial=e.kind==='trial';
      const room=slot.end-now;
      if(room<(trial?7.1:risk?4.76:3.54))s.slot++;
      else{
        if(!busy&&!elite&&(!risk||!raidRecovering()&&s.guard<=0)){
          s.slot++;startEvent(slot);
        }
        return;
      }
    }
    if(!battle54(phase)||busy||elite||now<s.next||s.guard>0||raidRecovering())return;
    if(G.reefWave54?.stormUntil56>now||G.reefWave54?.pair55?.support)return;
    const until=Math.min((G.stage+1)*baseRules.stageSeconds,phaseEnds55()[phase],
      s.slots[s.slot]?.start??routeLength);
    if(until-now<3.07)return;
    const path=G.map*3+G.stage,d=clamp(G.v*2.3,15,43);
    const friendly=[4,6,10,16,18,20,21,23].includes(path);
    if(split(d)||rainbowH(d))return;
    if(!friendly&&(G.trick||hazards.some(activeFoe54)||
      !clearWay(d,[2,3,7,8,14,19].includes(path))))return;
    s.volley='island:'+lap54()+':'+(++s.impact);
    roadAction();s.serial++;
    const spacing=[4,5,10,11,13,16,17,20,23].includes(path)?3.44:4.21;
    s.next=now+spacing-(G.variant===1?.19:0);
  }
  function step(dt,dz){
    if(!onRoad()){if(road)reset();return}
    const s=road;
    if(!s||G.state!=='race')return;
    if(s.stage!==G.stage)changeStage();
    const phase=phase54();
    if(phase!==s.phase)beginPhase54(phase);
    s.guard=Math.max(0,s.guard-dt);s.hold=Math.max(0,s.hold-dt);
    // 自定义炸药的碰撞不经过普通桶的二次爆炸逻辑。
    for(const h of s.actors){
      if(!h.live||h.kind!=='powder53'||h.d>dz+1.46)continue;
      h.live=false;
      if(h.passed)continue;
      const contact=crossing({d:h.d-dz},h.d,1.46);
      if(contact&&abs(contact.x-h.x)<h.w+impactRules.riderRadius){
        if(contact.y<1.55)hit54({family:h.family54,cost:impactCost(h),x:h.x},'撞上炸药桶');
        else cleanJump(h);
      }
      if(G.state!=='race')return;
    }
    moveFields(dt,dz);
    if(G.state!=='race')return;
    rescue54();
    supportBarrel54();
    schedule(dt);
    weather(dt);
    observeActors();
  }
  // 在正常武器、伙伴和遗物都结算之后读取本帧命中，包括击破后已从场景移除的对象。
  function afterCombat(){
    if(!road||!onRoad()||road.stage!==G.stage)return;
    observeActors();
    resolve();
    if(!road||G.state!=='race')return;
    rescue54();
    if(road.event?.started&&road.event.id==='curse'&&!road.event.won)taskCombo(road.event);
  }
  function display(){
    const s=road;
    if(!s||!onRoad())return '';
    const e=s.event;
    let detail='',tone='info',meter='';
    if(G.map===3){
      meter='热量 '+Math.floor(s.heat)+'%'+(G.wash54>0?' · 快射 '+G.wash54.toFixed(1)+'s':'');
      if(s.overheat){detail='跳起降温 · '+s.overheat.toFixed(1)+'s 后 −1 ♥';tone='danger'}
      else if(s.heat>=s.config.warning){detail='高温 · 跳跃或进蓝幕';tone='danger'}
    }
    if(G.map===2){
      if(G.driftPower54>0)meter='增伤 '+G.driftPower54.toFixed(1)+'s';
      else if(s.brake>0)meter='冰刹 '+Math.floor(100*s.brake/s.config.brakeSeconds)+'%';
      else if(s.brakeLock>0)meter='刹车冷却 '+s.brakeLock.toFixed(1)+'s';
      if(s.skate>0)meter=s.skate>=1?'松刹车！':'漂移 '+Math.floor(s.skate*100)+'%';
      if(G.chill54>=1)meter+=(meter?' · ':'')+'寒气 '+Math.ceil(G.chill54);
    }
    if(G.map===5)meter=s.empFx?'EMP · 双倍火力':'EMP '+Math.floor(s.power)+'%';
    if(G.map===6&&G.lit)meter='照明 '+Math.ceil(G.lit)+'s';
    if(!detail&&e){
      tone=e.kind;
      if(e.kind==='trial'&&!e.started)detail=laneName(e.gate)+'道金环 · '+e.name;
      else if(e.won){detail='挑战成功';tone='reward'}
      else if(e.t<1.46)detail=e.hint;
      else{
        const seconds=Math.max(0,Math.ceil(Math.min(e.seconds-Math.max(0,e.t),e.end-G.roadSeconds)));
        let progress='';
        if(e.id==='penguin')progress=Math.ceil(e.gap||9)+'m';
        else if(e.goal)progress=Math.floor(e.done)+'/'+e.goal+(e.id==='chase'?'s':'');
        if(e.id==='chase')detail='时速 51+ '+progress;
        else if(e.id==='blackout'&&e.lamp)detail='已点灯';
        else detail=e.name+(progress?' '+progress:'')+' · '+seconds+'s';
      }
    }
    if(s.hold>0&&!s.overheat&&(!e||s.tone==='jump'||s.tone==='danger'&&e.kind!=='trial')){
      detail=s.hint;tone=s.tone;
    }
    if(!detail&&G.roadSeconds<15)detail=s.config.lesson;
    if(s.training){
      const ring=s.marks.find(m=>m.flight54);
      detail=ring?laneName(ring.x)+'道 '+ring.alt+'m · '+(G.air<ring.alt-.65?'W 上升':G.air>ring.alt+.65?'S 下降':'保持高度'):
        s.config.landing-G.roadSeconds<1.6?'自动着陆':'W 升 S 降 · 跳跃抬高';
      meter=G.air.toFixed(1)+'m · 穿环 '+s.ringHits+'/'+s.config.rings.length;
      tone='reward';
    }
    const heavy=s.marks.find(m=>m.cost>1);
    if(heavy){meter='重击 −2 ♥ · '+(heavy.seconds-heavy.age).toFixed(1)+'s';tone='danger'}
    if(G.poison54||G.curse54){
      const poison=G.poison54>0,rescue=s.marks.find(m=>m.rescue);
      meter=(poison?'中毒 ':'诅咒 ')+(poison?G.poison54:G.curse54).toFixed(1)+'s';
      if(rescue)detail=laneName(rescue.x)+'道'+(poison?'绿幕解毒':'灯标解咒');
      else if(!detail)detail=poison?'拾取蓝盾解毒':'寻找灯标';
      tone='danger';
    }
    if(G.frozen54>0){detail='冰冻 · 横闪解脱';tone='danger'}
    if(!detail&&!meter)return '';
    return '<div class="bc-course bc-'+tone+'">'+(detail?'<span>'+detail+'</span>':'')+
      (meter?'<b>'+meter+'</b>':'')+'</div>';
  }
  return {reset,step,ride,danger,display,afterCombat,sky:skyTrial54,
    // 布景只读这三个标量，不遍历在途机关。
    heat:()=>road?.heat||0,emp:()=>road?.empFx||0,storm:()=>road?.disaster||0,
    value:key=>road?.stats[key]||0,
    chances:key=>road?.chances[key]||0,
    extraTarget:()=>goldTarget(0,()=>gain(4))};
})();
function resetHazards53(){routeHazards53.reset()}
function hazardStep53(dt,dz){routeHazards53.step(dt,dz)}
function hazardRide53(dt){routeHazards53.ride(dt)}
function skyRide54(dt,throttle){return routeHazards53.sky(dt,throttle)}
function eventDanger53(){return routeHazards53.danger()}
