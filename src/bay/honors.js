// 存档初始化会在组合脚本加载期间执行。读档只调用函数声明，不依赖展台或排行榜初始化。
function bayExcluded56(){return weekly56||practice56||isRush58()}
function emptyHonors56(){
  const zeros=n=>Array(n).fill(0);
  return {
    riders:zeros(BAY.shop.hero.length),weapons:zeros(BAY.honors56.weapons.length),
    islands:zeros(CONFIG.maps.length),tides:zeros(CONFIG.bosses.length),
    met:zeros(CONFIG.bosses.length),extreme:zeros(CONFIG.bosses.length),breaks:zeros(CONFIG.bosses.length),
    brink:zeros(CONFIG.bosses.length),formVoyages:0,
    pacts:0,completed:0,counters:0,top:0,seasons:[],legendary:[],
    finals57:[],apex57:0,paint:{skin:'',bike:'',gun:'',trail:'',kill:'',barrel:'',ray:''}
  };
}
function honorNumbers56(list,size,limit=1e12){
  if(!Array.isArray(list)||list.length!==size)throw new Error('荣誉档案长度无效');
  return Array.from(list,n=>{
    if(!Number.isSafeInteger(n)||n<0||n>limit)throw new Error('荣誉档案数值无效');
    return n;
  });
}
function earnedBranches57(ids){
  const valid=Object.values(CONFIG.power.legend.finals57).flat().map(v=>v.id);
  if(!Array.isArray(ids)||ids.length>valid.length||new Set(ids).size!==ids.length||
     ids.some(id=>!valid.includes(id)))throw Error('终极分支战绩无效');
  return ids.slice();
}
function readHonors56(data,p,requireField,number,rules){
  const from56=rules==='5.6';
  const h=p.honors56,c=BAY.honors56;
  const maxTide=from56?6:CONFIG.pacts.tideLaps57.length;
  requireField(data&&typeof data==='object'&&!Array.isArray(data));
  h.met=honorNumbers56(data.met,h.met.length,1);
  h.formVoyages=number(data.formVoyages,p.maxVoyages54);
  requireField(CONFIG.power.forms[p.cosmetic54].bosses<=h.formVoyages);
  for(const k of ['riders','weapons','islands','tides','extreme','breaks','brink']){
    h[k]=honorNumbers56(data[k],h[k].length,k==='islands'?3:k==='tides'?maxTide:1e12);
  }
  for(const k of ['pacts','completed','counters','top'])h[k]=number(data[k],k==='top'?maxTide:1e12);
  if(!from56){
    h.finals57=earnedBranches57(data.finals57);
    h.apex57=number(data.apex57,h.pacts);
    requireField(!h.apex57||h.top>=9);
  }
  requireField(h.pacts<=h.completed&&!!h.top===!!h.completed&&!!h.pacts===(h.top>=4));
  requireField(h.riders.every((xp,i)=>!xp||p.owned.hero.includes(i)));
  const log=p.expedition;
  for(let i=0;i<h.tides.length;i++){
    if(log.bosses[i])h.met[i]=1;
    requireField(h.brink[i]<=h.breaks[i]&&(!h.breaks[i]||h.met[i]));
    requireField(h.extreme[i]<=log.bosses[i]&&(!h.tides[i]||log.bosses[i]>0));
    if(i>=h.islands.length)continue;
    const level=h.islands[i];
    requireField(!!level===!!log.bosses[i]);
    if(level>=2)requireField(h.tides[i]>=c.expert&&h.top>=c.expert);
    if(level===3)requireField(h.tides[i]>=c.legend&&h.top>=c.legend&&log.perfect[i]>0);
  }
  requireField(Array.isArray(data.seasons)&&data.seasons.length<=c.months);
  const months=new Set();
  for(const item of data.seasons){
    const id=item?.id;
    requireField(typeof id==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(id)&&!months.has(id));
    months.add(id);
    const row={id};
    for(const k of ['rides','growth','fair','bosses','clean','top','pacts','counters'])row[k]=number(item[k],k==='top'?maxTide:1e12);
    requireField(row.rides>0&&row.clean<=row.bosses&&row.top<=h.top&&row.pacts<=h.pacts&&row.counters<=h.counters);
    h.seasons.push(row);
  }
  h.seasons.sort((a,b)=>b.id.localeCompare(a.id));
  requireField(Array.isArray(data.legendary)&&data.legendary.length<=c.legendary.length);
  for(const n of data.legendary){
    const skin=c.legendary[number(n,c.legendary.length-1)];
    requireField(!h.legendary.includes(n)&&p.badges.includes(skin.badge));
    h.legendary.push(n);
  }
  requireField(data.paint&&typeof data.paint==='object');
  for(const k of Object.keys(h.paint)){
    if(from56&&(k==='trail'||k==='kill'))continue;
    if(rules!==p.rules&&rules!=='5.8'&&(k==='barrel'||k==='ray'))continue;
    const id=data.paint[k],item=id&&honorGear56(p,id);
    if(rules!==p.rules&&rules!=='5.8')requireField(typeof id==='string'&&!/^(pilot58|map58|kit58)-/.test(id));
    if(from56)requireField(typeof id==='string'&&!id.startsWith('challenge-'));
    requireField(id===''||item?.part===k&&item.owned);
    h.paint[k]=id;
  }
}

