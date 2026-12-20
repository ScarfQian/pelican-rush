const deckBar=document.createElement('div');deckBar.id='deckBar';$('hud').appendChild(deckBar);
const wakeTabs54=document.createElement('div');
wakeTabs54.id='wakeTabs54';wakeTabs54.hidden=true;
wakeTabs54.setAttribute('role','group');wakeTabs54.setAttribute('aria-label','本次可选的觉醒配方');
$('cards').before(wakeTabs54);
let atlasOrigin='',selectionLock=0;
let armedCard57=-1,confirmAt57=0;
const namesOf=r=>r.requires.map(id=>spec(id).name).join(' ＋ ');
const ownName=id=>spec(id).name+' Lv.'+level(id);
function tagOf(id,tiny=false){
  const label=ownName(id),s=awakeKit54.active(R.pairs[id]);
  const cls=s?'wakeToken54':R.pairs[id]?'complete':'';
  return '<span class="token '+cls+'" title="'+label+(s?' · '+s.name:'')+'">'+icon(spec(id).icon)+(tiny?level(id):label)+'</span>';
}
function inventory(empty=false){
  const joined=R.evolved.map(id=>{
    const r=recipeMap.get(id),s=awakeKit54.active(id);
    return '<span class="slotPair bound'+(s?' wakePair54':'')+'" title="'+r.name+(s?' → '+s.name:'')+'">'+
      r.requires.map(k=>tagOf(k)).join('<i></i>')+'</span>';
  });
  const rest=R.order.filter(id=>!R.pairs[id]).map(id=>tagOf(id));
  const masters=masteryList.filter(s=>R.masteries[s.id]).map(s=>'<span class="token">'+icon(s.icon)+s.name+' ×'+R.masteries[s.id]+'</span>');
  const edges=edgeCards58.filter(s=>mod58(s.id)).map(s=>'<span class="token edgeToken58" title="'+s.gain+' · '+s.cost+'">'+icon(s.icon)+s.name+'</span>');
  return [...joined,...rest,...masters,...edges].join('')+(empty?'<span class="token empty">空槽</span>'.repeat(Math.max(0,slots56()-R.order.length)):'');
}
function updateBar(){
  deckBar.hidden=!endless||!R.order.length;
  deckBar.innerHTML=endless?R.order.map(id=>tagOf(id,true)).join(''):'';
}
function need(r,after=''){
  return r.requires.map(id=>{
    const n=buildRules.levelForEachIngredient-level(id)-(after===id?1:0);
    return n>0?spec(id).name+'差 '+n+' 级':'';
  }).filter(Boolean).join('、');
}
function detailsFor(s){
  if(s.halfAt)return '<strong>精通 · 不占技能槽</strong><small>可重复叠加，收益逐层递减，上限 '+s.limitPct+'%。</small>';
  const id=s.id,bind=R.pairs[id],r=nextPair(id);
  if(bind){
    const recipe=recipeMap.get(bind),mate=partner(recipe,id),active=awakeKit54.active(bind);
    const left=Math.max(0,2*buildRules.maxLevel-level(id)-level(mate)-buildRules.levelPerPick);
    const goal=active?active.name:left?'觉醒还差 '+left+' 级':G.voyages<awakeKit54.cfg.unlock?
      '觉醒需再过 '+(awakeKit54.cfg.unlock-G.voyages)+' 圈':'下一轮可觉醒';
    return '<strong>'+spec(mate).name+' Lv.'+level(mate)+' · 已进化 '+recipe.name+'</strong><small>'+goal+'</small>';
  }
  if(r){
    const mate=partner(r,id);
    const blocked=[...new Set(r.requires.flatMap(k=>openRoutes(k)).filter(p=>p!==r).map(p=>p.name))];
    return '<strong>立即进化 · '+r.name+'</strong><small>搭档 '+ownName(mate)+'　'+cardText(r)+
      (blocked.length?' 此后无法进化成'+blocked.join('、')+'。':'')+'</small>';
  }
  if(R.evolved.length>=pairs56())return '<strong>进化槽已满</strong><small>保留本次基础强化。</small>';
  const available=openRoutes(id).filter(p=>level(partner(p,id))||R.order.length+Number(!level(id))<slots56());
  if(!available.length)return '<strong>独立强化</strong><small>当前没有可用的进化搭档。</small>';
  available.sort((a,b)=>level(partner(b,id))-level(partner(a,id)));
  return '<strong>搭档 · 双方达到 Lv.'+buildRules.levelForEachIngredient+' 进化</strong>'+
    available.map(route=>{
      const m=partner(route,id);
      return '<small>'+spec(m).name+' '+(level(m)?'Lv.'+level(m):'未持有')+' → '+route.name+'</small>';
    }).join('');
}
function renderWake54(s,i){
  const pair=s.awakePair54,r=recipeMap.get(pair),old=awakeKit54.active(pair);
  const kind=old?'改选':'觉醒 '+(s.side54?'B':'A');
  const change=old?'原分支 · '+old.name+'　'+cardText(old):'进化 · '+r.name+'　'+namesOf(r)+' 均满级';
  return '<button class="pick wakeCard54'+(old?' rewake54':'')+'" data-choice="'+i+'" aria-pressed="false">'+
    '<div class="cardArt"><kbd class="keyIndex">'+(i+1)+'</kbd><small>'+kind+' · '+s.style+'</small>'+
    '<div class="seal">'+icon(s.icon)+'</div><h3>'+s.name+'</h3></div>'+
    '<div class="cardMain"><small class="prior57">'+change+'</small><b>选后 · '+s.name+'</b><span>'+cardText(s)+'</span></div>'+
    '<div class="cardBottom"><strong>'+(old?'本对仅可改选一次，选后锁定':s.style+' · 不占新槽位')+'</strong>'+
    '<small>'+awakeKit54.tip(s)+'</small></div></button>';
}
function paintWakeTabs54(){
  const {groups,focus}=R.awake54;
  wakeTabs54.hidden=!groups.length;
  wakeTabs54.replaceChildren();
  $('deckHeading').textContent=groups.length?'选择觉醒或其他强化':'选择一项强化';
  if(!groups.length)return;
  const buttons=groups.map(k=>{
    const label=recipeMap.get(k).name+(awakeKit54.active(k)?' · 改选':'');
    return groups.length>1?'<button type="button" data-pair="'+k+'" aria-pressed="'+(k===focus)+'">'+label+'</button>':
      '<b>'+label+'</b>';
  }).join('');
  const note=awakeKit54.active(focus)?'选普通卡保留当前分支，改选后本局锁定。':
    '两条路线只能选一条。主线 '+awakeKit54.cfg.switchAfter+' 胜后可改选一次，选普通卡可暂缓。';
  wakeTabs54.innerHTML=buttons+'<span>'+note+'</span>';
  for(const b of wakeTabs54.querySelectorAll('button'))b.onclick=()=>{
    if(G.state!=='draft'||R.commit||performance.now()<selectionLock||focus===b.dataset.pair)return;
    const cards=awakeKit54.focus(b.dataset.pair);
    if(!cards)return;
    R.cards=cards;R.selected=-1;selectionLock=performance.now()+225;
    sound('tap');paintChoices();
    wakeTabs54.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
  };
}
function renderEdge58(s,i){
  const cost=s.id==='glass'?'最大生命 '+G.maxHp+' → '+Math.max(1,G.maxHp-1)+' 心':s.cost;
  const detail=s.id==='glass'&&G.hp===G.maxHp?'当前生命同步降至 '+Math.max(1,G.maxHp-1)+' 心。':
    s.id==='storm'?'至多命中 '+s.targets+' 个敌人，每个受到 '+Math.round(s.power*100)+'% 伤害，冷却 '+s.cd+' 秒。':'收益和代价本局持续有效。';
  return '<button class="pick edgeCard58" data-choice="'+i+'" aria-pressed="false">'+
    '<div class="cardArt"><kbd class="keyIndex">'+(i+1)+'</kbd><small>双刃 · 第 '+(R.mods58.length+1)+' 项</small>'+
    '<div class="seal">'+icon(s.icon)+'</div><h3>'+s.name+'</h3></div>'+
    '<div class="cardMain"><b>'+s.gain+'</b><span>'+detail+'</span></div>'+
    '<div class="cardBottom"><strong>代价 · '+cost+'</strong><small>最多两项 · 不占基础技能槽</small></div></button>';
}
function renderPick(s,i){
  if(s.edge58)return renderEdge58(s,i);
  if(s.awakePair54)return renderWake54(s,i);
  const id=s.id,m=!!s.halfAt,n=m?R.masteries[id]||0:level(id),v=n+(m?1:buildRules.levelPerPick),pair=m?null:nextPair(id);
  const cls=m?'master':pair?'evolve':n?'up':'new';
  const preferred=draftRules58()&&R.pending[0]==='start'&&i===0&&s.category===G.startBias58;
  const type=m?'精通':s.category,kind=preferred?'预设路线':m?'第 '+v+' 层':n?'Lv.'+n+' → '+v:'新技能 Lv.'+v;
  const stat=m?'累计加成':({damagePct:'伤害',radiusM:'半径',slowPct:'减速',cooldownS:'恢复间隔',bonusPct:'增伤'})[s.parameter]||'效果';
  const before=n||m?renderValues(s,n):'未习得';
  const line='<em>'+stat+'</em> <i>'+before+'</i> → '+renderValues(s,v);
  const effect=m?s.description+'，本局持续生效。':cardText(s,v);
  return '<button class="pick '+cls+'" data-choice="'+i+'" aria-pressed="false">'+
    '<div class="cardArt"><kbd class="keyIndex">'+(i+1)+'</kbd><small>'+type+' · '+kind+'</small><div class="seal">'+icon(s.icon)+'</div><h3>'+s.name+'</h3></div>'+
    '<div class="cardMain"><b class="delta57">'+line+'</b><span>'+effect+'</span></div>'+
    '<div class="cardBottom">'+detailsFor(s)+'</div></button>';
}
function paintChoices(){
  const title={start:'起手技能',rank:'生存升级',boss:'首领奖励'}[R.pending[0]];
  const progress=R.pending[0]==='rank'?' · 伤害 +'+rankDamage(G.rank)+'%':'';
  $('rewardTitle').innerHTML=icon(R.pending[0]==='boss'?'trophy':'sparkle')+title+progress+(R.total>1?'　'+R.page+' / '+R.total:'');
  $('deckSub').textContent='第 '+(G.rank+1)+' 阶　·　技能槽 '+R.order.length+' / '+slots56()+'　·　进化 '+R.evolved.length+' / '+pairs56()+
    '　·　觉醒 '+awakened54().length+' / '+pairs56();
  paintWakeTabs54();
  const edge=R.cards.find(s=>s.edge58),note=$('draftNote58');
  note.hidden=!edge;
  note.textContent=edge?'双刃 '+R.mods58.length+' / 2　·　选第三张同时接受代价，也可选前两张保留机会。':'';
  $('slots').innerHTML=inventory(true);
  $('cards').innerHTML=R.cards.map(renderPick).join('');
  $('rollBtn').disabled=!mayReroll();
  $('rollBtn').innerHTML=icon('arrows-clockwise')+(R.awake54.focus?'刷新普通卡':'刷新')+' ×'+R.rolls;
  armedCard57=-1;confirmAt57=0;
  $('choiceHint57').textContent=touch?'点一下选中，再点同一张确认':'';
  $('deckHint').textContent=touch?'战斗已暂停':'按 1 / 2 / 3 或点击选卡　·　F 刷新　·　Esc 暂停';
  if(R.auto55&&R.cards.some(k=>k.awakePair54&&awakeKit54.active(k.awakePair54)))$('deckHint').textContent='选普通牌可保留改选机会，继续自动精通 · 暂停页可恢复询问';
  for(const b of $('cards').children){
    b.onclick=e=>{
      const now=performance.now();
      if(now<selectionLock||G.state!=='draft'||R.commit)return;
      const j=+b.dataset.choice;
      if(touch||e.pointerType==='touch'||e.pointerType==='pen'){
        if(j===armedCard57&&j===R.selected){
          if(now>=confirmAt57)submitCard(j);
          return;
        }
        highlight(j);armedCard57=j;confirmAt57=now+225;
        const picked=R.cards[j];
        $('choiceHint57').textContent='已选「'+picked.name+'」'+(picked.edge58?' · '+picked.cost:'')+' · 再点同一张确认';
      }else if(e.detail<=1)submitCard(j);
    };
  }
  if(R.selected>=0)highlight(R.selected);
}
function highlight(i){
  R.selected=i;
  for(const b of $('cards').children){
    const active=+b.dataset.choice===i;
    b.classList.toggle('chosen',active);b.setAttribute('aria-pressed',String(active));
    if(active&&!touch)b.focus({preventScroll:true});
  }
  if(i!==armedCard57){armedCard57=-1;$('choiceHint57').textContent=touch?'点一下选中，再点同一张确认':''}
}
// 道路升阶立即加面板数值，卡片留给两段休整。首领与隐藏航线必须等到结算。
function draftWindow55(){
  if(!endless||!R.pending.length||G.state!=='race')return false;
  if(R.pending[0]==='start'||R.waitForBoss||G.routeWait)return true;
  if(G.stage===3||G.secret||G.flying||G.saved||G.dodge||G.frozen54||G.stun||G.trick||G.air>.1)return false;
  const t=G.roadSeconds,ends=phaseEnds55();
  if(!(t>=ends[2]&&t<ends[3]||t>=ends[5]))return false;
  // 不截断补给选择、已经锁定的冲锋或离车前不足一秒的障碍。
  return !baySupply&&!hazards.some(h=>h.live&&!h.passed&&h.d>0&&
    (h.locked||h.bolt53||h.kind==='ball'||h.d<Math.max(6,G.v+Math.max(0,h.dv))));
}
function startChoices(){
  if(!draftWindow55())return;
  G.state='draft';release();
  $('home').inert=$('tools').inert=$('hud').inert=true;
  $('draft').hidden=false;$('atlas').hidden=true;$('choicePanel').hidden=false;
  R.page=1;R.total=R.pending.length;deal();$('draft').scrollTop=0;
}
function deal(again=false){
  R.cards=chooseOffer(again?R.cards:[]);
  R.commit=false;R.selected=-1;selectionLock=performance.now()+225;
  paintChoices();
  $('deckHeading').tabIndex=-1;$('deckHeading').focus({preventScroll:true});
}
function reroll(){
  if(G.state!=='draft'||!mayReroll()||performance.now()<selectionLock)return;
  R.rolls--;sound('tap');deal(true);
}
function submitCard(index){
  if(G.state!=='draft'||R.commit||!R.cards[index]||performance.now()<selectionLock)return;
  R.commit=true;
  const s=R.cards[index],r=applyCard(s);
  if(r===false){R.commit=false;return}
  // 首次有改选机会时仍然询问。挑普通牌即保留机会，暂停页可再次开启。
  if(!s.awakePair54&&R.auto55&&R.cards.some(k=>k.awakePair54&&awakeKit54.active(k.awakePair54)))R.defer56=true;
  const source=R.pending.shift();
  if(s.edge58){
    R.notice='双刃 · '+s.name;sound('gold');
  }else if(r){
    const action=s.awakePair54?(R.awake54.switched[s.awakePair54]?'改选':'觉醒'):'进化';
    R.notice=action+' · '+r.name;sound('gold');
  }else sound('loot');
  updateBar();
  const auto=autoPicks55();
  if(R.pending.length){R.page+=1+auto;deal();return}
  R.cards=[];R.selected=-1;
  $('draft').hidden=true;hideDialog();clearInput();G.state='race';
  if(source!=='start')G.ifr=Math.max(G.ifr,offerRules.resumeProtectionSeconds);
  G.rankFx=0;
  if(afterDraft53()){R.notice='';return}
  if(R.waitForBoss){R.waitForBoss=false;nextStage(3)}
  if(R.notice){pop(R.notice,'#ffe35a',.426);R.notice=''}
  else if(source!=='start'&&!s.edge58)pop(s.name+' '+(s.halfAt?'×'+R.masteries[s.id]:'Lv.'+level(s.id)),'#faffd3');
  else sound('go');
  resumeFrames();audioOn();captureMouse();drawHud();
}
function wakeGuide54(pair,playing){
  const chosen=playing&&awakeKit54.active(pair);
  return awakeKit54.paths.get(pair).map(s=>{
    const on=chosen===s;
    const label=on?'已选':chosen&&R.awake54.switched[pair]?'已锁定':s.side54?'分支 B':'分支 A';
    return '<div class="wakePath54'+(on?' selected54':'')+'"><b>'+icon(s.icon)+s.name+'</b>'+
      '<small>'+label+' · '+s.style+'</small><span>'+cardText(s)+'</span><small>'+awakeKit54.tip(s,playing)+'</small></div>';
  }).join('');
}
function inspectBuild(origin){
  atlasOrigin=origin;
  if(origin==='draft')G.state='atlas';
  $('modal').hidden=true;$('draft').hidden=false;$('choicePanel').hidden=true;$('atlas').hidden=false;
  $('atlasHeading').textContent=(origin==='help'?'技能':origin==='draft'?'进化':'本局')+'图鉴';
  const playing=origin!=='help';
  let html=playing?'<div class="own">'+(inventory()||'还没有获得技能')+'</div>':'';
  if(playing)html+=awakeSummary54();
  if(playing&&G.runRelics)html+=specReport57()+relicReport57();
  html+='<h3>战后双刃 · 本局至多两项</h3><p>主航线第 1、3、5 圈等奇数圈击败首领后，有机会在第三张牌看到双刃。'+
    '觉醒与残血保护优先。双刃占用这次奖励，不能撤销，自动精通不会代选。周赛和练习沿用原发牌。</p>'+
    '<div class="evoGrid">'+edgeCards58.map(s=>'<div class="evoRow edgeRow58'+(playing&&mod58(s.id)?' active':'')+'">'+
      '<div class="evoTitle"><b>'+icon(s.icon)+s.name+'</b><small>'+(playing&&mod58(s.id)?'已选择':'双刃')+'</small></div>'+
      '<p>'+s.gain+'</p><strong>代价 · '+s.cost+'</strong></div>').join('')+'</div>';
  if(playing&&R.order.length){
    html+='<h3>本局技能</h3>'+R.order.map(id=>'<p><b>'+ownName(id)+'</b>　'+cardText(spec(id),level(id))+'</p>').join('');
    html+=masteryList.filter(s=>R.masteries[s.id]).map(s=>'<p>'+s.name+'　'+s.description+' '+renderValues(s,R.masteries[s.id])+'</p>').join('');
  }
  html+='<h3>组合进化</h3><p>两项技能各达到 '+buildRules.levelForEachIngredient+' 级时立即进化。原有效果保留，每项技能本局只绑定一次。先匹配高等级搭档，同级优先先获得的搭档。</p>'+
    '<h3>深海觉醒 · '+Object.keys(awakeKit54.cfg.styles).length+' 种流派</h3><p>仅限无限模式。每对材料均升到 '+buildRules.maxLevel+
    ' 级且本局击败 '+awakeKit54.cfg.unlock+' 位主线首领后，每 '+unitTime+' 秒的升级或首领三选一会加入两条觉醒路线。选一条，或拿普通卡暂缓。多对达标时点配方切换，刷新只换普通卡。</p>'+
    '<p>每对只保留一条路线，最多 '+pairs56()+' 对。主线 '+awakeKit54.cfg.switchAfter+
    ' 胜后，每对可在一次三选一中改走另一条路线，改选立即替换原分支，本局不能再改。隐藏首领不计入解锁进度。</p><div class="evoGrid">';
  for(const r of recipes){
    const active=playing&&evolved(r.id),bound=playing&&r.requires.some(k=>R.pairs[k]);
    const full=playing&&R.order.length+r.requires.filter(k=>!level(k)).length>slots56();
    const close=playing&&r.requires.some(k=>level(k));
    const status=active?awakeKit54.progress(r.id):bound?'搭档已绑定':full?'槽位不足':!playing?'各 '+buildRules.levelForEachIngredient+' 级':need(r);
    html+='<div class="evoRow '+(active?'active':bound||full?'blocked':close?'almost':'')+'"><div class="evoTitle"><b>'+r.name+'</b><small>'+status+'</small></div><div class="recipe">'+namesOf(r)+'</div><p>'+cardText(r)+(r.cooldownS?'　冷却 '+r.cooldownS+' 秒。':'')+'</p>'+
      wakeGuide54(r.id,playing)+'</div>';
  }
  html+='</div><h3>基础技能</h3><div class="evoGrid">'+skillList.map(s=>'<div class="evoRow"><div class="evoTitle"><b>'+s.name+'</b><small>'+s.category+'</small></div><p>'+cardText(s,1)+'</p><div class="recipe">'+s.values.map((_,n)=>renderValues(s,n+1)).join(' / ')+'</div></div>').join('')+'</div>';
  html+='<h3>无限精通</h3><p>普通卡不足三张后，精通加入候选。层数越高，每层提升越小。开启自动精通后，只有三张全是精通才会自动拿第一张。觉醒和改选始终手选。</p>'+masteryList.map(s=>'<p><b>'+s.name+'</b>　'+s.description+'，上限 '+s.limitPct+'%。</p>').join('');
  $('atlasBody').innerHTML=html;$('atlasBody').scrollTop=0;$('atlasReturn').focus({preventScroll:true});
}
function closeAtlas(){
  $('atlas').hidden=true;
  if(atlasOrigin==='draft'){
    G.state='draft';$('choicePanel').hidden=false;$('catalogBtn').focus({preventScroll:true});selectionLock=performance.now()+225;
  }else{
    $('draft').hidden=true;$('modal').hidden=false;$('primary').focus({preventScroll:true});
  }
  atlasOrigin='';
}
function pauseChoice(){
  if(G.state!=='draft')return;
  $('draft').hidden=true;G.state='paused';rememberRun();showDialog('paused');
}
function returnToDraft(){
  hideDialog();G.state='draft';
  $('home').inert=$('tools').inert=$('hud').inert=true;
  $('draft').hidden=false;$('choicePanel').hidden=false;$('atlas').hidden=true;
  selectionLock=performance.now()+225;paintChoices();
}
$('rollBtn').onclick=reroll;
$('catalogBtn').onclick=()=>inspectBuild('draft');
$('atlasReturn').onclick=closeAtlas;
$('draftPause').onclick=pauseChoice;
function choiceKey(e){
  if($('draft').hidden)return false;
  const k=e.code;
  if(['Escape','KeyP','KeyF','Enter','Space','Digit1','Digit2','Digit3','Numpad1','Numpad2','Numpad3','ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(k)){
    if(e.repeat){e.preventDefault();return true}
    if(!$('atlas').hidden){
      if(k==='Escape'){e.preventDefault();closeAtlas()}
      return true;
    }
    if(k==='Escape'||k==='KeyP'){e.preventDefault();pauseChoice();return true}
    if(k==='KeyF'){e.preventDefault();reroll();return true}
    if(k.startsWith('Digit')||k.startsWith('Numpad')){e.preventDefault();submitCard(Number(k.slice(-1))-1);return true}
    if(k.startsWith('Arrow')){
      e.preventDefault();const dir=k==='ArrowLeft'||k==='ArrowUp'?-1:1;
      highlight(R.selected<0?0:(R.selected+dir+R.cards.length)%R.cards.length);
    }
    if(k==='Enter'&&R.selected>=0&&(!document.activeElement?.matches('button')||document.activeElement.matches('.pick'))){
      e.preventDefault();submitCard(R.selected);
    }
  }
  return true;
}
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&G.state==='draft')pauseChoice();
});
window.addEventListener('blur',()=>{if(G.state==='draft')pauseChoice()});
