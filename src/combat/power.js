// 等级只由永久的局内武器和变身下限决定。形态的实战能力不读取基地外观。
const arsenal54=CONFIG.power;
const powerClock54={next:{},window:[],head:0,sum:0,labels:[],labelIndex:0,wakeDepth:0,last:0,form:0,blocked:0,flash:0};
function gun54(){
  const lv=G.level||1;
  return Math.max(lv,G.super?5:1);
}
function gunName54(){return arsenal54.weapons[gun54()-1].name}
function combatForm54(){
  if(!endless)return 0;
  const stages=arsenal54.forms;
  for(let i=stages.length-1;i>0;i--)if(G.voyages>=stages[i].bosses)return i;
  return 0;
}
function form54(){return arsenal54.forms[combatForm54()].name}
function visualForm54(){
  const menu=G.state==='home';
  if(!menu&&!endless)return 0;
  const skin=G.cosmetic54;
  if(Number.isInteger(skin)&&skin>0&&skin<arsenal54.forms.length)return skin;
  return menu?0:combatForm54();
}
function coreGoal54(){
  if(!endless)return baseRules.coreCost[G.level-1]??baseRules.coresPerOverdrive;
  return arsenal54.weapons[G.level]?.cores??(legendKit56.cost()||arsenal54.overdrive.cores);
}
function resetPower54(){
  G.totalDamage54=G.peakDamage54=0;G.sources54={};
  const p=powerClock54;
  p.next={};p.window.length=p.labels.length=0;
  p.head=p.sum=p.blocked=p.flash=p.wakeDepth=p.labelIndex=0;
  p.last=G.voyages;p.form=combatForm54();
}
function upgrade54(){
  const p=powerClock54,cap=endless?arsenal54.weapons.length:baseRules.weaponCap;
  const before=G.level;
  while(G.level<cap&&G.cores>=coreGoal54()){
    const next=arsenal54.weapons[G.level];
    if(endless&&G.voyages<next.bosses){
      if(p.blocked!==next.level){
        p.blocked=next.level;
        pop('核心已存 · 第 '+next.bosses+' 圈后突破','#a3eaff',.38);
      }
      break;
    }
    G.cores-=coreGoal54();G.level++;p.blocked=0;
  }
  if(G.level!==before){
    pop('Lv.'+G.level+' '+arsenal54.weapons[G.level-1].name,'#9dffff',.44);
    if(endless&&G.level>5)burst(G.x,1.1,-1,3.7,0x69eaff);
    if(legendKit56.full())say('十级专精已开放 · 暂停选取或等本圈奖励',3);
  }
  if(endless&&G.level===cap&&legendKit56.bank())return;
  // 一次只用一组。最后一次突破多余的核心，在上一轮双倍伤害到期后继续触发。
  if(G.level===cap&&G.cores>=coreGoal54()&&(!endless||!G.overdrive)){
    G.cores-=coreGoal54();
    G.overdrive=Math.max(G.overdrive,endless?arsenal54.overdrive.seconds:baseRules.coreBoostSeconds);
    gain(10);pop('核心超载 · 双倍伤害','#ffe676',.44);
  }
}
const sourceNames54={
  gun:'主炮',riderCopy:'骑手分身',blast:'溅射',chain:'电弧',skill:'技能',evolution:'技能进化',
  duck:'小鸭',relic:'遗物',powder:'炸药桶',pulse54:'深海脉冲',storm54:'雷霆连锁',
  aurora54:'极光穿甲',rail54:'轨道束',tide54:'潮汐爆破',dash54:'疾风反击',twins54:'双炮齐射',
  crown54:'海神怒潮',sky54:'天空空袭',awaken54:'觉醒',
  spec56:'雷霆弹幕',storm56:'闪避雷暴',resonance56:'遗物共鸣',pressure58:'潮压齐射'
};
// 控制面板已有独立主炮数值行。其他使用方可传 true 一并生成这段数值。
function powerSummary54(includeStats=false){
  if(!endless)return '';
  const level=G.level,form=combatForm54(),next=arsenal54.weapons[level],up=arsenal54.forms[form+1];
  const stats=includeStats?gunStats54():null,special=G.special&&!G.super?' · '+lootInfo[G.fxMode][0]:'';
  const fmt=v=>Math.round(v).toLocaleString('zh-CN');
  const parts=Object.entries(G.sources54||{}).sort((a,b)=>b[1]-a[1])
    .map(([k,n])=>(sourceNames54[k]||'其他攻击')+' '+fmt(n));
  const gunInfo=arsenal54.weapons.slice(5,level).map(w=>{
    const left=Math.max(0,(powerClock54.next[w.level]||0)-sim);
    return '<p><b>'+w.name+' · '+(left?left.toFixed(1)+'s':'就绪')+'</b>　'+w.desc+'</p>';
  });
  return '<h3>'+form54()+' · Lv.'+gun54()+' '+gunName54()+special+'</h3>'+
    (stats?'<p><b>主弹 '+stats.power.toFixed(2)+'　连射 '+stats.rate.toFixed(2)+' 轮/秒　蓄力 '+stats.charged.toFixed(2)+'</b></p>':'')+
    (G.map===5?'<p>机械赛道的超频事件会额外缩短射击间隔。</p>':'')+
    '<p>'+arsenal54.forms.slice(form?1:0,form+1).map(f=>f.desc).join('')+'</p>'+
    (up?'<p>下一形态 · 通关 '+up.bosses+' 圈后成为'+up.name+'。</p>':'')+
    (next?'<p>'+next.name+' · 核心 '+G.cores+'/'+next.cores+
      (next.bosses?'，主线 '+G.voyages+'/'+next.bosses+' 圈。提前收集的核心会保留。':'。')+'</p>':
      '<p>'+legendCoreLabel56()+' · 已存 '+G.cores+' 枚核心。'+(legendKit56.full()?'在深潮契约中调整核心用途。':'每 '+coreGoal54()+' 枚触发 '+arsenal54.overdrive.seconds+' 秒双倍伤害。')+'</p>')+
    gunInfo.join('')+'<h3>累计伤害 '+fmt(G.totalDamage54)+' · 最高一秒 '+fmt(G.peakDamage54)+'</h3>'+
    '<p>'+(parts.join('　')||'尚未造成伤害')+'</p>';
}

