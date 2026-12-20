// 周目统计按进入本周目时的快照作差。后续隐藏航线仍计入整局纪录。
function resetSummary54(){
  G.reviewReady54=false;
  G.tourBase54={interrupts:G.breaks55,loss:G.wounds,hits:G.defeated,flawless:G.flawless,damage:G.totalDamage54,elapsed:G.elapsed,
    sources:{...G.sources54},relics:[...G.tourLog.relics]};
}
function showReview54(){
  const b=G.tourBase54,total=Math.max(0,G.totalDamage54-b.damage);
  const count=n=>Math.round(n).toLocaleString('zh-CN');
  const relics=G.tourLog.relics.flatMap((n,i)=>n>b.relics[i]?[CONFIG.relics[i].name+(n-b.relics[i]>1?' ×'+(n-b.relics[i]):'')]:[]);
  const skills=R.order.map(id=>spec(id).name+' '+level(id)).concat(awakened54());
  const sources=Object.entries(G.sources54).map(([key,n])=>[sourceNames54[key]||'其他攻击',n-(b.sources[key]||0)])
    .filter(entry=>entry[1]>0).sort((a,b)=>b[1]-a[1]);
  const summary=[
    ['用时',timeLabel(G.elapsed-b.elapsed)],['击败怪物',G.defeated-b.hits],
    ['无伤首领',G.flawless-b.flawless],['有效伤害',count(total)]
  ].map(([name,value])=>`<div><small>${name}</small><strong>${value}</strong></div>`).join('');
  const bars=sources.slice(0,5).map(([name,n])=>{
    const share=Math.round(n/Math.max(1,total)*100);
    return `<div class="reviewBar54"><b>${name}</b><i><em style="width:${share}%"></em></i><span>${share}%</span></div>`;
  }).join('');
  expeditionPanel53(`第 ${G.cycle} 周目 · 八岛通关`,form54()+' · '+gunName54(),[{
    tag:'周目奖励',name:'继续远征',icon:'flag-checkered',action:'领取遗物',
    desc:'保留本局武器、技能和遗物。下一周目进入'+tierLabel59(G.voyages+1)+'。',
    shade:'#083a69',tint:'#ffdc65',next:afterDraft53
  }],true);
  const card=document.createElement('section');card.id='review54';
  card.innerHTML=`<div class="reviewStats54">${summary}</div><div class="reviewDetail54">
    <div>${bars||'本周目没有伤害记录'}</div>
    <div><b>打断 ${G.breaks55-b.interrupts} 次 · 损失 ${G.wounds-b.loss} 心</b><p>本周目合计，含隐藏航线</p><b>战斗搭配</b><p>${skills.join(' · ')||'无'}</p><b>本周目获得的遗物</b><p>${relics.join(' · ')||'尚未领取'}</p></div></div>`;
  $('journeyOptions').before(card);
  if(!reduced)for(const [i,el] of [...$('journeyRoute').children].entries())el.animate(
    [{transform:'translateY(6px) scale(.74)',opacity:.4},{transform:'translateY(-6px) scale(1.1)'},{transform:'none',opacity:1}],{duration:560,delay:i*76});
  sound('gold');
}

