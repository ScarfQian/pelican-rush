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
    rings.scale.setScalar(1+(reduced?0:.102*cos(sim*14))+G.charge*.434);
    const c=perfectReady59()?0xffbf25:G.charging?G.charge>=chargeThreshold59?0xffe278:0x7ceaff:
      G.super?0xffdd35:[0x91fcff,0xf6ff65,0xff9766,0xfc4dbe,0xc572fa][specials.indexOf(G.fxMode)]||0xffff69;
    for(const o of rings.children)if(o.material)o.material=flat(c);
  };
}
const attachments=[upgrades(gun),upgrades(fpGun)];
// 车库与勋章共用原材质，只替换炮管网格的材质引用。配色在进入对局后才读取。
const barrelTrim58=(()=>{
  let last='',stamp=-1,finish=null;
  const pieces=[];
  function paint(){
    if(stamp!==sim){
      stamp=sim;
      finish=collectible58();
    }
    return finish;
  }
  function apply(color){
    if(last===color)return;
    if(!pieces.length){
      for(const root of [gun,fpGun])root.traverse(o=>{
        if(o.material===cannonPaint.nozzle||o.material===cannonPaint.ring)pieces.push([o,o.material]);
      });
    }
    for(const [obj,base] of pieces)obj.material=color?metal(color):base;
    last=color;
  }
  return {paint,update:()=>apply(paint()?.barrel||''),reset:()=>{stamp=-1;finish=null;apply('')}};
})();
const cross=()=>locked()?[W*.5,H*.5]:[(G.aimX+1)*.5*W,(G.aimY+1)*.5*H];
// 同一步中，爆炸、反击、破甲都可能再次索敌。失效时换一份快照，下一步才复用旧槽。
let targetStamp57=-1,targetCount57=0,targetSet57=null,targetCursor58=0;
const targetFrames58=[];
function invalidateTargets57(){targetSet57=null}
function shootables(){
  if(targetSet57&&sim===targetStamp57&&targetCount57===hazards.length)return targetSet57;
  if(sim!==targetStamp57)targetCursor58=0;
  const slot=targetCursor58++;
  const frame=slot<8?(targetFrames58[slot]??={arr:[],pool:[]}):{arr:[],pool:[]};
  const {arr,pool}=frame;
  arr.length=0;
  function put(type,ref,r){
    const q=pool[arr.length]??={p:new V()};
    q.type=type;q.ref=ref;q.r=r;q.generation58=ref.generation;
    arr.push(q);return q.p;
  }
  for(const t of targets)if(t.active&&t.d>.32){
    put('target',t,.842).copy(t.pivot.position).add(t.disc.position);
  }
  for(const h of hazards)if(h.live&&h.hp>0&&h.d>0){
    const p=put('object',h,h.kind==='shark'?1.74:h.kind==='ball'?.751:h.w+.1);
    p.copy(h.o.position);p.y+=h.cy||0;
  }
  bossTargets53(arr);
  targetSet57=arr;targetStamp57=sim;targetCount57=hazards.length;
  return arr;
}
const clipPoint58=new V(),gunOrigin58=new V(),petOrigin58=new V(),missileDelta58=new V();
const shotFrames58=[];
function newShotFrame58(){
  return {line:[],depths:[],from:new V(),dir:new V(),point:new V(),aim:new V(),
    seen:new Set(),a:[0,0],b:[0,0]};
}
function cast(x,y,choices,width=0,frame=null,first=false){
  ndc.set(x*2/W-1,1-y*2/H);ray.setFromCamera(ndc,view);
  const line=frame?frame.line:[],depths=frame?frame.depths:[];
  const {origin,direction}=ray.ray;
  if(frame){frame.from.copy(origin);frame.dir.copy(direction);line.length=depths.length=0}
  for(const q of choices){
    if(!alive(q))continue;
    const dx=q.p.x-origin.x,dy=q.p.y-origin.y,dz=q.p.z-origin.z;
    const d=dx*direction.x+dy*direction.y+dz*direction.z;
    if(d<0||d>82||first&&line.length&&d>=depths[0])continue;
    const radius=q.r+width+d*(touch?.017:.0049);
    if(!(dx*dx+dy*dy+dz*dz-d*d<=radius*radius))continue;
    // 保留与旧版相同的中心深度顺序，等距时不交换。非穿透弹只保留最近一个。
    let i=first?0:line.length;
    while(i>0&&depths[i-1]>d){depths[i]=depths[i-1];line[i]=line[i-1];i--}
    line[i]=q;depths[i]=d;
  }
  return line;
}
function project(p,out=[0,0],camera=view){
  const a=clipPoint58.copy(p).project(camera);
  out[0]=(a.x+1)*.5;out[1]=(1-a.y)*.5;return out;
}
// 瞄准辅助扩大的是命中判定。火花仍贴在靶面或迎弹面，擦边时收回到可见轮廓内。
function contactPoint58(frame,q,depth){
  const {point,from,dir}=frame;
  const disc=q.type==='target',r=disc ? .755 : q.r*.9;
  point.copy(from).addScaledVector(dir,depth).sub(q.p);
  if(disc)point.z=0;
  const offset2=point.lengthSq();
  if(offset2>r*r)point.multiplyScalar(r/Math.sqrt(offset2));
  else if(!disc)point.addScaledVector(dir,-Math.min(Math.max(0,depth-.08),Math.sqrt(r*r-offset2)));
  if(disc)point.z=.08;
  return point.add(q.p);
}
function burst(x,y,z,r,c){
  const o=grab('ring');o.position.set(x,y,z);
  for(const child of o.children[0].children)if(child.material)child.material=flat(c);
  ringFX.push({o,t:0,r,live:true});
}
function alive(q){
  if(q.type==='boss')return boss.visible&&!B.dead&&(!q.part||q.part.life>0);
  if(q.generation58!==undefined&&q.ref.generation!==q.generation58)return false;
  return q.type==='target'?q.ref.active:q.ref.live;
}
// 射击、技能和变身撞击共用击破奖励，调用前先将目标从存活集合移除。
function defeatEnemy(t,impactPoint=null,own=false){
  if(!t.monsterId&&!seaNames[t.kind])return 0;
  recordMonster53(t);
  G.defeated++;gain(4+relicPower53('coil'));
  if(!t.elite)return 0;
  G.elites++;G.overdrive=Math.max(G.overdrive,relicPower53('sun'));
  addPressure58('elite');
  boostWave58('elite');
  raiseLevel();
  impact57('elite',impactPoint||poolPoint(t),own,t);
  return 500;
}
// 暂停页与射击结算共用这些公式。目标护甲、暴击和命中后的追加效果留在 damage 中。
function offense54(source,charged54,charged=false){
  let power=G.strength*(G.overdrive?2:1)*(isRider(1)&&G.combo>=5?1.12:1);
  if(endless&&G.driftPower54>0)power*=arsenal54.driftDamage;
  if(charged54)power*=arsenal54.forms[2].chargeMultiplier;
  if(source==='gun'&&!weekly56){
    if(charged)power*=chargeFactor58();
    if(mod58('berserk'))power*=.85;
    if(mod58('glass'))power*=1.6;
  }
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
const chargeThreshold59=.57,perfectWindow59=.16,shotBuffer59=.08;
let chargeStage59=0,fullAt59=-Infinity,pendingShot59=null;
function chargeRatio59(){
  return G.charging&&G.charge>=1?clamp(1-(sim-fullAt59)/perfectWindow59,0,1):0;
}
function perfectReady59(){return chargeRatio59()>0}
function chargeTick59(){
  if(!G.charging)return;
  const tier=G.charge>=1?2:G.charge>=chargeThreshold59?1:0;
  if(tier===chargeStage59)return;
  chargeStage59=tier;
  if(tier===2)fullAt59=sim;
  if(tier)hitAudio57(tier===2?'full59':'heavy59');
}
function cancelShot59(){
  pendingShot59=null;chargeStage59=0;fullAt59=-Infinity;
  G.charge=0;G.charging=false;
}
// 准星和主弹共享弹体半径、枪口配件、散射线与鱼雷偏移锁定。查询不触发怪物显形。
const center59=[0],pair59=[-.009,.009],fan59=[0,-.069,.069];
const aimFrame59=newShotFrame58(),aimHit59={q:null,edge:false,blocked:false,weak:false};
function heavyAim59(){return G.charging&&G.charge>=chargeThreshold59||!!pendingShot59?.charged}
function shotWidth59(style=gunStyle54(gun54()),charged=heavyAim59()){
  return (charged||style==='ocean' ? .49 : style==='laser' ? .312 : .024)+boostOf('nozzle');
}
function spread59(level,style,heavy){
  return heavy||style==='laser'||style==='fishgun'?center59:level===2?pair59:level>=3?fan59:center59;
}
function seekTorpedo59(list){
  let q=null,best=Infinity;
  for(const candidate of list){
    if(!alive(candidate))continue;
    const d=ray.ray.distanceSqToPoint(candidate.p);
    if(d<best){best=d;q=candidate}
  }
  return q;
}
function coreLocked59(q){
  return q.type==='boss'&&(!q.part||q.part.iris)&&B.eye<=1&&!!B.titan?.status().lastStand57;
}
function aimTarget59(x,y){
  const level=gun54(),style=gunStyle54(level),list=shootables();
  const charged=heavyAim59();
  const width=shotWidth59(style,charged),spread=spread59(level,style,charged||style==='ocean');
  let q=null,best=Infinity,edge=false;
  for(const step of spread){
    const pick=cast(clamp(x+step*H,0,W),y,list,width,aimFrame59,true)[0];
    if(!pick)continue;
    const d=ray.ray.distanceSqToPoint(pick.p);
    if(d>=best)continue;
    best=d;q=pick;edge=step!==0&&spread!==pair59||d>pick.r*pick.r;
    if(!step)break;
  }
  if(!q&&style==='fishgun'&&!charged){q=seekTorpedo59(list);edge=true}
  if(!q)return null;
  const weak=!!(weakPoint54(q)||q.ref?.isGold),h=q.ref;
  const pierce=charged&&(combatForm54()>=2||perfectReady59()||pendingShot59?.perfect);
  const plate=h?.monsterId&&!pierce&&!legendKit56.piercing(q,'gun')&&
    (plateIntact53(h)||(h.move?.guard??1)<1||!!shieldMate54(h));
  const guard=q.type==='boss'&&(q.part?.key==='shield'||(!q.part||q.part.iris)&&!exposed());
  aimHit59.q=q;aimHit59.edge=edge;
  // 决战留下的 1 点生命仍允许玩家打断金环，不能用护盾图案遮住反制点。
  aimHit59.blocked=!!(coreLocked59(q)&&!B.titan?.counterTarget55(q)||!weak&&(guard||plate));
  aimHit59.weak=weak&&!aimHit59.blocked;
  return aimHit59;
}
function mainRadius58(){return !weekly56&&mod58('cold') ? .8 : 1}
function chargeFactor58(){return !weekly56&&mod58('boost') ? 1.8 : 1}
function shotInterval54(level,style,charged){
  let seconds=charged?.34:style==='laser'?.083:style==='fishgun'?.265:style==='ocean'?.154:[.185,.156,.14,.096][level-1]||.16;
  seconds/=(1+boostOf('rapid')/100)*(1+relicPower53('chip')/100);
  if(endless)seconds*=legendKit56.interval();
  if(!weekly56&&mod58('berserk'))seconds/=1.35;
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
    charged:roundPower54(level,style,true)*offense54('gun',combatForm54()>=2,true)
  };
}
const hitScreen58=[0,0];
// 同步通知本次实损。派生伤害可计入战报，但不得把流派回调中的追加伤害再传回自身。
let sendingImpact59=false;
function notifyImpact59(q,amount,source,shot,weak,broken,kill,critical,iced){
  if(sendingImpact59||typeof onImpact59!=='function')return;
  const primary=source==='gun';
  sendingImpact59=true;
  try{
    onImpact59(q,{amount,source,type:q.type,primary,secondary:!primary,weak:!!weak,broken:!!broken,
      heavy:primary&&!!shot?.heavy,perfect:primary&&!!shot?.perfect,charged:primary&&!!shot?.charged,
      shotId:primary?shot?.id59:undefined,kill:!!kill,critical,iced:!!iced});
  }finally{sendingImpact59=false}
}
function damage(q,power,source='gun',shot54=null,contact58=null,screen58=null){
  if(!alive(q)||G.state!=='race'||!(power>0))return false;
  G.directUntil58=-1;
  let critical=false,guarded57=false,counterProgress59=false;
  const direct57=source==='gun',plate57=q.ref?.monsterId&&plateIntact53(q.ref);
  const piece57=q.part&&!q.part.iris?q.part.life:0;
  const perfect59=direct57&&!!shot54?.perfect,heavy59=direct57&&!!shot54?.heavy;
  const charged54=endless&&shot54?.charged&&combatForm54()>=2;
  const pierced54=endless&&(charged54||source==='aurora54'||source==='rail54');
  const weak54=weakPoint54(q);
  power*=offense54(source,charged54,shot54?.charged);
  if(endless)power*=legendKit56.targetScale(q,source,weak54);
  if(q.type==='object'&&q.ref.monsterId){
    const scale=monsterScale53(q.ref);
    const pierce56=perfect59||pierced54||endless&&legendKit56.piercing(q,source);
    const reducedScale=pierce56&&scale>0?Math.max(1,scale):scale;
    guarded57=reducedScale<1;
    // 完美炮只提高对装甲的破坏力，不给无甲目标叠加通用伤害倍率。
    power*=reducedScale*(perfect59&&(plate57||scale<1)?1.25:1);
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
        q.ref.ice=Math.max(q.ref.ice||0,freezeTime58(.65));
      }
    }
    if(endless&&q.type==='boss')power*=1+amount('frost')*combatRules.baseFrozenBossDamageConversion/100;
  }
  if(endless&&q.type==='boss')power*=1+mastery('hunter');
  const t=q.ref,p=q.p,at=contact58||p;
  const [u,v]=screen58||project(at,hitScreen58);
  const iced58=shot54?.style==='ice'||t?.ice>0||q.type==='boss'&&B.ice>0;
  let n=0,big=false,lost54=0;
  if(direct57)pressureKit58.reserve59(shot54,q);
  if(q.type==='boss'){
    if(source==='duck'&&!q.part&&!exposed())power*=.37;
    // 穿甲强化可命中的部位，所有阶段锁和生命下限仍由首领自己处理。
    if(endless&&direct57&&!coreLocked59(q))legendKit56.counter(q,source);
    if(perfect59&&piece57>0&&q.part.key!=='decoy')power*=1.5;
    else if(pierced54&&!weak54)power*=1.25;
    G.directUntil58=direct57&&weak54&&!weekly56?sim+.0001:-1;
    // 鳄鱼读的是松手瞬间的蓄力。缓冲后的主炮仍可打断，溅射和分身不继承这次松手。
    const priorCharge=G.charge,flash=B.damage,stagger=B.stagger,brokenAt=B.breakAt58;
    if(!G.charging)G.charge=direct57&&shot54?.charged?(shot54.charge59??chargeThreshold59):0;
    try{lost54=strikeMeasured54(q,power)}
    finally{G.charge=priorCharge}
    if(!(lost54>0)){
      B.damage=flash;
      counterProgress59=B.stagger>stagger||B.breakAt58!==brokenAt;
    }
    guarded57=lost54+.001<power&&!weak54&&!(piece57>0&&q.part.life===0);
    if(B.dead||piece57>0&&q.part.life<=0||B.eye<=0||lost54===0)invalidateTargets57();
    if(lost54>0&&q.part?.key!=='decoy'){n=13;gain(.42)}
  }else if(q.type==='target'){
    invalidateTargets57();t.active=false;t.pivot.visible=false;G.targetHits++;collectRune53(t);big=true;n=t.isGold?250:100;
  }else{
    const before54=t.hp;
    t.hp-=power;
    if(endless&&t.monsterId)hitFoe54(t,power,source);
    lost54=before54-Math.max(0,t.hp);
    if(t.hp<=0){
      t.live=false;big=true;invalidateTargets57();n=raids.points[t.kind]||(t.kind==='ball'?160:80);G.kills++;
      n+=defeatEnemy(t,at,direct57);
      if(t.kind==='barrel'){
        burst(p.x,p.y,p.z,5.4,0xff9841);blast(p,5.4,6);
        if(t.d<3.51)hurt(1,'水桶冲击',false,'',t.x);
      }
      if(t.kind==='bird')for(let j=0;j<(t.stolen||0)+2;j++)loot(j===0?'box':'fish',clamp(t.x,-3.28,3.28),Math.max(4,t.d)+j*1.82);
      if(t.kind==='drop'||(t.kind==='shark'&&!t.elite)||(t.kind==='crate'&&rand()<.42))loot(t.kind==='shark'?'core':pick(['fish','gem','box','boost']),clamp(t.x,-3.5,3.5),Math.max(2,t.d));
    }
  }
  // 飞靶通过 active 单独记分。打中保护层只给格挡提示，打中幻影仍会揭示真身。
  if(q.type!=='target'&&(!(lost54>0)||q.part?.key==='decoy')){
    if(direct57){
      if(!shot54?.anchor58)pressureKit58.close59(shot54);
      // 保命阶段仍能累计打断。只显示真实的反制进度，不把它记成生命伤害或命中连击。
      if(!counterProgress59)impact57('block',at,true,t||q.part||B,u,v);
      else if(B.breakAt58!==sim)impact57('weak',at,true,q.part||B,u,v);
    }
    return false;
  }
  const broken57=piece57>0&&q.part.life<=0||plate57&&t.plateFloor===1;
  if(direct57&&lost54>0){
    if(endless)chill(q);
    pressureKit58.mark(shot54,q);
    if(weak54){addPressure58('weak');boostWave58('weak')}
  }
  if(broken57&&lost54>0)addPressure58('break');
  const material=broken57?'break':guarded57?'armor':iced58?'ice':'flesh';
  const kill=big&&!!(t?.monsterId||seaNames[t?.kind])||q.type==='boss'&&B.dead;
  const kind=broken57?'break':guarded57?'armor':critical?'crit':weak54||t?.isGold?'weak':
    iced58?'ice':kill?'kill':'normal';
  if(!big||!t?.elite||broken57)impact57(kind,at,direct57,t||q.part||B,u,v);
  if(kill&&!t?.elite&&kind!=='kill')impact57('kill',at,false,t,u,v);
  if(t?.monsterId&&t.live){
    const size=broken57 ? .21 : perfect59 ? .19 : guarded57 ? .039 : heavy59 ? .15 :
      iced58 ? .086 : critical||weak54 ? .134 : direct57 ? .074 : .04;
    const hold=t.kickType58==='break' ? .26 : t.kickType58==='ice' ? .18 : .086;
    if(sim-(t.kick57??-1)>hold||size>t.kickSize57){
      // 主弹在本帧就显出受击姿态。下一帧先由赛道恢复原骨架，再按时间衰减。
      t.kick57=sim-(direct57 ? .018 : 0);t.kickSize57=size;t.kickType58=material;
      if(direct57&&t.o&&!reduced){restoreKick58(t);materialKick58(t)}
    }
  }
  if(big||broken57||direct57&&sim-(G.lastSpray57??-1)>.064){
    G.lastSpray57=sim;splash(at,big,material);
  }
  if(kill||broken57||direct57&&q.type==='boss'||heavy59)strikeFx59(q,at,material,kill,heavy59,perfect59,weak54);
  if(lost54>0){
    if(endless)recordDamage54(q,lost54,source,critical,weak54,shot54?.style,u,v,guarded57);
    notifyImpact59(q,lost54,source,shot54,weak54,broken57,big||q.type==='boss'&&B.dead,critical,iced58);
    if(endless&&direct57){
      if(q.type==='boss'||t?.monsterId)wakeOnHit54(q,lost54,source);
      legendKit56.onHit(q);
      if(broken57)pressureKit58.follow(q);
    }
  }
  if(big||q.type==='boss'&&source==='gun'&&sim-G.lastFire>.38){combo();G.lastFire=sim}
  if(direct57&&lost54>0)relicImpact53(q,critical);
  if(n){
    const score=points(n*(G.air>.2&&!G.super?2:1),true);
    if(big||G.lastFire===sim)addText('+'+score,t?.isGold?'#ffe13e':'#ffffff',u,Math.max(.22,v-.055),.72);
  }
  return true;
}
function blast(at,r,power,exclude){
  for(const q of shootables()){
    if(q.ref&&q.ref===exclude)continue;
    if(q.type!=='boss'&&q.p.distanceToSquared(at)<r*r)damage(q,power,'blast');
  }
}
const lineSlots58=Array.from({length:46},()=>({a:[0,0],b:[0,0]}));
let lineCursor58=0,lineAt58=-1,sideLines58=0;
function tracer(a,b,style,scale=1,shot=null,depth=0,contact=false){
  const quality=fxQuality57(),cap=reduced?10:[12,20,32,46][quality];
  const main=!!shot,rapid=main&&G.wait<G.cadence/6;
  if(lineAt58!==sim){lineAt58=sim;sideLines58=0}
  // 副射只收束连线。目标命中点由 impact57 独立保留，不占用主炮弹道预算。
  if(!main&&++sideLines58>(reduced?1:[2,3,5,7][quality]))return;
  if(depth>(reduced?1:quality+2))return;
  if(rays.length>=cap){
    let i=rays.findIndex(o=>!o.main);
    if(i<0&&!main)return;
    if(i<0)i=rays.findIndex(o=>o.depth58);
    if(i<0&&depth)return;
    if(i<0)i=rays.findIndex(o=>!o.volley58);
    if(i<0)return;
    rays.splice(i,1);
  }
  // HUD 自行移除已画完的线。只借用不在显示队列中的槽，端点立即复制。
  let o;
  do{o=lineSlots58[lineCursor58];lineCursor58=(lineCursor58+1)%lineSlots58.length}while(rays.includes(o));
  o.a[0]=a[0];o.a[1]=a[1];o.b[0]=b[0];o.b[1]=b[1];
  o.style=style;o.main=main;o.level=shot?.level||0;o.charged=!!shot?.charged;
  o.paint=main?shotPaint57(shot):null;
  o.t=0;
  o.len=shot?.volley58 ? .164 : o.charged ? .131 : rapid ? .077 : main ? .106 : .072;
  o.depth58=depth;o.contact58=contact;o.volley58=!!shot?.volley58;
  o.scale=main?scale/(1+.18*depth):Math.min(1.16,scale*.64);
  o.alpha=main?(o.volley58?1:rapid&&G.shots%2?.72:1)/(1+.23*depth):reduced?.25:.43;
  o.seed=sprayRand58();
  rays.push(o);
}
// 松开、失焦和蓄力切换只中断连射。已经发射的那一轮仍要等完冷却。
function releaseFire55(){
  G.fireHeld55=false;
  G.wait=Math.max(0,G.wait);
}
function spray(charged=false,perfect=false,charge=0){
  if(G.state!=='race'||G.hp<=0||G.charging||pendingShot59)return;
  if(G.wait>0){
    // 单发缓存只覆盖冷却末段。保留松手时的判定档和瞄点，不攒发数也不提前扣冷却。
    if(G.wait<=shotBuffer59*G.cadence){
      const [x,y]=cross();
      pendingShot59={charged,perfect,charge,u:x/W,v:y/H,left:shotBuffer59};
    }
    return;
  }
  // 按下时的点射没有前一帧的射击额度。
  G.fireHeld55=false;
  fireRound55(charged,true,perfect,charge);
}
function gunScreen58(){
  const gunPoint=G.chase?gun:fpGun;
  const muzzle=gunPoint.localToWorld(gunOrigin58.set(0,0,-.675));
  return project(muzzle,[0,0],G.chase?view:firstCam);
}
function fireRound55(charged,feedback,perfect=false,charge=0,queue=null){
  const [x,y]=queue?[queue.u*W,queue.v*H]:cross(),level=gun54(),style=gunStyle54(level);
  const heavy=charged||style==='ocean';
  G.wait=shotInterval54(level,style,charged);
  G.shots++;G.fireAt58=sim;
  if(heavy)G.heavyAt58=sim;
  const origin=gunScreen58();
  const shot={x,y,level,style,charged,heavy,perfect,charge59:charge,id59:G.shots,armed58:pressureKit58.armed()};
  if(feedback)fireCue57(shot,origin);
  try{
    const main=fireWeaponVolley(shot,origin);
    if(main)primaryConnected(main);
    extraShots(origin,shot);
    if(shot.anchor58)pressureKit58.release(shot,origin);
  }finally{pressureKit58.close59(shot)}
}
function fireStep55(dt){
  const held=G.state==='race'&&!G.charging&&(G.fire||keys.has('KeyJ'));
  const sustained=held&&G.fireHeld55;
  G.fireHeld55=held;
  // 只在连续按住时保留本步越过冷却终点的时间。松手后的空闲时间绝不折算为弹药。
  let remaining=G.wait-dt*G.cadence;
  G.wait=Math.max(0,remaining);
  if(pendingShot59){
    const queue=pendingShot59;
    queue.left-=dt;
    if(G.state!=='race'||G.hp<=0||G.charging)pendingShot59=null;
    else if(G.wait<=0&&queue.left>=remaining/G.cadence-1e-6){
      pendingShot59=null;
      fireRound55(queue.charged,true,queue.perfect,queue.charge,queue);
      return;
    }else if(queue.left<=0)pendingShot59=null;
  }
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
  const frame=shotFrames58.pop()||newShotFrame58();
  try{return castVolley58(shot,origin,copyFrom,frame)}
  finally{
    frame.line.length=frame.depths.length=0;frame.seen.clear();
    shotFrames58.push(frame);
  }
}
function castVolley58(shot,origin,copyFrom,frame){
  const {x,y,level,style,charged,heavy}=shot,list=shootables();
  const width=shotWidth59(style,charged);
  const radiusScale=heavy?(1+boostOf('boom')/100)*(1+relicPower53('worm')/100)*legendKit56.radius()*(copyFrom?1:mainRadius58()):1;
  const specialPower=magazine54(style),power=roundPower54(level,style,charged);
  const splashPower=specialPower*(charged&&!copyFrom?chargeFactor58():1);
  const source=copyFrom?'riderCopy':'gun';
  const spread=spread59(level,style,heavy);
  const single=style!=='laser'&&level<4&&!charged;
  const {a,b,aim,seen}=frame;
  const color=G.overdrive?'gold':charged?'ocean':style,size=charged?2.4:heavy?1.6:1;
  let firstImpact=null;
  for(const step of spread){
    const ax=clamp(x+step*H,0,W);
    a[0]=origin[0]+Math.sign(step)*.021;a[1]=origin[1];
    b[0]=ax/W;b[1]=y/H;
    const victims=cast(ax,y,list,width,frame,single);
    aim.copy(frame.from).addScaledVector(frame.dir,24);
    if(style==='fishgun'&&!charged){
      const q=victims[0]||seekTorpedo59(list);
      if(q){
        const o=grab('torpedo');
        if(copyFrom)o.position.copy(copyFrom);else o.position.set(G.x+.25,G.air+1.77,-1.38);
        launchMissile59(o,q,source,power,.6+nozzle,copyFrom?null:shot);
        continue;
      }
    }
    if(style==='ice'){
      const near=victims[0]?.p||aim;
      const freeze=freezeTime58(3.15);
      for(const q of list)if(q.ref&&q.p.distanceToSquared(near)<7.55*7.55)q.ref.ice=freeze;
      burst(near.x,near.y,near.z,3.93,0xb5ffff);
    }
    if(style==='vortex'){
      const near=victims[0]?.p||aim;
      for(const q of list)if(q.ref&&q.p.distanceTo(near)<10.7){
        const offset=(near.x-q.p.x)*.67;
        q.ref.x=clamp(q.ref.x+offset,-4,4);q.ref.ice=freezeTime58(.44);
        if(q.type==='target')q.ref.y=clamp(mix(q.ref.y,near.y-levelY(q.ref.d),.48),1.48,4.4);
        tracer(project(q.p),project(near),'vortex',.67);
      }
      burst(near.x,near.y,near.z,4.15,0xd279ff);
    }
    let depth=0;
    for(let i=0;i<victims.length;i++){
      const q=victims[i];
      if(!alive(q))continue;
      const point=contactPoint58(frame,q,frame.depths[i]);
      project(point,b);
      tracer(a,b,color,size,copyFrom?null:shot,depth++,true);
      a[0]=b[0];a[1]=b[1];
      if(seen.has(q))continue;
      seen.add(q);
      if(!damage(q,power,source,shot,point,b))continue;
      if(!firstImpact)firstImpact=q;
      if(heavy){
        blast(q.p,(charged?5.18:3.9)*radiusScale,3.78*splashPower,q.ref);
        if(!reduced&&depth<=fxQuality57()+1)burst(point.x,point.y,point.z,(charged?4.42:3.33)*radiusScale,0x76fdff);
      }
      if(style==='bolt'){
        let prev=q;
        for(let n=0;n<4;n++){
          let next=null,best=15.84*15.84;
          for(const k of list)if(alive(k)&&!seen.has(k)){
            const d=k.p.distanceToSquared(prev.p);
            if(d<best){best=d;next=k}
          }
          if(!next)break;
          tracer(project(prev.p),project(next.p),'bolt');seen.add(next);damage(next,1.82*specialPower,'chain');prev=next;
        }
      }
    }
    if(!victims.length&&frame.dir.y<-.052){
      const p=aim.copy(frame.from).addScaledVector(frame.dir,Math.max(.1,-frame.from.y/frame.dir.y));
      if(p.z<-.67&&abs(p.x)<7){
        project(p,b);
        splash(p,heavy);
        if(heavy){burst(p.x,.15,p.z,4.21*radiusScale,0x6ffbff);blast(p,4.28*radiusScale,3*splashPower)}
      }
    }
    if(!depth)tracer(a,b,color,size,copyFrom?null:shot);
  }
  if(endless&&!copyFrom){
    if(level>=6)firePower54(shot,origin,list,firstImpact,frame);
    legendKit56.volley();
  }
  return firstImpact;
}
function weaponTick(dt,dz){
  chargeTick59();
  barrelTrim58.update();
  attachments[G.chase?0:1]();
  fireStep55(dt);
  if(G.state!=='race')return;
  if(G.pet){
    G.petWait-=dt*G.cadence;
    if(G.petWait<=0){
      G.petWait=.79;
      let q=endless?lockList()[0]:null;
      if(!endless)for(const o of shootables())if(alive(o)&&o.p.z< -1.35&&(!q||o.p.z>q.p.z))q=o;
      if(q){
        petOrigin58.copy(duck.position);petOrigin58.y+=1.068;
        tracer(project(petOrigin58),project(q.p),'gold',.69);damage(q,.91,'duck');
      }
    }
  }
  for(const m of missiles){
    m.age+=dt;
    let q=null;
    if(m.age<=1.8)for(const o of shootables()){
      if(o.type===m.kind&&o.ref===m.ref&&o.part===m.part&&o.ref?.generation===m.generation&&alive(o)){
        q=o;break;
      }
    }
    if(!q){m.live=false;continue}
    m.o.position.z+=dz;
    const v=missileDelta58.subVectors(q.p,m.o.position),d=v.length();
    m.o.position.addScaledVector(v,Math.min(1,54*dt/Math.max(.001,d)));
    m.o.rotation.y=Math.atan2(-v.x,-v.z);
    if(d<54*dt+m.radius){
      m.live=false;
      const contact=m.o.position,shot=m.shot58;
      try{
        if(damage(q,m.power,m.source,shot,contact)&&m.source==='gun'){
          primaryConnected(q);
          if(shot?.anchor58)pressureKit58.release(shot,gunScreen58());
        }
      }finally{pressureKit58.close59(shot)}
      burst(contact.x,contact.y,contact.z,2.66,0xffd447);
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
  cancelShot59();releaseFire55();G.charging=true;hitAudio57('wind59');
}
function chargeEnd(){
  if(!G.charging)return;
  const charge=G.charge,perfect=perfectReady59();
  cancelShot59();releaseFire55();
  spray(charge>=chargeThreshold59,perfect,charge);
}
