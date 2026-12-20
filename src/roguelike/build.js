// 单局构筑只使用独立抽选序列。渲染、事件、轨迹与特效不消耗它。
const {stats:baseRules,offers:offerRules,build:buildRules,draw:drawRules,combat:combatRules}=CONFIG.progression;
const skillList=CONFIG.skills.skills, masteryList=CONFIG.skills.masteries, recipes=CONFIG.evolutions;
const skillMap=new Map([...skillList,...masteryList].map(s=>[s.id,s]));
const recipeMap=new Map(recipes.map(r=>[r.id,r]));
// 双刃仅替换奖励中的一个选项，不加入基础技能表、配方槽或精通等级。
const edgeCards58=Object.entries(CONFIG.power.mods58).map(([id,row])=>({...row,id,edge58:true}));
const spec=id=>skillMap.get(id), params=id=>spec(id)?.params||recipeMap.get(id).params;
let R;
function clearBuild(){
  R={
    order:[],levels:{},pairs:{},evolved:[],masteries:{},mods58:[],pending:[],cards:[],rolls:offerRules.rerollsAtStart,
    random:(Math.floor(Math.random()*4294967296)^Date.now())>>>0,page:0,total:0,
    shieldTime:0,elapsed:0,hits:0,shots:0,fish:0,air:0,airUntil:0,wingActive:false,
    next:{},seekers:[],vortices:[],stamps:[],phantoms:[],lastDodge:0,perfect:false,
    damageLog:new WeakMap(),frames:[],duckClock:0,
    // 觉醒单独保存，不把路线或改选计入基础技能等级和联网进化数组。
    awake54:{active:{},switched:{},next:{},groups:[],base:[],focus:'',last:'',
      waves:[],guard:'',shieldAt:0,frostCount:0,ambush:null,gunStamp:-1,probe:0},
    selected:-1,commit:false,waitForBoss:false,defer56:false,auto55:false,autoCount55:0,lastAuto55:null
  };
}
clearBuild();
const level=id=>R.levels[id]||0;
const amount=id=>level(id)?spec(id).values[level(id)-1]:0;
const ability=id=>endless&&level(id)>0;
const evolved=id=>endless&&R.evolved.includes(id);
function masteryPct(id,n=R.masteries[id]||0){
  const s=spec(id);return s.limitPct*n/(s.halfAt+n);
}
const mastery=id=>endless?masteryPct(id)/100:0;
function cardText(s,n){
  return s.effect.replace(/\{(\w+)\}/g,(_,k)=>{
    const v=k==='x'?s.values[n-1]:s.params[k];
    return Array.isArray(v)?v.join('、'):String(v);
  });
}
function randomCardIndex(len){
  R.random=(Math.imul(1664525,R.random)+1013904223)>>>0;
  return Math.floor(R.random*len/4294967296);
}
function shuffleCards(array){
  for(let i=array.length-1;i>0;i--){const n=randomCardIndex(i+1);[array[i],array[n]]=[array[n],array[i]]}
  return array;
}
const partner=(r,id)=>r.requires.find(other=>other!==id);
function routes(id){
  return recipes.filter(r=>r.requires.includes(id));
}
function openRoutes(id){
  return routes(id).filter(r=>r.requires.every(x=>!R.pairs[x])); 
}
// 预览与提交都调用该函数。等级优先，同级按获取次序和 ID 决定。
function nextPair(id){
  if(R.evolved.length>=pairs56()||level(id)+buildRules.levelPerPick<buildRules.levelForEachIngredient)return null;
  const eligible=openRoutes(id).filter(r=>level(partner(r,id))>=buildRules.levelForEachIngredient);
  return eligible.sort((a,b)=>{
    const x=partner(a,id),y=partner(b,id);
    return level(y)-level(x)||R.order.indexOf(x)-R.order.indexOf(y)||x.localeCompare(y);
  })[0]||null;
}
function hasPartner(id){
  return openRoutes(id).some(r=>level(partner(r,id))>0);
}
const slots56=()=>weekly56?4:buildRules.slots;
const pairs56=()=>weekly56?2:buildRules.maxEvolutions;
function baseCandidates(){
  const count=R.order.length;
  const lastChance=count===slots56()-1&&!R.evolved.length&&!R.order.some(hasPartner);
  return skillList.filter(s=>level(s.id)?level(s.id)<buildRules.maxLevel:
    count<slots56()&&(!lastChance||hasPartner(s.id)));
}
const draftRules58=()=>endless&&!weekly56&&!practice56;
const dangerDraft58=()=>G.hp<=Math.ceil(G.maxHp/3);
const defensive58=s=>['shell','dash','frost','foot'].includes(s.id);
function freshDefense58(previous){
  const base=baseCandidates();
  const pool=base.length<offerRules.choices?base.concat(masteryList):base;
  return pool.filter(s=>defensive58(s)&&!previous.includes(s));
}
// 速战的 voyages 是关卡难度，首领奖励按实际通过的站次发放。
function peakEdge59(){
  return isRush58()&&rushMode58.id==='peak'&&G.rushCleared58===1&&R.pending[0]==='boss';
}
function edgeWindow58(){
  const clears=isRush58()?G.rushCleared58:G.voyages;
  if(!draftRules58()||R.pending[0]!=='boss'||!G.lastWin||G.lastWin.secret||
     clears<1||clears%2!==1||R.mods58.length>=2)return false;
  if(peakEdge59())return true;
  // 完整觉醒需要两条分支和一个可保留原构筑的选项。改选已暂缓时允许继续发双刃。
  return !R.evolved.some(pair=>awakeKit54.candidates(pair).length&&
    !(R.auto55&&R.defer56&&awakeKit54.active(pair)));
}
function routeHand58(remove){
  const picked=[];
  const remaining=list=>list.filter(s=>!picked.includes(s));
  function take(list){
    const available=remaining(list);
    if(!available.length)return;
    const fresh=available.filter(s=>!remove.includes(s));
    const options=fresh.length?fresh:available;
    const item=options[randomCardIndex(options.length)];
    picked.push(item);return item;
  }
  if(R.pending[0]==='start'){
    // 保留起手三类配额，把指定路线提到首位。骑行和伙伴共享原来的第三类配额。
    take(skillList.filter(s=>s.category===G.startBias58));
    for(const cats of drawRules.opening){
      if(!cats.includes(G.startBias58))take(skillList.filter(s=>cats.includes(s.category)));
    }
    return picked;
  }
  const base=baseCandidates(),all=base.length<offerRules.choices?base.concat(masteryList):base;
  const low=dangerDraft58();
  const match=base.filter(s=>hasPartner(s.id));
  // 第一位沿现有配方推进，第二位优先另一类别或不同配方，第三位优先救急。
  const lead=take(base.filter(s=>nextPair(s.id)))||
    take(match.filter(s=>level(s.id)&&level(s.id)<buildRules.levelForEachIngredient))||
    take(match.filter(s=>!level(s.id)))||take(base.filter(s=>R.pairs[s.id]))||take(base)||take(masteryList);
  const other=remaining(base).length?remaining(base):remaining(masteryList);
  const related=new Set(routes(lead.id).map(r=>partner(r,lead.id)));
  const different=other.filter(s=>s.category!==lead.category);
  const alternate=different.filter(s=>!related.has(s.id));
  const safe=low&&!defensive58(lead);
  const edge=edgeWindow58();
  if(safe&&edge)take(different.filter(defensive58))||take(other.filter(defensive58))||take(all.filter(defensive58));
  if(picked.length===1)take(alternate)||take(different)||take(other);
  if(safe&&!picked.some(defensive58))take(all.filter(defensive58));
  if(picked.length<offerRules.choices&&edge){
    take(edgeCards58.filter(s=>!R.mods58.includes(s.id)&&
      (s.id!=='glass'||G.maxHp>1&&!low)));
  }
  if(picked.length<offerRules.choices)take(base.filter(s=>!level(s.id)))||take(base)||take(masteryList);
  // 刷新时若三张都是旧牌，优先换自由位。残血时保留唯一的保护牌。
  if(remove.length&&picked.every(s=>remove.includes(s))){
    const fresh=all.filter(s=>!remove.includes(s));
    if(fresh.length){
      const slot=picked[2].edge58?(low&&defensive58(picked[1])?0:1):
        low&&defensive58(picked[2])&&!picked.slice(0,2).some(defensive58)?1:2;
      picked[slot]=fresh[randomCardIndex(fresh.length)];
    }
  }
  return picked;
}
function chooseOffer(remove=[],automatic=false){
  const biased=R.pending[0]==='start'&&skillList.some(s=>s.category===G.startBias58);
  if(draftRules58()&&(biased||R.pending[0]!=='start')){
    const cards=routeHand58(remove);
    // 第一站专属奖励保留两张常规牌和一张双刃。升级队列照常给觉醒，
    // 不替玩家改选分支，也不让刷新或自动精通吞掉第三张。
    if(peakEdge59()){
      const a=R.awake54;
      a.groups=[];a.focus='';a.base=[];
      return cards;
    }
    return automatic?cards:awakeKit54.offer(cards,remove);
  }
  const picked=[];
  function takeOne(list){
    const pool=list.filter(s=>!picked.includes(s));
    const fresh=pool.filter(s=>!remove.includes(s));
    const from=fresh.length?fresh:pool;
    if(from.length)picked.push(from[randomCardIndex(from.length)]);
  }
  if(R.pending[0]==='start'){
    for(const categories of drawRules.opening)takeOne(skillList.filter(s=>categories.includes(s.category)));
  }else{
    const pool=baseCandidates();
    if(pool.length<offerRules.choices){
      picked.push(...pool);
      for(let i=picked.length;i<offerRules.choices;i++)takeOne(masteryList);
    }else{
      const desired=[
        pool.filter(s=>nextPair(s.id)),
        pool.filter(s=>level(s.id)>0&&level(s.id)<buildRules.levelForEachIngredient&&hasPartner(s.id)),
        pool.filter(s=>!level(s.id)&&hasPartner(s.id)),
        pool
      ];
      takeOne(desired.find(set=>set.length));
      // 两个材料都在身上时优先升到进化线，保留一个改变路线的选择。
      const remaining=pool.filter(s=>!picked.includes(s)&&level(s.id));
      const pair=remaining.filter(s=>hasPartner(s.id)&&level(s.id)<buildRules.levelForEachIngredient);
      // 先帮已有搭档完成进化，再优先补齐已进化配方的材料等级。
      const bound=remaining.filter(s=>R.pairs[s.id]);
      takeOne(pair.length?pair:bound.length?bound:remaining);
      if(G.hp<=Math.ceil(G.maxHp/3)&&picked.length<offerRules.choices){
        takeOne(pool.filter(s=>['shell','dash','frost'].includes(s.id)));
      }
      if(picked.length<offerRules.choices)takeOne(pool.filter(s=>!level(s.id)));
      while(picked.length<offerRules.choices)takeOne(pool);
      // 强制配方和升级牌相同时，刷新至少替换一张自由位。
      if(remove.length&&picked.every(s=>remove.includes(s))){
        const other=pool.filter(s=>!remove.includes(s));
        if(other.length)picked[picked.length-1]=other[randomCardIndex(other.length)];
      }
    }
  }
  return automatic?shuffleCards(picked):awakeKit54.offer(shuffleCards(picked),remove);
}
function mayReroll(){
  if(R.rolls<=0)return false;
  if(R.cards.some(s=>s.edge58))return true;
  // 觉醒二选一时只剩一个自由位，唯一的保护牌无法替换就不消耗刷新。
  if(draftRules58()&&dangerDraft58()&&R.cards.filter(s=>s.awakePair54).length===2&&
     R.cards.some(defensive58)&&!freshDefense58(R.cards).length)return false;
  if(R.cards.some(s=>s.awakePair54))return true;
  const base=baseCandidates();
  return R.pending[0]==='start'||base.length>offerRules.choices||
    (base.length<offerRules.choices&&base.length+masteryList.length>offerRules.choices);
}
function applyCard(s){
  if(s.edge58){
    if(!edgeWindow58()||!R.cards.includes(s)||!edgeCards58.includes(s)||R.mods58.includes(s.id))return false;
    if(s.id==='glass'){
      if(G.maxHp<=1||G.hp<=0||dangerDraft58())return false;
      G.maxHp=Math.max(1,G.maxHp-1);
      G.hp=clamp(G.hp,1,G.maxHp);
    }
    R.mods58.push(s.id);
    if(peakEdge59())G.laps56[0].reward59=s.name;
    return null;
  }
  if(s.awakePair54)return awakeKit54.select(s);
  if(peakEdge59())G.laps56[0].reward59=s.name;
  if(s.halfAt){R.masteries[s.id]=(R.masteries[s.id]||0)+1;return null}
  const id=s.id,combo=nextPair(id);
  if(!level(id)){
    R.order.push(id);
    if(id==='shell')R.shieldTime=0;
    if(id==='shoal'){R.fish=0;R.shoalHits=0}
    if(id==='spark')R.sparkHits=0;
    if(id==='eddy')R.eddyHits=0;
    if(id==='split')R.splitShots=0;
    if(id==='duck')R.duckClock=0;
  }
  R.levels[id]=Math.min(buildRules.maxLevel,level(id)+buildRules.levelPerPick);
  if(combo){
    R.evolved.push(combo.id);
    for(const part of combo.requires)R.pairs[part]=combo.id;
  }
  return combo;
}
// 依然按手选的抽牌顺序消费随机数。觉醒和改选始终交给玩家。
function autoPicks55(){
  if(!R.auto55||!R.pending.length||baseCandidates().length)return 0;
  let done=0;
  while(R.pending.length&&R.pending[0]!=='start'&&!R.evolved.some(pair=>awakeKit54.candidates(pair).length&&(!R.defer56||!awakeKit54.active(pair)))){
    if(edgeWindow58())break;
    const card=chooseOffer([],true)[0];
    if(!card?.halfAt)break;
    applyCard(card);R.pending.shift();
    R.lastAuto55={name:card.name,count:R.masteries[card.id],until:G.elapsed+3};
    done++;R.autoCount55++;
  }
  return done;
}
function queueReward(source,n){
  if(!endless)return;
  for(let i=0;i<n;i++)R.pending.push(source);
  if(!R.cards.length)autoPicks55();
}
function renderValues(s,n){
  if(s.halfAt)return masteryPct(s.id,n).toFixed(2)+'%';
  const unit=s.parameter.endsWith('Pct')?'%':s.parameter.endsWith('M')?' 米':' 秒';
  return s.values[n-1]+unit;
}