// 首次正式遭遇即开放练习。只写一次看见标记，不提前合并任何战果或奖励。
function canPractice56(n){
  return Number.isInteger(n)&&!!CONFIG.bosses[n]&&
    !!(profile.honors56.met[n]||profile.expedition.bosses[n]);
}
function honorMeet56(n){
  if(!endless||bayExcluded56()||!Number.isInteger(n)||!CONFIG.bosses[n])return;
  refreshBay();
  if(canPractice56(n))return;
  const next=bayClone(profile);
  next.honors56.met[n]=1;
  commitBay(next);
}
// 单次航行只保存增量。取回续玩点时整个替换，避免恢复时重复加熟练度或重复发奖。
let voyageHonors56=null;
function honorReset56(){
  const {islands,tides,extreme,breaks,weapons,brink}=emptyHonors56();
  voyageHonors56={version:2,rider:profile.equipped.hero,islands,tides,extreme,breaks,weapons,brink,finals57:[],
    lastWinMs:0,breakBase:0};
}
function honorDump56(){
  return !voyageHonors56||bayExcluded56()?null:bayClone(voyageHonors56);
}
function honorRestore56(data){
  if(bayExcluded56()||data?.version!==2)return false;
  try{
    const [rider]=honorNumbers56([data.rider],1,BAY.shop.hero.length-1);
    const [lastWinMs,breakBase]=honorNumbers56([data.lastWinMs,data.breakBase],2);
    const restored={version:2,rider,lastWinMs,breakBase,finals57:earnedBranches57(data.finals57)};
    const sizes=emptyHonors56();
    for(const k of ['islands','tides','extreme','breaks','weapons','brink']){
      restored[k]=honorNumbers56(data[k],sizes[k].length,k==='islands'?3:k==='tides'?CONFIG.pacts.tideLaps57.length:1e12);
    }
    if(restored.breaks.reduce((sum,n)=>sum+n,0)!==breakBase)return false;
    if(restored.brink.some((n,i)=>n>restored.breaks[i]))return false;
    if(restored.islands.some((level,i)=>level===3&&restored.tides[i]<BAY.honors56.legend||
      level===2&&restored.tides[i]<BAY.honors56.expert))return false;
    voyageHonors56=restored;
    return true;
  }catch{return false}
}
// 成功打断只来自射击、环境或金环极限横闪。普通红区的极限横闪也会增加 dodge，不能直接使用它。
function brinkWon56(run,count){
  const [shot,dodge,env]=G.counterTypes56;
  const settled=run.brink.reduce((sum,n)=>sum+n,0);
  return Math.max(0,Math.min(count,Math.min(dodge,G.breaks55-shot-env)-settled));
}
function honorWin56(n,clean){
  if(!endless||bayExcluded56()||!Number.isInteger(n)||!CONFIG.bosses[n])return;
  if(!voyageHonors56)honorReset56();
  const run=voyageHonors56,c=BAY.honors56;
  const at=Math.max(1,Math.round((G.titanStart??G.elapsed)*1000)+1);
  if(at<=run.lastWinMs)return;
  run.lastWinMs=at;
  const tide=G.tide56||0,count=Math.max(0,G.breaks55-run.breakBase);
  run.brink[n]+=brinkWon56(run,count);
  run.breaks[n]+=count;run.breakBase=G.breaks55;
  run.tides[n]=Math.max(run.tides[n],tide);
  if(tide>=c.legend||G.cycle>=c.extremeCycle)run.extreme[n]++;
  if(n<run.islands.length){
    const expert=G.pactReady56&&tide>=c.expert;
    const tier=expert&&tide>=c.legend&&clean?3:expert?2:1;
    run.islands[n]=Math.max(run.islands[n],tier);
  }
  const spec=legendSpec56(),match=Object.values(CONFIG.power.legend.specs).find(row=>row.short===spec);
  const i=c.weapons.findIndex(w=>w[0]===(match?.name||spec));
  if(i>=0)run.weapons[i]+=c.spec.boss+(clean?c.spec.clean:0)+count*c.spec.interrupt;
  const branch=legendKit56.branch57();
  if(branch&&!run.finals57.includes(branch))run.finals57.push(branch);
}