// 同一帧内的多弹、技能、遗物合并在一个时间点。只保留最近一秒的数据。
function recordDamage54(q,lost,source,critical,weak,element,u,v,armor=false){
  if(!endless||!(lost>0)||!Number.isFinite(lost))return;
  const p=powerClock54,history=p.window,now=G.elapsed;
  G.totalDamage54+=lost;
  G.sources54[source]=(G.sources54[source]||0)+lost;
  while(p.head<history.length&&now-history[p.head].at>=1){
    p.sum-=history[p.head++].damage;
  }
  if(p.head===history.length){p.sum=0;history.length=p.head=0}
  else if(p.head>96){history.splice(0,p.head);p.head=0}
  const frame=history[history.length-1];
  if(frame&&frame.at===now)frame.damage+=lost;
  else history.push({at:now,damage:lost});
  p.sum=Math.max(0,p.sum)+lost;
  G.peakDamage54=Math.max(G.peakDamage54,p.sum);
  if(!(u>=-.03&&u<=1.03&&v>=-.08&&v<=1.08))return;
  const auto=source!=='gun';
  const kind=armor?'armor':critical?'crit':weak?'weak':
    element==='ice'||source==='pulse54'||q.ref?.ice>0?'ice':
    element==='bolt'||['chain','storm54','twins54','storm56','spec56'].includes(source)?'bolt':
    source==='tide54'||source==='crown54'||source==='pressure58'?'tide':'normal';
  const tags=p.labels,who=q.ref||q.part||B;
  for(let i=tags.length-1;i>=0;i--){
    const tag=tags[i];
    if(now-tag.at>.15)break;
    if(tag.who===who&&tag.kind===kind&&tag.auto===auto){tag.amount+=lost;return}
  }
  if(auto&&tags.reduce((count,item)=>count+Number(item.auto),0)>=(lowGraphics?3:6))return;
  const max=lowGraphics?7:arsenal54.damageLabels;
  if(tags.length>=max)tags.splice(0,tags.length-max+1);
  const slot=p.labelIndex;
  p.labelIndex=(slot+1)%5;
  tags.push({who,kind,amount:lost,at:now,u,v,slot,auto});
}
function wakeOnHit54(q,power,source){
  if(powerClock54.wakeDepth||G.state!=='race')return;
  powerClock54.wakeDepth++;
  try{awakenHit54(q,power,source)}finally{powerClock54.wakeDepth--}
}
// 章鱼两只眼共用 B.eye。击碎沙虫炸药桶时同时记桶和本体实损。
// 凤凰第一次归零当场涅槃，第二条生命不能抵扣刚才的伤害。
function strikeMeasured54(q,power){
  const part=q.part&&!q.part.iris?q.part:null;
  const core=B.eye,armor=part?.life||0,firstLife=B.id==='phoenix'&&!G.flying;
  strikeBoss(q,power);
  const left=firstLife&&G.flying?0:Math.max(0,B.eye);
  return Math.max(0,core-left)+(part?Math.max(0,armor-Math.max(0,part.life)):0);
}
function weakPoint54(q){
  if(q.type==='boss'){
    // 蓄力时弱点加成、飘字和打断共用金环的命中判定。普通阶段沿用破甲规则。
    const marked=B.titan?.counterTarget55(q);
    return marked??(q.part&&!q.part.iris?false:exposed()||B.phase<B.opening);
  }
  return !!(q.ref?.exposed53||q.ref?.spec?.map===6&&G.lit);
}
function armoured54(q){
  if(q.type==='boss')return true;
  const h=q.ref;
  return !!(h?.monsterId&&(h.elite||h.exposed53||plateIntact53(h)||(h.move?.guard??1)<1));
}
function powerReady54(key){return !(powerClock54.next[key]>sim)}
function armPower54(key,delay){powerClock54.next[key]=sim+delay}
function picked54(list,cap){
  // 每个范围技能只选首领的一个部位。穿甲不会跳过锁定的核心、潜水或涅槃保护。
  const result=[];
  let hasBoss=false;
  for(const q of list){
    if(!alive(q))continue;
    if(q.type==='boss'){
      if(hasBoss)continue;
      hasBoss=true;
    }
    result.push(q);
    if(result.length===cap)break;
  }
  return result;
}
function autoAim54(range,cap){
  const start=pilot();
  const choices=shootables().filter(q=>q.type!=='target'&&q.p.z<-.16&&q.p.distanceToSquared(start)<=(range+q.r)**2);
  choices.sort((a,b)=>Number(legendKit56.marked(b))-Number(legendKit56.marked(a))||enemyOrder(a)-enemyOrder(b)||b.p.z-a.p.z);
  return picked54(choices,cap);
}
function formVolley54(type){
  const form=arsenal54.forms[type];
  const twin=type===3,crown=type===4,sky=type===6;
  const list=autoAim54(form.radius||39,form.targets||2);
  if(!list.length&&!crown)return false;
  const center=pilot();
  if(crown){
    burst(center.x,.22,center.z,form.radius,0xffdf45);
    sparkMark(center,0xffdf45,2.18);
  }
  if(twin)powerClock54.flash=.17;
  const n=twin?2:list.length;
  for(let i=0;i<n;i++){
    if(G.state!=='race'||B.dead&&G.stage===3)break;
    const q=list[i%list.length];
    if(!alive(q))continue;
    const from=sky?q.p.clone():center.clone();
    if(sky){from.y+=6.2;from.z-=1.2}
    else if(twin){
      from.x+=i?.84:-.84;from.y+=.35;from.z-=.78;
    }
    chainBeam(from,q.p,crown?'gold':twin?'bolt':'ice',sky?2.3:1.27);
    if(crown||sky)burst(q.p.x,q.p.y,q.p.z,1.82,crown?0xffd731:0x71edff);
    damage(q,form.power,crown?'crown54':twin?'twins54':sky?'sky54':'dash54');
  }
  return true;
}
function dashPower54(){
  if(!endless||G.state!=='race')return;
  legendKit56.perfect();
  const form=combatForm54();
  for(const i of [1,6])if(form>=i&&powerReady54('dash'+i)&&formVolley54(i)){
    armPower54('dash'+i,arsenal54.forms[i].cooldown);
  }
}
function transformPower54(){
  if(endless&&combatForm54()>=4&&G.state==='race')formVolley54(4);
}
function powerTick54(dt){
  if(!endless||G.state!=='race')return;
  legendTick56(dt);
  if(G.state!=='race')return;
  const p=powerClock54,form=combatForm54();
  if(p.last!==G.voyages){
    p.last=G.voyages;
    if(G.cores>=coreGoal54())upgrade54();
    if(p.form!==form){
      p.form=form;pop('形态进阶 · '+form54(),'#ffe56c',.32);
      sound('gold');
    }
  }else if(G.level===arsenal54.weapons.length&&!G.overdrive&&G.cores>=coreGoal54()&&
    (!legendKit56.full()||legendKit56.planned()))upgrade54();
  p.flash=Math.max(0,p.flash-dt);
  if(form>=3&&powerReady54('twins')&&!G.frozen54&&G.secret!=='gold'){
    armPower54('twins',formVolley54(3)?arsenal54.forms[3].cooldown:.21);
  }
}