// 暂停和结算共用战报。每次打开只创建一次结算与联网回执，翻页保留正在更新的节点。
function reportPages57(copy,kind,keep){
  // hurt 可能在当前模拟步尚未结束时同步打开结算，必须在生成战报前补记最后一击。
  sampleReplay59();
  const paused=kind==='paused',regular=!bayExcluded56();
  const names={overview:'总览',replay:'复盘',damage:'伤害',defense:'防守',build:'构筑'};
  const page={},tabs={},bar=document.createElement('nav');
  bar.className='reportTabs57';bar.setAttribute('role','tablist');bar.setAttribute('aria-label','本局战报');
  copy.replaceChildren(bar);
  const sheet=copy.closest('.sheet');
  function select(key,focus){
    for(const id of Object.keys(names)){
      const active=key===id;
      page[id].hidden=!active;
      tabs[id].setAttribute('aria-selected',String(active));tabs[id].tabIndex=active?0:-1;
    }
    if(focus){tabs[key].focus({preventScroll:true});sheet.scrollTop=0}
  }
  function button(parent,text,fn,cls='reportBtn57'){
    const b=document.createElement('button');b.type='button';b.className=cls;
    b.textContent=text;b.onclick=fn;parent.appendChild(b);return b;
  }
  for(const [key,name] of Object.entries(names)){
    const tab=tabs[key]=button(bar,name,()=>select(key,true),'');
    tab.dataset.report57=key;tab.id='tab57-'+key;tab.setAttribute('role','tab');
    const box=page[key]=document.createElement('section');
    box.className='page57';box.id='report57-'+key;box.setAttribute('role','tabpanel');
    box.setAttribute('aria-labelledby',tab.id);tab.setAttribute('aria-controls',box.id);
    copy.appendChild(box);
  }
  bar.onkeydown=e=>{
    const keys=Object.keys(names),i=keys.indexOf(e.target.dataset.report57);
    const n=keys.length,at={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1}[e.key];
    if(i<0||at===undefined)return;
    e.preventDefault();e.stopPropagation();select(keys[at],true);
  };
  const {overview,damage,defense,build}=page;
  const add=(node,html)=>node.insertAdjacentHTML('beforeend',html);
  const line=(k,v)=>'<div class="stat"><span>'+k+'</span><b>'+v+'</b></div>';
  const stats=entries=>'<div class="reviewStats57">'+entries.map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div>';
  const number=n=>Math.round(n).toLocaleString('zh-CN');
  const title=(node,text)=>add(node,'<h3>'+text+'</h3>');
  const higher=G.score>best,survived=Math.floor(G.elapsed)>longestRun;
  const payout=!paused&&regular?bayReceipt():'';
  const focus59=drillMoment59();
  const mode=focus59?'专项 · '+focus59.name:isRush58()?rushMode58.label:practice56?CONFIG.bosses[drill56.boss].name:weekly56?'每周三岛':endless?regionName53():quick?'限时挑战':'海湾冒险';
  const lap=practice56?drill56.lap:G.voyages+Number(!G.secret&&!G.bossWon);
  const progress=isRush58()?'通过 '+G.rushCleared58+' / '+rushMode58.laps.length+' 站':endless?(weekly56?'已通过 '+G.voyages+' / 3 岛':'第 '+Math.max(1,lap)+' 圈'):(paused?'剩余 '+Math.ceil(G.time)+' 秒':stages[G.stage]||mode);
  add(overview,'<div class="reportLead57">'+mode+' · '+progress+'</div><div id="points">'+bayNum(G.score)+'</div>');
  if(paused){
    const options=document.createElement('div');options.id='pauseOptions';overview.appendChild(options);
    const audioButton=button(options,'',()=>{toggleSound();labelSound()});
    const labelSound=()=>{audioButton.innerHTML=icon(muted?'speaker-slash':'speaker-high')+(muted?'开声音':'静音')};
    audioButton.id='pauseSound';labelSound();
    const viewButton=button(options,'',()=>{resume();switchView()});
    viewButton.id='pauseView';viewButton.hidden=!!R.cards.length;
    viewButton.innerHTML=icon('camera-rotate')+(G.chase?'第一人称':'第三人称');
    button(options,'游戏设置',openSettings57).setAttribute('aria-haspopup','dialog');
  }
  if(!G.hp&&G.wounds>0)addLastImpact57(overview,true);
  if(endless&&!weekly56&&G.style59){
    const move=G.mimic59,m=move&&CONFIG.counter59.moves[move.id];
    add(overview,line('战斗流派',styles59.name()));
    if(m)add(overview,line('已装备 · '+m.name,'还可使用 '+move.uses+' 次'));
    if(G.stolen59)add(overview,line('本局夺招',G.stolen59+' 次 · 最近获得 '+CONFIG.counter59.moves[G.imprint59].name));
    if(isRush58()&&G.peak59)add(overview,line('逆潮之冠 · '+G.peak59.grade+' 级','无伤 '+G.peak59.clean+' 站 · 契约 '+G.peak59.pacts+' 站'));
  }
  replay59.report(overview,page.replay,paused,button,stats,()=>select('replay',true));
  add(overview,stats([[weekly56?'三岛竞速':'本局用时',weekly56?league.sprintTime57(Math.round(G.sprintMs57)):timeLabel(G.elapsed)],['骑行距离',number(G.distance)+' m'],
    ['击败怪物',G.defeated],['剩余生命',G.hp+' / '+G.maxHp]]));
  if(endless){
    if(!practice56)add(overview,line('通关圈数 / 击败首领 / 无伤',(isRush58()?G.rushCleared58:G.voyages)+' / '+G.bossCount+' / '+G.flawless));
    add(overview,line('周目 / 阶级',G.cycle+' / '+(G.rank+1))+
      line('武器 / 核心','Lv.'+G.level+' · '+coreMeter())+runReport56('overview'));
    if(paused&&R.pending.length)add(overview,line(R.cards.length?'本次剩余选卡':'休整时选卡',R.pending.length+' 次'));
  }
  add(overview,line('完成委托 / 击破精英',G.contractsDone+' / '+G.elites));
  if(regular){
    if(!paused){
      add(overview,line(earnLabel()+' · '+rideLabel()+(higher?' 新纪录':' 最高分'),bayNum(Math.max(best,G.score))));
      if(endless)add(overview,line(survived?'生存新纪录':'最长生存',timeLabel(Math.max(longestRun,G.elapsed))));
      add(overview,payout);
    }
    if(solo56)add(overview,'<p>非排位远征只记录本机成绩和养成。</p>');
  }else add(overview,'<p>'+(isRush58()?(G.rushWrite58===false?'本机存储不可用，成绩未保存。':'速战单独记录本机成绩，不计入排名和养成。'):practice56?'首领试炼不计入排名和养成。':'每周三岛通关后参与周榜，不计入基地成长。')+'</p>');
  if(!paused&&!practice56)onlineReceipt(overview);
  else if(paused){
    const exit=isRush58()?'退出速战 · 本次不记成绩':practice56?'结束试炼 · 无奖励':weekly56?'退出三岛 · 本局不上榜':
      G.elapsed>=BAY.earn.minimumExit?'结束并结算 · +'+bayNum(bayRewards().coins)+' 金币起':'结束骑行 · 未满 '+BAY.earn.minimumExit+' 秒无奖励';
    button(overview,exit,()=>quitMode56(false),'reportBtn57 stop57');
  }

  const gun=gunStats54(),crit=((perk('crit')||perk('critPower'))?4+boostOf('crit'):0)+relicPower53('thunder');
  if(endless){
    add(damage,stats([['有效伤害',number(G.totalDamage54)],['最高一秒',number(G.peakDamage54)],
      ['平均每秒',G.elapsed>0?number(G.totalDamage54/G.elapsed):'—'],['首领打断',G.breaks55]]));
    title(damage,'伤害来源');
    damageSources57(damage);
  }
  title(damage,gunName54()+' · Lv.'+gun54());
  add(damage,line('主弹单发 / 蓄力',gun.power.toFixed(2)+' / '+gun.charged.toFixed(2))+
    line('每秒射击 / 暴击率',gun.rate.toFixed(2)+' / '+Math.min(100,crit).toFixed(1)+'%')+
    '<small>主炮面板不含弱点、护甲与追加伤害。</small>'+
    line('命中次数 / 射击次数',G.hits+' / '+G.shots)+line('最长连击 / 变身次数',G.longest+' / '+G.ultCount));
  if(endless)add(damage,line('升阶伤害 / 射速','+'+rankDamage(G.rank)+'% / +'+rate54(G.rank)+'%')+runReport56('damage'));
  addLastImpact57(defense,!G.hp);
  add(defense,stats([['损失生命',G.wounds+' ♥'],['恢复生命',G.healed+' ♥'],['护盾格挡',G.blocks],['完美闪避',G.perfectDodges59??G.perfect]]));
  add(defense,line('剩余生命 / 护盾',G.hp+' / '+(G.shield?'可用':'无'))+line('空翻次数',G.flips)+runReport56('defense'));
  const boss=practice56?drill56.boss:endless?bossNumber53():0;
  const focus=canPractice56(boss)?boss:canPractice56(G.lastWin?.n)?G.lastWin.n:-1;
  const some=focus>=0||CONFIG.bosses.some((_,i)=>canPractice56(i));
  for(const parent of [overview,defense]){
    if(focus>=0&&parent===defense)add(parent,'<p class="weak57"><b>'+CONFIG.bosses[focus].name+'</b>　'+CONFIG.bosses[focus].weakness+'</p>');
    const practice=button(parent,focus>=0?'练习 · '+CONFIG.bosses[focus].name:'首领试炼',()=>openHarbor56(true));
    practice.disabled=!some;practice.setAttribute('aria-haspopup','dialog');
    if(!some)add(parent,'<small>在常规无限远征中遇见首领后即可练习。</small>');
  }

  const look=G.startLook56||profile.equipped;
  title(build,BAY.shop.hero[look.hero].name+' · '+(fairRide?'公平装备':'成长装备'));
  add(build,line('主炮',gunName54()+' Lv.'+gun54())+line('核心',coreMeter())+
    line('皮肤 / 车身',BAY.shop.skin[look.skin].name+' / '+BAY.shop.bike[look.bike].name));
  if(!endless){
    add(build,'<p>本赛程拾取核心升级主炮。无限远征可选技能、进化与遗物。</p>');
    if(!quick)add(build,'<p>决战时击破机械章鱼的四处发光关节，再集中火力攻击双眼。</p>');
  }else{
    add(build,line('实战形态 / 专精',form54()+' / '+(legendSpec56()||'未选择'))+
      line('技能 / 进化 / 自动精通',R.order.length+' / '+R.evolved.length+' / '+R.autoCount55)+
      '<div class="own">'+(inventory()||'尚未获得技能')+'</div>'+
      (R.evolved.length?'<p>进化 · '+R.evolved.map(id=>recipeMap.get(id).name).join('、')+'</p>':'')+
      specReport57()+awakeSummary54()+relicReport57());
    button(build,'本局搭配与图鉴',()=>inspectBuild(kind));
    if(paused){
      const auto=button(build,'',()=>{R.auto55=!R.auto55;label()});
      const label=()=>{
        auto.textContent='本局自动精通 · '+(R.auto55?'开':'关')+'（仅全精通时）';
        auto.setAttribute('aria-pressed',String(R.auto55));
      };
      label();
      if(R.defer56){
        const ask=button(build,'下一次升级时重新询问觉醒改选',()=>{R.defer56=false;ask.remove()});
      }
      // 专精菜单使用 copy 作为回调宿主，锻造和换装时会重绘完整面板。
      legendMenu56(copy);
      const panel=copy.querySelector('.legendPanel56');
      if(panel)build.appendChild(panel);
    }
    add(build,'<details class="powerPanel54"><summary>全部武器招式与形态能力</summary>'+powerSummary54()+'</details>');
  }
  reportExtras58(overview,damage,defense,build,paused,button);
  select(Object.hasOwn(names,keep)?keep:'overview',false);
}