// 挑战只取已结算的长期计数。由同一份进度决定装扮、导入资格和结算提示。
function challengeValue57(p,stat){
  const h=p.honors56;
  const sum=values=>values.reduce((n,v)=>n+v,0);
  switch(stat){
    case 'breaks':case 'brink':return sum(h[stat]);
    case 'perfect':return sum(p.expedition.perfect);
    case 'masters':return h.weapons.filter(n=>n>=BAY.honors56.spec.ranks.at(-1)).length;
    case 'islands':return h.islands.filter(n=>n===3).length;
    case 'finals57':return h.finals57.length;
    case 'completed':case 'pacts':case 'counters':case 'formVoyages':case 'top':case 'apex57':return h[stat];
    default:return 0;
  }
}
// 只保留稳定的本地编号，不接受从文件传入的颜色、文案和模型索引。
function honorGear56(p,id){
  if(typeof id!=='string'||!/^(rider|weapon|legend|perfect|extreme|breaks|brink|challenge|pilot58|map58|kit58|job59|light59)-(0|[1-9]\d?)$/.test(id))return null;
  const [family,raw]=id.split('-'),n=Number(raw),h=p.honors56,c=BAY.honors56;
  if(family==='job59'){
    const row=CONFIG.counter59.careers[n];
    if(!row)return null;
    const value=p.beacons59.careers[n];
    return {...row,id,value,owned:value>=row.target};
  }
  if(family==='light59'){
    const m=CONFIG.maps[n];
    if(!m)return null;
    const value=litCount59(p.beacons59.towers[n]);
    return {id,name:CONFIG.counter59.looks[n],part:'gun',color:m.tint,trim:m.shade,goal:m.name+'灯塔',value,target:5,owned:value===5};
  }
  if(family==='pilot58'){
    const reward=BAY.mastery58.pilots[n];
    if(!reward)return null;
    const value=p.club58.quests[n];
    return {...reward,id,goal:BAY.shop.hero[n].name+' · '+reward.goal,value,owned:value>=reward.target};
  }
  if(family==='map58'){
    const m=CONFIG.maps[n],name=BAY.mastery58.islandSkins[n];
    if(!m||!name)return null;
    return {id,name,part:'skin',color:m.shade,trim:m.tint,goal:m.name+' · 达成传奇',value:h.islands[n],target:3,owned:h.islands[n]===3};
  }
  if(family==='kit58'){
    const reward=BAY.mastery58.armory[n],i=Math.floor(n/c.spec.ranks.length);
    if(!reward||!c.weapons[i])return null;
    const target=c.spec.ranks[n%c.spec.ranks.length],value=h.weapons[i];
    return {...reward,id,goal:c.weapons[i][0]+'熟练度',value,target,owned:value>=target};
  }
  if(family==='challenge'){
    const reward=c.challenges57[n];
    if(!reward)return null;
    const value=challengeValue57(p,reward.stat);
    return {...reward,id,value,owned:value>=reward.target};
  }
  if(family==='rider'||family==='weapon'){
    const hero=family==='rider',row=(hero?c.titles:c.weapons)[n];
    if(!row)return null;
    return {id,name:row[1],part:hero?'bike':'gun',color:row[2],trim:row[3],
      owned:hero?h.riders[n]>=c.rider.paintAt:h.weapons[n]>=c.spec.ranks[1]};
  }
  if(family==='legend'){
    const row=c.legendary[n];
    if(!row)return null;
    return {...row,id,part:'skin',owned:h.legendary.includes(n)};
  }
  const medal=c.medals.find(m=>m.id===family),boss=CONFIG.bosses[n];
  if(!medal||!boss)return null;
  const count=family==='perfect'?p.expedition.perfect[n]:h[family][n];
  return {id,name:boss.name+' · '+medal.name,part:medal.part,color:boss.tint54,trim:medal.trim,owned:count>0};
}
function honorTitle56(p,hero){
  const c=BAY.honors56;
  return p.honors56.riders[hero]>=c.rider.titleAt?c.titles[hero][0]:'';
}
// 渲染器每帧读取。正式换装、导入或重置均替换整份存档，试装不进入战斗。
function cosmetic57(){
  const paint=profile.honors56.paint;
  if(paintOwner57!==paint){
    const color=part=>{
      const item=honorGear56(profile,paint[part]);
      return item?.owned&&item.part===part?item.color:'';
    };
    effectColors57=Object.freeze({trail:color('trail'),kill:color('kill')});
    weaponColors58=Object.freeze({barrel:color('barrel'),ray:color('ray'),kill:effectColors57.kill});
    paintOwner57=paint;
  }
  return effectColors57;
}
function collectible58(){
  cosmetic57();
  return weaponColors58;
}

