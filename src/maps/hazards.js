// 远征赛道只在普通赛段运行。沿用场景的材质、几何缓存和战斗对象池。
// 每圈只保留本地图用过的路标。切入首领、隐藏航线、车库时统一释放。
const routeHazards53=(()=>{
  let road=null;
  const lane=()=>clamp(Math.round(G.x/2.8),-1,1)*2.8;
  const laneName=x=>x<-.9?'左':x>.9?'右':'中';
  const onRoad=()=>endless&&!G.secret&&G.stage<3&&G.state!=='home';
  const refill=n=>{G.nitro=Math.min(G.maxNitro,G.nitro+n)};
  const stat=(key,n=1)=>{road.stats[key]=(road.stats[key]||0)+n};
  const offer=key=>{road.chances[key]=(road.chances[key]||0)+1};
  const crabEntries=CONFIG.monsters.flatMap((m,i)=>m.id==='crab'||m.id==='goldCrab'?[i]:[]);
  const crabKills=()=>crabEntries.reduce((total,i)=>total+G.tourLog.kills[i],0);
  const safeKinds=['ramp','portal','bird'];
  const protectedRoad=()=>G.saved||G.lockedLane||split(0)||rainbowH(0)>.1;
  function reset(){
    G.lit=G.fogPulse=G.stormPulse=0;
    if(road){
      road.layer.removeFromParent();
      road.layer.traverse(o=>{if(o.isInstancedMesh)o.dispose()});
      for(const h of road.props)retire(h);
      for(const h of road.actors)if(h.live)h.live=false;
      road=null;
    }
    if(!onRoad()){endRoadContracts53();return}
    // 一圈洗一次牌。公平组在 reset 时单独用事件种子，不受碰撞或开火次数影响。
    const deck=tourShuffle53(CONFIG.events[G.map],'events');
    const windows=[9,29,47,68,92].map(at=>at+Math.floor(tourRandom53('events')*2));
    road={layer:group(actors),models:new Map(),marks:[],props:[],actors:[],watch:[],
      deck,windows,slot:0,event:null,stage:-1,serial:0,next:0,stats:{},guard:0,
      heat:0,overheat:0,skate:0,slide:0,light:0,
      power:0,shallow:0,gravity:false,airborne:false,
      hint:'',tone:'',hold:0,airHits:G.hits,seen:new WeakSet()};
    changeStage();
  }
  function changeStage(){
    const s=road;
    for(const m of s.marks)m.o.visible=false;
    s.marks.length=0;
    s.stage=G.stage;s.serial=0;s.next=G.roadSeconds+(G.map===0&&G.stage===0?4.5:1.75);
    s.stats={};s.chances={};s.seen=new WeakSet();s.airborne=G.air>.1;
    s.lastFlips=G.flips;s.lastWounds=G.wounds;s.crabBase=crabKills();s.reserved=false;
    s.airHits=G.hits;s.hold=0;s.guard=0;s.overheat=0;
    s.skate=0;s.slide=0;s.shallow=0;s.gravity=false;
    s.event=null;
    for(const p of s.props)retire(p);
    s.props.length=0;
    s.watch.length=0;
    for(const h of s.actors)if(h.live)h.live=false;
    s.actors.length=0;
    G.lit=s.light=G.fogPulse=G.stormPulse=0;
  }
  function danger(){
    if(!road||!onRoad())return false;
    return !!(road.guard>0||road.overheat>0||road.event?.kind==='danger'||road.event?.kind==='trial'||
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
    if(raidRecovering()||protectedRoad()||G.claw||G.slip||baySupply||split(d)||rainbowH(d))return false;
    const gap=Math.max(5,G.v*(wide?1.25:.78));
    return !hazards.some(h=>h.live&&!h.passed&&h.d>0&&
      (h.elite||abs(h.d-d)<gap&&(wide||!safeKinds.includes(h.kind))));
  }
  function actor(kind,x,d,extra={},risk=true){
    const h=spawn(kind,x,d,{...extra,roadRisk:risk});
    road.actors.push(h);
    return h;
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
    const d=Math.max(18,G.v*seconds);
    const h=actor('bolt53:'+style,x,d,{raid:true,bolt53:style,roadBolt:style,cy:0,
      y:startY,startY,toX,duration:seconds,track:style==='rocket'?.42:0});
    h.hp=h.max=h.hp*(1+.05*G.rank);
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
    if(id==='trial'||id==='glide'||id==='speed'){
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
    const o=roadModel(id),d=clamp(G.v*seconds,12,46);
    const m={id,o,x,d,pass,y:0,age:0,seconds,width:1.29,risk:false,...options};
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
      if(m.id==='wisp'||m.id==='fruit'||m.id==='banana')o.rotation.y=.46*sin(m.age*3);
      const drop=m.id==='icicle'||m.id==='bolt'?Math.min(6,left*5.4):0;
      const lift=m.id==='spikes'||m.id==='ridge'?-Math.min(.9,left*.72):0;
      positionAt(o,m.x,m.d,m.y+lift);
      if(o.userData.fall)o.userData.fall.position.y=drop;
      if(!m.called&&left<=.66&&m.jump){
        m.called=true;hint(m.jump,.72,m.risk?'danger':'jump');sound('tick');
      }
      if(left>0)continue;
      o.visible=false;s.marks.splice(i,1);
      // 锁道、强制起跳或同一落点的其他威胁会取消这一击，不扣心、不叠伤。
      const blocked=m.risk&&(protectedRoad()||G.claw||G.slip||raidRecovering()||
        hazards.some(h=>h.live&&!h.passed&&abs(h.d)<Math.max(2.8,G.v*.4)&&
          (['gap','ramp','portal','sign','wave'].includes(h.kind)||abs(h.x-G.x)<h.w+.55)));
      if(!blocked){
        if(m.offer)offer(m.offer);
        m.pass(abs(G.x-m.x)<=m.width,m);
      }
      if(G.state!=='race')return;
    }
    for(let i=s.actors.length-1;i>=0;i--)if(!s.actors[i].live)s.actors.splice(i,1);
  }
  function avoid(id,label,x=lane(),seconds=2.1,options={}){
    const {height=1.31,width=1.28,score,follow}=options;
    const m=mark(id,x,seconds,inside=>{
      if(!inside||G.air>=height||G.dodge||G.super||G.inv){
        if(score)stat(score);
        if(!G.super)points(65);
      }else if(id==='emp'){
        if(!G.ifr){G.nitroLock=Math.max(G.nitroLock,1.48);hurt(0,'电磁干扰')}
      }else if(id==='twister'){
        if(hurt(0,'卷入旋风'))G.slip=.76;
      }else hurt(1,label);
    },{risk:true,width,follow,offer:score,y:id==='anchor'?1.35:0});
    return m;
  }
  function hurdle(id,high=false,seconds=2.2){
    const name={vine:'带刺藤墙',snow:'雪崩',low:'低位激光',high:'上层激光'}[id];
    mark(id,0,seconds,()=>{
      const cleared=high?G.air<.38:G.air>=1.04;
      if(cleared){stat('hurdles');gain(4);points(110)}
      else hurt(1,name);
    },{risk:true,jump:high?'贴地穿过！':'现在起跳！'});
    hint(name+(high?' · 贴地':' · 准备跳'),seconds,'danger');
  }
  function passage(id,x,seconds=2.36){
    const door=id==='door',drift=id==='moon'||door;
    const side=x<0?-1:1;
    const end=drift?side*2.32:x;
    const names={floe:'浮冰',plank:'木桥',moon:'真桥',cloud:'云台',door:'石门'};
    const name=names[id];
    mark(id,x,seconds,inside=>{
      if(inside||(!door&&G.air>.51)){
        stat('passes');gain(5);points(140);if(id==='moon')illuminateRoad(3.6);
      }else hurt(1,door?'石门夹击':name+'踏空');
    },{risk:true,width:1.41,offer:'passes',follow:drift?t=>mix(0,end,ease(t/.58)):null,
      jump:door?'穿过青色石门':'踏上青板或起跳'});
    hint(laneName(end)+'道'+name+(door?' · 穿门':' · 可跳'),seconds,'danger');
  }
  function illuminateRoad(seconds){
    road.light=Math.max(road.light,seconds);G.lit=road.light;
    G.fogPulse=0;
  }
  function lightGate(x,seconds=2.17,moving=false){
    mark('beacon',x,seconds,inside=>{
      if(!inside)return;
      illuminateRoad(4.65);stat('beacons');gain(7);
      burst(G.x,.25,-1,3.3,0x74ffdb);pop('灯塔照明 · 幽灵显形','#84ffea',.41);
    },{width:1.56,offer:'beacons',follow:moving?t=>mix(-x,x,ease(t/.68)):null});
    hint('穿过'+laneName(x)+'道青灯驱雾',seconds,'reward');
  }
  function coolDown(full,water=true){
    road.heat=full?0:Math.max(0,road.heat-50);
    road.overheat=0;if(water)stat('chilled');
    refill(full?46:18);gain(5);
    burst(G.x,.14,-1,2.9,0x49ecff);pop(full?'热量归零':'冷却 −50','#93f8ff',.4);
  }
  function cooling(x,full=false,seconds=2){
    mark('cool',x,seconds,inside=>{if(inside)coolDown(full)},{width:1.47,offer:'chilled'});
    hint(laneName(x)+'道蓝水幕 · 降温',seconds,'reward');
  }
  function coolingCrystal(x,d){
    // 用实体冰晶作为可射击的冷却点。它没有攻击动作，也不计入拦截和穿水幕的次数。
    const h=actor('bolt53:ice',x,d,{kind:'coolant53',passed:true,y:2.57,cy:0,w:.86},false);
    h.o.rotation.x=PI/2;h.o.scale.set(1.81,1.81,1.24);
    watch(h,()=>coolDown(false,false));
  }
  function heatPatch(x,seconds=2.08){
    mark('heat',x,seconds,inside=>{
      if(inside&&G.air<.53&&!G.dodge&&!G.super&&!G.inv){
        road.heat=Math.min(100,road.heat+32);hint('踩到熔岩 · 热量 +32',1.4,'danger');
      }
    },{risk:true});
  }
  function quicksand(x){
    mark('sink',x,2.12,inside=>{
      if(inside&&G.air<.22&&!G.dodge&&!G.inv&&!G.super){
        road.shallow=1.68;hint('流沙 · 跳跃脱困',1.68,'danger');
      }else stat('clearSand');
    },{risk:true,width:1.5,offer:'clearSand'});
    hint('沙涡 · 横移或跳跃',2.1,'danger');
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

  // 骑行修正发生在 moveRider 限位之后。横风和冰面不改闪避轨迹、分叉选道与救援。
  function ride(dt){
    const s=road;
    if(!s||!onRoad()||s.stage!==G.stage)return;
    const e=s.event,id=e?.started?e.id:'',ground=G.air<.07&&!G.saved;
    const free=!G.dodge&&!G.saved&&!G.claw&&!G.super&&!G.lockedLane&&!split(0);
    let wind=0;
    if(id==='blizzard')wind=sin(sim*2.64)*2.18;
    if(id==='dust'){
      wind=sin(sim*2.12)*(ground?.56:2.27);
      if(!ground&&!G.super)G.v=approach(G.v,6.04,1.8,dt);
    }
    if(G.map===7&&G.stage===0)wind+=1.48*sin(G.roadSeconds*1.33);
    if(G.variant===1&&G.cycle>=3)wind+=.65*sin(sim*1.94);
    if(G.map===2){
      // 刹车并转弯蓄力，松开刹车时把漂移能量换成顺风与氮气。
      const brake=keys.has('KeyS')||keys.has('ArrowDown')||G.throttle<-.42;
      const turn=abs(G.steer)>.32||['KeyA','KeyD','ArrowLeft','ArrowRight'].some(k=>keys.has(k));
      s.slide=approach(s.slide,free&&ground?G.dx:0,ground?3.27:12,dt);
      if(ground&&free)wind+=clamp((s.slide-G.dx)*.59,-2.72,2.72);
      if(brake&&turn&&ground&&free&&!G.boosting){
        s.skate=Math.min(1,s.skate+dt*1.46);
        G.skid=.19;
      }else if(!brake){
        if(s.skate>=1&&free){
          stat('drifts');G.tailwind=Math.max(G.tailwind,1.68);refill(26);
          gain(8);points(160);sound('wing');pop('漂移加速 · 氮气 +26','#82faff',.4);
        }
        s.skate=0;
      }else if(!free||!ground)s.skate=0;
    }
    if(free&&wind&&!baySupply){
      const limit=widthAt(0)-.69;
      G.x=clamp(G.x+wind*dt,-limit,limit);
    }
    if(G.map===3){
      const hot=ground&&(abs(G.x)>widthAt(0)-1.64||id==='magma'&&abs(G.x)>1.34);
      let warming=hot?15:ground?2.66:-5;
      if(id==='magma')warming=abs(G.x)<1.34?-18:hot?24:-4;
      if(G.super||G.inv)warming=-16;
      s.heat=clamp(s.heat+warming*dt,0,100);
      if(s.heat>=100&&!s.overheat){
        s.overheat=2.55;warn('过热预警 · 跳起散热或进蓝水幕',2.2,true,'fire');
      }
      if(s.overheat){
        if(s.heat<97)s.overheat=0;
        else if((s.overheat-=dt)<=0){
          s.overheat=0;s.heat=38;s.stats.temperate=0;
          if(!raidRecovering()&&!protectedRoad())hurt(1,'岩浆过热');
        }
      }else stat('temperate',dt);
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
      if(Math.round(G.v*3.6)>=47)stat('fast',dt);
      s.power=clamp(s.power+drive*dt*(id==='overclock'?41:22),0,100);
      if(s.power>=100){
        s.power=0;gain(14);G.overdrive=Math.max(G.overdrive,2.6);pop('速度满充 · 双倍火力','#eaff60',.36);
      }
      if(id==='overclock'){
        G.wait=Math.max(0,G.wait-dt*(.52+drive*.42));
        G.charge=Math.min(1,G.charge+(G.charging?dt*drive*.88:0));
      }
    }
    if(G.map===7){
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
    if(G.flips>s.lastFlips)stat('series');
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
    if(G.cycle>=3){
      const gust=.5+.5*sin(G.roadSeconds*.71);
      if(G.variant===1)storm=Math.max(storm,.3+.32*gust);
      if(G.variant===2&&!G.lit)fog=Math.max(fog,.19+.21*gust);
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
        s.seen.add(h);offer('rockets');watch(h,()=>stat('rockets'));
      }
      if(G.map===1&&h.bolt53==='sting'||G.map===3&&h.bolt53==='magma'){
        s.seen.add(h);offer('intercepts');watch(h,()=>{stat('intercepts');refill(7)});
      }
      if(G.map===0&&(h.kind==='crab'||h.kind==='goldCrab')){
        s.seen.add(h);offer('crabs');
      }
      if(h.kind==='portal'||h.kind==='ramp'){s.seen.add(h);offer('series');offer('flips')}
    }
  }
  function visitor(id,x,d,options={}){
    const h=monster(id,x,d,{roadRisk:true,...options});
    road.actors.push(h);
    return h;
  }
  // 引爆专用炸药桶，只有这一轮爆风实际击败的怪物才进入委托。
  // 使用原桶的回收池，单独的碰撞类型避免武器模块再执行一次普通桶爆炸。
  function powder(x,d){
    offer('blasted');
    const h=actor('barrel',x,d,{kind:'powder53',cy:.86,w:.85});
    h.o.scale.setScalar(1.18);
    watch(h,can=>{
      const origin=new V(deltaX(can.d)+can.x,levelY(can.d)+.86,-can.d);
      burst(origin.x,origin.y,origin.z,8.6,0xffb844);sound('boom');
      let kills=0;
      for(const q of shootables()){
        if(q.type!=='object'||!q.ref.monsterId||!q.ref.live||q.p.distanceTo(origin)>8.6)continue;
        damage(q,17,'powder');
        if(!q.ref.live&&q.ref.hp<=0)kills++;
      }
      if(kills){stat('blasted',kills);pop('机关爆破 ×'+kills,'#ffea89',.38)}
      if(can.d<3.51&&abs(can.x-G.x)<2.7)hurt(1,'近距离爆破');
    });
    const side=x>0?-1:1;
    visitor('scorpion',x+side*2.3,d+3.85,{dv:.6});
    hint('远射红桶 · 爆破毒蝎',2.46,'trial');
  }
  function driftRing(x){
    mark('speed',x,2.36,inside=>{
      if(!inside)return;
      refill(18);gain(4);
      if(G.v>=13){points(240);stat('speedGates');G.tailwind=Math.max(G.tailwind,1.42)}
    });
    hint('时速 47+ 穿青环',2.14,'reward');
  }
  function gateFlight(x,seconds=2.3){
    mark('glide',x,seconds,inside=>{
      if(!inside||!G.gliding)return;
      G.vy=Math.max(G.vy,2.91);gain(8);points(160);refill(11);
      burst(G.x,G.air,-.48,2.5,0x8afaff);pop('上升气流','#bffffd',.41);
    },{width:1.67,y:1.4});
    hint('跳起再按一次 · 滑翔穿环',seconds,'reward');
  }
  function rollingRock(x){
    avoid('boulder','滚石',x,2.31,{height:1.94,follow:t=>mix(-x,x,ease(t/.64))});
    hint('滚石滑向'+laneName(x)+'道',2.24,'danger');
  }
  function roadAction(){
    const s=road,n=s.serial,side=n%2?-1:1,x=side*2.66,d=clamp(G.v*2.5,23,43);
    const path=G.map*3+G.stage;
    // 首尾留出起步和切段空间。优先放置能完成本路段委托的目标。
    switch(path){
      case 0: // 阳光海岸
        if(n%2===0&&!(s.stats.crabs>=3)){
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
        if(n%3===0)actor('slap',lane(),d,{countdown:2.17});
        else actor(n%3===1?'wave':'gap',0,d);
        goldTarget(-x,()=>refill(12),3.18);
        hint(['触手拍击 · 换道','巨浪 · 起跳','断桥 · 再按跳跃滑翔'][n%3],2.17,'danger');
        break;
      case 3: // 丛林小径
        if(n%2)rollingRock(x);else hurdle('vine');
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
        passage('floe',n%3?x:0);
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
        else powder(x,d);
        break;
      case 14: // 法老遗迹
        if(n%3===2)rollingRock(x);else passage('door',x);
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
  function startEvent(){
    const s=road,entry=s.deck[s.slot++];
    s.reserved=false;
    const e=s.event={...entry,side:pick([-1,1]),t:0,next:0,n:0,started:false,
      done:0,goal:trialGoals[entry.id],won:false,combo:G.combo,wounds:G.wounds};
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
    const i=e.n++,side=e.side*(i%2?-1:1),x=side*2.63,d=clamp(G.v*2.28,21,41);
    const lock=lane(),active=()=>isActive(e),credit=()=>winTrial(e);
    switch(e.id){
      // 阳光海湾
      case 'surf':
        actor('wave',0,d+2,{dv:2.4});
        for(let j=-1;j<=1;j++)loot('fish',j*1.59,d-2,3.02);
        return 2.58;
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
      case 'swarm':
        projectile('sting',x,lock,1.72);projectile('sting',x+.27,lock,2.27);
        return 2.96;
      case 'fruit':
        airbornePrize('fruit',i?x:0,2.09,()=>{take('heart');refill(20)});
        return 2.68;
      // 极地冰原
      case 'avalanche':hurdle('snow');return 2.73;
      case 'fissure':passage('floe',x);return 2.94;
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
      case 'fountain':cooling(i?x:0,true,2.11);return 2.72;
      case 'chase':startChase(e);return Infinity;
      // 黄金沙漠
      case 'dust':
        for(let j=0;j<3;j++)loot('coin',x*.48,d+j*2.2,.84);
        return 1.64;
      case 'sink':quicksand(lock);return 2.62;
      case 'ruins':goldTarget(i===1?0:x,credit,2.75);return 1.72;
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
        watch(visitor('patrolDrone',x,Math.max(28,d)),credit);
        return 2.02;
      case 'grid':hurdle(i%2?'high':'low',!!(i%2),1.94);return 2.85;
      case 'overclock':refill(39);driftRing(x);return 2.73;
      case 'maglev':ramp(i?x:0,true);return 3.35;
      // 幽灵海域
      case 'fleet':
        projectile('skull',side*4.32,lock,1.89);
        projectile('skull',-side*4.32,lock,2.38);
        return 3.05;
      case 'mist':lightGate(x);return 2.73;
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
    if(e.kind==='trial'&&!e.started)return;
    e.t+=dt;
    if(e.t<0)return;
    e.started=true;
    if(e.won||e.t>=e.seconds){
      if(e.won)hint(e.name+' · 宝箱到手',1.58,'reward');
      else if(e.kind==='trial')hint('挑战结束 · 继续骑行',1.55);
      s.event=null;s.next=G.roadSeconds+.52;
      return;
    }
    if(e.id==='chase'&&Math.round(G.v*3.6)>=51)winTrial(e,dt);
    if(e.id==='curse')taskCombo(e);
    if(e.t<e.next||e.won)return;
    const risk=e.kind==='danger'||['drones','pirates'].includes(e.id);
    if(risk&&(G.saved||G.slip||G.lockedLane||raidRecovering()))return;
    // 最后一轮留够接取或拦截的时间，事件结束后不再丢出新一批目标。
    const lead=e.kind==='trial'?1.93:e.id==='shoal'?0:1.72;
    if(e.t>e.seconds-lead)return;
    e.next=e.t+eventPulse(e);
  }
  function schedule(dt){
    const s=road,now=G.roadSeconds;
    const left=(G.stage+1)*baseRules.stageSeconds-now;
    const due=s.windows[s.slot],entry=s.deck[s.slot];
    if(s.event){runEvent(dt);return}
    if(entry&&now>=due){
      const trial=entry.kind==='trial',risk=entry.kind==='danger';
      const room=left>entry.seconds+(trial?2.14:1.11);
      const busy=baySupply||G.slip||G.claw||s.overheat||protectedRoad()||
        hazards.some(h=>h.live&&!h.passed&&h.elite);
      if(room&&!busy&&(!risk||!raidRecovering()&&G.elapsed>=G.eventDue&&s.guard<=0)){
        startEvent();return;
      }
      // 若精英或分叉一直占道，保留这张事件牌到下段，不挤进结尾。
      if(room&&now-due<3.4)return;
    }
    if(now<s.next||left<3.22||now>routeLength-raids.bossBuffer)return;
    if(entry&&now<due&&due-now<2.81)return;
    const path=G.map*3+G.stage;
    const friendly=[4,6,10,16,18,20,21,23].includes(path);
    const d=clamp(G.v*2.3,20,43);
    const blocked=protectedRoad()||G.slip||G.claw||baySupply||split(d)||rainbowH(d)||
      hazards.some(h=>h.live&&!h.passed&&h.elite);
    if(blocked||(!friendly&&raidRecovering()))return;
    const wide=[2,3,7,8,14,19].includes(path);
    // 先尝试空档。若始终遇到常规路障，仅在不冲突的地段安排会扣血的实体。
    if(!clearWay(d,wide)){
      // 若常规路障连续占道，给下一次主题机关留一个空档。保留已经在场的普通障碍。
      if(!s.reserved&&!friendly&&now-s.next>.72){
        s.reserved=true;
        G.nextWall=Math.max(G.nextWall,G.v*1.75);
        s.guard=Math.max(s.guard,.88);
      }
      if(!friendly&&now-s.next<1.42)return;
      if([0,1,2,5,11,13,15,17,22].includes(path)&&!clearWay(d,false))return;
    }
    roadAction();
    s.reserved=false;s.serial++;
    const spacing=[4,5,10,11,13,16,17,20,23].includes(path)?3.44:4.21;
    s.next=now+spacing-(G.variant===1?.19:0);
  }
  function step(dt,dz){
    if(!onRoad()){if(road)reset();return}
    const s=road;
    if(!s||G.state!=='race')return;
    if(s.stage!==G.stage)changeStage();
    s.guard=Math.max(0,s.guard-dt);s.hold=Math.max(0,s.hold-dt);
    // 自定义炸药的碰撞不经过普通桶的二次爆炸逻辑。
    for(const h of s.actors){
      if(!h.live||h.kind!=='powder53'||h.d>dz+1.46)continue;
      h.live=false;
      if(abs(G.x-h.x)<1.08&&G.air<1.55&&!raidRecovering())hurt(1,'撞上炸药桶');
      if(G.state!=='race')return;
    }
    moveFields(dt,dz);
    if(G.state!=='race')return;
    schedule(dt);
    weather(dt);
    observeActors();
  }
  // 在正常武器、伙伴和遗物都结算之后读取本帧命中，包括击破后已从场景移除的对象。
  function afterCombat(){
    if(!road||!onRoad()||road.stage!==G.stage)return;
    observeActors();
    resolve();
    if(road.event?.started&&road.event.id==='curse'&&!road.event.won)taskCombo(road.event);
  }
  function display(){
    const s=road;
    if(!s||!onRoad())return '';
    const e=s.event;
    let detail='',tone='info',meter='';
    if(G.map===3){
      meter='热量 '+Math.floor(s.heat)+'%';
      if(s.overheat){detail='跳起散热 '+s.overheat.toFixed(1)+'s';tone='danger'}
    }
    if(G.map===2&&s.skate>0)meter=s.skate>=1?'松刹车！':'漂移 '+Math.floor(s.skate*100)+'%';
    if(G.map===5)meter='充能 '+Math.floor(s.power)+'%';
    if(G.map===6&&G.lit)meter='照明 '+Math.ceil(G.lit)+'s';
    if(!detail&&e){
      tone=e.kind;
      if(e.kind==='trial'&&!e.started)detail=laneName(e.gate)+'道金环 · '+e.name;
      else if(e.won){detail='挑战成功';tone='reward'}
      else if(e.t<1.46)detail=e.hint;
      else{
        const seconds=Math.ceil(e.seconds-Math.max(0,e.t));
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
    if(!detail&&!meter)return '';
    return '<div class="bc-course bc-'+tone+'">'+(detail?'<span>'+detail+'</span>':'')+
      (meter?'<b>'+meter+'</b>':'')+'</div>';
  }
  return {reset,step,ride,danger,display,afterCombat,
    value:key=>road?.stats[key]||0,
    chances:key=>road?.chances[key]||0,
    extraTarget:()=>goldTarget(0,()=>gain(4))};
})();
function resetHazards53(){routeHazards53.reset()}
function hazardStep53(dt,dz){routeHazards53.step(dt,dz)}
function hazardRide53(dt){routeHazards53.ride(dt)}
function eventDanger53(){return routeHazards53.danger()}
