const relicTable53=new Map(CONFIG.relics.map((r,i)=>[r.id,{...r,i}]));
const relicPower53=id=>endless&&G.runRelics?.[id]?relicTable53.get(id).values[G.runRelics[id]-1]:0;
const relicPaint53={'稀有':['#165d90','#71eafa'],'史诗':['#693192','#efbaff'],'传说':['#974120','#ffdd64']};
let droneRig53=null;
function hideRelicDrones53(){if(droneRig53)droneRig53.visible=false}
function resetLapRelics53(){
  G.hourSpent=false;
  G.burns53=new Map();
}
function resetRelics53(){
  hideRelicDrones53();resetLapRelics53();
  Object.assign(G,{revived53:false,relicShots:0,relicFish:0,droneWait:0,shellDue:Infinity,armDue:Infinity});
}
function relicList53(){
  const held=Object.keys(G.runRelics);
  return `<h3>远征遗物 · ${held.length}/${tourRules.relicSlots}</h3>`+
    (held.length?held.map(id=>{
      const r=relicTable53.get(id);
      return `<p><b>${r.name} Lv.${legendRelicLevel56(id)}</b>　${legendResonance56(id)} ${r.desc}</p>`;
    }).join(''):'<p>击败首领后可选择一件遗物。</p>');
}
function finishRelics59(){
  legendBeforeGate56(()=>trialBeforeGate59(offerGate53));
}
function equipRelic53(r,replace,next=finishRelics59){
  if(G.lastWin.relicTaken59)return;
  G.lastWin.relicTaken59=true;
  const old=relicPower53('heart');
  if(replace)delete G.runRelics[replace];
  const tier=G.runRelics[r.id]=(G.runRelics[r.id]||0)+1;
  G.tourLog.relics[r.i]++;
  const delta=relicPower53('heart')-old;
  G.maxHp=Math.max(1,G.maxHp+delta);
  if(delta>0)healRider(delta,'深海之心');
  else G.hp=Math.min(G.hp,G.maxHp);
  if(r.id==='whale')G.shellDue=Math.min(G.shellDue,sim+relicPower53('whale'));
  if(r.id==='arm')G.armDue=sim+1;
  if(replace==='whale')G.shellDue=Infinity;
  if(replace==='arm')G.armDue=Infinity;
  if(replace==='drones')hideRelicDrones53();
  legendKit56.sync();
  G.relicMessage=r.name+' Lv.'+tier+(legendResonance56(r.id)?' · '+legendResonance56(r.id):'');
  sound('gold');next();
}
function relicCard53(r,action,next){
  const [shade,tint]=relicPaint53[r.rarity];
  const style=awakeKit54.relicStyles(r.id);
  const desc=r.desc+(style?'　搭配当前觉醒「'+style+'」。':'');
  return {tag:r.rarity+' · '+regions[r.map].name,shade,tint,icon:r.icon,name:r.name,desc,action,next};
}
function offerRelics53(){
  const held=Object.keys(G.runRelics);
  const pool=[...relicTable53.values()].filter(r=>(G.runRelics[r.id]||0)<tourRules.maxRelicLevel&&!(r.id==='phoenix'&&G.revived53));
  const draw=predicate=>{
    const bag=pool.filter(predicate);
    const r=(bag.length?bag:pool)[Math.floor(tourRandom53('relic')*(bag.length||pool.length))];
    pool.splice(pool.indexOf(r),1);return r;
  };
  const {n,ms,clean,secret}=G.lastWin;
  const rare=secret==='dragon'||tourRandom53('relic')<(region53().risk>=4?.46:.17)+(G.lastWin.pact||0)*.045;
  // 第一件保留当地掉落与契约概率。第二件从成长阶段和现有配装中找搭档，
  // 第三件继续提供新装备。每件只从独立遗物序列取一次随机数。
  const first=draw(r=>rare?r.rarity==='传说':r.map===G.map);
  const matched=!secret&&!weekly56?tierRelics59(pool,G.voyages):[];
  const picks=[first,draw(r=>matched.length?matched.includes(r):held.length>=tourRules.relicSlots?!!G.runRelics[r.id]:r.map===G.map),
    draw(r=>!G.runRelics[r.id])];
  const show=()=>{
    const cards=picks.map(r=>{
      const lv=G.runRelics[r.id]||0,full=!lv&&held.length>=tourRules.relicSlots;
      return relicCard53(r,lv?'强化至 Lv.'+(lv+1):full?'选择替换':'带上遗物',()=>{
        if(!full){equipRelic53(r);return}
        const options=held.map(k=>relicCard53(relicTable53.get(k),'换下 Lv.'+G.runRelics[k],()=>equipRelic53(r,k)));
        options.push({name:'重看三件遗物',tag:'重新选择',icon:'arrow-counter-clockwise',desc:'返回刚才的三件遗物。',action:'返回',next:show});
        expeditionPanel53('装备「'+r.name+'」','选择要换下的遗物 · 本局已使用的复活次数不会重置',options,true);
      });
    });
    cards.push({name:'保留装备',tag:'可跳过',icon:'arrow-fat-right',desc:'放弃本次遗物。补 1 次刷新，满额时改为恢复 1 心。',action:'跳过遗物',next:()=>{
      if(G.lastWin.relicTaken59)return;
      G.lastWin.relicTaken59=true;
      if(R.rolls<offerRules.rerollCap)R.rolls++;
      else healRider(1,'放弃遗物');
      finishRelics59();
    }});
    expeditionPanel53('首领遗物 · 任选一件',CONFIG.bosses[n].name+' · '+(ms/1000).toFixed(3)+' 秒'+(clean?' · 无伤击破':'')+(G.lastWin.pact?' · 潮位 '+G.lastWin.pact+' 契约达成':'')+' · 跨圈保留',cards,true);
  };
  show();
}
function relicSave53(amount){
  if(!endless||amount<G.hp)return false;
  if(relicPower53('hour')&&!G.hourSpent){
    G.hourSpent=true;G.ifr=relicPower53('hour');impactNote('黄金沙漏 · 挡下致命伤','shield',1.5);sound('glass');return true;
  }
  return false;
}
function revive53(){
  if(!endless||G.revived53||!relicPower53('phoenix'))return false;
  G.revived53=true;G.hp=Math.ceil(G.maxHp*relicPower53('phoenix')/100);
  G.ifr=3;G.inked=G.claw=G.slip=0;burst(G.x,2,-1,5,0xff9b31);
  warn('凤凰涅槃 · 复活一次',2.3,false,'feather');sound('gold');return true;
}
// 连锁闪电、灼烧、无人机只结算次级伤害，不能再触发主弹效果。
function relicImpact53(q,critical){
  if(!endless||G.state!=='race')return;
  const key=foeID(q);
  if(relicPower53('flame')&&q.type!=='target'&&alive(q)){
    const previous=G.burns53.get(key);
    if(previous&&previous.end>sim)previous.end=sim+3;
    else if(legendKit56.claimProc57())G.burns53.set(key,{end:sim+3,at:sim+.5});
  }
  if(critical&&relicPower53('thunder')&&legendKit56.canProc57()){
    const links=singleBossArea(shootables().filter(o=>foeID(o)!==key&&o.p.distanceTo(q.p)<13&&!(q.type==='boss'&&o.type==='boss'))).slice(0,2);
    if(!links.length||!legendKit56.claimProc57())return;
    let from=q.p;
    for(const other of links){
      chainBeam(from,other.p,'bolt',1.3);damage(other,1.4,'relic');from=other.p;
    }
  }
}
function relicVolley53(q){
  if(!endless||!relicPower53('permafrost')||++G.relicShots%8||!legendKit56.claimProc57())return;
  burst(q.p.x,q.p.y,q.p.z,10,0x74ffff);
  const duration=freezeTime58(relicPower53('permafrost'));
  for(const h of hazards)if(h.live&&poolPoint(h).distanceTo(q.p)<10)h.ice=Math.max(h.ice||0,duration);
  if(q.type==='boss')B.ice=Math.max(B.ice||0,freezeTime58(.48));
}
function dronePatrol53(dt){
  if(!droneRig53){
    droneRig53=group(actors);
    for(const s of [-1,1]){
      const g=group(droneRig53,s*1.5,0,0);
      egg(g,0x243e62,0,0,0,.34,.17,.31,10);
      egg(g,flat(0x42fff4),0,0,-.23,.16,.11,.12,8);
      for(const side of [-1,1]){
        box(g,gold,side*.29,0,0,.4,.064,.088);
        torus(g,flat(0x63fafa),side*.54,.05,0,.22,.036,'y',12,4);
      }
      batch(g);
    }
  }
  droneRig53.visible=true;
  droneRig53.position.set(G.x,G.air+2.62+sin(sim*5)*.12,-2.3);
  if((G.droneWait-=dt)>0)return;
  const enemies=lockList();G.droneWait=enemies.length?.74:.17;
  if(!enemies.length)return;
  for(const [i,g] of droneRig53.children.entries()){
    const q=enemies[i%enemies.length];if(!alive(q))continue;
    const from=g.position.clone().add(droneRig53.position);
    chainBeam(from,q.p,'ice',1.4);damage(q,relicPower53('drones'),'relic');
  }
}
function relicStep53(dt){
  if(sim>=G.armDue){G.mag=Math.max(G.mag,relicPower53('arm'));G.armDue=sim+10}
  if(sim>=G.shellDue&&!G.shield){
    G.shield=1;R.shieldTime=0;G.shellDue=sim+relicPower53('whale');pop('巨鲸之魂 · 护盾','#6ff');
  }
  if(relicPower53('drones'))dronePatrol53(dt);
  if(!G.burns53.size)return;
  let choices;
  for(const [k,b] of G.burns53){
    if(sim>b.end+.08||!relicPower53('flame')){G.burns53.delete(k);continue}
    if(sim<b.at)continue;
    b.at+=.5;choices??=shootables();
    const q=choices.find(x=>foeID(x)===k);
    if(!q){G.burns53.delete(k);continue}
    burst(q.p.x,q.p.y,q.p.z,.85,0xff732b);damage(q,relicPower53('flame')*.5,'relic');
  }
}
