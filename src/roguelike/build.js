// 单局构筑只使用独立抽选序列。渲染、事件、轨迹与特效不消耗它。
const {stats:baseRules,offers:offerRules,build:buildRules,draw:drawRules,combat:combatRules}=CONFIG.progression;
const skillList=CONFIG.skills.skills, masteryList=CONFIG.skills.masteries, recipes=CONFIG.evolutions;
const skillMap=new Map([...skillList,...masteryList].map(s=>[s.id,s]));
const recipeMap=new Map(recipes.map(r=>[r.id,r]));
const spec=id=>skillMap.get(id), params=id=>spec(id)?.params||recipeMap.get(id).params;
let R;
function clearBuild(){
  R={
    order:[],levels:{},pairs:{},evolved:[],masteries:{},pending:[],cards:[],rolls:offerRules.rerollsAtStart,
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
function chooseOffer(remove=[],automatic=false){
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
  if(R.cards.some(s=>s.awakePair54))return true;
  const base=baseCandidates();
  return R.pending[0]==='start'||base.length>offerRules.choices||
    (base.length<offerRules.choices&&base.length+masteryList.length>offerRules.choices);
}
function applyCard(s){
  if(s.awakePair54)return awakeKit54.select(s);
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
