// 普通伤害与技能触发分开。只有主弹进入 primaryConnected，次级伤害不会递归触发。
const foeID=q=>q.ref||q.part||B;
const pilot=()=>new V(G.x,G.air+1.54,-.8);
const petGun=()=>duck.position.clone().add(new V(.23,1.04,-.38));
function triggerReady(id,fromGun57=false){
  if(!evolved(id)||R.next[id]>sim)return false;
  if(fromGun57&&!legendKit56.claimProc57())return false;
  R.next[id]=sim+recipeMap.get(id).cooldownS;
  return true;
}
function singleBossArea(choices){
  const parts=choices.filter(q=>q.type==='boss').sort((a,b)=>Number(!!b.part)-Number(!!a.part));
  return choices.filter(q=>q.type!=='boss').concat(parts.slice(0,combatRules.maxSingleBossPartsPerArea));
}
function enemyOrder(q){
  if(q.ref?.kind==='ball'||q.ref?.bolt53)return 0;
  if(q.type==='object')return q.ref.d<7?1:2;
  if(q.part)return 3;
  return 4;
}
function lockList(){
  const origin=pilot();
  return shootables().filter(q=>q.p.distanceTo(origin)<=combatRules.homingRangeM&&q.p.z<-.36)
    .sort((a,b)=>enemyOrder(a)-enemyOrder(b)||b.p.z-a.p.z);
}
function allowEvolvedHit(q){
  const key=foeID(q);
  const list=(R.damageLog.get(key)||[]).filter(t=>sim-t<1);
  if(list.length>=combatRules.maxEvolutionHitsPerTargetPerSecond)return false;
  list.push(sim);R.damageLog.set(key,list);return true;
}
function strike(q,pct,special=false,awake54=''){
  if(!q||!alive(q)||G.state!=='race'||(special&&!allowEvolvedHit(q)))return;
  damage(q,pct/100,awake54?'awaken54':special?'evolution':'skill');
}
function chainBeam(from,to,style='bolt',width=.61){
  if(from.z<view.position.z-.02&&to.z<view.position.z-.02)tracer(project(from),project(to),style,width);
}
function areaAt(center,radius,pct,color,special=false,filter=null){
  burst(center.x,center.y,center.z,radius,color);
  const group=singleBossArea(shootables().filter(q=>q.p.distanceTo(center)<=radius+q.r*.47));
  for(const q of group)if(!filter||filter(q))strike(q,pct,special);
}
function forwardPulse(distance,pct,color,special){
  const p=pilot();
  burst(p.x,.14,p.z,distance,color);
  for(const q of singleBossArea(shootables().filter(o=>o.p.z<0&&o.p.distanceTo(p)<distance+o.r))){
    chainBeam(p,q.p,'ice');strike(q,pct,special);
  }
}
function bounceHit(main,side=false){
  const anchor=main.p,rule=params('bank');
  const other=shootables().filter(q=>foeID(q)!==foeID(main)&&q.p.distanceTo(anchor)<=rule.radius)
    .sort((a,b)=>a.p.distanceTo(anchor)-b.p.distanceTo(anchor))[0];
  const p=other?.p||anchor,link=other||main;
  if(other)chainBeam(anchor,p,'gold',.83);
  else burst(anchor.x,anchor.y,anchor.z,.72,0xffce39);
  if(side){
    const cfg=params('shoal_burst');
    strike(link,amount('split')*(other?cfg.bounce:cfg.solo)/100,true);return;
  }
  strike(link,amount('bank')*(other?1:rule.solo));
  if(!triggerReady('arc',true))return;
  const arc=params('arc'),d=p.clone().sub(anchor),denom=Math.max(.0001,d.lengthSq());
  chainBeam(anchor,p,'bolt',1.29);
  const hit=shootables().filter(q=>{
    const nearest=anchor.clone().addScaledVector(d,clamp(q.p.clone().sub(anchor).dot(d)/denom,0,1));
    return q.p.distanceTo(nearest)<q.r+arc.width;
  });
  for(const q of singleBossArea(hit))strike(q,arc.power,true);
  awakeKit54.event('arc',p);
}
// 只在施加冰冻时换算一次，已生效的剩余时间与玩家自身的冰冻不参与倍率。
function freezeTime58(seconds){
  return endless&&!weekly56&&mod58('cold')?seconds*CONFIG.power.mods58.cold.duration:seconds;
}
function chill(q){
  if(!ability('frost'))return;
  const target=foeID(q);
  target.chillUntil=sim+freezeTime58(params('frost').duration);
  if(q.ref)target.speedRatio=1-amount('frost')/100;
}
function chilled(o){return o.chillUntil>sim}
function speedRatio(o){return endless&&chilled(o)?o.speedRatio||1:1}
function discharge(main){
  const p=params('spark');
  const nearby=shootables().filter(q=>q.p.distanceTo(main.p)<=p.radius).sort((a,b)=>a.p.distanceTo(main.p)-b.p.distanceTo(main.p));
  const line=singleBossArea(nearby).slice(0,p.targets);
  let freeze=chilled(foeID(main))?main.p:null,at=main.p;
  for(const q of line){
    if(chilled(foeID(q)))freeze=freeze||q.p;
    chainBeam(at,q.p,'bolt',1.22);strike(q,amount('spark'));at=q.p;
  }
  burst(at.x,at.y,at.z,1.3,0xffdf45);note(740,153,.172,.022,'triangle');
  if(freeze&&triggerReady('thunder',true)){
    const p=params('thunder');areaAt(freeze,p.radius,p.power,0x7affff,true);
    sparkMark(freeze,0x98fbff,1.58);
    awakeKit54.event('thunder',freeze);
  }
}
function riderArcs(main){
  // 双眼与各触手共用一个首领名额，电弧不折返起始目标。
  const key=q=>q.type==='boss'?B:q.ref,used=new Set([key(main)]);
  const radius=params('spark').radius;
  const nearby=shootables().filter(q=>q.p.distanceTo(main.p)<=radius)
    .sort((a,b)=>a.p.distanceTo(main.p)-b.p.distanceTo(main.p));
  for(const q of nearby){
    if(used.has(key(q))||!alive(q))continue;
    if(used.size===1&&!legendKit56.claimProc57())return;
    used.add(key(q));
    chainBeam(main.p,q.p,'bolt',1.22);strike(q,100);
    if(used.size===3||G.state!=='race')break;
  }
}
function primaryConnected(main){
  G.hits++;relicVolley53(main);
  if(G.state!=='race')return;
  if(isRider(3)&&G.hits%6===0&&legendKit56.canProc57())riderArcs(main);
  if(!endless||G.state!=='race')return;
  // 先记真实命中与各技能的触发进度，只在技能即将释放时申请共享额度。
  if(ability('shoal')&&++R.shoalHits%params('shoal').virtual===0)fishCredit(true);
  if(ability('bank')&&legendKit56.claimProc57())bounceHit(main);
  if(ability('spark')&&++R.sparkHits%params('spark').every===0&&legendKit56.claimProc57())discharge(main);
  if(ability('eddy')&&++R.eddyHits%params('eddy').every===0&&legendKit56.claimProc57()){
    R.vortices.push({p:main.p.clone(),end:sim+params('eddy').duration,boss:main.type==='boss',radius:amount('eddy')});
  }
  if(ability('fuse')&&!(R.next.fuse>sim)&&legendKit56.claimProc57()){
    const p=params('fuse');R.next.fuse=sim+p.cd;
    areaAt(main.p,p.radius,amount('fuse'),0xff9851);
  }
}
function extraShots(origin,shot){
  if(G.state!=='race')return;
  if(isRider(5)){
    for(const c of R.phantoms){
      if(!c.rider||!c.remaining||c.until<=sim)continue;
      if(!legendKit56.claimProc57())break;
      c.remaining--;c.until=Math.min(c.until,sim+.25);
      const from=c.o.position.clone().add(new V(0,1.99,-1.06));
      fireWeaponVolley(shot,project(from),from);
      if(G.state!=='race')return;
    }
  }
  if(!endless)return;
  const {x,y}=shot;
  const p=params('split');
  if(ability('split')&&++R.splitShots%p.every===0&&legendKit56.claimProc57()){
    const list=shootables();
    for(let i=0;i<p.sideCount;i++){
      const aim=x+(i%2?1:-1)*(1+Math.floor(i/2))*H*p.angle;
      const q=cast(aim,y,list,.26).find(alive);
      tracer(origin,[aim/W,y/H],'ice',.86);
      if(q){strike(q,amount('split'));if(evolved('shoal_burst'))bounceHit(q,true)}
    }
    awakeKit54.event('shoal_burst');
  }
  for(const c of R.phantoms){
    if(c.rider||c.remaining<=0||c.until<=sim)continue;
    if(!legendKit56.claimProc57())break;
    const m=params('phantom');c.remaining--;
    launch(c.o.position.clone().add(new V(0,1.99,-1.06)),c.count||m.count,c.power||m.power,true,'ice',Infinity,c.awake54);
  }
}
function launch(from,count,pct,special=false,style='ice',cap=Infinity,awake54=''){
  R.seekers.push({from,count,pct,special,style,cap,awake54,until:sim+combatRules.homingWaitSeconds});
}
function processSeekers(){
  if(!R.seekers.length)return;
  const available=lockList();
  const batchNow=R.seekers;R.seekers=[];
  for(const b of batchNow){
    const live=available.filter(alive);
    const choices=b.awake54?singleBossArea(live):live;
    if(!choices.length){if(sim<b.until)R.seekers.push(b);continue}
    const visits=new Map();
    for(let i=0;i<b.count;i++){
      const q=choices.find(o=>alive(o)&&(visits.get(foeID(o))||0)<b.cap);
      if(!q)break;
      const key=foeID(q);visits.set(key,(visits.get(key)||0)+1);
      const from=b.from.clone();from.x+=(i-(b.count-1)*.5)*.29;
      if(from.z>=view.position.z-.12){from.z=view.position.z-1.19;from.y=G.air+2.4}
      chainBeam(from,q.p,b.style,.97);
      if(!b.awake54||!reduced&&!lowGraphics)guidedArc(from,q.p,b.style,i);
      strike(q,b.pct,b.special,b.awake54);
      choices.push(choices.shift());
    }
  }
}
function fishCredit(fromGun57=false){
  if(!ability('shoal')||++R.fish%params('shoal').every!==0)return;
  if(fromGun57&&!legendKit56.claimProc57())return;
  const count=params('shoal').count;
  launch(pilot(),count,amount('shoal')/count,false,'gold');
  if(triggerReady('fleet',fromGun57)){
    const f=params('fleet');launch(petGun(),f.count,f.power,true,'ocean');
    awakeKit54.event('fleet');
  }
  if(triggerReady('pearl',fromGun57)){
    const f=params('pearl');
    if(G.shield)forwardPulse(f.range,f.power,0xe9ffff,true);
    else R.shieldTime+=f.shave;
  }
}
function mirrorVolley(){
  if(!triggerReady('mirror'))return;
  const p=params('mirror');
  launch(pilot(),p.count,p.power,true,'gold',p.cap);
}
function leavePhantom(rider){
  const o=grab('ghost'),p=params('phantom');
  const x=G.x+(rider&&evolved('phantom')?G.dodgeDir*.82:0);
  o.position.set(x,G.air,-1.41);
  R.phantoms.push({o,x,rider,remaining:rider?1:p.volleys,until:sim+p.duration});
}
function startDash(perfect){
  if(isRider(5))leavePhantom(true);
  if(!endless)return;
  R.perfect=perfect;R.lastDodge=G.dodge;
  if(perfect){styles59.dodge();mirrorVolley();awakeKit54.guard('perfect')}
  if(triggerReady('phantom')){
    leavePhantom(false);
    awakeKit54.event('phantom');
  }
}
function wingBuff(){return ability('sail')&&(R.wingActive||sim<R.airUntil)&&!G.super&&!G.saved}
function rawDash56(){return (.83-.22*G.pressure)*(1-mastery('foot'))*(1+boostOf('dash')/100)*(1-relicPower53('edge')/100)}
function dodgeCooldown(){
  return Math.max(.42,rawDash56())*(endless&&!weekly56&&mod58('storm')?1.12:1);
}
function refundNitro56(seconds){
  if(seconds>0)G.nitro=Math.min(G.maxNitro,G.nitro+Math.round(seconds*100));
}
function landAbilities(){
  if(!endless||!R.wingActive)return;
  R.wingActive=false;
  if(ability('sail'))R.airUntil=sim+params('sail').grace;
  if(ability('stamp')&&!(R.next.stamp>sim)){
    const p=params('stamp');R.next.stamp=sim+p.cd;
    forwardPulse(p.range,amount('stamp'),0xffcd57,false);
    if(triggerReady('quake')){
      const k=params('quake'),touched=new Map();
      for(const d of k.steps)areaAt(new V(G.x+deltaX(d),levelY(d)+.8,-d),k.radius,k.power,0xff8b4d,true,q=>{
        const target=foeID(q),n=(touched.get(target)||0)+1;
        touched.set(target,n);return n<=k.cap;
      });
      awakeKit54.event('quake');
    }
  }
  const dive=params('dive');
  if(R.air>=dive.air&&triggerReady('dive')){
    launch(new V(G.x,4.1,-1.83),dive.count,dive.power,true,'ocean');
    awakeKit54.event('dive');
  }
  R.air=0;
}
function activeVortices(dt,dz){
  if(!R.vortices.length)return;
  const depth=awakeKit54.active('depth');
  const collapse=depth?.id==='collapse54'?depth.params:null;
  R.vortices=R.vortices.filter(v=>{
    const p=v.p;
    if(collapse)v.radius=amount('eddy')*(1+collapse.bonus/100);
    if(!v.boss)p.z=Math.min(-1.92,p.z+dz);
    for(const q of shootables()){
      if(!q.ref||q.p.distanceTo(p)>v.radius+q.r)continue;
      const obj=q.ref;
      if(q.type==='target'||obj.monsterId||['crab','squid','bird','shark'].includes(obj.kind)){
        // 已锁定攻击的敌人保持预警位置，额外吸力也不把近身敌人提前拉到车前。
        if(collapse&&obj.monsterId&&(obj.locked||obj.d<7||-p.z<7))continue;
        const pull=collapse?collapse.pull:1;
        obj.x=clamp(approach(obj.x,p.x-deltaX(obj.d),5*pull,dt),-4.25,4.25);
        obj.d=approach(obj.d,-p.z,4*pull,dt);
        if(q.type==='target')obj.y=approach(obj.y,p.y-levelY(obj.d),4,dt);
      }
    }
    if(sim<v.end)return true;
    const snowstorm=triggerReady('blizzard');
    if(snowstorm){
      const cfg=params('blizzard');
      const duration=freezeTime58(cfg.duration);
      for(const q of shootables())if(q.ref&&q.p.distanceTo(p)<v.radius+q.r)q.ref.ice=Math.max(q.ref.ice||0,duration);
      areaAt(p,v.radius,cfg.power,0x84f8ff,true);
      awakeKit54.event('blizzard',p);
    }
    areaAt(p,v.radius,params('eddy').power,0xb380ff);
    if(triggerReady('depth')){
      const k=params('depth');areaAt(p,k.radius,k.power,0xff8641,true);
      awakeKit54.event('depth',p);
    }
    return false;
  });
}
function abilityFrame(dt,dz){
  if(G.state!=='race')return;
  for(let j=R.phantoms.length-1;j>=0;j--){
    const c=R.phantoms[j];
    if(sim>c.until){retire(c);R.phantoms.splice(j,1);continue}
    c.o.position.set(c.x,G.air,G.chase?.87:-2.68);
    c.o.scale.setScalar(.8*Math.min(1,(c.until-sim)*4));
  }
  if(!endless)return;
  // 让主炮和已蓄满的齐射结算完毕，再处理流派、冲撞和技能协同。
  styles59.tick();
  if(G.state!=='race')return;
  if(G.saved||G.super){R.wingActive=false;R.air=R.airUntil=0}
  if(R.wingActive)R.air+=dt;
  if(R.lastDodge>0&&!G.dodge&&ability('dash')){
    const c=params('dash');
    launch(pilot(),c.count+(R.perfect?c.extra:0),amount('dash'));
  }
  R.lastDodge=G.dodge;
  if(ability('shell')){
    if(G.shield)R.shieldTime=0;
    else if((R.shieldTime+=dt)>=amount('shell')){
      G.shield=params('shell').capacity;R.shieldTime=0;pop('贝壳护盾','#76ffff',.64);sound('loot');
    }
  }
  if(ability('duck')){
    const team=evolved('wing')&&(wingBuff()||G.flying&&awakeKit54.active('wing'));
    R.duckClock-=dt*(team?params('wing').rate:1);
    if(R.duckClock<=0){
      R.duckClock+=params('duck').interval;
      launch(petGun(),1,amount('duck'),false,'gold');
      if(team&&triggerReady('wing')){
        const [x,y]=cross(),q=cast(x,y,shootables(),.2)[0];
        tracer(project(new V(G.x+.69,G.air+1.92,-2.6)),[x/W,y/H],'ice');
        if(q)strike(q,params('wing').power,true);
        awakeKit54.event('wing');
      }
    }
  }
  activeVortices(dt,dz);processSeekers();
  glideKill58();
}
function cleanBattle(){
  styles59.clearScene();
  awakeKit54.clearScene();
  for(const v of R.phantoms)retire(v);
  R.phantoms=[];R.seekers=[];R.vortices=[];R.frames=[];R.damageLog=new WeakMap();
  for(const t of targets)t.chillUntil=0;
  B.chillUntil=0;for(const a of tentacles)a.chillUntil=0;
}
