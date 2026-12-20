// 双视角共用枪管组件和伤害逻辑。
function cannonStage54(parent,level){
  const shell=group(parent,0,.032,-.48);
  const light=flat([0x48f1ff,0x8ca4ff,0xe091ff,0xffbb47,0x72fff4][level-6]);
  const casing=metal(level>=9?0xffb331:0x294d85);
  // 脉冲环、闪电叉、极光棱片、轨道导轨和潮汐花冠各有不同的轮廓。
  torus(shell,casing,0,0,-.19,.253,.033,'z',24,6);
  torus(shell,light,0,0,-.205,.247,.022,'z',24,6);
  if(level===6){
    torus(shell,light,0,0,-.31,.195,.015,'z',24,6);
    for(const s of [-1,1])rod(shell,casing,[s*.252,0,-.19],[s*.194,0,-.31],.026);
  }else if(level===7){
    for(const s of [-1,1]){
      rod(shell,light,[s*.24,.04,-.2],[s*.374,.11,-.314],.058,.024,5);
      rod(shell,light,[s*.37,.11,-.314],[s*.218,.11,-.52],.043,.004,5);
    }
  }else if(level===8){
    for(let i=0;i<4;i++){
      const a=(i+.5)*PI/2;
      rock(shell,light,.282*cos(a),.282*sin(a),-.236,.05,.054,.213);
    }
  }else if(level===9){
    for(const s of [-1,1]){
      box(shell,casing,s*.247,0,-.28,.089,.128,.74);
      box(shell,light,s*.247,.07,-.28,.049,.012,.65);
    }
  }else{
    for(let i=0;i<6;i++){
      const a=i*TAU/6,x=cos(a),y=sin(a);
      rod(shell,casing,[.237*x,.237*y,-.17],[.336*x,.336*y,-.47],.086,.011,5);
      egg(shell,light,.328*x,.328*y,-.445,.044,.044,.069,8);
    }
    torus(shell,light,0,0,-.54,.168,.025,'z',24,6);
  }
  batch(shell);
  return shell;
}
// 叠加在天空之王原模型上。近景用车把两侧装甲，跟车镜头用背饰，均在首次穿戴时建模。
function legendDress56(p){
  const close=p===fpGun,forms=[],modules={};
  let lastForm=0,lastSpec='';
  function mount(stage){
    const root=close?group(hands,0,-.277,-.745):group(bird,0,2.32,.932);
    if(close)root.scale.setScalar(.355);
    const light=flat(stage===7?0xff854b:stage===8?0xb199ff:0x8bffec);
    const metalwork=metal(stage===9?0xffbd38:0x1b467c);
    for(const s of [-1,1]){
      const x=(close?1.31:.51)*s;
      if(stage===7){
        for(let j=0;j<3;j++){
          const y=-j*.113;
          rod(root,metalwork,[x,y,0],[x+s*(.41-j*.057),y+.36,.1],.103,.018,6);
          rod(root,light,[x,y+.049,.085],[x+s*(.41-j*.057),y+.36,.128],.035,.006,5);
        }
      }else if(stage===8){
        torus(root,metalwork,x,0,0,.311,.048,'z',16,5);
        torus(root,light,x,0,.05,.277,.021,'z',16,5);
        rod(root,light,[x+s*.097,.38,.093],[x-s*.112,0,.093],.021,.101,4);
        rod(root,light,[x+s*.103,0,.093],[x-s*.103,-.37,.093],.099,.008,4);
      }else{
        const hub=close?x:s*.31;
        torus(root,metalwork,hub,0,0,.27,.047,'z',20,6);
        rock(root,light,hub,0,.089,.174,.252,.12);
        for(const i of [-1,0,1]){
          const base=hub+i*.13;
          rod(root,metalwork,[base,.155,0],[base+i*.142,i?.43:.635,0],.084,.009,5);
        }
      }
    }
    batch(root);return root;
  }
  function muzzle(id){
    const root=group(p,0,.032,-.63),light=flat(parseInt(arsenal54.legend.specs[id].color.slice(1),16));
    const count=id==='volley'?6:id==='prism'?3:2;
    for(let i=0;i<count;i++){
      const a=i*TAU/count,x=.345*cos(a),y=.345*sin(a);
      rod(root,light,[x,y,.36],[x,y,id==='prism'?-.63:-.38],id==='siege'?.091:.037,id==='siege'?.067:.008,6);
    }
    torus(root,light,0,0,-.173,.342,.013,'z',24,5);
    batch(root);return root;
  }
  return ()=>{
    const form=visualForm54(),id=legendKit56.specId();
    if(form!==lastForm){
      if(forms[lastForm])forms[lastForm].visible=false;
      if(form>=7)(forms[form]??=mount(form)).visible=true;
      lastForm=form;
    }
    if(lastSpec!==id){
      if(lastSpec)modules[lastSpec].visible=false;
      if(id)(modules[id]??=muzzle(id)).visible=true;
      lastSpec=id;
    }
    if(form>=7)forms[form].rotation.z=reduced||close?0:.056*sin((G.state==='home'?homeT:sim)*3);
    if(id==='volley')modules[id].rotation.z=reduced||close&&aspect<1.18?0:sim*2.5;
  };
}
function upgrades(p){
  const extras=[];
  for(let j=0;j<5;j++){
    const o=group(p);extras.push(o);
    if(j===0||j===1){
      const x=j?-.188:.188;
      rod(o,ink,[x,.006,-.21],[x,.006,-.625],.091);
      rod(o,aqua,[x,.006,-.284],[x,.006,-.561],.099);
      torus(o,0xff9231,x,0,-.632,.078,.029);
      torus(o,flat(0x86fbff),x,0,-.649,.047,.012);
      box(o,alloy,x*.89,.003,-.304,.124,.067,.232);
    }else if(j===2){
      for(const s of [-1,1]){
        rod(o,ink,[s*.19,.138,.081],[s*.19,.138,-.283],.099);
        egg(o,slick(0x16d9df),s*.19,.143,-.124,.103,.102,.172);
        torus(o,snow,s*.19,.143,-.133,.108,.014);
      }
    }else if(j===3){
      for(let i=0;i<3;i++)torus(o,i===1?flat(0x79ffff):gold,0,.032,-.328-i*.14,.296,.03);
      for(let j=0;j<6;j++)egg(o,flat(0x8ffaff),.314*cos(j*TAU/6),.032+.314*sin(j*TAU/6),-.493,.039,.039,.079,10);
    }else{
      for(let j=0;j<3;j++)torus(o,flat(0xffdf3a),0,0,-.644-j*.092,.19-j*.037,.014);
    }
    batch(o);
  }
  const rings=extras[4],shells=[],dress56=legendDress56(p);
  let active=0;
  return ()=>{
    const lv=gun54();dress56();
    const next=endless&&lv>=6?lv:0;
    if(next!==active){
      if(active)shells[active].visible=false;
      if(next)(shells[next]??=cannonStage54(p,next)).visible=true;
      active=next;
    }
    if(active){
      const shell=shells[active];
      shell.rotation.z=!reduced&&(p!==fpGun||aspect>=1.18&&legendKit56.specId()!=='volley')&&(active===8||active===10)?sim*(1.45+G.charge*2):0;
      shell.scale.z=1+G.charge*.27;
    }
    extras.forEach((o,i)=>o.visible=i===4?(G.special>0||G.super||G.charging):lv>=i+2);
    extras[3].rotation.z=reduced||p===fpGun&&active?0:sim*3.85;
    if(p===fpGun&&active){extras[2].visible=false;extras[3].visible=false}
    rings.scale.setScalar(1+.102*cos(sim*14)+G.charge*.434);
    const c=G.super?0xffdd35:[0x91fcff,0xf6ff65,0xff9766,0xfc4dbe,0xc572fa][specials.indexOf(G.fxMode)]||0xffff69;
    for(const o of rings.children)if(o.material)o.material=flat(c);
  };
}
const attachments=[upgrades(gun),upgrades(fpGun)];
const cross=()=>locked()?[W*.5,H*.5]:[(G.aimX+1)*.5*W,(G.aimY+1)*.5*H];
// 只在同一模拟步复用目标坐标。击破、换阶段和新对象入场后立即重建。
let targetStamp57=-1,targetCount57=0,targetSet57=null;
function invalidateTargets57(){targetSet57=null}
function shootables(){
  if(targetSet57&&sim===targetStamp57&&targetCount57===hazards.length)return targetSet57;
  const arr=[];
  for(const t of targets)if(t.active&&t.d>.32){
    arr.push({type:'target',ref:t,p:t.pivot.position.clone().add(t.disc.position),r:.842});
  }
  for(const h of hazards)if(h.live&&h.hp>0&&h.d>0)arr.push({type:'object',ref:h,p:poolPoint(h),r:h.kind==='shark'?1.74:h.kind==='ball'?.751:h.w+.1});
  bossTargets53(arr);
  targetSet57=arr;targetStamp57=sim;targetCount57=hazards.length;
  return arr;
}
function cast(x,y,choices,width=0){
  ndc.set(x*2/W-1,1-y*2/H);ray.setFromCamera(ndc,view);
  const line=[];
  for(const q of choices){
    if(!alive(q))continue;
    const d=q.p.dot(ray.ray.direction)-ray.ray.origin.dot(ray.ray.direction);
    if(d<0||d>82)continue;
    const radius=q.r+width+d*(touch?.017:.0049);
    if(ray.ray.distanceSqToPoint(q.p)<=radius*radius)line.push({q,d});
  }
  return line.sort((a,b)=>a.d-b.d).map(l=>l.q);
}
function project(p){const a=p.clone().project(view);return [(a.x+1)/2,(1-a.y)/2]}
function burst(x,y,z,r,c){
  const o=grab('ring');o.position.set(x,y,z);
  for(const child of o.children[0].children)if(child.material)child.material=flat(c);
  ringFX.push({o,t:0,r,live:true});
}
function alive(q){return q.type==='target'?q.ref.active:q.type==='boss'?boss.visible&&!B.dead&&(!q.part||q.part.life>0):q.ref.live}
// 射击、技能和变身撞击共用击破奖励，调用前先将目标从存活集合移除。
function defeatEnemy(t,impactPoint=null,own=false){
  if(!t.monsterId&&!seaNames[t.kind])return 0;
  recordMonster53(t);
  G.defeated++;gain(4+relicPower53('coil'));
  if(!t.elite)return 0;
  G.elites++;G.overdrive=Math.max(G.overdrive,relicPower53('sun'));
  raiseLevel();
  impact57('elite',impactPoint||poolPoint(t),own,t);
  return 500;
}
// 暂停页与射击结算共用这些公式。目标护甲、暴击和命中后的追加效果留在 damage 中。
function offense54(source,charged54){
  let power=G.strength*(G.overdrive?2:1)*(isRider(1)&&G.combo>=5?1.12:1);
  if(endless&&G.driftPower54>0)power*=arsenal54.driftDamage;
  if(charged54)power*=arsenal54.forms[2].chargeMultiplier;
  if(endless&&source==='gun'&&combatForm54()>=6&&(G.air>.18||G.flying))power*=arsenal54.forms[6].airMultiplier;
  if(endless&&G.hp<=Math.ceil(G.maxHp/3))power*=1+relicPower53('rage')/100;
  if(source==='gun'||source==='riderCopy'){
    power*=1+boostOf('pump')/100;
    if(source==='gun'&&G.gliding)power*=1+relicPower53('wind')/100;
    if(endless)power*=1+mastery('aim')+(wingBuff()?amount('sail')/100:0);
  }
  return endless?power*legendKit56.output(source,charged54):power;
}
function gunStyle54(level){return G.super?'ocean':G.special?G.fxMode:level>=5?'ocean':'water'}
function shotInterval54(level,style,charged){
  let seconds=charged?.34:style==='laser'?.083:style==='fishgun'?.265:style==='ocean'?.154:[.185,.156,.14,.096][level-1]||.16;
  seconds/=(1+boostOf('rapid')/100)*(1+relicPower53('chip')/100);
  if(endless)seconds*=legendKit56.interval();
  return endless&&G.wash54>0?seconds/arsenal54.washRate:seconds;
}
function magazine54(style){return specials.includes(style)?1+boostOf('magazine')/100:1}
function roundPower54(level,style,charged){
  return (charged?6:style==='ocean'?3.75:style==='fishgun'?3.57:level>=4?1.57:1)*magazine54(style);
}
function gunStats54(){
  const level=gun54(),style=gunStyle54(level);
  return {
    power:roundPower54(level,style,false)*offense54('gun',false),
    rate:G.cadence/shotInterval54(level,style,false),
    charged:roundPower54(level,style,true)*offense54('gun',combatForm54()>=2)
  };
}
function damage(q,power,source='gun',shot54=null){
  if(!alive(q)||G.state!=='race')return false;
  let critical=false,guarded57=false;
  const direct57=source==='gun',plate57=q.ref?.monsterId&&plateIntact53(q.ref);
  const piece57=q.part&&!q.part.iris?q.part.life:0;
  const charged54=endless&&shot54?.charged&&combatForm54()>=2;
  const pierced54=endless&&(charged54||source==='aurora54'||source==='rail54');
  const weak54=endless&&weakPoint54(q);
  power*=offense54(source,charged54);
  if(endless)power*=legendKit56.targetScale(q,source,weak54);
  if(q.type==='object'&&q.ref.monsterId){
    const scale=monsterScale53(q.ref);
    const pierce56=pierced54||endless&&legendKit56.piercing(q,source);
    const reducedScale=pierce56&&scale>0?Math.max(1,scale):scale;
    guarded57=reducedScale<1;
    power*=reducedScale;
  }
  if(source==='gun'||source==='riderCopy'){
    const crit=perk('crit'),critPower=perk('critPower');
    const chance=((crit||critPower) ? .04+boostOf('crit')/100:0)+relicPower53('thunder')/100;
    if(chance>0&&rand()<chance){critical=true;power*=1.5+boostOf('critPower')}
    if(source==='gun'){
      if(q.type==='object'&&q.ref.monsterId&&q.ref.hp===q.ref.max||q.part&&q.part.life===(q.part.max??8*B.armor))power*=1+relicPower53('fang')/100;
    }
    if(source==='gun'&&isRider(2)){
      if(q.type==='boss')power*=1.08;
      else if(q.type==='target'||q.ref.raid||q.ref.dx||q.ref.dv||['crab','squid','bird','shark','ball','drop'].includes(q.ref.kind)){
        q.ref.ice=Math.max(q.ref.ice||0,.65);
      }
    }
    if(endless){
      if(source==='gun')chill(q);
      if(q.type==='boss')power*=1+amount('frost')*combatRules.baseFrozenBossDamageConversion/100;
    }
  }
  if(endless&&q.type==='boss')power*=1+mastery('hunter');
  const t=q.ref,p=q.p,[u,v]=project(p);
  let n=0,big=false,lost54=0;
  if(q.type==='boss'){
    if(source==='duck'&&!q.part&&!exposed())power*=.37;
    if(endless){
      // 穿甲强化可命中的部位，所有阶段锁和生命下限仍由首领自己处理。
      if(pierced54&&!weak54)power*=1.25;
      legendKit56.counter(q,source);
    }
    lost54=strikeMeasured54(q,power);
    guarded57=lost54+.001<power&&!weak54&&!(piece57>0&&q.part.life===0);
    if(B.dead||piece57>0&&q.part.life<=0||B.eye<=0||lost54===0)invalidateTargets57();
    n=13;gain(.42);
  }else if(q.type==='target'){
    invalidateTargets57();t.active=false;t.pivot.visible=false;G.targetHits++;collectRune53(t);big=true;n=t.isGold?250:100;
  }else{
    const before54=t.hp;
    t.hp-=power;
    if(endless&&t.monsterId)hitFoe54(t,power,source);
    lost54=before54-Math.max(0,t.hp);
    if(t.hp<=0){
      t.live=false;big=true;invalidateTargets57();n=raids.points[t.kind]||(t.kind==='ball'?160:80);G.kills++;
      n+=defeatEnemy(t,p,direct57);
      if(t.kind==='barrel'){
        burst(p.x,p.y,p.z,5.4,0xff9841);blast(p,5.4,6);
        if(t.d<3.51)hurt(1,'水桶冲击',false,'',t.x);
      }
      if(t.kind==='bird')for(let j=0;j<(t.stolen||0)+2;j++)loot(j===0?'box':'fish',clamp(t.x,-3.28,3.28),Math.max(4,t.d)+j*1.82);
      if(t.kind==='drop'||(t.kind==='shark'&&!t.elite)||(t.kind==='crate'&&rand()<.42))loot(t.kind==='shark'?'core':pick(['fish','gem','box','boost']),clamp(t.x,-3.5,3.5),Math.max(2,t.d));
    }
  }
  const broken57=piece57>0&&q.part.life<=0||plate57&&t.plateFloor===1;
  if(lost54>0||q.type==='target'||guarded57){
    const kind=broken57?'break':guarded57?'armor':critical?'crit':weak54||t?.isGold?'weak':'normal';
    if(!big||!t?.elite||broken57)impact57(kind,p,direct57,t||q.part);
    if(big&&t?.monsterId&&!t.elite)impact57('kill',p,false,t);
    if(t?.monsterId&&t.live&&(direct57||broken57)){
      t.kick57=sim;t.kickSize57=broken57?.19:critical?.12:.068;
    }
    if(big||direct57&&!guarded57&&sim-(G.lastSpray57??-1)>.064){
      G.lastSpray57=sim;splash(p,big);
    }
  }
  if(endless&&lost54>0){
    recordDamage54(q,lost54,source,critical,weak54,shot54?.style,u,v,guarded57);
    if(q.type==='boss'||t?.monsterId)wakeOnHit54(q,power,source);
    if(source==='gun')legendKit56.onHit(q);
  }
  if(big||q.type==='boss'&&source==='gun'&&sim-G.lastFire>.38){combo();G.lastFire=sim}
  if(source==='gun')relicImpact53(q,critical);
  if(n){
    const score=points(n*(G.air>.2&&!G.super?2:1),true);
    if(big||G.lastFire===sim)addText('+'+score,t?.isGold?'#ffe13e':'#ffffff',u,Math.max(.22,v-.055),.72);
  }
  return true;
}
function blast(at,r,power,exclude){
  for(const q of shootables()){
    if(q.ref&&q.ref===exclude)continue;
    if(q.p.distanceTo(at)<r&&q.type!=='boss')damage(q,power,'blast');
  }
}
function tracer(a,b,style,scale=1,shot=null){
  const cap=[12,20,32,46][fxQuality57()];
  const main=!!shot;
  if(rays.length>=cap){
    const i=rays.findIndex(o=>!o.main);
    if(i<0&&!main)return;
    rays.splice(Math.max(i,0),1);
  }
  const rapid=main&&G.wait<G.cadence/6;
  rays.push({a,b,style,main,level:shot?.level||0,charged:!!shot?.charged,
    paint:main&&['water','ocean'].includes(style)?shotPaint57(shot):null,
    t:0,len:main&&shot.charged?.131:rapid?.077:style==='laser'?.088:.106,
    scale,alpha:rapid&&G.shots%2?.5:main?1:.67,seed:rand()});
}
// 松开、失焦和蓄力切换只中断连射。已经发射的那一轮仍要等完冷却。
function releaseFire55(){
  G.fireHeld55=false;
  G.wait=Math.max(0,G.wait);
}
function spray(charged=false){
  if(G.state!=='race'||G.wait>0||G.charging)return;
  // 按下时的点射没有前一帧的射击额度。
  G.fireHeld55=false;
  fireRound55(charged,true);
}
function fireRound55(charged,feedback){
  const [x,y]=cross(),level=gun54(),style=gunStyle54(level);
  const heavy=charged||style==='ocean';
  G.wait=shotInterval54(level,style,charged);
  G.shots++;
  const gunPoint=G.chase?gun:fpGun;
  const shotOrigin=gunPoint.localToWorld(new V(0,0,-.675));
  const origin=G.chase?project(shotOrigin):(()=>{const p=shotOrigin.project(firstCam);return [(1+p.x)/2,(1-p.y)/2]})();
  const shot={x,y,level,style,charged,heavy};
  if(feedback)fireCue57(shot,origin);
  const main=fireWeaponVolley(shot,origin);
  if(main)primaryConnected(main);
  extraShots(origin,shot);
}
function fireStep55(dt){
  const held=G.state==='race'&&!G.charging&&(G.fire||keys.has('KeyJ'));
  const sustained=held&&G.fireHeld55;
  G.fireHeld55=held;
  // 只在连续按住时保留本步越过冷却终点的时间。松手后的空闲时间绝不折算为弹药。
  let remaining=G.wait-dt*G.cadence;
  G.wait=Math.max(0,remaining);
  if(!held||G.wait>0)return;
  if(!sustained)remaining=0;
  for(let i=0;i<2;i++){
    fireRound55(false,i===0);
    if(G.state!=='race'||!G.fireHeld55||G.charging)return;
    const interval=G.wait;
    remaining+=interval;
    if(remaining>0){G.wait=remaining;return}
    // 超过两轮的整发直接丢弃，只把零头带入下一次正冷却。
    if(i===1)G.wait=interval-(-remaining%interval);
  }
}
// 分身复用同一轮武器参数，只由玩家射击结算命中次数和技能触发。
function fireWeaponVolley(shot,origin,copyFrom=null){
  const {x,y,level,style,charged,heavy}=shot,list=shootables();
  const nozzle=boostOf('nozzle'),width=(heavy?.49:style==='laser'?.312:.024)+nozzle;
  const radiusScale=heavy?(1+boostOf('boom')/100)*(1+relicPower53('worm')/100)*legendKit56.radius():1;
  const specialPower=magazine54(style),power=roundPower54(level,style,charged);
  const source=copyFrom?'riderCopy':'gun';
  const spread=heavy||style==='laser'||style==='fishgun'?[0]:level===2?[-.009,.009]:level>=3?[0,-.069,.069]:[0];
  let firstImpact=null;const seen=new Set();
  for(const step of spread){
    const ax=clamp(x+step*H,0,W);
    const a=[origin[0]+Math.sign(step)*.021,origin[1]];
    let b=[ax/W,y/H],victims=cast(ax,y,list,width);
    const aim=ray.ray.at(24,new V());
    if(style==='fishgun'&&!charged){
      const q=victims[0]||list.filter(alive).sort((a,b)=>ray.ray.distanceSqToPoint(a.p)-ray.ray.distanceSqToPoint(b.p))[0];
      if(q){
        const o=grab('torpedo');
        if(copyFrom)o.position.copy(copyFrom);else o.position.set(G.x+.25,G.air+1.77,-1.38);
        missiles.push({o,live:true,age:0,ref:q.ref,part:q.part,kind:q.type,generation:q.ref?.generation,p:q.p.clone(),
          source,power,radius:.6+nozzle});
        continue;
      }
    }
    if(style!=='laser'&&level<4&&!charged)victims=victims.slice(0,1);
    if(style==='ice'){
      const near=victims[0]?.p||aim;
      for(const q of list)if(q.p.distanceTo(near)<7.55&&q.ref)q.ref.ice=3.15;
      burst(near.x,near.y,near.z,3.93,0xb5ffff);
    }
    if(style==='vortex'){
      const near=victims[0]?.p||aim;
      for(const q of list)if(q.ref&&q.p.distanceTo(near)<10.7){
        const offset=(near.x-q.p.x)*.67;
        q.ref.x=clamp(q.ref.x+offset,-4,4);q.ref.ice=.44;
        if(q.type==='target')q.ref.y=clamp(mix(q.ref.y,near.y-levelY(q.ref.d),.48),1.48,4.4);
        tracer(project(q.p),project(near),'vortex',.67);
      }
      burst(near.x,near.y,near.z,4.15,0xd279ff);
    }
    for(const q of victims){
      if(!alive(q)||seen.has(q))continue;
      seen.add(q);
      if(damage(q,power,source,shot)&&!firstImpact)firstImpact=q;
      if(heavy){
        blast(q.p,(charged?5.18:3.9)*radiusScale,3.78*specialPower,q.ref);
        burst(q.p.x,q.p.y,q.p.z,(charged?4.42:3.33)*radiusScale,0x76fdff);
      }
      if(style==='bolt'){
        let prev=q;
        for(let n=0;n<4;n++){
          const next=list.filter(k=>alive(k)&&!seen.has(k)&&k.p.distanceTo(prev.p)<15.84).sort((a,b)=>a.p.distanceTo(prev.p)-b.p.distanceTo(prev.p))[0];
          if(!next)break;
          tracer(project(prev.p),project(next.p),'bolt');seen.add(next);damage(next,1.82*specialPower,'chain');prev=next;
        }
      }
    }
    if(!victims.length&&ray.ray.direction.y<-.052){
      const p=ray.ray.at(Math.max(.1,-ray.ray.origin.y/ray.ray.direction.y),new V());
      if(p.z<-.67&&abs(p.x)<7){
        splash(p,heavy);
        if(heavy){burst(p.x,.15,p.z,4.21*radiusScale,0x6ffbff);blast(p,4.28*radiusScale,3*specialPower)}
      }
    }
    tracer(a,b,G.overdrive?'gold':charged?'ocean':style,charged?2.4:heavy?1.6:1,copyFrom?null:shot);
  }
  if(endless&&!copyFrom){
    if(level>=6)firePower54(shot,origin,list,firstImpact);
    legendKit56.volley();
  }
  return firstImpact;
}
function weaponTick(dt,dz){
  attachments[G.chase?0:1]();
  fireStep55(dt);
  if(G.state!=='race')return;
  if(G.pet){
    G.petWait-=dt*G.cadence;
    if(G.petWait<=0){
      G.petWait=.79;
      const q=endless?lockList()[0]:shootables().filter(q=>q.p.z< -1.35).sort((a,b)=>b.p.z-a.p.z)[0];
      if(q){tracer(project(duck.position.clone().add(new V(0,1.068,0))),project(q.p),'gold',.69);damage(q,.91,'duck')}
    }
  }
  for(const m of missiles){
    m.age+=dt;
    const q=shootables().find(q=>q.type===m.kind&&q.ref===m.ref&&q.part===m.part&&q.ref?.generation===m.generation);
    if(!q||m.age>1.8){m.live=false;continue}
    m.o.position.z+=dz;
    const v=q.p.clone().sub(m.o.position);const d=v.length();
    m.o.position.addScaledVector(v,Math.min(1,54*dt/Math.max(.001,d)));
    m.o.rotation.y=Math.atan2(-v.x,-v.z);
    if(d<54*dt+m.radius){
      if(damage(q,m.power,m.source)&&m.source==='gun')primaryConnected(q);
      m.live=false;burst(q.p.x,q.p.y,q.p.z,2.66,0xffd447);
    }
  }
  sweep(missiles);
  for(const e of ringFX){
    e.t+=dt;e.o.position.z+=dz;e.o.scale.setScalar(.04+e.r*ease(e.t/.45));if(e.t>.46)e.live=false;
  }
  sweep(ringFX);
}
function chargeStart(){
  if(G.state!=='race'||G.charging)return;
  releaseFire55();G.charging=true;G.charge=0;note(170,750,.75,.032,'triangle');
}
function chargeEnd(){
  if(!G.charging)return;
  G.charging=false;
  spray(G.charge>=.57);
  G.charge=0;releaseFire55();
}