function honorSeason56(h,t,log){
  // 与海湾榜同样按北京时间自然月分组。这里记录本机结算，不把本机里程碑当成线上名次。
  const id=new Date(Date.now()+8*3600000).toISOString().slice(0,7),group=bayRules();
  let s=h.seasons.find(row=>row.id===id);
  if(!s){
    s={id,rides:0,growth:0,fair:0,bosses:0,clean:0,top:0,pacts:0,counters:0};
    h.seasons.push(s);h.seasons.sort((a,b)=>b.id.localeCompare(a.id));
    h.seasons.length=Math.min(h.seasons.length,BAY.honors56.months);
  }
  const before=honorSeasonNames56(s);
  s.rides++;s[group]=Math.max(s[group],G.score);
  s.bosses+=t.bosses;s.clean+=log.perfect.reduce((sum,n)=>sum+n,0);
  s.top=Math.max(s.top,G.topTide56||0);s.pacts+=G.pacts56||0;s.counters+=G.counters56||0;
  const awards=honorSeasonNames56(s).filter(name=>!before.includes(name));
  if(awards.length)t.honors56.push(id+' 赛季 · '+awards.join('、'));
}
function honorSeasonNames56(s){
  const names=[];
  if(s.bosses)names.push('破浪');
  if(s.clean)names.push('无瑕');
  if(s.pacts&&s.counters)names.push('深潮猎手');
  if(s.top>=BAY.honors56.legend)names.push('潮巅');
  if(s.top>=9)names.push('九潮');
  return names;
}
function pilotChallenge58(p,t,n){
  const row=BAY.mastery58.pilots[n],old=p.club58.quests[n],count=G[row.stat];
  if(old>=row.target||!Number.isSafeInteger(count)||count<=0||row.stat==='flawless'&&!endless)return;
  const value=Math.min(row.target,row.peak?Math.max(old,count):old+count);
  if(value===old)return;
  p.club58.quests[n]=value;
  const name=BAY.shop.hero[n].name;
  if(value===row.target){
    t.bonus+=row.coins;
    t.lines.push([name+'挑战',row.coins]);
    t.honors56.push(name+' · 完成专属挑战，解锁「'+row.name+'」');
  }else t.honors56.push(name+' · '+row.goal+'（'+value+'/'+row.target+'）');
}
function settleHonors56(next,t){
  if(bayExcluded56())return;
  if(!voyageHonors56)honorReset56();
  const r=voyageHonors56,c=BAY.honors56,h=next.honors56,prev=profile.honors56;
  const notices=t.honors56=[];
  const n=next.owned.hero.includes(r.rider)?r.rider:next.equipped.hero;
  const hero=BAY.shop.hero[n].name;
  const earned=Math.floor(t.seconds/c.rider.seconds)+Math.floor(G.hits/c.rider.hits)+
    t.bosses*c.rider.boss+G.contractsDone*c.rider.contract;
  h.riders[n]+=earned;
  if(earned)notices.push(hero+' · 熟练度 +'+earned);
  if(prev.riders[n]<c.rider.titleAt&&honorTitle56(next,n))notices.push('新称号 · '+honorTitle56(next,n));
  if(prev.riders[n]<c.rider.paintAt&&h.riders[n]>=c.rider.paintAt)notices.push('解锁车身 · '+c.titles[n][1]);
  if(n===r.rider)pilotChallenge58(next,t,n);
  if(!endless)return;
  h.completed+=G.pactTotal56||0;h.pacts+=G.pacts56||0;h.counters+=G.counters56||0;
  h.top=Math.max(h.top,G.topTide56||0);
  h.apex57+=G.laps56.filter(lap=>lap.won&&lap.tide===9).length;
  for(const id of r.finals57)if(!h.finals57.includes(id))h.finals57.push(id);
  for(let i=0;i<h.weapons.length;i++){
    const val=r.weapons[i];
    if(!val)continue;
    h.weapons[i]+=val;
    const rank=c.spec.ranks.filter(at=>h.weapons[i]>=at).length;
    notices.push(c.weapons[i][0]+' · 熟练度 +'+val+(rank?' · '+['','入门','精通','大师'][rank]:''));
    if(prev.weapons[i]<c.spec.ranks[1]&&h.weapons[i]>=c.spec.ranks[1])notices.push('解锁水炮 · '+c.weapons[i][1]);
    c.spec.ranks.forEach((at,j)=>{
      if(prev.weapons[i]<at&&h.weapons[i]>=at)notices.push('武器收藏 · '+BAY.mastery58.armory[i*c.spec.ranks.length+j].name);
    });
  }
  for(let i=0;i<h.islands.length;i++){
    const rank=Math.max(h.islands[i],r.islands[i],next.expedition.bosses[i]?1:0);
    if(rank>h.islands[i]){
      const m=CONFIG.maps[i],weather=['原景',...m.variants].slice(h.islands[i],rank);
      notices.push(m.name+' · '+['','普通','专家','传奇'][rank]+'达成，解锁天气「'+weather.join('、')+'」'+
        (rank===3?'和涂装「'+BAY.mastery58.islandSkins[i]+'」':''));
    }
    h.islands[i]=rank;
  }
  // 最后一次首领战可能中途返航或失败。已成功完成的打断仍有归属，胜利类勋章只看击败记录。
  const active=G.stage===3?bossNumber53():-1;
  for(let i=0;i<h.breaks.length;i++){
    if(next.expedition.bosses[i]||i===active)h.met[i]=1;
    h.extreme[i]+=r.extreme[i];h.tides[i]=Math.max(h.tides[i],r.tides[i]);
    const pending=i===active?Math.max(0,G.breaks55-r.breakBase):0;
    h.brink[i]+=r.brink[i]+(pending?brinkWon56(r,pending):0);
    h.breaks[i]+=r.breaks[i]+pending;
    const unlocks=c.medals.filter(m=>{
      const key=m.id+'-'+i;
      return honorGear56(next,key).owned&&!honorGear56(profile,key).owned;
    });
    if(unlocks.length)notices.push(CONFIG.bosses[i].name+' · '+unlocks.map(m=>m.name).join('、')+'勋章与限定装扮');
  }
  h.formVoyages=Math.max(h.formVoyages,G.voyages);
  const newForms=CONFIG.power.forms.filter(f=>prev.formVoyages<f.bosses&&h.formVoyages>=f.bosses);
  if(newForms.length)notices.push('收藏形态 · '+newForms.map(f=>f.name).join('、'));
  for(const row of c.challenges57){
    if(challengeValue57(profile,row.stat)<row.target&&challengeValue57(next,row.stat)>=row.target){
      notices.push('个人挑战 · 解锁'+({trail:'尾迹',kill:'击杀特效',skin:'骑手涂装'})[row.part]+'「'+row.name+'」');
    }
  }
  honorSeason56(h,t,G.tourLog);
}
function receiptHonors56(t){
  if(!t.honors56?.length)return '';
  return '<details class="honorReceipt56" open><summary>本局成长 · '+t.honors56.length+' 项</summary>'+
    t.honors56.map(line=>'<p>'+line+'</p>').join('')+'</details>';
}

