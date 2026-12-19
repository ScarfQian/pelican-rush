// 展厅只预览选中的外观，开局和返回主菜单均恢复已保存的装备。
const portTabs=[
  ['port','基地','anchor'],['tune','强化','lightning'],['shop','装扮','bird'],
  ['awards','成就','trophy'],['save','存档','lifebuoy']
];
const partNames={hero:'骑手',skin:'皮肤',bike:'车身',gun:'水炮'};
let bayOpen=false,portFirst=false,portAngle=0,portTab='port',portFacility=0,portKind='hero';
let portLook={...profile.equipped},portTimer=0;
const bayCoins=n=>icon('coins')+bayNum(n);
const totalTuning=p=>Object.values(p.upgrades).reduce((a,b)=>a+b,0);
const ownedCount=p=>bayParts.reduce((n,k)=>n+p.owned[k].length,0);
const earnLabel=()=>fairRide?'公平挑战':'成长';
const rideLabel=()=>endless?'无限':quick?'挑战 60s':'冒险 180s';
const tabButton=(id,title,symbol,active,attr)=>`<button data-${attr}="${id}" aria-pressed="${active}">${icon(symbol)}${title}</button>`;
const portBtn=(action,label,cls='',disabled=false)=>`<button class="${cls}" data-action="${action}" ${disabled?'disabled':''}>${label}</button>`;
function renderRules(){
  $('growRide').setAttribute('aria-pressed',String(!fairRide));
  $('fairRide').setAttribute('aria-pressed',String(fairRide));
  $('currentHero').textContent=fairRide?'无永久加成':BAY.shop.hero[profile.equipped.hero].name;
  syncBayRecords();
}
function showBayHome(){
  reduced=profile.still;
  document.body.classList.toggle('calm',reduced);
  renderRules();
  $('wallet').innerHTML=`<b>Lv.${bayLevel(profile.xp)}</b> ${bayCoins(profile.coins)}`;
  $('saveAlert').hidden=!bayStorage;$('saveAlert').textContent=bayStorage;
}
function switchRules(fair){
  refreshBay();
  fairRide=fair;
  commitBay({...profile,fair});showBayHome();
  if(bayOpen)renderPort();
  sound('tap');
}
function askBay(title,body,ok,accept){
  const modal=$('bayAsk');
  if(modal.open)return;
  $('askTitle').textContent=title;
  $('askDetails').textContent=body;
  $('askOK').textContent=ok;
  $('askCancel').onclick=()=>modal.close();
  $('askOK').onclick=()=>{
    if(!modal.open)return;
    modal.close();accept();
  };
  modal.showModal();$('askCancel').focus();
}
function leaveBayRide(restart){
  if(G.state!=='paused')return;
  const paid=G.elapsed>=BAY.earn.minimumExit;
  const body=paid?`本次骑行将结算 ${bayRewards().coins} 枚金币，另计成就奖励。`
    :`主动结束需骑满 ${BAY.earn.minimumExit} 秒才结算，本局将没有金币和经验。`;
  askBay(restart?'重新出发？':'结束这次骑行？',body+(restart?' 确认后会立即重开。':''),restart?'重新出发':paid?'结束并结算':'放弃本局',()=>{
    G.retired=true;
    if(paid)endGame('主动返航');else home();
    if(restart)start();
  });
}
function showPortNote(message){
  clearTimeout(portTimer);
  $('portNotice').hidden=false;$('portNotice').textContent=message;
  portTimer=setTimeout(()=>{$('portNotice').hidden=true},3500);
}
function openPort(tab){
  if(G.state!=='home'||!$('modal').hidden||!$('draft').hidden)return;
  refreshBay();bayOpen=true;portFirst=false;portAngle=0;
  $('home').hidden=$('tools').hidden=true;$('bay').hidden=false;
  gotoPort(tab);$('exitPort').focus({preventScroll:true});
}
function closePort(){
  bayOpen=false;portFirst=false;portAngle=0;
  $('bay').hidden=true;$('tools').hidden=$('home').hidden=false;
  garageRestore();paintGarage(profile.equipped);previewCamera();
  showBayHome();$('start').focus({preventScroll:true});
}
function gotoPort(tab){
  portTab=tab;portLook={...profile.equipped};$('portNotice').hidden=true;
  $('portBody').scrollTop=0;
  if(tab!=='shop')portFirst=false;
  renderPort();
}
function portProgress(value,max){
  return `<div class="bayMeter"><i style="width:${Math.min(100,value/Math.max(1,max)*100)}%"></i></div>`;
}
function portSummary(){
  const lv=bayLevel(profile.xp),atMax=lv===BAY.xp.maxLevel;
  const done=profile.xp-xpFor(lv),need=xpFor(lv+1)-xpFor(lv);
  const hero=BAY.shop.hero[profile.equipped.hero];
  return `<div class="bayIntro"><small>海湾骑手 · Lv.${lv}</small><h3>${hero.name}</h3>
    <p>${fairRide?'公平组保留外观，关闭骑手被动和永久强化。':hero.description}</p>
    ${portProgress(atMax?1:done,atMax?1:need)}
    <div class="bayFlex"><small>骑手经验</small><b>${atMax?'已满级':done+' / '+need}</b></div></div>
    <div class="portRules">${portBtn('growth','成长',!fairRide?'selected':'')}${portBtn('fair','公平挑战',fairRide?'selected':'')}</div>
    <div class="portTiles">
      ${[['tune','永久强化','lightning',totalTuning(profile)+' / '+bayItems.length*BAY.prices.length+' 级'],
         ['shop','骑手和涂装','bird',ownedCount(profile)+' / '+bayParts.reduce((n,k)=>n+BAY.shop[k].length,0)+' 件'],
         ['awards','海湾勋章','trophy',profile.badges.length+' / '+BAY.achievements.length+' 枚'],
         ['save','骑行档案','flag-checkered',profile.stats.runs+' 次结算']].map(([tab,title,symbol,count])=>
        `<button data-page="${tab}">${icon(symbol)}<span>${title}<small>${count}</small></span></button>`).join('')}
    </div><div class="baySub">选择赛程</div>
    <div class="portRules routeBtns">${[['endless','无限'],['adventure','冒险 180s'],['quick','挑战 60s']].map(([id,n])=>portBtn('mode-'+id,n,bayRunMode()===id?'selected':'')).join('')}</div>
    <p class="portTip">正常结束会自动结算。主动返航需骑满 ${BAY.earn.minimumExit} 秒，刷新页面会放弃未完成的对局。两个组别共享金币和经验。完成委托可得 ${BAY.earn.contract} 金币，击败精英可得 ${BAY.earn.elite} 金币，每升一级骑手再得 ${BAY.earn.levelUp} 金币。</p>`;
}
function effectText(item,lv){
  const delta=Number((item.step*lv).toFixed(3));
  return `${delta>0?'+':''}${delta}${item.unit}`;
}
function facilityView(){
  const facilities=BAY.facilities,f=facilities[portFacility];
  return `<div class="portRules minor">${facilities.map((g,i)=>tabButton(i,g.name,g.icon,i===portFacility,'facility')).join('')}</div>
    <p class="portTip">${fairRide?'当前为公平挑战，升级只在成长组生效。':'每项可升 5 级。下方显示累计强化效果和下一等级。'}${portFacility===2?' 任一暴击项升级后开启基础 4% 暴击率和 1.5 倍暴击伤害。':''}</p>
    <div class="bayList">${f.items.map(item=>{
      const n=profile.upgrades[item.id],price=BAY.prices[n],maxed=price===undefined;
      return `<div class="bayRow"><div class="rowMain"><strong>${item.name}</strong> <em>Lv.${n}</em>
      <span>${item.stat}　${effectText(item,n)}${maxed?'':` → <b>${effectText(item,n+1)}</b>`}</span>
      <div class="bayPips">${BAY.prices.map((_,i)=>`<i class="${n>i?'on':''}"></i>`).join('')}</div></div>
      <button data-upgrade="${item.id}" ${maxed||profile.coins<price?'disabled':''}>${maxed?'已满级':bayCoins(price)}</button></div>`;
    }).join('')}</div>`;
}
function shopView(){
  const k=portKind,id=portLook[k],item=BAY.shop[k][id],equipped=profile.equipped[k]===id,owned=profile.owned[k].includes(id);
  const difference=item.price-profile.coins;
  const status=equipped?'已装备':owned?'装备':`购买并装备 ${bayCoins(item.price)}`;
  const partText=item.description||'此涂装只改变外观，两个组别均可使用。';
  return `<div class="portRules minor">${bayParts.map((s,i)=>tabButton(s,partNames[s],['bird','feather','wind','crosshair'][i],s===k,'kind')).join('')}</div>
    <div class="bayOffer"><strong>${item.name}</strong><p>${partText}${fairRide&&k==='hero'?' 公平组关闭被动。':''}</p>
    ${portBtn('equip',status,'sunBtn',equipped||(!owned&&difference>0))}
    ${!owned&&difference>0?`<small>还差 ${bayNum(difference)} 枚</small>`:''}</div>
    <div class="paintRack">${BAY.shop[k].map((s,i)=>`<button class="baySwatch" data-preview="${i}" aria-pressed="${i===id}">
      <i style="--paint:${s.color};--trim:${s.trim}">${icon({hero:'bird',skin:'feather',bike:'wind',gun:'crosshair'}[k])}</i>
      <span>${s.name}<small>${profile.equipped[k]===i?'已装备':profile.owned[k].includes(i)?'已拥有':bayCoins(s.price)}</small></span>
      </button>`).join('')}</div>
    <p class="portTip">点按可免费试装，拖动模型可旋转。未装备的预览不会带入比赛。</p>`;
}
function medalView(){
  return `<div class="baySub">海湾勋章　${profile.badges.length} / ${BAY.achievements.length}</div>
    <p class="portTip">每枚勋章在首次达成时自动发放金币。成长和公平组共享进度。</p>
    <div class="bayList">${BAY.achievements.map(a=>{
      const value=a.stat==='level'?bayLevel(profile.xp):profile.stats[a.stat],done=profile.badges.includes(a.id);
      return `<div class="bayRow badgeRow ${done?'got':''}">${icon(a.icon)}<div class="rowMain">
        <strong>${a.name}</strong><span>${a.goal}</span>${portProgress(value,a.target)}
        <small>${bayNum(Math.min(a.target,value))} / ${bayNum(a.target)}</small></div>
        <div>${bayCoins(a.reward)}<small>${done?'已领取':'未达成'}</small></div></div>`;
    }).join('')}</div>`;
}
function saveView(){
  return `<div class="baySub">骑行档案 · Lv.${bayLevel(profile.xp)}</div>
    <p class="portTip">累计 ${bayNum(profile.stats.meters)} 米 · ${bayNum(profile.stats.bosses)} 只首领 · 收入 ${bayNum(profile.stats.earned)} 枚</p>
    <table><thead><tr><th>纪录</th><th>成长</th><th>公平</th><th>V4</th></tr></thead>
    <tbody>${bayModes.map((k,i)=>`<tr><th>${['无限','冒险','挑战','生存'][i]}</th>`+['growth','fair','legacy'].map(key=>{
      const n=profile.records[key][k];return `<td>${k==='seconds'?timeLabel(n):bayNum(n)}</td>`;
    }).join('')+'</tr>').join('')}</tbody></table>
    <p class="portTip">V5.2 首次打开时继承本浏览器的 V5 / V5.1 养成，之后独立保存。旧版成绩仍在旧版，V4 栏只供回顾。在线榜单与本机存档分开。更换浏览器、迁移到离线版或清理网站数据前，请导出备份。</p>
    <div class="bayPair">${portBtn('export',icon('arrow-up')+'导出存档','sunBtn')}${portBtn('import','导入存档')}</div>
    <div class="bayRow optionRow"><span>减少动态效果</span>${portBtn('still',profile.still?'已开启':'已关闭')}</div>
    <div class="bayRow optionRow"><span>重置 V5.2 进度</span>${portBtn('reset','重置','redBtn')}</div>`;
}
function showPortLook(){
  paintGarage(portLook);
  $('garageCam').innerHTML=icon('camera-rotate')+(portFirst?'查看全身':'第一人称');
  $('turnLeft').disabled=$('turnRight').disabled=portFirst;
  $('swivel').style.cursor=portFirst?'default':'grab';
  const hero=BAY.shop.hero[portLook.hero],name=portTab==='shop'?BAY.shop[portKind][portLook[portKind]].name:hero.name;
  const trying=bayParts.some(k=>portLook[k]!==profile.equipped[k]);
  $('lookLabel').innerHTML=`<span>${trying?'试装预览':earnLabel()}</span> ${name}`;
  garagePreview(portFirst,portAngle);
}
function renderPort(){
  const body=$('portBody'),top=body.scrollTop;
  $('portMoney').innerHTML=bayCoins(profile.coins);
  $('portNav').innerHTML=portTabs.map(([key,label,sym])=>tabButton(key,label,sym,key===portTab,'page')).join('');
  const view={port:portSummary,tune:facilityView,shop:shopView,awards:medalView,save:saveView};
  body.innerHTML=(bayStorage?`<div class="saveWarning">${bayStorage}</div>`:'')+view[portTab]();
  body.scrollTop=top;
  $('portActions').innerHTML=`<small>${earnLabel()} · ${rideLabel()}</small>`+portBtn('ride',icon('play')+'出发','sunBtn');
  showPortLook();
}
function commitPort(next,message){
  commitBay(next);fairRide=profile.fair;
  portLook={...profile.equipped};showBayHome();renderPort();showPortNote(message);
  sound('gold');
}
function upgradeBay(id){
  const item=bayItems.find(u=>u.id===id);
  if(!item)return;
  const n=profile.upgrades[id],cost=BAY.prices[n];
  if(cost===undefined||profile.coins<cost)return;
  askBay(`升级${item.name} · Lv.${n+1}`,`${item.stat} ${effectText(item,n)} → ${effectText(item,n+1)}\n花费 ${cost} 枚金币，剩余 ${bayNum(profile.coins-cost)} 枚。`,'确认升级',()=>{
    if(refreshBay()||profile.upgrades[id]!==n||profile.coins<cost){renderPort();showPortNote('存档已变化，请重新确认');return}
    const next=bayClone(profile);next.upgrades[id]++;next.coins-=cost;
    commitPort(next,item.name+' 已升至 Lv.'+(n+1));
  });
}
function equipBay(){
  const kind=portKind,id=portLook[kind],item=BAY.shop[kind][id];
  if(profile.equipped[kind]===id)return;
  const owned=profile.owned[kind].includes(id);
  const finish=()=>{
    if(refreshBay()){portLook={...profile.equipped};renderPort();showPortNote('存档已变化，请重新确认');return}
    const next=bayClone(profile);
    if(!next.owned[kind].includes(id)){
      if(owned||next.coins<item.price)return;
      next.coins-=item.price;next.owned[kind].push(id);
    }
    next.equipped[kind]=id;
    commitPort(next,'已装备 · '+item.name);
  };
  if(owned)finish();
  else if(profile.coins>=item.price)askBay('解锁「'+item.name+'」',`花费 ${bayNum(item.price)} 枚金币并立即装备。\n购买后余额 ${bayNum(profile.coins-item.price)} 枚。`,'购买并装备',finish);
}
function exportBay(){
  const file=new Blob([JSON.stringify(profile,null,2)],{type:'application/json'});
  const link=document.createElement('a');link.href=URL.createObjectURL(file);
  link.download='Pelican-Rush-V5.2-'+new Date().toISOString().replace(/\D/g,'').slice(0,14)+'.json';
  document.body.appendChild(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
function replaceBay(next){
  if(refreshBay()){renderPort();showPortNote('本机进度已变化，请重新确认');return}
  commitBay(next,true);fairRide=profile.fair;showBayHome();
  gotoPort('port');showPortNote(bayStorage||'已更新本机进度');
}
$('bayFile').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';
  if(!file||!bayOpen)return;
  try{
    if(file.size>128*1024)throw new Error('size');
    const data=JSON.parse(await file.text()),next=readBay(data);
    const notice=data.rules===next.rules?'':'旧版仅继承养成，V5.2 成长和公平纪录将清零。\n';
    if(!bayOpen)return;
    askBay('预览导入存档',`${notice}骑手 Lv.${bayLevel(next.xp)} · ${bayNum(next.coins)} 金币\n已拥有 ${ownedCount(next)} 件 · 强化 ${totalTuning(next)} 级 · ${next.badges.length} 枚勋章\n\n导入会替换本机 V5.2 的 ${bayNum(profile.coins)} 枚金币及全部进度。建议先导出当前存档。`,'替换存档',()=>replaceBay(next));
  }catch{showPortNote('无法导入，请选择有效的 V5 游戏存档。当前进度未改动。')}
};
const bayActions={
  ride:()=>start(),equip:equipBay,export:exportBay,import:()=>$('bayFile').click(),
  growth:()=>switchRules(false),fair:()=>switchRules(true),
  still:()=>commitPort({...profile,still:!profile.still},profile.still?'已恢复动态效果':'已减少动态效果'),
  reset:()=>askBay('清空所有 V5.2 进度？','金币、等级、强化、收藏、勋章和 V5.2 本机纪录都会清空。旧版存档和云端成绩保留。此操作无法撤销，建议先导出。','确认清空',()=>{
    const next=cleanBay();next.records.legacy={...profile.records.legacy};replaceBay(next);
  })
};
$('portPanel').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled||!bayOpen)return;
  const d=b.dataset;
  if(d.page){gotoPort(d.page);return}
  if(d.facility!==undefined){portFacility=+d.facility;$('portBody').scrollTop=0;renderPort();return}
  if(d.kind){
    portKind=d.kind;portLook={...profile.equipped};
    portFirst=portKind==='gun';portAngle=0;$('portBody').scrollTop=0;renderPort();return;
  }
  if(d.preview!==undefined){portLook[portKind]=+d.preview;renderPort();$('portBody').scrollTop=0;return}
  if(d.upgrade){upgradeBay(d.upgrade);return}
  if(d.action?.startsWith('mode-')){modeSelect(d.action.slice(5));renderPort();return}
  if(d.action)bayActions[d.action]?.();
});
$('exitPort').innerHTML=icon('arrow-fat-left');$('exitPort').onclick=closePort;
$('portMoney').onclick=()=>gotoPort('port');
$('turnLeft').onclick=()=>{portAngle-=Math.PI/5};
$('turnRight').onclick=()=>{portAngle+=Math.PI/5};
$('garageCam').onclick=()=>{portFirst=!portFirst;showPortLook()};
let portGrab=null;
$('swivel').onpointerdown=e=>{
  if(portFirst)return;
  portGrab={x:e.clientX,angle:portAngle,id:e.pointerId};
  e.currentTarget.setPointerCapture(e.pointerId);
};
$('swivel').onpointermove=e=>{
  if(portGrab?.id===e.pointerId)portAngle=portGrab.angle+(e.clientX-portGrab.x)*.014;
};
$('swivel').onlostpointercapture=()=>{portGrab=null};
$('growRide').onclick=()=>switchRules(false);
$('fairRide').onclick=()=>switchRules(true);
$('marinaDock').innerHTML=portTabs.map(([key,label,sym],i)=>`<button data-bay-open="${key}">${icon(sym)}${['海湾基地','训练改装','骑手装扮','成就','存档'][i]}</button>`).join('');
for(const b of document.querySelectorAll('[data-bay-open]'))b.onclick=()=>openPort(b.dataset.bayOpen);
window.addEventListener('storage',e=>{
  if(e.key!==bayKey||G.state!=='home'||$('bayAsk').open)return;
  if(refreshBay()){
    fairRide=profile.fair;showBayHome();
    if(bayOpen)gotoPort(portTab);else paintGarage(profile.equipped);
  }
});