function addLastImpact57(parent,fatal){
  const hit=G.lastImpact57;
  const box=document.createElement('div');box.className='impactRecap57'+(fatal?' fatal57':'');
  const title=document.createElement('strong'),stamp=document.createElement('small');
  title.textContent=hit||G.lastWound?(fatal?'本次死因 · ':'最近受伤 · ')+(hit?.msg||G.lastWound):
    G.wounds?'本局已损失 '+G.wounds+' 心':'本局尚未损失生命';
  box.appendChild(title);
  if(hit){
    stamp.textContent=timeLabel(hit.at)+'　生命 '+hit.before+' → '+hit.after+'（−'+hit.amount+' ♥）';
    const state=document.createElement('span');
    state.textContent=(hit.shield?'持有护盾':'无护盾')+' · '+(hit.dodgeCD>0?'闪避冷却还剩 '+hit.dodgeCD.toFixed(2)+' 秒':'闪避冷却已结束');
    box.append(stamp,state);
  }
  parent.appendChild(box);
}
function damageSources57(node){
  const list=Object.entries(G.sources54).filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]);
  if(!list.length){node.insertAdjacentHTML('beforeend','<small>尚未造成有效伤害。</small>');return}
  const bars=document.createElement('div');bars.className='sourceBars57';
  for(const [key,value] of list){
    const ratio=Math.min(100,100*value/Math.max(.001,G.totalDamage54));
    const row=document.createElement('div');
    const name=document.createElement('b'),amount=document.createElement('span'),percent=document.createElement('small');
    name.textContent=sourceNames54[key]||'其他攻击';amount.textContent=Math.round(value).toLocaleString('zh-CN');
    percent.textContent=(ratio<.05?'<0.1':ratio.toFixed(1))+'%';
    row.style.setProperty('--share57',ratio+'%');row.append(name,amount,percent);bars.appendChild(row);
  }
  node.appendChild(bars);
}
function relicReport57(){
  const ids=Object.keys(G.runRelics);
  if(!ids.length)return '<p>击败首领后可挑选遗物。</p>';
  return '<details class="relicReport57"><summary>遗物 · '+ids.length+' / '+tourRules.relicSlots+'</summary>'+
    ids.map(id=>{
      const r=relicTable53.get(id),echo=legendResonance56(id);
      return '<p><b>'+r.name+' Lv.'+G.runRelics[id]+(echo?' · '+echo:'')+'</b>　'+r.desc+'</p>';
    }).join('')+'</details>';
}
function specReport57(){
  const saved=legendDump56(),cfg=CONFIG.power.legend;
  return saved.specs.map((slot,i)=>{
    const spec=cfg.specs[slot.id],branch=cfg.finals57?.[slot.id]?.find(b=>b.id===slot.branch57);
    return '<p><b>'+(i===saved.active?'当前':'备用')+' · '+spec.name+' Lv.'+slot.level+'</b>'+
      (branch?'　'+branch.name+' · '+branch.desc:'')+'</p>';
  }).join('');
}