// 紧随原版 paintGarage 调用。一次只覆盖对应部件，不改全局色板、属性和骑手证的四个编号。
function paintHonors56(preview='',skip=''){
  // 回港先还原实战替换的材质引用，之后才能试装或卸下另一款炮管。
  if(G.state==='home'&&typeof barrelTrim58!=='undefined')barrelTrim58.reset?.();
  const override=preview&&honorGear56(profile,preview);
  const parts=profile.honors56.paint;
  for(const part of ['skin','bike','gun','barrel']){
    if(part===skip)continue;
    const item=override?.part===part?override:honorGear56(profile,parts[part]);
    if(!item)continue;
    const {color,trim}=item;
    if(part==='skin'){
      const r=riderPaint;
      r.shell.color.set(color);r.edge.color.set(trim);r.visor.color.set(color).multiplyScalar(.77);
      r.scarf.color.set(trim);r.tip.color.set(trim);r.fold.color.set(trim).multiplyScalar(.59);
      r.down.color.set(color);r.shade.color.set(color).multiplyScalar(.72);
    }else if(part==='bike'){
      cyclePaint.frame.color.set(color);cyclePaint.rim.color.set(trim);cyclePaint.fork.color.set(trim);
      cyclePaint.bar.color.set(color);cyclePaint.cap.color.set(trim);
    }else if(part==='gun'){
      cannonPaint.shell.color.set(color);cannonPaint.nozzle.color.set(trim);cannonPaint.ring.color.set(trim);
      cannonPaint.tank.color.set(color);cannonPaint.light.color.set(trim);
    }else if(part==='barrel'){
      cannonPaint.nozzle.color.set(color);cannonPaint.ring.color.set(color);
    }
  }
}

