// 流派由开局选择决定，协同读取已经拿到的卡。两者都不消费选卡随机数、技能槽或进化名额。
const styles59=(()=>{
  const cfg=CONFIG.styles59,styles=cfg.styles,links=cfg.links;
  const ids=Object.keys(styles),pairs=Object.keys(links);
  const rule=id=>styles[id]||links[id];
  const name=(id=G.style59)=>ids.includes(id)?styles[id].name:'';
  const enabled=()=>endless&&!weekly56&&ids.includes(G.style59);
  const running=()=>enabled()&&G.state==='race'&&G.hp>0&&!(G.stage===3&&B.dead);
  const low=()=>G.hp>0&&G.hp<G.maxHp&&G.hp<=Math.ceil(G.maxHp/3);
  const unlocked=id=>id==='hunt'?G.style59==='survival'||relicPower53('rage')>0:
    level(links[id].skill)>=cfg.skillLevel;
  // R.next 在选岛续玩点保存，冷却与当前流派的计数一并续接。练习和新局均从零开始。
  const freshMeter=()=>({counts:{},until:{},ammo:0,lastHit:-100});
  function meter(){
    const s=R.next.style59;
    if(s?.counts&&s?.until&&typeof s.counts==='object'&&typeof s.until==='object')return s;
    return R.next.style59=freshMeter();
  }
  const left=id=>Math.max(0,(meter().until[id]||0)-sim);
  const count=id=>Number.isSafeInteger(meter().counts[id])?meter().counts[id]:0;
  const countAmmo=()=>Number.isSafeInteger(meter().ammo)?meter().ammo:0;
  const key=q=>q.type==='boss'?B:q.ref;
  const enemy=q=>q.type==='boss'?q.part?.key!=='decoy':q.type==='object'&&!q.ref.passed&&
    !!(q.ref.monsterId||seaNames[q.ref.kind]);
  const live=q=>enemy(q)&&alive(q)&&!coreLocked59(q);
  const pending=new Map(),direction=new V(),firstPoint=new V();
  let lastShot=-1,firstFoe=null,lastSave=-1,shadow=0,shadowSide=0;
  let nextCue=0,nextRam=0,chillMarks=new WeakMap();
  sourceNames54.style59='战斗流派';sourceNames54.link59='技能协同';

  // 速战和自选试炼可能没有起手三选一。在原有配装行内提供选择，复练服从保存的构筑。
  function preset(host,practice){
    const label=document.createElement('label'),select=document.createElement('select');
    select.id=practice?'practiceStyle59':'rushStyle59';
    label.append('战斗流派 ',select);
    if(practice)select.add(new Option('不带流派与协同',''));
    for(const id of ids)select.add(new Option(name(id),id));
    select.value=practice?'':cfg.default;
    $(host).closest('label').after(label);
    return select;
  }
  const rush=preset('spec58',false),drill=preset('build56',true);
  const strip=document.createElement('section');
  strip.id='styles59';strip.hidden=true;
  $('deckSub').after(strip);
  function clearScene(){
    pending.clear();firstFoe=null;lastShot=lastSave=-1;shadow=shadowSide=nextRam=0;
    chillMarks=new WeakMap();
  }
  function reset(saved){
    clearScene();nextCue=0;strip.hidden=true;
    const choice=saved??(isDrill58()?drillKit58.style59:practice56?drill.value:isRush58()?rush.value:cfg.default);
    G.style59=endless&&!weekly56?(ids.includes(choice)?choice:practice56?'':cfg.default):'';
    R.next.style59=freshMeter();
  }

  // 选卡只改变本局流派。点技能卡照常确认，打开图鉴、切换觉醒组或刷新不改变已选流派。
  const describe=c=>c.effect.replace(/\{(\w+)\}/g,(_,k)=>String(c[k]));
  const need=id=>id==='hunt'?'狂暴生存流或火山之怒':spec(links[id].skill).name+' Lv.'+cfg.skillLevel;
  const hint=c=>c.recommend.map(k=>spec(k).name).join('、');
  function explain(){
    const c=styles[G.style59];
    for(const b of strip.querySelectorAll('[data-style59]'))b.setAttribute('aria-pressed',String(b.dataset.style59===G.style59));
    strip.querySelector('output').textContent=c.move+' · '+describe(c)+' 冷却 '+c.cd+' 秒。推荐 '+hint(c)+'。';
  }
  function draft(cards=R.cards){
    strip.hidden=!enabled();
    if(strip.hidden)return;
    if(R.pending[0]!=='start'){
      const gains=pairs.filter(id=>{
        const k=links[id].skill;
        return k&&!unlocked(id)&&level(k)+buildRules.levelPerPick>=cfg.skillLevel&&cards.includes(spec(k));
      }).map(id=>spec(links[id].skill).name+' → '+links[id].name);
      strip.innerHTML='<strong>'+name()+'</strong>　协同 '+pairs.filter(unlocked).length+' / '+pairs.length+
        '　·　'+(gains.length?'本次可激活 '+gains.join('，'):'进化图鉴可查触发条件');
      return;
    }
    const beacon=!isRush58()&&!(profile.beacons59?.towers?.[G.map]&16)?
      '　·　本岛灯塔目标 '+name(islandStyle59(G.map)):'';
    strip.innerHTML='<strong>选择本局流派</strong>　确认起手技能后锁定，不占技能槽'+beacon+
      '<div role="group" aria-label="选择本局战斗流派">'+ids.map(id=>
        '<button type="button" data-style59="'+id+'">'+icon(styles[id].icon)+name(id)+'</button>').join('')+
      '</div><output aria-live="polite"></output>';
    explain();
  }
  strip.addEventListener('click',event=>{
    const id=event.target.closest('[data-style59]')?.dataset.style59;
    if(!ids.includes(id)||!enabled()||G.state!=='draft'||R.pending[0]!=='start'||R.commit||performance.now()<selectionLock)return;
    G.style59=id;explain();sound('tap');
  });
  function status(id){
    if(G.state==='end')return '触发 '+count(id)+' 次';
    if(left(id)>0)return '冷却 '+left(id).toFixed(1)+' 秒';
    if(id==='dodge'&&shadow>sim)return '追击剩余 '+(shadow-sim).toFixed(1)+' 秒';
    if(id==='survival'&&!low())return '等待低血';
    const c=rule(id);
    return c.every?'进度 '+(id==='barrage'&&sim-meter().lastHit>c.gap?0:countAmmo())+' / '+c.every:'就绪';
  }
  function summary(){
    if(!enabled())return '';
    const c=styles[G.style59],on=pairs.filter(unlocked).length;
    const rows=pairs.map(id=>{
      const link=links[id],open=unlocked(id);
      return '<div class="pair59'+(open?' active59':'')+'"><b>'+link.name+'</b><em>'+
        (open?status(id):'未解锁')+'</em><small>'+need(id)+'</small><span>'+describe(link)+
        ' 冷却 '+link.cd+' 秒。</span></div>';
    }).join('');
    return '<section class="buildStyle59"><strong>'+icon(c.icon)+name()+' · '+c.move+'</strong><em>'+
      status(G.style59)+'</em><span>'+describe(c)+' 冷却 '+c.cd+' 秒。</span><small>推荐 '+hint(c)+
      '　·　低血为 '+Math.ceil(G.maxHp/3)+' 心及以下</small>'+
      '<details><summary>技能协同　'+on+' / '+pairs.length+'　·　查看条件</summary>'+
      '<small>达成条件自动启用，已进化的材料仍然有效。百分比以基础弹伤为准，穿甲伤害计入轨道束。流派与协同共用每秒技能触发上限。</small>'+
      rows+'</details></section>';
  }

  // 不把射线池中的 q 留到下一帧。延迟结算只记坐标、部位和怪物代次，换岛时全部作废。
  function queue(id,q,extra){
    if(left(id)>0||pending.has(id))return;
    pending.set(id,{id,at:sim,point:q?.p.clone(),who:q&&key(q),part:q?.part,generation:q?.ref?.generation,extra});
  }
  function dodge(){
    if(!running())return;
    if(G.style59==='dodge'){shadow=sim+styles.dodge.window;shadowSide=G.dodgeDir}
    if(unlocked('thunder'))queue('thunder');
  }
  function primary(q,id){
    const c=styles[id],s=meter();
    if(left(id)>0||pending.has(id))return;
    if(id==='barrage'||id==='control'){
      if(id==='barrage'&&sim-s.lastHit>c.gap)s.ammo=0;
      s.lastHit=sim;
      s.ammo=Math.min(c.every,countAmmo()+1);
      if(s.ammo===c.every)queue(id,q);
    }else if(id==='dodge'&&shadow>sim){
      shadow=0;queue(id,q,shadowSide);
    }
  }
  function impact(q,info){
    if(!info?.primary||!(info.amount>0)||!running()||!enemy(q))return;
    const id=G.style59,shot=info.shotId??G.shots;
    const charged=info.charged??info.heavy;
    const armor=info.broken||q.type==='boss'&&q.part&&!q.part.iris||q.ref?.monsterId&&plateIntact53(q.ref);
    // 跳弹和技能伤害不计为新射击。同一轮左右侧弹是不同射线，不能凭散射获得穿透奖励。
    const fresh=shot!==lastShot;
    if(fresh){lastShot=shot;primary(q,id)}
    if(unlocked('chain')){
      if(fresh||!firstFoe||!direction.equals(ray.ray.direction)){
        firstFoe=key(q);firstPoint.copy(q.p);direction.copy(ray.ray.direction);
      }else if(key(q)!==firstFoe&&!left('chain')&&!pending.has('chain'))queue('chain',q,firstPoint.clone());
    }
    if(id==='breaker'&&charged&&alive(q))queue(id,q,info.perfect||info.weak||!!armor);
    if(id==='survival'&&low()&&!left(id)&&lastSave!==shot&&(info.kill||info.broken||info.weak)){
      lastSave=shot;
      meter().ammo=Math.min(styles.survival.every,countAmmo()+1);
      if(meter().ammo===styles.survival.every)queue(id);
    }
    if(unlocked('hunt')&&low()&&alive(q)&&(armor||q.type==='boss'&&info.weak))queue('hunt',q);
    if(unlocked('bloom')&&(info.critical||info.weak||info.perfect))queue('bloom',q);
    if(ability('frost')){
      // 武器已把本发减速写入目标，故另存上一次有效命中的霜印，首发不能自己挂霜再碎冰。
      const k=foeID(q),mark=chillMarks.get(k)||{},generation=q.ref?.generation;
      if(charged&&unlocked('shatter')&&(info.iced||mark.generation===generation&&mark.until>sim&&mark.shot!==shot))queue('shatter',q);
      mark.until=k.chillUntil;mark.shot=shot;mark.generation=generation;chillMarks.set(k,mark);
    }
  }
  function ram(){
    if(!G.shield||!G.boosting||!G.grounded||G.dodge||G.super||G.saved||sim<nextRam||
       !unlocked('bulwark')||left('bulwark')||pending.has('bulwark'))return;
    nextRam=sim+.06;
    const c=links.bulwark;
    for(const h of hazards){
      if(!h.live||h.passed||!h.monsterId||h.elite||h.d<=0||h.d>c.reach||h.hp<=0||!(h.height>0))continue;
      if(abs(h.x-G.x)<h.w+impactRules.riderRadius){queue('bulwark');break}
    }
  }
  function same(q,job){
    return key(q)===job.who&&q.part===job.part&&q.ref?.generation===job.generation;
  }
  function nearby(list,point,radius,cap){
    const sorted=list.filter(q=>q.p.distanceToSquared(point)<=radius*radius)
      .sort((a,b)=>a.p.distanceToSquared(point)-b.p.distanceToSquared(point));
    return picked54(sorted,cap);
  }
  function targets(job,c,origin){
    const id=job.id,list=shootables().filter(live);
    if(id==='bulwark'){
      if(!G.shield||!G.boosting||!G.grounded||G.dodge||G.super||G.saved)return [];
      return picked54(list.filter(q=>q.ref?.monsterId&&!q.ref.elite&&q.ref.height>0&&q.ref.d<=c.radius&&
        abs(q.ref.x-G.x)<q.ref.w+1).sort((a,b)=>a.ref.d-b.ref.d),c.targets);
    }
    if(id==='thunder'){
      const chain=[];let at=origin;
      for(let i=0;i<c.targets;i++){
        const [q]=nearby(list.filter(o=>!chain.some(z=>key(z)===key(o))),at,i?c.jump:c.radius,1);
        if(!q)break;
        chain.push(q);at=q.p;
      }
      return chain;
    }
    if(id==='breaker'||id==='hunt')return list.filter(q=>same(q,job));
    if(id==='bloom'){
      const others=nearby(list.filter(q=>key(q)!==job.who),job.point,c.radius,c.targets);
      return others.length?others:list.filter(q=>same(q,job)).slice(0,1);
    }
    if(id==='dodge'){
      const primary=list.find(q=>same(q,job));
      if(primary)return [primary];
    }
    const group=nearby(list,job.point,c.radius,c.targets);
    return id==='chain'?nearby(list,job.extra,c.radius,c.targets).concat(group):group;
  }
  function launchStyle(job,c){
    const id=job.id;
    if(id==='survival'){
      if(!low()||!legendKit56.claimProc57())return false;
      return healRider(c.heal,c.move)>0;
    }
    if(id==='hunt'&&!low())return false;
    const from=pilot(),list=targets(job,c,from);
    if(!list.length||!legendKit56.claimProc57())return false;
    const pierce=id==='breaker'||id==='hunt',cold=id==='shatter'||id==='control';
    const power=id==='breaker'&&job.extra?c.bonus:c.power;
    const source=pierce?'rail54':styles[id]?'style59':'link59';
    const color=cold?0x83faff:id==='chain'?0xff9851:0xffda50;
    let start=from,hit=false;
    if(id==='dodge'){from.x-=job.extra*1.5;from.y+=.35}
    if(id==='bloom'&&!same(list[0],job))start=job.point;
    for(const q of list){
      if(!running())break;
      if(!live(q)||!allowEvolvedHit(q))continue;
      if(!damage(q,power/100,source))continue;
      hit=true;
      if(id==='control'&&q.ref&&alive(q)){
        q.ref.ice=Math.max(q.ref.ice||0,freezeTime58(c.freeze*(q.ref.elite?.5:1)));
      }
      if(cold||id==='chain'||id==='bulwark')continue;
      chainBeam(start,q.p,pierce?'laser':id==='thunder'?'bolt':id==='dodge'?'ice':'gold',1.25);
      if(id==='thunder')start=q.p;
    }
    if(hit&&!reduced&&fxQuality57()>0){
      if(cold||id==='chain'){
        burst(job.point.x,job.point.y,job.point.z,c.radius,color);
        if(id==='chain')burst(job.extra.x,job.extra.y,job.extra.z,c.radius,color);
      }else if(id==='bulwark')burst(G.x,.35,-1,c.radius,0x8bf1ff);
      else if(id==='dodge'&&!R.phantoms.length){
        // 此残影的反击已结算，不给它复制玩家下一发炮弹的机会。
        const o=grab('ghost');
        o.position.set(from.x,G.air,G.chase?.87:-2.68);o.scale.setScalar(.8);
        R.phantoms.push({o,x:from.x,rider:false,remaining:0,until:sim+.28});
      }
    }
    return hit;
  }
  function tick(){
    if(!running())return;
    if(G.style59==='survival'&&!low()&&meter().ammo){meter().ammo=0;pending.delete('survival')}
    ram();
    flush();
  }
  // 上一帧用完共享额度时，先重试短暂等待的协同，避免连射跳弹一直抢占新额度。
  function flush(){
    if(!pending.size||!running())return;
    for(const [id,job] of pending){
      if(sim-job.at>.32){pending.delete(id);continue}
      if(!legendKit56.canProc57())break;
      pending.delete(id);
      const c=rule(id);
      if(!launchStyle(job,c))continue;
      const s=meter();
      s.until[id]=sim+c.cd;
      s.counts[id]=count(id)+1;
      if(c.every)s.ammo=0;
      if(!reduced&&sim>=nextCue&&!G.notice){
        addText(c.move||c.name,styles[id]?'#80ffec':'#ffe886',.32,.56,.62);
        nextCue=sim+1.25;
      }
    }
  }
  return {name,reset,impact,dodge,tick,flush,clearScene,draft,summary};
})();
