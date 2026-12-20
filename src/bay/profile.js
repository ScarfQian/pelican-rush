// 一次购买或结算只写一份完整存档。局内技能、临时状态和未完成的对局不入档。
const BAY=CONFIG.bay, bayKey='pelican.rush.bay.v5.9', oldBayKey='pelican.rush.bay.v5.8', bayParts=Object.keys(BAY.shop);
const bayItems=BAY.facilities.flatMap(f=>f.items);
const bayStatKeys=['runs','hits','dodges','fish','combo','supers','bosses','wins','pairs','survival','meters','earned'];
const bayModes=['endless','adventure','quick','seconds'];
const zeroes=keys=>Object.fromEntries(keys.map(k=>[k,0]));
const bayNum=n=>n.toLocaleString('zh-CN');
const bayClone=x=>JSON.parse(JSON.stringify(x));
const bayRunMode=()=>endless?'endless':quick?'quick':'adventure';
const bayRules=()=>fairRide?'fair':'growth';
let bayStorage='',bayFile=null,bayMigration56='';
function emptyLog53(){
  const filled=n=>Array(n).fill(0);
  return {cycle:1,maps:filled(8),seen:filled(CONFIG.monsters.length),kills:filled(CONFIG.monsters.length),
    bosses:filled(CONFIG.bosses.length),fastest:filled(CONFIG.bosses.length),perfect:filled(CONFIG.bosses.length),
    relics:filled(CONFIG.relics.length),gold:0};
}
function expeditionSkins53(log){
  const list=[];
  for(let i=0;i<8;i++)if(log.bosses[i]>0)list.push(i+10);
  if(log.perfect.slice(0,8).every(n=>n>0))list.push(18);
  return list;
}
function mergeLog53(next,t){
  t.skins=[];
  if(!endless)return;
  const db=next.expedition,run=G.tourLog;
  next.maxVoyages54=Math.max(next.maxVoyages54,G.voyages);
  db.cycle=Math.max(db.cycle,run.cycle);db.gold+=run.gold;
  for(const k of ['maps','seen','kills','bosses','perfect','relics']){
    run[k].forEach((n,i)=>db[k][i]+=n);
  }
  run.fastest.forEach((n,i)=>{if(n)db.fastest[i]=Math.min(n,db.fastest[i]||Infinity)});
  for(const id of expeditionSkins53(db)){
    if(!next.owned.skin.includes(id)){
      next.owned.skin.push(id);t.skins.push(BAY.shop.skin[id].name);
    }
  }
}
// 初次读档早于场景和基地面板的初始化，校验只依赖配置和待导入的数据。
function emptyClub58(){
  return {biasOpen:false,islandOpen:false,bias:'',island:-1,
    weather:Array(CONFIG.maps.length).fill(-1),quests:Array(BAY.shop.hero.length).fill(0)};
}
function hasMastery58(p){
  const h=p.honors56,c=BAY.honors56;
  return h.riders.some(x=>x>=c.rider.paintAt)&&h.weapons.some(x=>x>=c.spec.ranks.at(-1));
}
function readClub58(data,p,requireField,number){
  const s=p.club58,c=BAY.mastery58;
  requireField(data&&typeof data.biasOpen==='boolean'&&typeof data.islandOpen==='boolean');
  s.biasOpen=data.biasOpen;s.islandOpen=data.islandOpen;
  requireField(data.bias===''||s.biasOpen&&c.categories.includes(data.bias));
  requireField(data.island===-1||s.islandOpen&&Number.isInteger(data.island)&&data.island>=0&&data.island<CONFIG.maps.length-1);
  s.bias=data.bias;s.island=data.island;
  requireField(Array.isArray(data.weather)&&data.weather.length===s.weather.length);
  s.weather=data.weather.map(n=>n===-1?-1:number(n,2));
  requireField(Array.isArray(data.quests)&&data.quests.length===s.quests.length);
  s.quests=data.quests.map((n,i)=>{
    requireField(!n||p.owned.hero.includes(i));
    return number(n,c.pilots[i].target);
  });
}
function cleanBay(){
  return {game:'pelican-rush',version:BAY.version,rules:'5.9',beacons59:{towers:Array(8).fill(0),careers:Array(5).fill(0)},honors56:emptyHonors56(),club58:emptyClub58(),autoMastery55:false,maxVoyages54:0,cosmetic54:0,expedition:emptyLog53(),randomStart:false,coins:0,xp:0,revision:0,
    equipped:zeroes(bayParts),owned:Object.fromEntries(bayParts.map(k=>[k,[0]])),
    upgrades:zeroes(bayItems.map(u=>u.id)),stats:zeroes(bayStatKeys),badges:[],
    records:{growth:zeroes(bayModes),fair:zeroes(bayModes),legacy:zeroes(bayModes)},
    fair:false,still:matchMedia('(prefers-reduced-motion: reduce)').matches};
}
function xpFor(level){
  const n=level-1;
  return BAY.xp.base*n+BAY.xp.step*n*(n-1)/2;
}
function bayLevel(xp){
  let lv=1;
  while(lv<BAY.xp.maxLevel&&xp>=xpFor(lv+1))lv++;
  return lv;
}
// 导入只复制白名单内的字段，拒绝无效等级、重复解锁或未拥有的装备。
function readBay(data){
  const p=cleanBay();
  const requireField=ok=>{if(!ok)throw new Error('存档格式、版本或数值无效')};
  const number=(n,max=1e12)=>{requireField(Number.isSafeInteger(n)&&n>=0&&n<=max);return n};
  requireField(data?.game===p.game&&data.version===p.version&&[undefined,'5.1','5.2','5.3','5.4','5.5','5.6','5.7','5.8',p.rules].includes(data.rules));
  const hasHonors=[p.rules,'5.8','5.7','5.6'].includes(data.rules);
  if(hasHonors||data.rules==='5.5'){
    requireField(typeof data.autoMastery55==='boolean');
    p.autoMastery55=data.autoMastery55;
  }
  if(hasHonors||['5.5','5.4'].includes(data.rules)){
    p.maxVoyages54=number(data.maxVoyages54);
    p.cosmetic54=number(data.cosmetic54,hasHonors?CONFIG.power.forms.length-1:6);
    requireField(CONFIG.power.forms[p.cosmetic54].bosses<=p.maxVoyages54);
  }
  if(hasHonors||['5.5','5.4','5.3'].includes(data.rules)){
    const log=data.expedition;
    requireField(log&&typeof data.randomStart==='boolean');
    for(const [key,empty] of Object.entries(p.expedition)){
      if(!Array.isArray(empty)){p.expedition[key]=number(log[key]);continue}
      const a=log[key];
      requireField(Array.isArray(a)&&a.length===empty.length);
      p.expedition[key]=a.map(v=>number(v));
    }
    requireField(log.cycle>=1&&log.perfect.every((x,i)=>x<=log.bosses[i]));
    p.randomStart=data.randomStart&&log.cycle>=2;
    if(data.rules!==p.rules)p.expedition.fastest.fill(0);
  }
  for(const k of ['coins','revision'])p[k]=number(data[k]);
  p.xp=number(data.xp,xpFor(BAY.xp.maxLevel));
  for(const k of ['fair','still']){requireField(typeof data[k]==='boolean');p[k]=data[k]}
  for(const k of bayStatKeys)p.stats[k]=number(data.stats[k]);
  for(const mode of Object.keys(p.records))for(const k of bayModes){
    const value=number(data.records[mode][k]);
    if(data.rules===p.rules)p.records[mode][k]=value;
  }
  for(const item of bayItems)p.upgrades[item.id]=number(data.upgrades[item.id],BAY.prices.length);
  for(const k of bayParts){
    const list=data.owned[k],max=BAY.shop[k].length-1;
    requireField(Array.isArray(list)&&list.includes(0)&&list.length===new Set(list).size&&list.length<=max+1);
    p.owned[k]=list.map(i=>number(i,max));
    p.equipped[k]=number(data.equipped[k],max);
    requireField(list.includes(p.equipped[k]));
  }
  const available=expeditionSkins53(p.expedition);
  requireField(p.owned.skin.every(i=>i<10||available.includes(i)));
  requireField(Array.isArray(data.badges)&&data.badges.length===new Set(data.badges).size);
  for(const id of data.badges){
    requireField(BAY.achievements.some(a=>a.id===id));p.badges.push(id);
  }
  if(data.rules===p.rules){
    const saved=data.beacons59;
    requireField(saved&&Array.isArray(saved.towers)&&saved.towers.length===8&&Array.isArray(saved.careers)&&saved.careers.length===5);
    p.beacons59.towers=saved.towers.map(n=>number(n,31));
    p.beacons59.careers=saved.careers.map((n,i)=>number(n,CONFIG.counter59.careers[i].target));
  }
  if(hasHonors){
    // 装扮资格依赖骑手挑战，天气权限依赖岛屿精通。
    if(data.rules===p.rules||data.rules==='5.8')readClub58(data.club58,p,requireField,number);
    readHonors56(data.honors56,p,requireField,number,data.rules);
    requireField(!(p.club58.biasOpen||p.club58.islandOpen)||hasMastery58(p));
    requireField(p.club58.weather.every((v,i)=>v<p.honors56.islands[i]));
    if(data.rules!==p.rules)p.honors56.seasons=[];
  }else{
    // 旧图鉴可证明普通通关和无伤。专家、传奇与专精必须有新版逐战记录。
    p.honors56.islands=p.expedition.bosses.slice(0,CONFIG.maps.length).map(n=>Number(n>0));
    p.honors56.met=p.expedition.bosses.map(n=>Number(n>0));
    p.honors56.formVoyages=Math.min(p.maxVoyages54,CONFIG.power.forms[6].bosses);
  }
  return p;
}
function loadBay(){
  const fresh=cleanBay();
  try{
    bayFile=localStorage.getItem(bayKey);
    if(bayFile!==null){
      try{return readBay(JSON.parse(bayFile))}
      catch{bayStorage='存档异常，原数据已保留。请导入备份或重置，当前进度仅本次有效。';return fresh}
    }
    // 只在第一次打开新版时读取旧存档，之后两个版本各自保存。
    const prior=localStorage.getItem(oldBayKey)??localStorage.getItem('pelican.rush.bay.v5.7')??localStorage.getItem('pelican.rush.bay.v5.6')??localStorage.getItem('pelican.rush.bay.v5.5')??localStorage.getItem('pelican.rush.bay.v5.4')??localStorage.getItem('pelican.rush.bay.v5.3')??localStorage.getItem('pelican.rush.bay.v5.2')??localStorage.getItem('pelican.rush.bay.v5');
    if(prior!==null){
      try{
        const source=JSON.parse(prior),inherited=readBay(source);
        bayMigration56='已继承 V'+(source.rules||'5')+' 养成和收藏。V5.9 独立保存，旧成绩、赛季纪录与续玩点留在原版。';
        return inherited;
      }
      catch{bayStorage='旧存档无法继承，原数据已保留。请导入备份或重置新版进度。';return fresh}
    }
  }catch{bayStorage='本浏览器无法读取存档，离开前请导出进度。'}
  return fresh;
}
let paintOwner57=null,effectColors57=null,weaponColors58=null;
let profile=loadBay(),fairRide=profile.fair;
reduced=profile.still;
function commitBay(next,replace=false){
  next.revision=profile.revision+1;
  if(replace)bayStorage='';
  if(!bayStorage){
    try{
      const raw=JSON.stringify(next);
      localStorage.setItem(bayKey,raw);
      bayFile=raw;
    }catch{bayStorage='无法写入浏览器，当前进度只在本页有效。离开前请导出。'}
  }
  profile=next;
}
if(!bayStorage&&bayFile===null)commitBay(profile);
function refreshBay(){
  if(bayStorage)return false;
  try{
    const raw=localStorage.getItem(bayKey);
    if(raw===bayFile)return false;
    if(!raw)throw new Error('missing');
    profile=readBay(JSON.parse(raw));bayFile=raw;return true;
  }catch{bayStorage='其他页面的存档发生变化，当前进度仅本页有效，请先导出。';return false}
}
function syncBayRecords(){
  const group=bayExcluded56()?zeroes(bayModes):profile.records[bayRules()];
  best=group[bayRunMode()];longestRun=group.seconds;
  $('record').textContent=bayNum(best);$('runBest').textContent=timeLabel(longestRun);
}
function rememberBayScore(){
  if(bayExcluded56())return;
  refreshBay();
  const group=profile.records[bayRules()],mode=bayRunMode(),seconds=endless?Math.floor(G.elapsed):0;
  if(G.score>group[mode]||seconds>group.seconds){
    const next=bayClone(profile),r=next.records[bayRules()];
    r[mode]=Math.max(r[mode],G.score);r.seconds=Math.max(r.seconds,seconds);
    commitBay(next);
  }
  syncBayRecords();
}
// 开局冻结装备，避免其他窗口的购物改变本局属性。
let rideLoadout={perks:{},hero:-1};
const perk=id=>rideLoadout.perks[id]||0;
const isRider=index=>rideLoadout.hero===index;
const baySteps=Object.fromEntries(bayItems.map(u=>[u.id,u.step]));
const boostOf=id=>perk(id)*baySteps[id];
const bayCoinKinds={coin:1,stack:10,chest:30};
function startIsland58(){
  const s=profile.club58;
  return endless&&solo56&&!fairRide&&!bayExcluded56()&&s.islandOpen?s.island:-1;
}
function themeVariant58(index){
  if(!Number.isInteger(index))return -1;
  return profile.club58.weather[index]??-1;
}
function beginBayRide(){
  refreshBay();
  G.startBias58=endless&&!fairRide&&!bayExcluded56()&&profile.club58.biasOpen?profile.club58.bias:'';
  rideLoadout=fairRide?{perks:{},hero:-1}:{perks:{...profile.upgrades},hero:profile.equipped.hero};
  G.cosmetic54=profile.cosmetic54;
  paintGarage(profile.equipped);
  paintHonors56();
  G.maxHp=(endless?baseRules.maxHp:5)+boostOf('vitality')+(isRider(4)?2:0);
  G.hp=(endless?baseRules.startHp:5)+boostOf('vitality')+(isRider(4)?2:0);
  G.maxNitro=100+boostOf('tank');G.nitro=G.maxNitro;
  G.energy=boostOf('energy');G.superDuration=impactRules.transformSeconds+boostOf('transform');
  G.spoils=0;G.caught=0;G.tally=null;G.retired=false;
  if(endless&&isRider(0))R.rolls=Math.min(offerRules.rerollCap,R.rolls+1);
}
function bayRewards(){
  if(bayExcluded56())return {lines:[],coins:0,bosses:0,seconds:0,xp:0};
  const e=BAY.earn,seconds=Math.floor(G.elapsed);
  const bosses=endless?G.bossCount:Number(champion);
  const won=champion||(quick&&!G.retired&&G.time<=0);
  const lines=[['出发',e.finish],['生存',Math.floor(seconds/e.timeStep)],
    ['命中',Math.min(Math.floor(G.hits/e.hitsStep),Math.floor(seconds/e.hitCapSeconds))],
    ['首领',bosses*e.boss],['完成',won?e.win:0],['拾取',G.spoils]];
  let coins=lines.reduce((total,row)=>total+row[1],0);
  if(isRider(6)){
    const bonus=Math.floor(coins*e.piratePct/100);lines.push(['船长',bonus]);coins+=bonus;
  }
  for(const [name,n] of [['委托',G.contractsDone*e.contract],['精英',G.elites*e.elite]]){
    if(n){lines.push([name,n]);coins+=n}
  }
  if(endless){
    if(G.routeBonus){lines.push(['航线',G.routeBonus]);coins+=G.routeBonus}
    const bounty=Math.floor(coins*relicPower53('cache')/100);
    if(bounty){lines.push(['秘宝',bounty]);coins+=bounty}
    // 契约模块已算好整局奖金，船长与秘宝不再乘一次。
    if(G.pactCoins56>0){lines.push(['深潮契约',G.pactCoins56]);coins+=G.pactCoins56}
  }
  const xp=10+seconds+Math.floor(G.hits/2)+bosses*50+G.contractsDone*e.contractXp+G.elites*e.eliteXp;
  return {lines,coins,bosses,seconds,xp};
}
function settleBay(){
  if(bayExcluded56())return null;
  if(G.tally)return G.tally;
  refreshBay();
  const next=bayClone(profile),s=next.stats,t=bayRewards();
  t.from=bayLevel(next.xp);t.xp=Math.min(t.xp,xpFor(BAY.xp.maxLevel)-next.xp);
  next.xp+=t.xp;t.to=bayLevel(next.xp);
  if(t.to>t.from){
    const award=(t.to-t.from)*BAY.earn.levelUp;
    t.lines.push(['升级',award]);t.coins+=award;
  }
  mergeLog53(next,t);
  s.runs++;s.hits+=G.hits;s.dodges+=G.perfect;s.fish+=G.caught;s.combo=Math.max(s.combo,G.longest);
  s.supers+=G.ultCount;s.bosses+=t.bosses;s.wins+=Number(champion);s.meters+=Math.floor(G.distance);
  if(endless){s.pairs=Math.max(s.pairs,R.evolved.length);s.survival=Math.max(s.survival,t.seconds)}
  t.badges=[];t.bonus=0;
  for(const a of BAY.achievements){
    const value=a.stat==='level'?t.to:s[a.stat];
    if(value>=a.target&&!next.badges.includes(a.id)){
      next.badges.push(a.id);t.badges.push(a);t.bonus+=a.reward;
    }
  }
  settleHonors56(next,t);
  settleBeacons59(next,t);
  if(!hasMastery58(profile)&&hasMastery58(next))t.honors56.push('骑手与专精已满级 · 可在基地解锁出发偏好');
  t.total=t.coins+t.bonus;next.coins+=t.total;s.earned+=t.total;
  const r=next.records[bayRules()],mode=bayRunMode();
  r[mode]=Math.max(r[mode],G.score);
  if(endless)r.seconds=Math.max(r.seconds,t.seconds);
  G.tally=t;commitBay(next);syncBayRecords();
  return t;
}
function bayReceipt(){
  const t=settleBay();
  if(!t)return '';
  return '<section class="payout"><div>'+icon('coins')+'<strong>+'+bayNum(t.total)+'</strong> 金币　余额 '+bayNum(profile.coins)+'</div>'+
    '<div class="coinRows">'+t.lines.map(([label,n])=>'<span>'+label+' <b>+'+n+'</b></span>').join('')+'</div>'+
    t.skins.map(name=>'<p>'+icon('feather')+' 解锁限定皮肤「'+name+'」</p>').join('')+
    t.badges.map(a=>'<p>'+icon(a.icon)+' 解锁「'+a.name+'」 +'+a.reward+' 金币</p>').join('')+
    receiptHonors56(t)+
    '<p>骑手 Lv.'+t.from+(t.to>t.from?' → Lv.'+t.to:'')+'　'+(t.to===BAY.xp.maxLevel?'已满级':'经验 +'+t.xp+'　距下级 '+(xpFor(t.to+1)-profile.xp))+'</p>'+
    (bayStorage?'<small>'+bayStorage+'</small>':'')+'</section>';
}
