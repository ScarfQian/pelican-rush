let optionLock53=0;
function expeditionPanel53(title,subtitle,items,small=false){
  $('review54')?.remove();$('saveRun56')?.remove();$('tideMenu56')?.remove();
  release();G.state='expedition';
  $('hud').inert=$('tools').inert=$('home').inert=true;
  $('draft').hidden=true;
  const page=$('journey'),panel=$('journeyOptions');
  page.hidden=false;
  $('journeyTitle').textContent=title;
  $('journeySubtitle').textContent=subtitle;
  $('journeyLine').innerHTML=`<span>${icon('heart')}${G.hp}/${G.maxHp}</span><span>${icon('crosshair')} Lv.${G.level}</span><span>${icon('diamond')}${Object.keys(G.runRelics).length}/${tourRules.relicSlots}</span><span>${icon('trophy')}${G.bossCount}</span>`;
  const gear=$('journeyGear'),held=Object.entries(G.runRelics);
  gear.hidden=!held.length;
  gear.textContent=held.map(([id,level])=>relicTable53.get(id).name+' '+legendRelicLevel56(id)+'级').join('　·　');
  $('journeyDock').hidden=true;
  const ribbon=$('journeyRoute');
  const route=isRush58()?rushMode58.maps:weekly56?weeklyRoute56(G.week53):[...G.routeHistory,...G.remaining,7].filter((n,i,a)=>a.indexOf(n)===i);
  ribbon.innerHTML=route.map(n=>regions[n]).map(m=>`<i style="--tint:${m.tint}" class="${m.id===G.map&&G.routeHistory.length?'here':G.routeHistory.includes(m.id)?'visited':''}" title="${m.name}">${icon(m.icon)}</i>`).join('');
  panel.classList.toggle('compact',small);
  panel.replaceChildren();optionLock53=performance.now()+235;
  for(const [i,o] of items.entries()){
    const btn=document.createElement('button');
    btn.type='button';btn.className='voyageCard';
    btn.style.setProperty('--shade',o.shade||'#065b83');btn.style.setProperty('--tint',o.tint||'#7afcf2');
    btn.innerHTML=`<div class="voyageBadge"><span>${o.tag}</span><kbd>${i+1}</kbd></div>
      <div class="voyageEmblem">${icon(o.icon)}</div><strong>${o.name}</strong><p>${o.desc}</p><em>${o.action} ${icon('arrow-fat-right')}</em>`;
    btn.onclick=()=>{if(performance.now()<optionLock53||G.state!=='expedition'||!btn.isConnected||!panel.contains(btn))return;
      optionLock53=Infinity;sound('tap');o.next()};
    panel.appendChild(btn);
  }
  page.scrollTop=0;$('journeyTitle').focus({preventScroll:true});
}
function journeyKey53(e){
  if(G.state!=='expedition')return false;
  const buttons=[...$('journeyOptions').children];
  const key=e.code,slot=Number(key.replace(/^(Digit|Numpad)/,''))-1;
  if(e.repeat){e.preventDefault();return true}
  if(buttons[slot])buttons[slot].click();
  if(key.startsWith('Arrow')){
    const dir=['ArrowRight','ArrowDown'].includes(key)?1:-1;
    const index=buttons.indexOf(document.activeElement);
    buttons[index<0?(dir>0?0:buttons.length-1):(index+dir+buttons.length)%buttons.length]?.focus();
    e.preventDefault();
  }
  return true;
}
function regionChoice53(restored=null){
  if(weekly56){enterRegion53(weeklyRoute56(G.week53)[G.voyages]);return}
  if(!restored&&G.voyages%8===0){
    G.cycle=Math.floor(G.voyages/8)+1;
    G.remaining=worldDeck53();G.routeHistory=[];
    resetSummary54();
  }
  const pool=restored||(G.remaining.length?tourShuffle53(G.remaining):[7]);
  const candidates=pool.slice(0,fairRide?1:2),nextLap=G.voyages+1;
  if(typeof warmIsland58==='function')for(const i of candidates)warmIsland58(i);
  const cards=candidates.map(i=>{
    const m=regions[i],v=variantFor53(i,G.cycle),elite55=eliteWindows55(m,v);
    return {tag:'第 '+nextLap+' 圈 '+('★'.repeat([1,2,2,3,3,4,5,5][Math.min(8,nextLap)-1]))+' · '+(v?'变体 '+v:'常规'),icon:m.icon,shade:m.shade,tint:m.tint,
      name:v?m.variants[v-1]:m.name,
      desc:`${maxTide56(nextLap)?pactName56(i)+" · ":""}${m.hunt55.name} · 精英 ${elite55.join(" / ")} 秒<br>${m.advice}<br>首领 · ${CONFIG.bosses[i].name}`+(v?'<br>'+tourRules.variantRules[v]:''),
      action:`金币 +${m.coins}%`+(m.heal?' · 回 1 心':m.risk>=4?' · 传说机会提升':' · 启程'),
      next:()=>tideChoice56(i,candidates)};
  });
  const prize=G.lastPrize===undefined?'':`宝藏岛 +${G.lastPrize} 金币 · `;
  delete G.lastPrize;
  expeditionPanel53('第 '+(G.voyages+1)+' 圈 · '+(candidates.length>1?'选择下一站':regions[pool[0]].name),
    prize+`第 ${G.cycle} 周目 · ${cycleTitle53()} · `+(fairRide?'本周固定航线':G.remaining.length?'已完成的岛屿本周目不再出现':'天空决战'),cards);
  offerSuspend56(candidates);
  const dock=$('journeyDock');
  dock.hidden=false;
  dock.innerHTML=icon('anchor')+' 结束远征并结算 · '+bayRewards().coins+' 金币起';
  dock.onclick=()=>{if(performance.now()>=optionLock53&&G.state==='expedition')leaveBayRide(false)};
}
function offerGate53(){
  if(!G.secretQueue.length){regionChoice53();return}
  const key=G.secretQueue.shift();
  const [name,symbol,info]={
    gold:['黄金宝藏岛','coins','20 秒限时金币、宝箱和核心。无人阻拦，计入生存时间。'],
    dragon:['深海遗迹','waves','三枚符文已集齐。击败远古海龙，至少一件传说遗物进入候选。'],
    shadow:['镜像世界','crosshair','暗影鹈鹕会模仿你的武器和技能。'],
    time:['时空裂缝','timer',world54()>=5?'终极时空吞噬者 · 击破时标，抢在回放前出手。':'时空吞噬者将扭曲时间，混合不同地图的攻击。']
  }[key];
  expeditionPanel53('发现隐藏航线',G.lastPrize!==undefined?'黄金岛 +'+G.lastPrize+' 金币':'可以跳过 · 隐藏首领不增加已完成圈数',[
    {name,tag:'可选探索',icon:symbol,shade:'#642b9d',tint:'#ffdf64',desc:info,action:key==='gold'?'进入宝藏岛':'接受挑战',next:()=>enterPassage53(key)},
    {name:'继续航行',tag:'主航线',icon:'flag-checkered',desc:'保留现有生命、武器和全部技能，放弃这次探索。',action:'跳过此处',next:offerGate53}
  ]);
}
function tourHud53(){
  const bar=$('voyageMeter');
  bar.hidden=!endless;
  if(!endless)return;
  const text=G.secret==='gold'?'黄金岛 · '+Math.ceil(G.secretTime)+'s':
    G.secret?'隐藏首领':G.flying?(touch?'摇杆上下升降':'飞行 · W/S 升降'):regionName53()+' · 第'+lap54()+'圈';
  htmlIf(bar,icon(region53().icon)+(isRush58()?(G.rushIndex58+1)+'/'+rushMode58.maps.length+' · ':'')+
    (G.rapid58&&G.voyages<2&&!G.secret?regionName53()+' · 急流 '+(G.voyages+1)+' 圈':text));
  if(G.secret==='gold'){
    $('place').hidden=false;
    htmlIf($('place'),'<div class="bc-goal">'+icon('coins')+' 已收集 '+(G.spoils-G.treasureBefore)+'</div>');
  }
}
