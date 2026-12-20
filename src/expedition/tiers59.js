// 圈数只选战斗规则。速战奖励读真实站次，主线试用读已结算的航程记录。
const tierPath59=[
  {start:1, name:'新手航程',hint:'瞄准金环，跳跃或闪避重击',windup:.14,guard:.94},
  {start:5, name:'海湾猎手',hint:'击破弱点，寻找进化搭档',windup:.06,guard:1},
  {start:9, name:'深海远征',hint:'沿安全带反制，搭配觉醒与遗物',windup:0,guard:1},
  {start:17,name:'风暴战区',hint:'先拆侧翼，留意支援和双刃代价',windup:0,guard:1.02},
  {start:25,name:'破浪大师',hint:'击中弱点，提早撤下防壁',windup:0,guard:1.04},
  {start:33,name:'深渊试炼',hint:'用试炼传奇应对护卫与回射',windup:0,guard:1.06},
  {start:49,name:'传奇航程',hint:'交替使用专精，准备第二次反制',windup:-.04,guard:1.08},
  {start:65,name:'无限风暴',hint:'留意本圈变阵，调整专精和传奇',windup:-.04,guard:1.08}
];
function tier59(lap=lap54()){
  for(let i=tierPath59.length-1;i>0;i--)if(lap>=tierPath59[i].start)return tierPath59[i];
  return tierPath59[0];
}
// 共享同一周种子的航线按相同次序轮换，不消耗出怪、抽牌或遗物的随机序列。
function stormVariant59(lap){
  if(lap<65||weekly56)return '';
  return ['强援','坚甲','疾风'][(lap-65+stream53(G.tourSeed,659)%3)%3];
}
function tierLabel59(lap){
  const variant=stormVariant59(lap);
  return tier59(lap).name+(variant?' · '+variant:'');
}
function tierHint59(){
  const lap=lap54(),tier=tier59(lap);
  if(weekly56)return region53().advice;
  const variant=stormVariant59(lap);
  if(variant)return variant+' · '+{强援:'支援提前轮换，先清侧翼',坚甲:'打断门槛提高，先拆右侧',疾风:'首领出招加快，提前换道'}[variant];
  const trial=CONFIG.power.legend.boons[trialId59()];
  if(trial)return '试用「'+trial.name+'」至第 '+(Math.floor(G.voyages/4)*4+4)+' 圈';
  return lap===tier.start?tier.name+' · '+tier.hint:region53().advice;
}
function tierRelics59(pool,lap){
  const stage=tier59(lap).start;
  const chosen=r=>!!G.runRelics[r.id],fits=r=>!!awakeKit54.relicStyles(r.id);
  if(stage===1)return pool.filter(r=>['heart','whale','edge','chip'].includes(r.id));
  if(stage===5){
    // 还没觉醒时，由已经完成的进化推荐两条分支对应的遗物。
    const possible=new Set(R.evolved.flatMap(id=>awakeKit54.paths.get(id).map(c=>CONFIG.awaken.styles[c.style].relic)));
    return pool.filter(r=>possible.has(r.id));
  }
  if(stage===17&&R.mods58.length){
    const partners={boost:'blast',glass:'heart',cold:'worm',storm:'edge',berserk:'fang',frame:'surge'};
    const ids=R.mods58.map(k=>partners[k]);
    const cost=pool.filter(r=>ids.includes(r.id));
    if(cost.length)return cost;
  }
  if(stage===25){
    const pierce=pool.filter(r=>['fang','blast','edge'].includes(r.id)&&fits(r));
    if(pierce.length)return pierce;
  }
  const aligned=pool.filter(fits);
  const upgrade=aligned.filter(chosen);
  if(stage>=33&&upgrade.length)return upgrade;
  if(aligned.length)return aligned;
  return pool.filter(chosen);
}

