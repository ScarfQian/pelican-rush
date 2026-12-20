// 大厅只读已结算的远征记录，图鉴预览与试穿都不写入装备和战斗统计。
const bayHall=(()=>{
  const tabs={atlas:'群岛',monster:'怪物',boss:'首领',relic:'遗物',skins:'限定'};
  const secretNames={dragon:'深海遗迹',shadow:'镜像世界',time:'时空裂缝'};
  let page='atlas',region=0,monster=0,boss=0,relic=0,skin=10;
  const count=list=>list.filter(n=>n>0).length;
  const flawless=e=>count(e.perfect.slice(0,8));
  const summary=e=>`${count(e.maps)?'最高 '+e.cycle+' 周目':'尚未出发'} · 岛屿 ${count(e.maps)}/8 · 首领 ${count(e.bosses)}/11 · 遗物 ${count(e.relics)}/24`;
  const skinGoal=item=>item.unlock==='perfect'?'分别无伤击败八位主线首领，可跨局完成。':`击败${CONFIG.bosses[item.boss].name}后解锁。`;
  const skinCount=()=>profile.owned.skin.filter(i=>i>=10).length;
  const time=ms=>ms?`${Math.floor(ms/1000)}.${String(ms%1000).padStart(3,'0')} 秒`:'暂无';
  const shade=m=>`--island:${m.shade};--reef:${m.tint}`;
  const jumps=(to,i,label,active)=>`<button data-hall="${to}" data-index="${i}"${active===undefined?'':` aria-pressed="${active}"`}>${label}</button>`;
  const cell=(name,n)=>`<div><small>${name}</small><b>${n}</b></div>`;
  function shortcut(){
    return `<button data-page="hall" class="portAtlas">${icon('mountains')}<span>远征大厅<small>已抵达 ${count(profile.expedition.maps)}/8 座岛 · 限定皮肤 ${skinCount()}/9</small></span>${icon('arrow-fat-right')}</button>`;
  }
  function selectMap(i){
    region=i;
    monster=CONFIG.monsters.findIndex(m=>m.map===i);
    boss=i;
    relic=CONFIG.relics.findIndex(r=>r.map===i);
    skin=10+i;
  }
  function startSettings(e){
    const open=e.cycle>=2,enabled=open&&profile.randomStart;
    const chosen=CONFIG.maps[profile.club58.island];
    const hint=!open?'完成第一周目后解锁。':
      fairRide?'公平组按本周航线出发。切换到成长组即可更改起点。':
      enabled?'下次无限远征从七座普通岛屿中随机出发，终点仍是天空之城。':'下次无限远征从阳光海湾出发。';
    const priority=!fairRide&&chosen?' 非排位远征优先从'+chosen.name+'出发。':'';
    return `${portPreferences58(true)}<div class="hallStart"><div><strong id="startSettingName">成长组 · 随机起点</strong><p id="startSettingHint">${hint}${priority}</p></div>
      <button role="switch" data-hall="random" aria-labelledby="startSettingName" aria-describedby="startSettingHint" aria-checked="${enabled}" ${!open||fairRide?'disabled':''}>${open?(enabled?'已开启':'已关闭'):'未解锁'}</button></div>`;
  }
  function secrets(e){
    const rules=CONFIG.expedition;
    const hint={
      dragon:`在${rules.runeMaps.map(i=>CONFIG.maps[i].name).join('、')}中的任意一站击破三枚青色符文。`,
      shadow:'从第二周目起，击败主线首领后有机会发现。',
      time:`从第 ${rules.riftCycle} 周目起，击败主线首领后有机会发现。`
    };
    return `<h4>隐藏航线</h4><div class="hallPassages">
      <div>${icon('coins')}<span>黄金宝藏岛 · 进入 ${bayNum(e.gold)} 次<small>连续完成三份委托，有机会开启 ${rules.goldSeconds} 秒寻宝航线。</small></span></div>
      ${CONFIG.bosses.slice(8).map(({id},j)=>jumps('boss',8+j,`${icon('diamond')}<span>${secretNames[id]} · 击败 ${bayNum(e.bosses[8+j])} 次<small>${hint[id]}</small></span>${icon('arrow-fat-right')}`)).join('')}</div>`;
  }
  function eventGuide(i){
    const kinds={danger:'危险',reward:'补给',trial:'挑战'};
    const list=CONFIG.events[i];
    return `<details class="hallEvents"><summary>沿途事件 · ${list.length} 种</summary>
      ${list.map(v=>`<div data-event="${v.kind}"><small>${kinds[v.kind]}</small><span><b>${v.name}</b> · ${v.hint}</span></div>`).join('')}
      </details>`;
  }
  function atlas(e){
    const m=CONFIG.maps[region],rules=CONFIG.expedition,cycle=e.cycle;
    const rank=count(e.maps)?`第 ${cycle} 周目 · ${rules.cycleNames[Math.min(cycle,rules.cycleNames.length)-1]}`:'尚未出发';
    return `<div class="hallStats"><div class="bayFlex"><small>最高航程</small><strong>${rank}</strong></div>
      <div>${cell('抵达岛屿',count(e.maps)+'/'+e.maps.length)}${cell('遇见怪物',count(e.seen)+'/'+e.seen.length)}${cell('击败首领',count(e.bosses)+'/'+e.bosses.length)}${cell('收集遗物',count(e.relics)+'/'+e.relics.length)}</div></div>
      ${startSettings(e)}
      <div class="hallIslands" aria-label="选择岛屿查看档案">${CONFIG.maps.map(a=>`<button data-hall="island" data-index="${a.id}" style="${shade(a)}" aria-pressed="${a.id===region}" class="${e.maps[a.id]?'charted':''}">
        <i>${icon(a.icon)}</i><b>${a.name}</b><small>${e.maps[a.id]?bayNum(e.maps[a.id])+' 次':'未抵达'}</small></button>`).join('')}</div>
      <div class="hallRegion" style="${shade(m)}">
        <div class="bayFlex"><strong>${m.name}</strong><small aria-label="风险 ${m.risk} 星">${'★'.repeat(m.risk)}${'☆'.repeat(5-m.risk)}</small></div>
        <div class="hallStages">${m.stages.map((s,i)=>`<span>${i+1} ${s}</span>`).join('')}</div>
        <p>${m.advice}。${m.coins?'路线金币 +'+m.coins+'%。':''}${m.heal?'到达时回复 1 颗心。':''}</p>
        ${m.variants.map((v,i)=>`<p><b>${v}</b>　${rules.variantRules[i+1]}</p>`).join('')}
        ${honorCabinet56.island(region)}
        ${eventGuide(region)}
        <div class="hallLinks">${jumps('monster',monster,icon('target')+'当地怪物')}${jumps('boss',region,icon('trophy')+CONFIG.bosses[region].name)}</div>
      </div>
      ${secrets(e)}
      <p class="portTip">正式遭遇首领立即开放练习。个人战绩在无限远征结算后更新，两组共享图鉴与外观。${honorCabinet56.link('islands','八岛挑战进度')}</p>`;
  }
  function speciesCard(m,category,figures){
    const ailment={ice:'寒气',poison:'中毒',curse:'诅咒'}[m.ailment54];
    const points=m.counters55?Array.from(new Set(Object.values(m.counters55).map(x=>
      (x.guardLabel?x.guardLabel+' → ':'')+x.label))):[];
    return `<article class="hallSpecimen"><small>${category}</small><h3>${m.name}</h3>
      <div class="hallFigures">${figures}</div>
      <p><b>招式</b>${m.behavior}</p>
      ${m.surge54?`<p><b>进阶攻击</b>${m.surge54} · ${m.tell54}${ailment?' · '+ailment:''}</p>`:''}
      ${m.stages54?`<p><b>阶段</b>${m.stages54.join(' → ')}</p>`:''}
      ${m.combo56?`<p><b>组合技</b>${m.combo56.name} · ${m.combo56.moves}</p>`:''}
      ${points.length?`<p><b>打断目标</b>${points.join(' 或 ')}</p>`:''}
      <p><b>应对</b>${m.weakness}</p>
      <small>拖动模型旋转，点击名称两侧的箭头切换展品。</small></article>`;
  }
  function monsters(e){
    const m=CONFIG.monsters[monster],map=CONFIG.maps[m.map];
    const local=CONFIG.monsters.map((v,i)=>i).filter(i=>CONFIG.monsters[i].map===region);
    return `<div class="hallSwitcher">${jumps('area',(region+7)%8,icon('arrow-fat-left')+'上一岛')}
        <strong>${map.name}</strong>${jumps('area',(region+1)%8,'下一岛'+icon('arrow-fat-right'))}</div>
      ${speciesCard(m,`${m.elite?'精英':'普通'} · 图鉴 ${count(e.seen)} / ${e.seen.length}`,
        cell('累计遭遇',bayNum(e.seen[monster]))+cell('累计击败',bayNum(e.kills[monster]))+
        cell('击败率',e.seen[monster]?Math.round(e.kills[monster]/e.seen[monster]*100)+'%':'暂无'))}
      <div class="hallGrid">${local.map(i=>{
        const v=CONFIG.monsters[i];
        return jumps('monster',i,`${icon(v.elite?'trophy':'target')}<span>${v.name}<small>${v.elite?'精英':'普通'} · ${e.seen[i]?'击败 '+bayNum(e.kills[i]):'未遭遇'}</small></span>`,monster===i);
      }).join('')}</div>
      <div class="hallLinks">${jumps('atlas',region,'岛屿档案')}${jumps('boss',region,'本岛首领')}</div>`;
  }
  function bosses(e){
    const b=CONFIG.bosses[boss],main=boss<8;
    const label=main?CONFIG.maps[boss].name:secretNames[b.id]+' · 隐藏';
    const row=(item,i)=>jumps('boss',i,`<span>${item.name}<small>${e.bosses[i]?'击败 '+bayNum(e.bosses[i])+' · 无伤 '+bayNum(e.perfect[i]):'未击败'}</small></span>`,i===boss);
    return `${speciesCard(b,`${label} · 已击败 ${count(e.bosses)} / ${e.bosses.length} 种`,
      cell('击败',bayNum(e.bosses[boss]))+cell('无伤',bayNum(e.perfect[boss]))+cell('最快击败',time(e.fastest[boss])))}
      ${honorCabinet56.bossInfo(boss)}
      ${canPractice56(boss)?`<div class="hallLinks">${jumps('drill',boss,icon('target')+'练习这位首领')}</div>`:''}
      ${honorCabinet56.link('bosses','查看首领勋章与限定装扮')}
      ${main?`<div class="hallLinks">${jumps('skins',boss+10,icon('feather')+BAY.shop.skin[boss+10].name)}${jumps('atlas',boss,'岛屿档案')}</div>
        ${bossRelics(e,boss)}`:''}
      <h4>主线首领 · ${flawless(e)} / 8 位达成无伤</h4><div class="hallGrid">${CONFIG.bosses.slice(0,8).map(row).join('')}</div>
      <h4>隐藏首领</h4><div class="hallGrid">${CONFIG.bosses.slice(8).map((item,j)=>row(item,j+8)).join('')}</div>`;
  }
  const relicGroup=i=>CONFIG.relics.map((r,j)=>j).filter(j=>CONFIG.relics[j].map===i);
  function bossRelics(e,i){
    const ids=relicGroup(i);
    return `<h4>本岛遗物 · ${count(ids.map(j=>e.relics[j]))} / ${ids.length}</h4>
      <div class="hallLinks">${ids.map(j=>jumps('relic',j,icon(e.relics[j]?'diamond':'goggles')+CONFIG.relics[j].name)).join('')}</div>`;
  }
  function relics(e){
    const r=CONFIG.relics[relic];
    return `<article class="hallSpecimen" data-tier="${r.rarity}">
      <small>${CONFIG.maps[r.map].name} · ${r.rarity} · ${e.relics[relic]?`已收集 ${bayNum(e.relics[relic])} 次`:'尚未收集'}</small>
      <h3>${icon(r.icon)} ${r.name}</h3><p>${r.desc}</p>
      <small>数值依次对应 1、2、3 级。遗物只在当局生效，最多同时装备 ${CONFIG.expedition.relicSlots} 件。</small></article>
      <h4>遗物收藏 · ${count(e.relics)} / ${e.relics.length}</h4>
      ${CONFIG.maps.map(m=>`<div class="hallRelicGroup" style="${shade(m)}">
        <div class="bayFlex"><strong>${m.name}</strong>${jumps('boss',m.id,'查看首领 '+icon('arrow-fat-right'))}</div>
        <div class="hallGrid">${relicGroup(m.id).map(i=>{
          const item=CONFIG.relics[i];
          return jumps('relic',i,`<span data-tier="${item.rarity}">${icon(item.icon)}${item.name}<small>${item.rarity} · ${e.relics[i]?'×'+bayNum(e.relics[i]):'未收集'}</small></span>`,i===relic);
        }).join('')}</div></div>`).join('')}`;
  }
  function skins(e){
    const suit=BAY.shop.skin[skin],equipped=profile.equipped.skin===skin,owned=profile.owned.skin.includes(skin);
    const perfect=suit.unlock==='perfect';
    return `<article class="hallSpecimen"><small>远征限定 · 已获得 ${skinCount()} / 9</small>
      <h3>${suit.name}</h3><p>${suit.description}</p><p><b>${owned?'已达成':'解锁'}</b>${skinGoal(suit)}</p>
      ${perfect?portProgress(flawless(e),8)+`<p>无伤击败 ${flawless(e)} / 8 位主线首领</p>`:''}
      <div class="hallLinks">
      ${perfect?'':jumps('boss',suit.boss,'首领图鉴')}
      ${jumps('fitting',skin,icon('feather')+(equipped?'已装备 · 查看装扮':owned?'前往装备':'查看试装'))}</div></article>
      ${perfect?`<div class="hallGrid">${CONFIG.maps.map(m=>jumps('boss',m.id,icon(e.perfect[m.id]?'trophy':'target')+m.name+(e.perfect[m.id]?' · 已达成':' · 待挑战'))).join('')}</div>`:''}
      <h4>限定衣橱</h4><div class="hallGrid">${BAY.shop.skin.slice(10).map((s,j)=>{
        const i=j+10;
        return jumps('skins',i,`<i style="--paint:${s.color};--trim:${s.trim}"></i><span>${s.name}<small>${profile.equipped.skin===i?'已装备':profile.owned.skin.includes(i)?'已拥有':i===18?'无伤 '+flawless(e)+'/8':CONFIG.maps[s.boss].name}</small></span>`,i===skin);
      }).join('')}</div>
      <p class="portTip">上方九款远征限定皮肤在对局结算时自动发放。两组共享外观，试穿不会更改装备。${honorCabinet56.link('legend','查看传奇皮肤')}</p>`;
  }
  function exhibit(){
    if(page==='monster')return {...CONFIG.monsters[monster],kind:'monster'};
    if(page==='boss')return {...CONFIG.bosses[boss],kind:'boss'};
    return null;
  }
  function step(direction){
    if(!bayOpen||portTab!=='hall')return;
    const range={monster:[monster,0,CONFIG.monsters.length],boss:[boss,0,CONFIG.bosses.length],skins:[skin,10,BAY.shop.skin.length-10]}[page];
    if(!range)return;
    const [current,base,total]=range;
    handle({hall:page,index:base+(current-base+direction+total)%total});
  }
  function view(){
    const render={atlas,monster:monsters,boss:bosses,relic:relics,skins};
    const nav=Object.entries(tabs).map(([id,label])=>`<button data-hall="${id}" aria-pressed="${page===id}">${label}</button>`).join('');
    return `<section class="bayHall"><nav aria-label="远征档案" class="portRules minor">${nav}</nav>${render[page](profile.expedition)}</section>`;
  }
  function handle({hall,index}){
    const i=Number(index);
    if(hall==='drill'){
      if(!bayOpen||!canPractice56(i))return;
      if(portTab!=='awards'&&!(portTab==='hall'&&(page==='boss'&&i===boss||page==='atlas'&&i===region)))return;
      closePort();openHarbor56();
      if($('harbor56').open&&canPractice56(i)){
        $('enemy56').value=String(i);$('enemy56').onchange?.();
        $('enemy56').scrollIntoView({block:'center',behavior:'instant'});
        $('enemy56').focus({preventScroll:true});
      }
      return;
    }
    if(hall==='random'){
      if(refreshBay()){
        fairRide=profile.fair;showBayHome();renderPort();showPortNote('存档已变化，请重新确认');return;
      }
      if(fairRide||profile.expedition.cycle<2)return;
      const note=profile.randomStart?'常规起点已恢复为阳光海湾':'成长组已开启随机起点';
      commitPort({...profile,randomStart:!profile.randomStart},note+(profile.club58.island>=0?'，非排位仍优先使用指定岛屿':''));
      return;
    }
    if(hall==='fitting'){
      if(portTab==='hall'&&page==='skins'&&i===skin)gotoPort('shop',skin);
      return;
    }
    if(index!==undefined){
      const rows={island:CONFIG.maps,area:CONFIG.maps,atlas:CONFIG.maps,monster:CONFIG.monsters,
        boss:CONFIG.bosses,relic:CONFIG.relics,skins:BAY.shop.skin}[hall];
      if(!Number.isInteger(i)||!rows?.[i]||(hall==='skins'&&!rows[i].unlock))return;
    }
    const sameWardrobe=page==='skins'&&hall==='skins';
    if(hall==='island'||hall==='area'){
      selectMap(i);page=hall==='area'?'monster':'atlas';
    }else{
      if(!Object.hasOwn(tabs,hall))return;
      page=hall;
      if(index!==undefined){
        if(page==='atlas')selectMap(i);
        if(page==='monster'){
          const map=CONFIG.monsters[i].map;
          if(map!==region)selectMap(map);
          monster=i;boss=region;
        }
        if(page==='boss'){if(i<8&&i!==region)selectMap(i);boss=i}
        if(page==='relic'){
          const map=CONFIG.relics[i].map;
          if(map!==region)selectMap(map);
          relic=i;
        }
        if(page==='skins'){
          const map=BAY.shop.skin[i].boss;
          if(map!==undefined&&map!==region)selectMap(map);
          skin=i;
        }
      }
    }
    if(portTab!=='hall'){gotoPort('hall');return}
    if(!sameWardrobe){portFirst=false;portAngle=0}
    portGrab=null;
    if(hall!=='island')$('portBody').scrollTop=0;
    renderPort();
    if(hall==='island')$('portBody').querySelector('.hallRegion').scrollIntoView({block:'nearest'});
    sound('tap');
  }
  return {view,handle,step,shortcut,exhibit,skinGoal,summary,trial:()=>page==='skins'?skin:null};
})();