// 高阶武器保留已解锁的招式。每轮主射击只检查一次，分身、溅射和连锁不回调这里。
function firePower54(shot,origin,choices,main,frame){
  if(!endless||shot.level<6||G.state!=='race')return;
  const {x,y,level,charged}=shot;
  const rules=arsenal54.weapons;
  let anchor=main;
  function beam(lv,source,style){
    if(level<lv||!powerReady54(lv))return;
    const w=rules[lv-1],line=picked54(cast(x,y,choices,w.width,frame),w.targets);
    if(!line.length)return;
    armPower54(lv,w.cooldown);
    anchor??=line[0];
    const {a,b}=frame;
    a[0]=origin[0];a[1]=origin[1];
    let depth=0;
    for(const q of line){
      if(!alive(q))continue;
      const at=contactPoint58(frame,q,frame.depths[frame.line.indexOf(q)]);
      project(at,b);tracer(a,b,style,lv===9?3.96:2.54,null,depth++,true);
      a[0]=b[0];a[1]=b[1];
      damage(q,w.power,source,null,at,b);
      if(!lowGraphics&&!reduced&&depth<=2)burst(at.x,at.y,at.z,lv===9?2.44:1.34,lv===9?0xffb14e:0x5bf7ff);
    }
  }
  beam(6,'pulse54','ice');
  if(level>=7&&anchor&&powerReady54(7)){
    const w=rules[6],used=new Set();
    let at=anchor.p;
    for(let i=0;i<w.targets;i++){
      let next=null,dist=w.radius;
      for(const q of choices){
        if(!alive(q)||used.has(q.type==='boss'?B:q.ref))continue;
        const d=q.p.distanceTo(at);
        if(d<dist){next=q;dist=d}
      }
      if(!next)break;
      if(!i)armPower54(7,w.cooldown*legendKit56.bonus('tempest'));
      used.add(next.type==='boss'?B:next.ref);
      if(dist<.12)tracer(origin,project(next.p),'bolt',1.55);
      else chainBeam(at,next.p,'bolt',1.64);
      damage(next,w.power,'storm54');
      at=next.p;
    }
  }
  if(level>=8&&powerReady54(8)){
    const q=anchor&&alive(anchor)&&armoured54(anchor)?anchor:
      cast(x,y,choices,.75,frame).find(o=>alive(o)&&armoured54(o));
    if(q){
      const w=rules[7];armPower54(8,w.cooldown);
      tracer(origin,project(q.p),'laser',2.26);sparkMark(q.p,0xc28dff,1.26);
      damage(q,w.power*(weakPoint54(q)?w.weakMultiplier:1),'aurora54');
    }
  }
  beam(9,'rail54','gold');
  if(level>=10&&charged&&powerReady54(10)){
    const w=rules[9];
    let center=anchor?.p;
    if(!center){
      ndc.set(x*2/W-1,1-y*2/H);ray.setFromCamera(ndc,view);
      center=ray.ray.at(22,frame.aim);
    }
    const radius=w.radius*legendKit56.radius()*mainRadius58(),power=w.power*chargeFactor58();
    const area=picked54(choices.filter(q=>q.p.distanceToSquared(center)<=(radius+q.r*.45)**2),w.targets);
    armPower54(10,w.cooldown);
    burst(center.x,center.y,center.z,radius,0x4efff9);
    sparkMark(center,0xffea93,3.4);
    for(const q of area){
      chainBeam(center,q.p,'ice',1.23);damage(q,power,'tide54');
    }
  }
}
