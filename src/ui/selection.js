const deckBar=document.createElement('div');deckBar.id='deckBar';$('hud').appendChild(deckBar);
let atlasOrigin='',selectionLock=0;
const namesOf=r=>r.requires.map(id=>spec(id).name).join(' ＋ ');
const ownName=id=>spec(id).name+' Lv.'+level(id);
function tagOf(id,tiny=false){
  const label=ownName(id);
  return '<span class="token '+(R.pairs[id]?'complete':'')+'" title="'+label+'">'+icon(spec(id).icon)+(tiny?level(id):label)+'</span>';
}
function inventory(empty=false){
  const joined=R.evolved.map(id=>{const r=recipeMap.get(id);return '<span class="slotPair bound" title="'+r.name+'">'+r.requires.map(k=>tagOf(k)).join('<i></i>')+'</span>'});
  const rest=R.order.filter(id=>!R.pairs[id]).map(id=>tagOf(id));
  const masters=masteryList.filter(s=>R.masteries[s.id]).map(s=>'<span class="token">'+icon(s.icon)+s.name+' ×'+R.masteries[s.id]+'</span>');
  return [...joined,...rest,...masters].join('')+(empty?'<span class="token empty">空槽</span>'.repeat(buildRules.slots-R.order.length):'');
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
  if(s.halfAt)return '<strong>精通 · 不占技能槽</strong><small>可重复选择，收益逐层递减</small>';
  const id=s.id,bind=R.pairs[id],r=nextPair(id);
  if(bind)return '保留进化 · '+recipeMap.get(bind).name;
  if(r){
    const blocked=[...new Set(r.requires.flatMap(k=>openRoutes(k)).filter(p=>p!==r).map(p=>p.name))];
    return '<strong>立即进化 · '+r.name+'</strong><small>绑定'+spec(partner(r,id)).name+(blocked.length?'，关闭'+blocked.join('、'):'')+'</small>';
  }
  const available=openRoutes(id).filter(p=>level(partner(p,id))||R.order.length+Number(!level(id))<buildRules.slots);
  if(!available.length)return '强化基础效果 · 本局无可用搭档';
  const first=available.find(p=>level(partner(p,id)));
  if(first)return '<strong>通往「'+first.name+'」</strong><small>'+need(first,id)+'</small>';
  return '<strong>可搭配</strong><small>'+available.map(p=>spec(partner(p,id)).name).join(' / ')+'</small>';
}
function renderPick(s,i){
  const id=s.id,m=!!s.halfAt,n=m?R.masteries[id]||0:level(id),v=n+1,pair=m?null:nextPair(id);
  const cls=m?'master':pair?'evolve':n?'up':'new';
  const type=m?'精通':s.category,kind=m?'第 '+v+' 层':n?'Lv.'+n+' → '+v:'新技能';
  const line=n?renderValues(s,n)+' → '+renderValues(s,v):(m?'加成 ':'Lv.1　')+renderValues(s,v);
  const effect=m?s.description+'，本局持续生效。':cardText(s,v);
  return '<button class="pick '+cls+'" data-choice="'+i+'" aria-pressed="false">'+
    '<div class="cardArt"><kbd class="keyIndex">'+(i+1)+'</kbd><small>'+type+' · '+kind+'</small><div class="seal">'+icon(s.icon)+'</div><h3>'+s.name+'</h3></div>'+
    '<div class="cardMain"><b>'+line+'</b><span>'+effect+'</span></div>'+
    '<div class="cardBottom">'+detailsFor(s)+'</div></button>';
}
function paintChoices(){
  const title={start:'起手技能',rank:'生存升级',boss:'首领奖励'}[R.pending[0]];
  const progress=R.pending[0]==='rank'?' · 伤害 +'+rankDamage(G.rank)+'%':'';
  $('rewardTitle').innerHTML=icon(R.pending[0]==='boss'?'trophy':'sparkle')+title+progress+(R.total>1?'　'+R.page+' / '+R.total:'');
  $('deckSub').textContent='第 '+(G.rank+1)+' 阶　·　技能槽 '+R.order.length+' / '+buildRules.slots+'　·　进化 '+R.evolved.length+' / '+buildRules.maxEvolutions;
  $('slots').innerHTML=inventory(true);
  $('cards').innerHTML=R.cards.map(renderPick).join('');
  $('rollBtn').disabled=!mayReroll();
  $('rollBtn').innerHTML=icon('arrows-clockwise')+'刷新 ×'+R.rolls;
  $('chooseBtn').hidden=!touch;
  $('chooseBtn').disabled=true;
  $('deckHint').textContent=touch?'点选卡片后确认 · 战斗已暂停':'按 1 / 2 / 3 或点击选卡　·　F 刷新　·　Esc 暂停';
  for(const b of $('cards').children){
    b.onclick=e=>{
      if(e.detail>1||performance.now()<selectionLock)return;
      const j=+b.dataset.choice;
      if(touch||e.pointerType==='touch'){
        $('chooseBtn').hidden=false;highlight(j);
      }else submitCard(j);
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
  $('chooseBtn').disabled=i<0;
}
function startChoices(){
  if(!endless||G.state!=='race'||!R.pending.length)return;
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
  const s=R.cards[index],r=applyCard(s),source=R.pending.shift();
  if(r){R.notice=r.name;sound('gold')}else sound('loot');
  updateBar();
  if(R.pending.length){R.page++;deal();return}
  R.cards=[];R.selected=-1;
  $('draft').hidden=true;hideDialog();clearInput();G.state='race';
  if(source!=='start')G.ifr=Math.max(G.ifr,offerRules.resumeProtectionSeconds);
  G.rankFx=0;
  if(afterDraft53()){R.notice='';return}
  if(R.waitForBoss){R.waitForBoss=false;nextStage(3)}
  if(R.notice){pop('进化 · '+R.notice,'#ffe35a',.426);R.notice=''}
  else if(source!=='start')pop(s.name+' '+(s.halfAt?'×'+R.masteries[s.id]:'Lv.'+level(s.id)),'#faffd3');
  else sound('go');
  lastNow=performance.now();audioOn();captureMouse();drawHud();
}
function inspectBuild(origin){
  atlasOrigin=origin;
  if(origin==='draft')G.state='atlas';
  $('modal').hidden=true;$('draft').hidden=false;$('choicePanel').hidden=true;$('atlas').hidden=false;
  $('atlasHeading').textContent=(origin==='help'?'技能':origin==='draft'?'进化':'本局')+'图鉴';
  const playing=origin!=='help';
  let html=playing?'<div class="own">'+(inventory()||'还没有获得技能')+'</div>':'';
  if(playing&&G.runRelics)html+=relicList53();
  if(playing&&R.order.length){
    html+='<h3>本局技能</h3>'+R.order.map(id=>'<p><b>'+ownName(id)+'</b>　'+cardText(spec(id),level(id))+'</p>').join('');
    html+=masteryList.filter(s=>R.masteries[s.id]).map(s=>'<p>'+s.name+'　'+s.description+' '+renderValues(s,R.masteries[s.id])+'</p>').join('');
  }
  html+='<h3>组合进化</h3><p>两项技能各达到 '+buildRules.levelForEachIngredient+' 级时立即进化。原有效果保留，每项技能本局只绑定一次。先匹配高等级搭档，同级优先先获得的搭档。</p><div class="evoGrid">';
  for(const r of recipes){
    const active=playing&&evolved(r.id),bound=playing&&r.requires.some(k=>R.pairs[k]);
    const full=playing&&R.order.length+r.requires.filter(k=>!level(k)).length>buildRules.slots;
    const close=playing&&r.requires.some(k=>level(k));
    const status=active?'已进化':bound?'搭档已绑定':full?'槽位不足':!playing?'各 '+buildRules.levelForEachIngredient+' 级':need(r);
    html+='<div class="evoRow '+(active?'active':bound||full?'blocked':close?'almost':'')+'"><div class="evoTitle"><b>'+r.name+'</b><small>'+status+'</small></div><div class="recipe">'+namesOf(r)+'</div><p>'+cardText(r)+(r.cooldownS?'　冷却 '+r.cooldownS+' 秒。':'')+'</p></div>';
  }
  html+='</div><h3>基础技能</h3><div class="evoGrid">'+skillList.map(s=>'<div class="evoRow"><div class="evoTitle"><b>'+s.name+'</b><small>'+s.category+'</small></div><p>'+cardText(s,1)+'</p><div class="recipe">'+s.values.map((_,n)=>renderValues(s,n+1)).join(' / ')+'</div></div>').join('')+'</div>';
  html+='<h3>无限精通</h3><p>普通卡不足三张后，精通加入候选。每层都有效，越往后每层提升越小。</p>'+masteryList.map(s=>'<p><b>'+s.name+'</b>　'+s.description+'，上限 '+s.limitPct+'%。</p>').join('');
  $('atlasBody').innerHTML=html;$('atlasBody').scrollTop=0;$('atlasReturn').focus({preventScroll:true});
}
function closeAtlas(){
  $('atlas').hidden=true;
  if(atlasOrigin==='draft'){
    G.state='draft';$('choicePanel').hidden=false;$('catalogBtn').focus({preventScroll:true});selectionLock=performance.now()+140;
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
$('chooseBtn').onclick=()=>submitCard(R.selected);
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