// 沿用基地面板的导航、焦点和确认弹窗。试装选择仅在本次浏览有效。
const honorCabinet56=(()=>{
  const tabs={beacons59:'灯塔与职业',riders:'骑手挑战',arsenal58:'武器收藏',islands:'八岛精通',challenges:'个人挑战',bosses:'首领勋章',legend:'传奇皮肤',season:'赛季荣誉',classic:'海湾成就'};
  const tiers=['未通关','普通','专家','传奇'];
  const slotName={skin:'骑手涂装',bike:'车身',gun:'水炮',trail:'尾迹',kill:'击破效果',barrel:'炮管',ray:'弹道色'};
  let page='riders',trial='';
  const link=(id,text)=>`<button class="honorLink56" data-h56="page" data-value="${id}">${text} ${icon('arrow-fat-right')}</button>`;
  const card=(title,content)=>`<article class="honorCard56"><h4>${title}</h4>${content}</article>`;
  const subtitle=(n,total)=>`<b class="honorCount56">${bayNum(n)} / ${bayNum(total)}</b>`;
  function chip(id,label){
    const item=honorGear56(profile,id);
    if(!item)return '';
    const active=profile.honors56.paint[item.part]===id;
    return `<button class="honorChip56" data-h56="gear" data-value="${id}" data-part57="${item.part}" aria-pressed="${trial===id}"
      style="--hcolor:${item.color};--htrim:${item.trim}"><i></i><span>${label||item.name}
      <small>${active?'已装备':item.owned?'可装备':'试装'} · ${slotName[item.part]}</small></span></button>`;
  }
  function rack(){
    const gear=profile.honors56.paint;
    const picks=Object.keys(gear).filter(k=>gear[k]);
    if(!picks.length)return '';
    return `<div class="honorRack56">${picks.map(k=>`<button data-h56="clear" data-value="${k}" aria-label="卸下${honorGear56(profile,gear[k]).name}">${slotName[k]} · ${honorGear56(profile,gear[k]).name} ×</button>`).join('')}</div>`;
  }
  function shortcut(){
    const h=profile.honors56,i=profile.equipped.hero;
    const title=honorTitle56(profile,i)||'远征荣誉';
    const goals=BAY.honors56.challenges57,done=goals.filter(row=>challengeValue57(profile,row.stat)>=row.target).length;
    return `<button class="portAtlas honorDock56" data-h56="page" data-value="beacons59">${icon('diamond')}<span>八岛灯塔 · ${towerCount59(profile)}/40<small>五项职业精通与海岛涂装</small></span>${icon('arrow-fat-right')}</button>
      <button class="portAtlas honorDock56" data-h56="page" data-value="riders">${icon('trophy')}<span>${title}
      <small>熟练度 ${bayNum(h.riders[i])} · 骑手挑战 ${profile.club58.quests[i]}/${BAY.mastery58.pilots[i].target} · 八岛精通 ${h.islands.reduce((s,n)=>s+n,0)}/24</small></span>${icon('arrow-fat-right')}</button>
      <button class="portAtlas challengeDock57" data-h56="page" data-value="challenges">${icon('diamond')}<span>个人挑战 · ${done}/${goals.length}
      <small>收藏尾迹、击杀特效与骑手涂装</small></span>${icon('arrow-fat-right')}</button>`;
  }
  function challenges(){
    const rows=BAY.honors56.challenges57.map((_,i)=>honorGear56(profile,'challenge-'+i));
    const earned=profile.honors56.finals57;
    const branches=Object.values(CONFIG.power.legend.finals57).flat().map(v=>
      '<span class="'+(earned.includes(v.id)?'met':'')+'">'+(earned.includes(v.id)?'✓ ':'')+v.name+'</span>').join('');
    function collection(part){
      const list=rows.filter(item=>item.part===part);
      return '<div class="bayFlex"><strong>'+slotName[part]+'</strong>'+subtitle(list.filter(v=>v.owned).length,list.length)+'</div>'+
        '<div class="honorGrid56 challengeGrid57">'+list.map(item=>card(item.name+
          (item.owned?'<b>已解锁</b>':subtitle(item.value,item.target)),
          '<p>'+item.goal+'</p>'+portProgress(item.value,item.target)+
          (item.stat==='finals57'?'<div class="branchStamps57">'+branches+'</div>':'')+
          chip(item.id,item.owned?'试装与装备':'预览外观'))).join('')+'</div>';
    }
    return `<div class="bayFlex"><strong>个人挑战</strong>${subtitle(rows.filter(v=>v.owned).length,rows.length)}</div>
      <p class="portTip">成长组和公平组共享挑战进度。无限远征结算后自动解锁，外观不增加属性。尾迹与击杀特效可分别搭配，骑手涂装与其他荣誉皮肤共用一槽。</p>
      ${collection('trail')}${collection('kill')}${collection('skin')}`;
  }
  function riders(){
    const h=profile.honors56,c=BAY.honors56,r=c.rider,s=c.spec;
    const cards=BAY.shop.hero.map((hero,i)=>{
      const xp=h.riders[i],owned=profile.owned.hero.includes(i),title=honorTitle56(profile,i);
      const target=xp<r.titleAt?r.titleAt:r.paintAt,quest=honorGear56(profile,'pilot58-'+i);
      return card(hero.name+(profile.equipped.hero===i?' · 出战中':''),`
        <p>${owned?(title?'称号 · '+title:'下一称号 · '+c.titles[i][0]):'前往装扮解锁骑手'}</p>
        ${portProgress(xp,target)}<small>熟练度 ${bayNum(xp)}${xp<target?' / '+target:' · 装扮已解锁'}</small>
        ${chip('rider-'+i)}
        <section class="pilotGoal58">
          <div class="bayFlex"><strong>骑手挑战</strong>${subtitle(quest.value,quest.target)}</div>
          <p>${BAY.mastery58.pilots[i].goal}</p>${portProgress(quest.value,quest.target)}
          <small>${quest.owned?'已领取':'首次达成'} · ${bayCoins(quest.coins)} 金币</small>
          ${chip(quest.id)}
        </section>`);
    });
    const spec=c.weapons.map(([name],i)=>{
      const xp=h.weapons[i],rank=s.ranks.filter(v=>xp>=v).length;
      const target=s.ranks[rank]||s.ranks.at(-1);
      return card(name,`<p>${['未入门','入门','精通','大师'][rank]} · ${bayNum(xp)}${rank<3?' / '+target:''}</p>
        ${portProgress(xp,target)}${chip('weapon-'+i)}`);
    });
    return `<p class="portTip">每骑行 ${r.seconds} 秒、每命中 ${r.hits} 次各得 1 点，击败首领 +${r.boss}，完成赛段委托 +${r.contract}。${r.titleAt} 点显示骑手称号，${r.paintAt} 点解锁车身。两组共享，公平组仍关闭被动。</p>
      <p class="portTip">使用对应骑手出战，从 V5.8 起按结算记录挑战进度。单局目标保留最高值，首次达成自动发放金币和装扮。</p>
      <div class="honorGrid56">${cards.join('')}</div>
      <div class="baySub">武器专精</div>
      <p class="portTip">按击败首领时使用的专精记分。击败 +${s.boss}，无伤再加 ${s.clean}，该战每次打断加 ${s.interrupt}。${s.ranks.join(' / ')} 点分别入门、精通、大师，精通解锁专属水炮涂装。</p>
      <div class="honorGrid56">${spec.join('')}</div>
      ${link('arsenal58','查看武器收藏')}<button class="honorLink56" data-page="port">回基地选出发偏好 ${icon('arrow-fat-right')}</button>`;
  }
  function arsenal58(){
    const c=BAY.honors56,items=BAY.mastery58.armory.map((_,i)=>honorGear56(profile,'kit58-'+i));
    return `<div class="bayFlex"><strong>专精收藏</strong>${subtitle(items.filter(item=>item.owned).length,items.length)}</div>
      <p class="portTip">每种专精依次解锁炮管、弹道色和击破效果。三处可跨专精搭配，击破效果与个人挑战共用一个位置。所有模式只改变外观。</p>
      ${c.weapons.map(([name],i)=>{
        const xp=profile.honors56.weapons[i],max=c.spec.ranks.at(-1);
        return card(name+(xp>=max?'<b>大师 · '+bayNum(xp)+' 点</b>':subtitle(xp,max)),portProgress(xp,max)+
          '<div class="armory58">'+c.spec.ranks.map((at,j)=>{
            const item=items[i*c.spec.ranks.length+j];
            return '<div><small>'+(item.owned?'✓ 已解锁':'还差 '+(at-xp)+' 点')+' · '+at+' 点</small>'+chip(item.id)+'</div>';
          }).join('')+'</div>');
      }).join('')}
      ${link('riders','查看熟练度与整炮涂装')}`;
  }
  function practiceLink58(i){
    return canPractice56(i)?
      `<button class="practiceLink58" data-hall="drill" data-index="${i}">${icon('target')} 练习 · ${CONFIG.bosses[i].name}</button>`:
      '<small>正式远征首次遇见本岛首领后开放练习</small>';
  }
  function island(i){
    const h=profile.honors56,c=BAY.honors56,level=h.islands[i];
    const names=['跟随航线','原景',...CONFIG.maps[i].variants],selected=themeVariant58(i);
    const goals=['击败本岛首领','潮位 '+c.expert+' 或以上完成本岛契约并通关','潮位 '+c.legend+' 或以上完成契约并无伤击败首领'];
    return `<div class="honorIsland56"><div class="bayFlex"><strong>${pactName56(i)}</strong><small>最高通关潮位 ${h.tides[i]} · ${tiers[level]}</small></div>
      ${goals.map((goal,j)=>`<div class="${level>j?'met':''}"><b>${level>j?'✓ ':''}${tiers[j+1]}</b> ${goal}</div>`).join('')}
      <details><summary>专家和传奇的岛屿契约</summary>
      <p>专家 · ${pactGoal56(i,c.expert)}</p><p>传奇 · ${pactGoal56(i,c.legend)}</p></details>
      <section class="islandRewards58">
        <label>主题天气<select aria-label="${CONFIG.maps[i].name}主题天气" data-pref58="weather" data-index="${i}" ${level?'':'disabled'}>
          ${names.map((label,j)=>`<option value="${j-1}" ${selected===j-1?'selected':''} ${j>level?'disabled':''}>${label}${j?' · '+tiers[j]:''}</option>`).join('')}
        </select></label>
        <small>普通、专家、传奇各解锁一种天气，仅改变景色。传奇另送主题涂装。</small>
        ${chip('map58-'+i)}
        ${practiceLink58(i)}
      </section></div>`;
  }
  function islands(){
    const scores=profile.honors56.islands;
    return `<div class="bayFlex"><strong>群岛挑战</strong>${subtitle(scores.reduce((n,x)=>n+x,0),scores.length*3)}</div>
      <p class="portTip">每岛保留最高等级，高等级同时计入低等级。只有在同一次登岛中完成对应条件才计入专家和传奇。</p>
      ${CONFIG.maps.map((m,i)=>card(m.name+`<button class="honorLink56" data-hall="atlas" data-index="${i}">查看岛屿</button>`,island(i))).join('')}`;
  }
  function bossInfo(i){
    const h=profile.honors56;
    return `<p class="honorBoss56">${canPractice56(i)?'已开放练习':'正式远征首次遭遇后可练习'} · 打断 ${bayNum(h.breaks[i])} 次，其中极限横闪 ${bayNum(h.brink[i])} 次 · 极限击败 ${bayNum(h.extreme[i])} 次 · 最高通关潮位 ${profile.expedition.bosses[i]?h.tides[i]:'暂无'}</p>`;
  }
  function bosses(){
    const c=BAY.honors56;
    const count=CONFIG.bosses.reduce((n,b,i)=>n+c.medals.filter(m=>honorGear56(profile,m.id+'-'+i).owned).length,0);
    return `<div class="bayFlex"><strong>首领限定装备</strong>${subtitle(count,CONFIG.bosses.length*c.medals.length)}</div>
      <p class="portTip">无伤击败获得车身，潮位达到 ${c.legend} 或从第 ${c.extremeCycle} 周目起击败获得骑手涂装。成功打断解锁水炮涂装，用极限横闪打断金环招式另得竞速车身。打断后战败也计入，每位首领分别收集。</p>
      ${CONFIG.bosses.map((boss,i)=>card(boss.name+`<button class="honorLink56" data-hall="boss" data-index="${i}">招式图鉴</button>`,
        bossInfo(i)+`<div class="honorGearGrid56">${c.medals.map(m=>chip(m.id+'-'+i,m.name)).join('')}</div>`+
          (canPractice56(i)?practiceLink58(i):''))).join('')}`;
  }
  function legendary(){
    return `<p class="portTip">先达成指定的海湾成就，再用金币购买。可先点涂装在展台试穿。${link('classic','查看海湾成就')}</p>`+
      BAY.honors56.legendary.map((s,i)=>{
        const a=BAY.achievements.find(b=>b.id===s.badge);
        return card(s.name+`<b>${bayCoins(s.price)}</b>`,`<p>${profile.badges.includes(a.id)?'✓ ':''}${a.name} · ${a.goal}</p>${chip('legend-'+i)}`);
      }).join('');
  }
  function seasons(){
    const h=profile.honors56;
    return `<div class="honorSummary56">${[['完成契约',h.completed],['高阶契约',h.pacts],['高阶反制',h.counters],['最高潮位',h.top]].map(([name,n])=>`<div>${name}<b>${bayNum(n)}</b></div>`).join('')}</div>
      <p class="portTip">本机按北京时间结算月份记录最近 ${BAY.honors56.months} 个参赛月的无限远征。赛季荣誉来自个人表现，公开名次与赛季奖牌请查看在线骑手证。</p>
      <p class="portTip">破浪需击败首领，无瑕需无伤击败，深潮猎手需本月同时有高阶契约和高阶反制。完成潮位 6 或以上契约获潮巅，完成潮位 9 契约再获九潮。</p>
      ${h.seasons.length?h.seasons.map(s=>card(s.id+' 赛季'+`<small>${bayNum(s.rides)} 场</small>`,
        `<p>成长最高分 ${bayNum(s.growth)} · 公平最高分 ${bayNum(s.fair)}</p>
        <p>击败 ${s.bosses} · 无伤 ${s.clean} · 最高潮位 ${s.top} · 高阶契约 ${s.pacts} · 高阶反制 ${s.counters}</p>
        <strong>${honorSeasonNames56(s).join(' · ')||'尚未取得赛季荣誉'}</strong>`)).join(''):'<p>完成首场无限远征后开启赛季记录。</p>'}`;
  }

  function fitting(){
    const item=honorGear56(profile,trial);
    if(!item)return '';
    const on=profile.honors56.paint[item.part]===trial;
    const eligible=item.badge&&profile.badges.includes(item.badge);
    const buy=eligible&&profile.coins>=item.price;
    const label=on?'已装备':item.owned?'装备':!item.price?'尚未达标':!eligible?'需先解锁成就':buy?
      '购买并装备 '+bayCoins(item.price):'还差 '+bayNum(item.price-profile.coins)+' 金币';
    const effect=['trail','kill','ray'].includes(item.part);
    const preview=effect?`<i class="effectSample57" data-part57="${item.part}" aria-hidden="true" style="--hcolor:${item.color};--htrim:${item.trim}"></i>`:'';
    return `<div class="honorFit56">${preview}<div><small>${slotName[item.part]} · ${effect?'颜色预览':'本机试装'}</small><strong>${item.name}</strong>
      ${item.goal?'<small>'+item.goal+' · '+bayNum(item.value)+' / '+item.target+'</small>':''}</div>
      <button class="sunBtn" data-h56="equip" ${on||!item.owned&&!buy?'disabled':''}>${label}</button>
      <button data-h56="cancel" aria-label="结束试装">×</button></div>`;
  }
  function view(){
    const render={beacons59:()=>beaconPanel59(chip),challenges,riders,arsenal58,islands,bosses,legend:legendary,season:seasons,classic:medalView};
    return `<nav class="honorNav56" aria-label="深潮荣誉">${Object.entries(tabs).map(([key,title])=>`<button data-h56="page" data-value="${key}" aria-pressed="${page===key}">${title}</button>`).join('')}</nav>
      ${fitting()}${rack()}
      <p class="portTip">练习、周赛和深海速战不计入养成。点选收藏可试装，在上方装备栏点 × 卸下。荣誉装扮仅在本机显示，线上骑手证保留基础外观。</p>
      ${render[page]()}`;
  }
  function equip(){
    const id=trial,item=honorGear56(profile,id);
    if(!item||profile.honors56.paint[item.part]===id)return;
    const revision=profile.revision;
    function apply(){
      if(!bayOpen||portTab!=='awards'||trial!==id)return;
      if(refreshBay()||profile.revision!==revision){
        trial='';showBayHome();renderPort();showPortNote('存档已更新，请重新选择');return;
      }
      const next=bayClone(profile);
      if(!item.owned){
        if(!item.badge||!next.badges.includes(item.badge)||next.coins<item.price)return;
        next.coins-=item.price;
        next.honors56.legendary.push(Number(id.split('-')[1]));
      }
      next.honors56.paint[item.part]=id;
      trial='';commitPort(next,'已装备 · '+item.name);
    }
    if(item.owned)apply();
    else if(item.badge&&profile.badges.includes(item.badge)&&profile.coins>=item.price){
      askBay('解锁「'+item.name+'」',`将支付 ${bayNum(item.price)} 枚金币，余额 ${bayNum(profile.coins-item.price)} 枚。只改变本机外观。`,'购买并装备',apply);
    }
  }
  function handle(d){
    const act=d.h56,id=d.value;
    if(act==='page'&&Object.hasOwn(tabs,id)){
      page=id;trial='';
      if(portTab!=='awards'){gotoPort('awards');return}
    }else if(act==='gear'&&portTab==='hall'&&id?.startsWith('map58-')&&honorGear56(profile,id)){
      page='islands';gotoPort('awards');trial=id;
    }else if(act==='gear'&&portTab==='awards'&&honorGear56(profile,id)){
      trial=id;
    }else if(act==='clear'&&Object.hasOwn(slotName,id)){
      if(refreshBay()){trial='';showBayHome();renderPort();showPortNote('存档已更新，请重新选择');return}
      const next=bayClone(profile);
      next.honors56.paint[id]='';trial='';commitPort(next,'已恢复基础'+slotName[id]);return;
    }else if(act==='cancel')trial='';
    else if(act==='equip'&&portTab==='awards'){equip();return}
    else return;
    portFirst=honorGear56(profile,trial)?.part==='barrel';portAngle=0;$('portBody').scrollTop=0;renderPort();
    if(trial)$('portBody').querySelector('.honorFit56 button:not(:disabled)')?.focus({preventScroll:true});
    sound('tap');
  }
  return {handle,view,shortcut,island,bossInfo,link,rack,trial:()=>trial,reset:()=>{trial=''}};
})();