// 第 32、36、40、44 胜后各选一个能力，随后的四个主线岛有效。
// 选择随已有 laps56 存档，只读该段起点的记录。隐藏航线、速战及训练没有试用槽。
function trialId59(){
  if(!endless||weekly56||practice56||G.secret||!(G.voyages>=32&&G.voyages<48)||isRush58())return '';
  const id=G.laps56?.[Math.floor(G.voyages/4)*4-1]?.legendTrial59;
  return typeof id==='string'&&Object.hasOwn(CONFIG.power.legend.boons,id)?id:'';
}
// legendKit56 的 hasBoon58 在本局正式槽以外调用此入口，试用沿用原有伤害、冷却和触发预算。
function trialBoon59(id){return trialId59()===id}
function boonOffers59(peak){
  const cfg=CONFIG.power.legend.boons,active=legendKit56.specId(),state=legendDump56();
  const preferred={
    siege:['rift','tide','execute58'],prism:['ring','execute58','lock57'],volley:['tempest','drive','circuit58']
  }[active]||['tide','drive','ring'];
  const previous=peak?'':G.laps56[G.voyages-5]?.legendTrial59;
  const pool=Object.keys(cfg).filter(id=>id!==previous&&!state.boons.includes(id)&&
    (id!=='dual58'||state.specs.length>1)&&
    (id!=='chorus'||state.slots.length)&&(id!=='tempest'||G.level>=7));
  const choices=[];
  function draw(wanted){
    const best=pool.filter(id=>wanted.includes(id));
    const bag=best.length?best:pool;
    const id=bag[stream53(G.tourSeed+G.voyages,593+choices.length)%bag.length];
    choices.push(id);pool.splice(pool.indexOf(id),1);
  }
  draw(preferred);
  draw(['reflect58','will58','ring']);
  draw(['rift','sky57','circuit58','execute58','drive','lock57','tempest']);
  return choices;
}
function offerBoons59(peak,take){
  const end=G.voyages+4;
  const cards=boonOffers59(peak).map((id,i)=>({
    ...CONFIG.power.legend.boons[id],shade:'#402574',tint:'#ffe28b',
    tag:i===0?'适配当前主炮':i===1?'防守与反制':'主动进攻',
    action:peak?'装备至完赛':'试用至第 '+end+' 圈',next:()=>take(id)
  }));
  expeditionPanel53(peak?'第 57 圈 · 传奇强化':'深渊试炼 · 试用一项传奇',
    peak?'装入一个传奇槽，带入最后两站。':'第 '+(end-3)+' 至 '+end+' 圈主线生效 · 不占正式槽，隐藏航线暂停。',cards);
}
function trialBeforeGate59(next){
  const n=G.voyages,row=G.laps56[n-1];
  if(!endless||practice56||weekly56||isRush58()||G.lastWin?.secret||n<32||n>44||n%4||!row||row.legendTrial59){
    next();return;
  }
  offerBoons59(false,id=>{
    if(row.legendTrial59||G.laps56[n-1]!==row||G.voyages!==n)return;
    row.legendTrial59=id;sound('gold');next();
  });
}

// 巅峰各站从当局实装配备读写，保留已花费的核心、冷却与专精分支。
function offerPeak59(step,next){
  const win=G.lastWin,row=G.laps56[step-1];
  function accept(label){
    if(win!==G.lastWin||step!==G.rushCleared58||row.reward59||!G.routeWait)return false;
    row.reward59=label;
    return true;
  }
  if(step===2){
    const relics=['flame','permafrost','thunder'].map(id=>relicTable53.get(id));
    const cards=relics.map(r=>relicCard53(r,'带入后三站',()=>{
      if(accept(r.name))equipRelic53(r,null,next);
    }));
    expeditionPanel53('第 53 圈 · 火山宝库','从三件传说遗物中选一件，保留至本次挑战结束。',cards);
    return;
  }
  const state=legendDump56();
  if(step===3){
    // 57 圈时已达到首个正式传奇槽的门槛，只装入这一次所得，不补发模拟圈数的奖励。
    offerBoons59(true,id=>{
      if(!accept(CONFIG.power.legend.boons[id].name))return;
      state.award=1;state.boons=[id];
      legendRestore56(state);sound('gold');next();
    });
    return;
  }
  const cfg=CONFIG.power.legend,slot=state.specs[state.active],max=cfg.costs.length+1;
  function apply(id,level,branch=''){
    if(!accept(cfg.specs[id].name+' Lv.'+level))return;
    slot.id=id;slot.level=level;slot.branch57=branch;
    state.reselectAt=G.voyages+cfg.period;
    legendRestore56(state);sound('gold');next();
  }
  function refit(id,level){
    if(level<max){apply(id,level);return}
    const finals=cfg.finals57[id];
    expeditionPanel53('决战重配 · '+cfg.specs[id].name,'选定一条满级分支，保留备用专精和冷却。',[
      ...finals.map(f=>({name:f.name,desc:f.desc,icon:cfg.specs[id].icon,tag:'终极分支',action:'装入分支',
        next:()=>apply(id,level,f.id)})),
      {name:'重新选择',tag:'返回',icon:'arrow-counter-clockwise',desc:'本次选择尚未生效。',action:'返回重配',next:show}
    ],true);
  }
  function show(){
    const others=Object.keys(cfg.specs).filter(id=>!state.specs.some(s=>s.id===id));
    const cards=[slot.id,...others].map(id=>{
      const same=id===slot.id,s=cfg.specs[id],level=Math.min(max,slot.level+Number(same));
      return {tag:same?'现有专精 · Lv.'+slot.level:'保留等级',name:s.name,desc:s.desc,icon:s.icon,
        tint:s.color,shade:'#12365b',action:same&&slot.level===max?'选择终极分支':(same?'强化至':'换为')+' Lv.'+level,
        next:()=>refit(id,level)};
    });
    expeditionPanel53('第 61 圈 · 决战重配','仅调整当前专精。保留传奇、备用专精、核心和剩余冷却。',cards);
  }
  show();
}
function peakFinish59(){
  const clean=G.laps56.filter(r=>r.clean).length,pacts=G.laps56.filter(r=>r.won).length;
  const stars=1+Number(clean>=1)+Number(clean>=3)+Number(pacts>=3);
  const grade=['','C','B','A','S'][stars];
  G.laps56[G.rushCleared58-1].reward59='逆潮之冠 '+grade+' 级';
  G.peak59={grade,stars,clean,pacts,time:G.elapsed,score:G.score,skill:legendSpec56(),perfect:G.perfect,
    rewards:G.laps56.map(r=>r.reward59||''),mods:R.mods58.slice()};
  return '完赛 · 逆潮之冠 '+grade+' 级';
}
