// 展厅只预览选中的外观，开局和返回主菜单均恢复已保存的装备。
const portTabs=[
  ['port','基地','anchor'],['hall','远征','mountains'],['tune','强化','lightning'],['shop','装扮','bird'],
  ['awards','荣誉','trophy'],['save','存档','lifebuoy']
];
const partNames={hero:'骑手',skin:'皮肤',bike:'车身',gun:'水炮'};
let bayOpen=false,portFirst=false,portAngle=0,portTab='port',portFacility=0,portKind='hero';
let portLook={...profile.equipped},portTimer=0,migrationTimer56=0;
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
  const rider=profile.equipped.hero,title=honorTitle56(profile,rider);
  $('currentHero').textContent=fairRide?'无永久加成':title||BAY.shop.hero[rider].name;
  $('currentHero').title=BAY.shop.hero[rider].name+(title?' · '+title:'');
  syncBayRecords();
}
function showBayHome(){
  G.cosmetic54=profile.cosmetic54;
  // HUD 设置统一处理动态偏好，返回基地不重写当前选择。
  renderRules();
  $('wallet').innerHTML=`<b>Lv.${bayLevel(profile.xp)}</b> ${bayCoins(profile.coins)}`;
  refreshPort57();
  const alert=$('saveAlert');
  alert.hidden=!bayStorage&&!bayMigration56;alert.textContent=bayStorage||bayMigration56;
  alert.classList.toggle('migrated56',!!bayMigration56&&!bayStorage);
  if(bayMigration56&&!migrationTimer56){
    migrationTimer56=setTimeout(()=>{
      bayMigration56='';alert.classList.remove('migrated56');
      alert.hidden=!bayStorage;alert.textContent=bayStorage;
    },8500);
  }
  // 首页会在 showBayHome 返回后涂一次原装色，等到本轮绘制结束再叠加荣誉涂装。
  queueMicrotask(()=>{
    if(G.state!=='home'||bayOpen)return;
    try{paintHonors56()}catch(error){staticMenu591(error,'wardrobe')}
  });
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
  if(G.state!=='paused'&&(G.state!=='expedition'||restart||$('journeyDock').hidden))return;
  if(isRush58()){
    askBay(restart?'重开速战？':'退出速战？','主动退出不会更新速战的独立本地战绩。速战不计入基地成长和常规纪录。',restart?'重新出发':'结束速战',()=>{
      $('draft').hidden=$('journey').hidden=true;G.retired=true;endGame('主动返航');
      if(restart)start();
    });
    return;
  }
  const paid=G.elapsed>=BAY.earn.minimumExit;
  const body=paid?`本次骑行将结算 ${bayRewards().coins} 枚金币，另计升级和成就奖励。`
    :`主动结束需骑满 ${BAY.earn.minimumExit} 秒才结算，本局将没有金币和经验。`;
  askBay(restart?'重新出发？':'结束这次骑行？',body+(restart?' 确认后会立即重开。':''),restart?'重新出发':paid?'结束并结算':'放弃本局',()=>{
    $('journey').hidden=true;G.retired=true;
    // 未到结算门槛时跳过会清除 solo56 的 home，避免重开时进入线上排位。
    const keepSolo=restart&&(solo56||endless&&league.offline);
    if(paid)endGame('主动返航');
    else if(keepSolo)G.state='end';
    else home();
    if(restart){
      if(keepSolo)solo56=true;
      start();
    }
  });
}
function showPortNote(message){
  clearTimeout(portTimer);
  $('portNotice').hidden=false;$('portNotice').textContent=message;
  portTimer=setTimeout(()=>{$('portNotice').hidden=true},3500);
}
function openPort(tab){
  if(G.state!=='home'||!$('modal').hidden||!$('draft').hidden)return;
  if(refreshBay()){fairRide=profile.fair;showBayHome()}
  bayOpen=true;portFirst=false;portAngle=0;
  $('home').hidden=$('tools').hidden=true;$('bay').hidden=false;
  gotoPort(tab);$('exitPort').focus({preventScroll:true});
}
function closePort(){
  bayOpen=false;portFirst=false;portAngle=0;portGrab=null;
  $('bay').hidden=true;$('tools').hidden=$('home').hidden=false;
  garageRestore();paintGarage(profile.equipped);previewCamera();
  showBayHome();$('start').focus({preventScroll:true});
}
function gotoPort(tab,previewSkin){
  honorCabinet56.reset();
  if(tab==='hall'||portTab==='hall'){portAngle=0;portGrab=null}
  portTab=tab;portLook={...profile.equipped};$('portNotice').hidden=true;
  $('portBody').scrollTop=0;
  portFirst=tab==='shop'&&portKind==='gun';
  // 由大厅带来的试装只作用于展台。换页或出发时重新读取已保存的装备。
  if(tab==='shop'&&Number.isInteger(previewSkin)&&BAY.shop.skin[previewSkin]?.unlock){
    portKind='skin';portLook.skin=previewSkin;portFirst=false;
  }
  renderPort();
}
function portProgress(value,max){
  return `<div class="bayMeter"><i style="width:${Math.min(100,value/Math.max(1,max)*100)}%"></i></div>`;
}
function wardrobe54(){
  const list=CONFIG.power.forms,earned=profile.honors56.formVoyages;
  return `<details class="costumes54"><summary>形态收藏 · ${profile.cosmetic54?list[profile.cosmetic54].name:'随战斗变化'}　${list.filter(f=>f.bosses<=earned).length}/${list.length}</summary>
    <p>已记录单局通关 ${bayNum(earned)} 圈。穿戴只改变外观，两组均可用。实战能力随本局通关圈数解锁。</p>
    <div>${list.map((f,i)=>`<button data-outfit="${i}" aria-pressed="${i===profile.cosmetic54}" ${f.bosses>earned?'disabled':''}>${i?f.name:'随战斗变化'}<small>${i?f.bosses+' 圈':'默认'}</small></button>`).join('')}</div></details>`;
}
function portPreferences58(islandOnly=false){
  const c=BAY.mastery58,h=profile.honors56,s=profile.club58,ready=hasMastery58(profile);
  const rider=BAY.honors56.rider.paintAt,spec=BAY.honors56.spec.ranks.at(-1);
  const progress=ready?'骑手和专精已满级，解锁后可免费更换。':
    '任一骑手 '+Math.min(rider,Math.max(...h.riders))+'/'+rider+' · 任一专精 '+Math.min(spec,Math.max(...h.weapons))+'/'+spec+' 点';
  function row(key,title,tip,labels,values){
    const price=c[key+'Price'];
    const control=s[key+'Open']?
      `<select data-pref58="${key}" aria-label="${title}">${labels.map((label,i)=>
        `<option value="${values[i]}" ${s[key]===values[i]?'selected':''}>${label}</option>`).join('')}</select>`:
      `<button data-buy58="${key}" ${!ready||profile.coins<price?'disabled':''}>${bayCoins(price)} ${!ready?'需两项满级':profile.coins<price?'余额不足':'解锁'}</button>`;
    return `<div class="preferenceRow58"><span>${title}<small>${tip}</small></span>${control}</div>`;
  }
  const islands=CONFIG.maps.slice(0,-1);
  return `<section class="preferences58" aria-label="出发偏好">
    <div class="bayFlex"><strong>出发偏好</strong>${honorCabinet56.link('riders','熟练度')}</div>
    <p>${progress}</p>
    ${islandOnly?'':row('bias','首抽类别','成长组无限远征的首轮选卡优先提供该类技能。',['随局抽取',...c.categories],['',...c.categories])}
    ${row('island','首发岛','仅成长组非排位远征。指定岛屿优先于随机起点。',['跟随起点设置',...islands.map(m=>m.name)],[-1,...islands.map(m=>m.id)])}
    ${fairRide?'<p>当前为公平挑战，已保存的出发偏好暂停生效。</p>':''}</section>`;
}
function stalePort58(revision){
  if(!refreshBay()&&profile.revision===revision)return false;
  fairRide=profile.fair;showBayHome();renderPort();showPortNote('存档已更新，请重新选择');
  return true;
}
function purchasePreference58(key){
  const revision=profile.revision;
  if(!['bias','island'].includes(key)||stalePort58(revision))return;
  const price=BAY.mastery58[key+'Price'],title=key==='bias'?'首抽类别':'非排位首发岛';
  const allowed=()=>hasMastery58(profile)&&!profile.club58[key+'Open']&&profile.coins>=price;
  if(!allowed())return;
  askBay('解锁「'+title+'」',`花费 ${bayNum(price)} 枚金币，剩余 ${bayNum(profile.coins-price)} 枚。永久解锁后可免费更换，首次选择前沿用原设置。`,'确认解锁',()=>{
    if(!bayOpen||stalePort58(revision)||!allowed())return;
    const next=bayClone(profile);
    next.coins-=price;next.club58[key+'Open']=true;
    commitPort(next,'已解锁'+title+'，请选择偏好');
    $('portBody').querySelector('[data-pref58="'+key+'"]')?.focus({preventScroll:true});
  });
}
function selectPreference58(el){
  const key=el.dataset.pref58,i=Number(el.dataset.index),raw=el.value,v=Number(raw);
  if(!bayOpen||!key||stalePort58(profile.revision))return;
  const next=bayClone(profile),s=next.club58;
  if(key==='weather'){
    if(!Number.isInteger(i)||!CONFIG.maps[i]||!Number.isInteger(v)||v< -1||v>=next.honors56.islands[i])return;
    s.weather[i]=v;
  }else if(key==='bias'){
    if(!s.biasOpen||raw!==''&&!BAY.mastery58.categories.includes(raw))return;
    s.bias=raw;
  }else if(key==='island'){
    if(!s.islandOpen||!Number.isInteger(v)||v< -1||v>=CONFIG.maps.length-1)return;
    s.island=v;
  }else return;
  commitPort(next,(key==='weather'?CONFIG.maps[i].name+' · 天气':'出发偏好')+'已保存');
}
function portSummary(){
  const lv=bayLevel(profile.xp),atMax=lv===BAY.xp.maxLevel;
  const done=profile.xp-xpFor(lv),need=xpFor(lv+1)-xpFor(lv);
  const hero=BAY.shop.hero[profile.equipped.hero];
  return `<div class="bayIntro"><small>${honorTitle56(profile,profile.equipped.hero)||'海湾骑手'} · Lv.${lv}</small><h3>${hero.name}</h3>
    <p>${fairRide?'公平组保留外观，关闭骑手被动和永久强化。':hero.description}</p>
    ${portProgress(atMax?1:done,atMax?1:need)}
    <div class="bayFlex"><small>骑手经验</small><b>${atMax?'已满级':done+' / '+need}</b></div></div>
    <div class="portRules">${portBtn('growth','成长',!fairRide?'selected':'')}${portBtn('fair','公平挑战',fairRide?'selected':'')}</div>
    ${bayHall.shortcut()}
    ${honorCabinet56.shortcut()}
    ${portPreferences58()}
    ${wardrobe54()}
    <div class="portTiles">
      ${[['tune','永久强化','lightning',totalTuning(profile)+' / '+bayItems.length*BAY.prices.length+' 级'],
         ['shop','骑手和涂装','bird',ownedCount(profile)+' / '+bayParts.reduce((n,k)=>n+BAY.shop[k].length,0)+' 件'],
         ['awards','远征荣誉','trophy','海湾成就 '+profile.badges.length+' / '+BAY.achievements.length],
         ['save','骑行档案','flag-checkered',profile.stats.runs+' 次结算']].map(([tab,title,symbol,count])=>
        `<button data-page="${tab}">${icon(symbol)}<span>${title}<small>${count}</small></span></button>`).join('')}
    </div><div class="baySub">选择赛程</div>
    <div class="portRules routeBtns">${[['endless','无限'],['adventure','冒险 180s'],['quick','挑战 60s']].map(([id,n])=>portBtn('mode-'+id,n,bayRunMode()===id?'selected':'')).join('')}</div>
    <p class="portTip">正常结束会自动结算，主动返航需骑满 ${BAY.earn.minimumExit} 秒。两组共享金币和经验，离线和非排位远征也可成长。练习、周赛和深海速战不计入常规纪录和养成。完成委托得 ${BAY.earn.contract} 金币，击败精英得 ${BAY.earn.elite} 金币，升级得 ${BAY.earn.levelUp} 金币，岛屿契约奖金在结算时单列。</p>`;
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
      ${item.limit56?`<span class="bayLimit56">${item.limit56}</span>`:''}
      <div class="bayPips">${BAY.prices.map((_,i)=>`<i class="${n>i?'on':''}"></i>`).join('')}</div></div>
      <button data-upgrade="${item.id}" ${maxed||profile.coins<price?'disabled':''}>${maxed?'已满级':bayCoins(price)}</button></div>`;
    }).join('')}</div>`;
}
// 限定皮肤只读结算发放的所有权。即使未配置价格或有人改动按钮，也不能用金币解锁。
function portMarketItem(kind,index,item){
  return (kind!=='skin'||index<10)&&!item.unlock&&Number.isSafeInteger(item.price)&&item.price>0;
}
function portSpecialties57(){
  const h=profile.honors56,c=BAY.honors56,legend=CONFIG.power.legend;
  const styles=Object.entries(legend.specs).map(([id,row])=>{
    const index=c.weapons.findIndex(([name])=>name===row.name);
    const xp=h.weapons[index]||0,target=c.spec.ranks.find(n=>n>xp);
    const paint=honorGear56(profile,'weapon-'+index);
    const branches=legend.finals57[id].map(b=>
      '<p><b>'+(h.finals57.includes(b.id)?'✓ ':'')+b.name+'</b>　'+b.desc+'</p>').join('');
    return '<article><b>'+row.name+'</b><small>熟练度 '+bayNum(xp)+(target?' / '+bayNum(target):' · 大师')+'</small>'+
      portProgress(xp,target||c.spec.ranks.at(-1))+'<p>'+row.desc+'</p>'+branches+
      (paint?'<small>水炮涂装 · '+paint.name+' · '+(h.paint.gun===paint.id?'已装备':paint.owned?'已拥有':'精通后解锁')+'</small>':'')+'</article>';
  });
  const total=Object.values(legend.finals57).flat().length;
  return '<details class="specialties57"><summary>专精与终极分支 · '+h.finals57.length+' / '+total+'</summary>'+
    '<p>在无限远征把武器升到十级再选择专精。专精满级后选择终极分支，用它击败首领即可记录。基地涂装不改变武器能力。</p>'+
    styles.join('')+honorCabinet56.link('riders','查看专精熟练度和涂装')+honorCabinet56.link('arsenal58','武器收藏')+'</details>';
}
function shopView(){
  const k=portKind,id=portLook[k],item=BAY.shop[k][id],equipped=profile.equipped[k]===id,owned=profile.owned[k].includes(id);
  const forSale=!owned&&portMarketItem(k,id,item);
  const difference=forSale?item.price-profile.coins:0;
  const status=equipped?'已装备':owned?'装备':forSale?`购买并装备 ${bayCoins(item.price)}`:'';
  const partText=item.description||'此涂装只改变外观，两个组别均可使用。';
  const swatches=BAY.shop[k].map((s,i)=>{
    const label=profile.equipped[k]===i?'已装备':profile.owned[k].includes(i)?'已拥有':
      portMarketItem(k,i,s)?bayCoins(s.price):icon('trophy')+'远征限定';
    return `<button class="baySwatch" data-preview="${i}" aria-pressed="${i===id}">
      <i style="--paint:${s.color};--trim:${s.trim}">${icon({hero:'bird',skin:'feather',bike:'wind',gun:'crosshair'}[k])}</i>
      <span>${s.name}<small>${label}</small></span>
      </button>`;
  });
  const rack=items=>`<div class="paintRack">${items.join('')}</div>`;
  return `<div class="portRules minor">${bayParts.map((s,i)=>tabButton(s,partNames[s],['bird','feather','wind','crosshair'][i],s===k,'kind')).join('')}</div>
    ${honorCabinet56.rack()}
    <p class="portTip">${honorCabinet56.link('challenges','尾迹与击杀特效')}　${honorCabinet56.link('legend','传奇皮肤')}　${honorCabinet56.link('bosses','首领限定装备')}</p>
    ${k==='gun'?portSpecialties57():k==='hero'?wardrobe54():''}
    <div class="bayOffer"><strong>${item.name}</strong><p>${partText}${fairRide&&k==='hero'?' 公平组关闭被动。':''}</p>
    ${item.unlock?`<p class="portUnlock">${icon('trophy')}${owned?'已获得远征限定皮肤。':bayHall.skinGoal(item)}</p>`:''}
    ${status?portBtn('equip',status,'sunBtn',equipped||difference>0):''}
    ${item.unlock?`<button data-hall="skins" data-index="${id}" class="portTrack">查看进度 ${icon('arrow-fat-right')}</button>`:''}
    ${difference>0?`<small>还差 ${bayNum(difference)} 枚</small>`:''}</div>
    ${k==='skin'?`<div class="bayFlex rackHeading"><strong>远征限定 · 仅凭战绩解锁</strong>
      <button class="portTrack" data-hall="skins" data-index="${item.unlock?id:10}">限定衣橱 ${icon('arrow-fat-right')}</button></div>
      ${rack(swatches.slice(10))}<div class="baySub">骑手原装和常规涂装</div>${rack(swatches.slice(0,10))}`:rack(swatches)}
    <p class="portTip">拖动模型可旋转。试装时显示当前部件的基础颜色，换装会卸下对应的荣誉涂装。远征限定皮肤在对局结算时发放。</p>`;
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
    <table><thead><tr><th>V5.9 纪录</th><th>成长</th><th>公平</th></tr></thead>
    <tbody>${bayModes.map((k,i)=>`<tr><th>${['无限','冒险','挑战','生存'][i]}</th>`+['growth','fair'].map(key=>{
      const n=profile.records[key][k];return `<td>${k==='seconds'?timeLabel(n):bayNum(n)}</td>`;
    }).join('')+'</tr>').join('')}</tbody></table>
    <p class="portTip">首次打开优先继承同一浏览器、同一站点 V5.8 的金币、等级、强化、图鉴、熟练度和收藏。新旧版本独立保存，旧成绩、首领用时、赛季记录与续玩点保留在原版。</p>
    <p class="portTip">可导入 V5 至 V5.9 的基地备份。V5.9 另含灯塔与职业精通。V5.8 起保留出发偏好、骑手挑战、主题天气和武器装扮。深海速战战绩单独保存。换设备前请先导出。</p>
    <p class="portTip">官网骑手证沿用原账号，恢复码和未提交成绩不在成长备份中。导入不会改动云端成绩或旧版。${honorCabinet56.link('season','我的赛季荣誉')}</p>
    <p class="portTip">${bayHall.summary(profile.expedition)}</p>
    <div class="bayPair">${portBtn('export',icon('arrow-up')+'导出存档','sunBtn')}${portBtn('import','导入存档')}</div>
    <div class="bayRow optionRow"><span>自动精通</span>${portBtn('autoMastery',profile.autoMastery55?'已开启':'已关闭')}</div>
    <p class="portTip">基础技能满级且没有觉醒可选时，自动使用三选一中的第一张精通卡。关闭后每次都由你选择。</p>
    <div class="bayRow optionRow"><span>比赛界面与动态效果</span>${portBtn('settings57','设置')}</div>
    <div class="bayRow optionRow"><span>重置 V5.9 基地</span>${portBtn('reset','重置','redBtn')}</div>`;
}
function showPortLook(){
  const entry=portTab==='hall'?bayHall.exhibit():null;
  const trial=portTab==='hall'?bayHall.trial():null;
  const honorId=portTab==='awards'?honorCabinet56.trial():'';
  const honor=honorGear56(profile,honorId);
  const look=trial===null?portLook:{...profile.equipped,skin:trial};
  $('prevExhibit').hidden=$('nextExhibit').hidden=!entry&&trial===null;
  garageShowExhibit(entry);
  if(entry)portFirst=false;
  else{
    paintGarage(look);
    paintHonors56(honorId,trial!==null?'skin':portTab==='shop'?portKind:'');
  }
  $('garageCam').innerHTML=icon('camera-rotate')+(entry?'角度复位':portFirst?'查看全身':'第一人称');
  $('turnLeft').disabled=$('turnRight').disabled=portFirst;
  $('swivel').style.cursor=portFirst?'default':'grab';
  if(entry){
    $('lookLabel').innerHTML=`<span>${entry.kind==='boss'?'首领':entry.elite?'精英':'怪物'}</span> ${entry.name}`;
  }else if(honor){
    const colorPreview=['trail','kill','ray'].includes(honor.part);
    $('lookLabel').innerHTML=`<span>${profile.honors56.paint[honor.part]===honorId?'已装备':colorPreview?'颜色预览':'试装'}</span> ${honor.name}`;
  }else{
    const k=trial!==null?'skin':portTab==='shop'?portKind:'hero';
    const trying=bayParts.some(key=>look[key]!==profile.equipped[key]);
    const status=trying?'试穿':trial!==null||portTab==='shop'?'已装备':earnLabel();
    $('lookLabel').innerHTML=`<span>${status}</span> ${BAY.shop[k][look[k]].name}`;
  }
  garagePreview(portFirst,portAngle);
}
function renderPort(){
  const body=$('portBody'),top=body.scrollTop;
  const active=document.activeElement;
  const fromNav=$('portNav').contains(active),fromContent=body.contains(active);
  $('portMoney').innerHTML=bayCoins(profile.coins);
  $('portMoney').setAttribute('aria-label',`余额 ${bayNum(profile.coins)} 枚金币，查看基地概览`);
  $('portTitle').previousElementSibling.textContent='逆潮反击 · V5.9';
  $('portTitle').textContent=portTab==='hall'?'远征大厅':portTab==='awards'?'远征荣誉':'海湾基地';
  $('portNav').innerHTML=portTabs.map(([key,label,sym])=>tabButton(key,label,sym,key===portTab,'page')).join('');
  const view={port:portSummary,hall:bayHall.view,tune:facilityView,shop:shopView,awards:honorCabinet56.view,save:saveView};
  body.innerHTML=(bayStorage?`<div class="saveWarning">${bayStorage}</div>`:'')+view[portTab]();
  body.scrollTop=top;
  const trial=portTab==='hall'?bayHall.trial():null;
  const honor=portTab==='awards'?honorGear56(profile,honorCabinet56.trial()):null;
  const trying=trial!==null?trial!==profile.equipped.skin:honor?profile.honors56.paint[honor.part]!==honor.id:portTab==='shop'&&portLook[portKind]!==profile.equipped[portKind];
  const route=portTab==='hall'&&!endless?portBtn('mode-endless','切换至无限','portTrack'):'';
  $('portActions').innerHTML=`<small>${earnLabel()} · ${rideLabel()}${trying?'<br>试装不会带入比赛':''}</small>`+route+portBtn('ride',icon('play')+'出发','sunBtn');
  showPortLook();
  // 重绘后给键盘用户保留导航位置，不把焦点转到购买或出发按钮上。
  if(fromNav)$('portNav').querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  else if(fromContent){
    const target=active.dataset.pref58?'[data-pref58="'+active.dataset.pref58+'"]'+(active.dataset.index===undefined?'':'[data-index="'+active.dataset.index+'"]'):
      active.dataset.h56?'[data-h56=page][aria-pressed=true]':active.dataset.hall==='random'?'[data-hall=random]':
      active.dataset.hall==='island'?'[data-hall=island][aria-pressed=true]':'.portRules.minor [aria-pressed=true]';
    (body.querySelector(target)||body).focus({preventScroll:true});
  }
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
  if(!bayOpen||portTab!=='shop'||!item||profile.equipped[kind]===id)return;
  const owned=profile.owned[kind].includes(id);
  if(!owned&&!portMarketItem(kind,id,item)){
    if(item.unlock)showPortNote(bayHall.skinGoal(item));
    return;
  }
  const revision=profile.revision;
  const finish=()=>{
    if(!bayOpen||portTab!=='shop'||portKind!==kind||portLook[kind]!==id)return;
    if(refreshBay()||profile.revision!==revision){
      fairRide=profile.fair;showBayHome();gotoPort('shop');showPortNote('存档已变化，请重新确认');return;
    }
    const next=bayClone(profile);
    if(!next.owned[kind].includes(id)){
      if(owned||!portMarketItem(kind,id,item)||next.coins<item.price)return;
      next.coins-=item.price;next.owned[kind].push(id);
    }
    next.equipped[kind]=id;
    if(Object.hasOwn(next.honors56.paint,kind))next.honors56.paint[kind]='';
    commitPort(next,'已装备 · '+item.name);
  };
  if(owned)finish();
  else if(profile.coins>=item.price)askBay('解锁「'+item.name+'」',`花费 ${bayNum(item.price)} 枚金币并立即装备。\n购买后余额 ${bayNum(profile.coins-item.price)} 枚。`,'购买并装备',finish);
}
function exportBay(){
  const file=new Blob([JSON.stringify(profile,null,2)],{type:'application/json'});
  const link=document.createElement('a');link.href=URL.createObjectURL(file);
  link.download='Tidal-Counter-V5.9-'+new Date().toISOString().replace(/\D/g,'').slice(0,14)+'.json';
  document.body.appendChild(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
function replaceBay(next){
  if(refreshBay()){renderPort();showPortNote('本机进度已变化，请重新确认');return}
  bayMigration56='';
  commitBay(next,true);fairRide=profile.fair;showBayHome();
  gotoPort('port');showPortNote(bayStorage||'已更新本机进度');
}
$('bayFile').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';
  if(!file||!bayOpen)return;
  try{
    if(file.size>128*1024)throw new Error('size');
    const data=JSON.parse(await file.text()),next=readBay(data);
    const h=next.honors56;
    const notice=data.rules===next.rules?
      bayHall.summary(next.expedition)+'\n八岛目标 '+h.islands.reduce((a,b)=>a+b,0)+'/24 · 传奇皮肤 '+h.legendary.length+' 件 · 赛季 '+h.seasons.length+' 个\n'+
      '骑手挑战 '+next.club58.quests.filter((n,i)=>n===BAY.mastery58.pilots[i].target).length+'/'+next.club58.quests.length+
      ' · 出发偏好已解锁 '+(Number(next.club58.biasOpen)+Number(next.club58.islandOpen))+'/2\n':
      '从 V'+(data.rules||'5')+' 导入。继承基础养成'+
      (['5.3','5.4','5.5','5.6','5.7','5.8'].includes(data.rules)?'、图鉴、限定皮肤和随机起点':'')+
      (['5.4','5.5','5.6','5.7','5.8'].includes(data.rules)?'、形态收藏':'')+(['5.5','5.6','5.7','5.8'].includes(data.rules)?'、自动精通':'')+
      (['5.6','5.7','5.8'].includes(data.rules)?'、熟练度和荣誉装扮':'')+(['5.7','5.8'].includes(data.rules)?'、个人挑战和终极分支记录':'')+
      (data.rules==='5.8'?'、骑手挑战、主题天气与武器装扮':'')+'。组别纪录、首领用时与赛季记录从 V5.9 重新计算。\n';
    if(!bayOpen)return;
    askBay('预览导入存档',`${notice}骑手 Lv.${bayLevel(next.xp)} · ${bayNum(next.coins)} 金币\n已拥有 ${ownedCount(next)} 件 · 强化 ${totalTuning(next)} 级 · ${next.badges.length} 枚勋章\n\n导入会替换本机 V5.9 基地的 ${bayNum(profile.coins)} 枚金币及全部基地进度。建议先导出当前存档。`,'替换存档',()=>replaceBay(next));
  }catch{showPortNote('无法导入，请选择有效的 V5 游戏存档。当前进度未改动。')}
};
const bayActions={
  ride:()=>start(),equip:equipBay,export:exportBay,import:()=>$('bayFile').click(),
  growth:()=>switchRules(false),fair:()=>switchRules(true),
  autoMastery:()=>commitPort({...profile,autoMastery55:!profile.autoMastery55},profile.autoMastery55?'精通改为手选':'已开启自动精通'),
  settings57:()=>openSettings57('hud'),
  reset:()=>askBay('清空 V5.9 基地进度？','金币、等级、强化、收藏、图鉴、练习资格、出发偏好、挑战、熟练度、荣誉装扮、赛季和常规纪录都会清空。旧版存档、独立速战战绩和云端成绩保留。此操作无法撤销，建议先导出。','确认清空',()=>{
    const next=cleanBay();next.records.legacy={...profile.records.legacy};replaceBay(next);
  })
};
$('portPanel').addEventListener('change',e=>{
  if(e.target.matches('select[data-pref58]'))selectPreference58(e.target);
});
$('portPanel').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled||!bayOpen)return;
  const d=b.dataset;
  if(d.buy58){purchasePreference58(d.buy58);return}
  if(d.h56){honorCabinet56.handle(d);return}
  if(d.page){gotoPort(d.page);return}
  if(d.hall){bayHall.handle(d);return}
  if(d.facility!==undefined){portFacility=+d.facility;$('portBody').scrollTop=0;renderPort();return}
  if(d.kind){
    portKind=d.kind;portLook={...profile.equipped};
    portFirst=portKind==='gun';portAngle=0;$('portBody').scrollTop=0;renderPort();return;
  }
  if(d.preview!==undefined&&portTab==='shop'&&BAY.shop[portKind][+d.preview]){portLook[portKind]=+d.preview;renderPort();$('portBody').scrollTop=0;return}
  if(d.outfit!==undefined){
    const idx=Number(d.outfit),f=CONFIG.power.forms[idx];
    refreshBay();
    if(f&&f.bosses<=profile.honors56.formVoyages)commitPort({...profile,cosmetic54:idx},idx?'已穿戴 · '+f.name:'已恢复随战斗变化');
    return;
  }
  if(d.upgrade){upgradeBay(d.upgrade);return}
  if(d.action?.startsWith('mode-')){modeSelect(d.action.slice(5));renderPort();return}
  if(d.action)bayActions[d.action]?.();
});
$('exitPort').innerHTML=icon('arrow-fat-left');$('exitPort').onclick=closePort;
$('portMoney').onclick=()=>gotoPort('port');
$('prevExhibit').innerHTML=icon('arrow-fat-left');
$('nextExhibit').innerHTML=icon('arrow-fat-right');
$('prevExhibit').onclick=()=>bayHall.step(-1);
$('nextExhibit').onclick=()=>bayHall.step(1);
$('turnLeft').onclick=()=>{portAngle-=Math.PI/5};
$('turnRight').onclick=()=>{portAngle+=Math.PI/5};
$('garageCam').onclick=()=>{
  if(garageExhibit){portAngle=0;garagePreview(false,0);return}
  portFirst=!portFirst;showPortLook();
};
let portGrab=null;
$('swivel').onpointerdown=e=>{
  if(portFirst||!e.isPrimary||e.button!==0)return;
  portGrab={x:e.clientX,angle:portAngle,id:e.pointerId};
  e.currentTarget.setPointerCapture(e.pointerId);
};
$('swivel').onpointermove=e=>{
  if(portGrab?.id===e.pointerId)portAngle=portGrab.angle+(e.clientX-portGrab.x)*.014;
};
$('swivel').onlostpointercapture=()=>{portGrab=null};
$('growRide').onclick=()=>switchRules(false);
$('fairRide').onclick=()=>switchRules(true);
$('marinaDock').innerHTML=portTabs.map(([key,label,sym],i)=>`<button data-bay-open="${key}">${icon(sym)}${['海湾基地','远征大厅','训练改装','骑手装扮','荣誉','存档'][i]}</button>`).join('');
for(const b of document.querySelectorAll('[data-bay-open]'))b.onclick=()=>openPort(b.dataset.bayOpen);
window.addEventListener('storage',e=>{
  if(e.key!==bayKey||G.state!=='home'||$('bayAsk').open)return;
  if(refreshBay()){
    fairRide=profile.fair;showBayHome();
    if(bayOpen)gotoPort(portTab);else paintGarage(profile.equipped);
  }
});
