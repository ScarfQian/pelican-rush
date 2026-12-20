// 觉醒沿用原有奖励队列、随机序列和伤害入口。只在无限远征中读取本局选择。
const awakeKit54=(()=>{
  const cfg=CONFIG.awaken;
  const paths=new Map(Object.entries(cfg.paths).map(([pair,branches])=>[
    pair,branches.map((s,i)=>({...s,awakePair54:pair,side54:i}))
  ]));
  const active=pair=>endless?R.awake54.active[pair]:null;
  const names=()=>endless?R.evolved.map(active).filter(Boolean).map(s=>s.name):[];
  const full=pair=>evolved(pair)&&recipeMap.get(pair).requires.every(k=>
    R.pairs[k]===pair&&level(k)===buildRules.maxLevel);
  function candidates(pair){
    if(!endless||!['rank','boss'].includes(R.pending[0])||G.voyages<cfg.unlock||!full(pair))return [];
    const a=R.awake54,old=active(pair),both=paths.get(pair);
    if(!old)return Object.keys(a.active).length<buildRules.maxEvolutions?both:[];
    if(G.voyages<cfg.switchAfter||a.switched[pair])return [];
    return both.filter(s=>s!==old);
  }
  // 有多对材料同时达标时，可在同一次奖励内查看各配方。切换配方不会重抽普通牌。
  function focus(pair){
    const a=R.awake54;
    if(!a.groups.includes(pair))return null;
    const cards=candidates(pair);
    if(!cards.length)return null;
    a.focus=pair;a.last=pair;
    const offers=cards.concat(a.base.slice(0,offerRules.choices-cards.length));
    styles59.draft(offers);
    return offers;
  }
  function offer(base,previous){
    const a=R.awake54;
    const reserved58=base.some(s=>s.edge58);
    a.groups=R.evolved.filter(k=>candidates(k).length&&!(reserved58&&R.auto55&&R.defer56&&active(k)));
    if(!a.groups.length){
      a.focus='';a.base=[];
      styles59.draft(base);
      return base;
    }
    // 刷新只更换同组的普通选项。主动跳过时，下一张奖励轮到别的达标配方。
    a.base=base.filter(s=>!previous.includes(s)).concat(base.filter(s=>previous.includes(s)));
    if(draftRules58()&&dangerDraft58()){
      const safe=a.base.find(s=>defensive58(s)&&!previous.includes(s))||
        (previous.length&&freshDefense58(previous)[0])||a.base.find(defensive58);
      if(safe)a.base=[safe,...a.base.filter(s=>s!==safe)].slice(0,offerRules.choices);
    }
    const index=(a.groups.indexOf(a.last)+1)%a.groups.length;
    const key=previous.length&&a.groups.includes(a.focus)?a.focus:a.groups[index];
    return focus(key);
  }
  function select(s){
    const pair=s.awakePair54,a=R.awake54,old=active(pair);
    if(!R.cards.includes(s)||!candidates(pair).includes(s))return false;
    if(old){
      clearBranch(old);
      a.switched[pair]=true;
    }
    a.active[pair]=s;
    legendKit56.sync();
    return s;
  }
  function progress(pair){
    const a=R.awake54,card=active(pair);
    if(card){
      if(a.switched[pair])return '已改选 · 本局锁定';
      return G.voyages>=cfg.switchAfter?'可改选一次':'主线 '+cfg.switchAfter+' 胜后可改选一次';
    }
    const r=recipeMap.get(pair);
    const remaining=r.requires.reduce((n,k)=>n+buildRules.maxLevel-level(k),0);
    if(remaining)return '双材料满级还差 '+remaining+' 级';
    return G.voyages<cfg.unlock?'主线首领 '+G.voyages+' / '+cfg.unlock:'升级或首领奖励可觉醒';
  }
  function tip(s,playing=true){
    const style=cfg.styles[s.style],r=relicTable53.get(style.relic);
    const lv=playing&&G.runRelics?.[style.relic];
    const echo=lv&&legendResonance56(style.relic);
    return (lv?'已配 '+r.name+' Lv.'+lv:'推荐 '+r.name)+(echo?' · '+echo:'')+' · '+style.tip;
  }
  function relicStyles(id){
    if(!endless)return '';
    const styles=R.evolved.map(active).filter(s=>s&&cfg.styles[s.style].relic===id).map(s=>s.style);
    return [...new Set(styles)].join('、');
  }
  function summary(){
    if(!endless)return '';
    const open=R.evolved;
    const head='<b>深海觉醒　'+names().length+' / '+buildRules.maxEvolutions+'</b>';
    let body='';
    for(const pair of open){
      const s=active(pair),recipe=recipeMap.get(pair);
      body+='<div class="wakeEntry54"><b>'+recipe.name+(s?' → '+s.name:'')+'</b>'+
        '<small>'+progress(pair)+'</small>'+
        (s?'<span>'+cardText(s)+'</span><small>'+s.style+' · '+tip(s)+'</small>':
          '<span>'+paths.get(pair).map(p=>p.name).join(' / ')+'</span>')+'</div>';
    }
    if(!open.length||G.voyages<cfg.unlock)body+='<span>两项技能各升到 '+buildRules.maxLevel+' 级，击败 '+cfg.unlock+' 位主线首领后，在升级或首领奖励中选择分支。</span>';
    return '<div class="wakeSummary54">'+head+body+'</div>';
  }

  // 已经落地的伤害和恢复不回滚。未发射的追踪弹、分身和延迟脉冲随旧分支一起撤销。
  let escorts=null;
  function clearBranch(old){
    const a=R.awake54;
    a.waves=a.waves.filter(w=>w.card!==old);
    R.seekers=R.seekers.filter(b=>b.awake54!==old.id);
    R.phantoms=R.phantoms.filter(c=>{
      if(c.awake54!==old.id)return true;
      retire(c);return false;
    });
    if(old.id==='carrier54'&&escorts)escorts.visible=false;
    if(old.id==='collapse54')for(const v of R.vortices)v.radius=amount('eddy');
    if(old.id==='floe54')a.frostCount=0;
    if(old.id==='bulwark54')a.shieldAt=0;
    if(old.id==='ambush54')a.ambush=null;
    if(old.awakePair54==='mirror'||old.awakePair54==='pearl')a.guard='';
    delete a.next[old.id];
  }
  function clearScene(){
    legendKit56.clearCombat();
    const a=R.awake54;
    a.waves.length=0;a.guard='';a.ambush=null;a.probe=0;
    if(escorts)escorts.visible=false;
  }

  const running=()=>endless&&G.state==='race'&&G.hp>0;
  const heavy=q=>q.type==='boss'||!!q.ref?.elite;
  const bolt=q=>!!q.ref?.bolt53||q.ref?.kind==='ball';
  const enemy=q=>q.type==='boss'||q.ref?.monsterId||seaNames[q.ref?.kind];
  const key=q=>q.type==='boss'?B:q.ref;
  function ready(s,fromGun57=false){
    const a=R.awake54;
    if(a.next[s.id]>sim)return false;
    if(fromGun57&&!legendKit56.claimProc57())return false;
    a.next[s.id]=sim+s.params.cd;return true;
  }
  function closest(list,p,r,priority=false){
    let best=null,distance=Infinity,rank=Infinity;
    for(const q of list){
      if(!alive(q))continue;
      const d=q.p.distanceTo(p);
      if(d>r+q.r)continue;
      const tier=!priority?0:heavy(q)?0:enemy(q)?1:bolt(q)?2:3;
      if(tier<rank||tier===rank&&d<distance){best=q;distance=d;rank=tier}
    }
    return best;
  }
  // 所有伤害回到原战斗入口，遵守单目标每秒上限、首领部件和击破奖励规则。
  function hit(q,power){
    if(!q||!running()||!alive(q)||!allowEvolvedHit(q))return false;
    return damage(q,power/100,'awaken54');
  }
  function flash(p,r,c){
    burst(p.x,p.y,p.z,r,c);
    if(!reduced&&!lowGraphics)sparkMark(p,c,Math.min(3.8,r*.72));
  }
  function area(center,radius,color,power,freeze=0,check=null){
    flash(center,radius,color);
    const targets=singleBossArea(shootables().filter(q=>q.p.distanceTo(center)<=radius+q.r*.47&&(!check||check(q))));
    for(const q of targets){
      if(!running())break;
      if(!alive(q))continue;
      if(freeze){
        if(q.type==='boss')B.ice=Math.max(B.ice||0,freezeTime58(Math.min(.65,freeze)));
        else if(enemy(q)||bolt(q))q.ref.ice=Math.max(q.ref.ice||0,freezeTime58(freeze));
      }
      hit(q,typeof power==='function'?power(q):power);
    }
  }
  function seek(s,from,count,power,style,cap=Infinity){
    launch(from,count,power,true,style,cap,s.id);
  }
  function single(p,range,power,bonus=power,style='gold'){
    const q=closest(shootables(),p,range,true);
    if(!q)return;
    chainBeam(p,q.p,style,1.44);flash(q.p,1.72,0xffde53);
    hit(q,heavy(q)?bonus:power);
  }
  function relay(p,c){
    const rest=singleBossArea(shootables());
    let from=p;
    // 每跳搜索上一个落点的邻域，已传导过的目标不回跳。
    for(let i=0;i<c.count&&running();i++){
      const q=closest(rest,from,c.radius);
      if(!q)break;
      rest.splice(rest.indexOf(q),1);
      if(q.p.distanceTo(from)>.12)chainBeam(from,q.p,'bolt',1.26);
      else flash(q.p,1.3,0x83fffa);
      if(hit(q,c.power))gain(c.energy);
      from=q.p;
    }
  }
  function thunder(p,c){
    const q=closest(shootables(),p,16,true);
    if(!q)return;
    const top=q.p.clone();top.y+=8;
    chainBeam(top,q.p,'bolt',1.8);
    const target=key(q);
    hit(q,c.power);
    area(q.p,c.radius,0xffed6a,c.splash,0,other=>key(other)!==target);
  }
  function pierce(main,c){
    const a=pilot(),v=main.p.clone().sub(a);
    if(v.lengthSq()<.001)return;
    v.normalize();
    const end=a.clone().addScaledVector(v,65);
    chainBeam(a,end,'laser',1.34);
    const line=[];
    for(const q of shootables()){
      const offset=q.p.clone().sub(a),along=offset.dot(v);
      if(along<0||along>65)continue;
      if(offset.lengthSq()-along*along<=(q.r+c.width)**2)line.push({q,along});
    }
    line.sort((x,y)=>x.along-y.along);
    let bossHit=false,count=0;
    for(const {q} of line){
      if(count>=c.count||!running())break;
      if(q.type==='boss'){
        if(bossHit)continue;
        bossHit=true;
      }
      if(hit(q,heavy(q)?c.heavy:c.power))count++;
    }
  }
  function onHit(q,power,source){
    // 穿透、溅射、分身、遗物和觉醒本身均不得复制主弹。一次散射只消费一次。
    if(source!=='gun'||!running()||!(power>0)||!q?.p)return;
    const a=R.awake54,shot=active('shoal_burst'),ambush=a.ambush;
    if(a.gunStamp===G.shots||shot?.id!=='pierce54'&&!ambush)return;
    a.gunStamp=G.shots;
    if(shot?.id==='pierce54'&&ready(shot,true))pierce(q,shot.params);
    if(ambush&&sim<ambush.end&&running()&&legendKit56.claimProc57()){
      if(alive(q)){
        chainBeam(ambush.from,q.p,'ice',1.27);
        hit(q,ambush.power);
      }else seek(ambush.card,ambush.from,1,ambush.power,'ice');
      if(!--ambush.left)a.ambush=null;
    }
  }
  function restoreShield(energy,name){
    if(G.shield){gain(energy);pop(name+' · 充能 +'+energy,'#9affed',.4);return}
    G.shield=1;R.shieldTime=0;
    pop(name+' · 护盾就绪','#8ef6ff',.4);sound('loot');
  }
  function duplicate(s,side){
    const c=s.params,o=grab('ghost'),x=G.x+side*1.18;
    o.position.set(x,G.air,-1.41);
    R.phantoms.push({o,x,rider:false,awake54:s.id,count:c.count||1,power:c.power,
      remaining:c.volleys,until:sim+c.duration});
  }
  function guard(kind){
    if(!running())return;
    if(!(kind!=='hit'&&active('mirror'))&&!(kind!=='perfect'&&active('pearl')))return;
    // 伤害回调可能来自碰撞遍历。等到本帧结算后再反击，避免嵌套写入碰撞数组。
    if(kind==='shield'||!R.awake54.guard)R.awake54.guard=kind;
  }
  function react(kind){
    const pearl=active('pearl'),mirror=active('mirror');
    if(kind!=='perfect'&&pearl&&ready(pearl)){
      const c=pearl.params;
      if(pearl.id==='bulwark54')R.awake54.shieldAt=sim+c.delay;
      else{
        seek(pearl,pilot(),c.count,c.power,'gold');
        area(pilot(),c.radius,0xffd676,c.bolt,0,bolt);
      }
    }
    if(kind==='hit'||!mirror||!ready(mirror))return;
    const c=mirror.params;
    if(mirror.id==='stasis54')area(pilot(),c.radius,0x70f8ff,c.power,c.freeze);
    else{duplicate(mirror,-1);duplicate(mirror,1)}
  }

  // 僚机只建一次，共用材质和几何体。移动整个编队，避免每帧生成临时对象。
  function formation(show){
    if(!show){if(escorts)escorts.visible=false;return}
    if(!escorts){
      escorts=group(actors);
      for(const side of [-1,1]){
        const g=group(escorts,side*1.86,0,0);
        egg(g,0xffb521,0,0,0,.18,.13,.29,12);
        egg(g,0xffed77,0,.1,-.13,.14,.14,.14,12);
        box(g,0xff6d32,0,.06,-.28,.19,.066,.12);
        box(g,0x0d607b,0,.124,-.23,.24,.067,.059);
        for(const i of [-1,1]){
          box(g,0x29c1e2,.232*i,0,.018,.29,.05,.18).rotation.z=i*.17;
          box(g,flat(0xa6ffff),i*.27,.015,.133,.085,.065,.078);
        }
        g.rotation.z=-side*.095;
      }
      batch(escorts);
    }
    escorts.visible=true;
    escorts.position.set(G.x,G.air+2.12+(reduced?0:.064*sin(sim*5)),-3.48);
  }
  function event(pair,p){
    const s=active(pair);
    if(!s||!running())return;
    if(s.style==='漩涡聚怪'&&p)legendKit56.collapse(p);
    const a=R.awake54,c=s.params;
    switch(s.id){
      case 'tsunami54':seek(s,pilot(),c.count,c.power,'ocean',c.cap);break;
      case 'conduit54':relay(p,c);break;
      case 'magnet54':area(p,c.radius,0x37efff,q=>bolt(q)?c.bolt:c.power);break;
      case 'zeus54':thunder(p,c);break;
      case 'glacier54':area(p,c.radius,0xa3fbff,c.power,c.freeze);break;
      case 'floe54':
        G.nitro=Math.min(G.maxNitro,G.nitro+c.nitro);
        if(++a.frostCount%c.every===0)restoreShield(c.energy,s.name);
        break;
      case 'collapse54':area(p,c.radius,0xce78ff,c.power);break;
      case 'tundra54':case 'pulsar54':case 'fissure54':case 'shoal54':
        // 按战斗时间驱动分段攻击。暂停和三选一期间不排入后台定时器。
        if(a.waves.length<8)a.waves.push({card:s,p:p?.clone(),at:sim,i:0,travel});
        break;
      case 'hammer54':single(pilot(),c.range,c.power);break;
      case 'meteor54':seek(s,new V(G.x,6,-2),c.count,c.power,'gold',c.cap);break;
      case 'seismic54':area(pilot(),c.radius,0xffad64,c.power,c.freeze);break;
      case 'carrier54':
        formation(true);
        for(const side of [-1,1]){
          const from=escorts.position.clone();from.x+=side*1.86;
          seek(s,from,1,c.power,'ocean');
        }
        break;
      case 'sniper54':single(petGun(),c.range,c.power,c.heavy,'laser');break;
      case 'escort54':G.nitro=Math.min(G.maxNitro,G.nitro+c.nitro);break;
      case 'twins54':duplicate(s,G.dodgeDir||1);break;
      case 'ambush54':
        a.ambush={card:s,from:pilot(),left:c.count,end:sim+c.duration,power:R.perfect?c.heavy:c.power};
        break;
    }
  }
  function pulse(w){
    const s=w.card,c=s.params,i=w.i++;
    w.at+=c.period;
    if(w.p&&G.stage!==3){
      w.p.z=Math.min(-1.92,w.p.z+travel-w.travel);
      w.travel=travel;
    }
    switch(s.id){
      case 'tundra54':
        area(w.p,c.radius,0x80f8ff,c.power,c.freeze);
        return w.i<c.count;
      case 'pulsar54':
        area(w.p,c.radii[i],0xe276ff,c.power);
        return w.i<c.radii.length;
      case 'fissure54':{
        const d=c.steps[i];
        area(new V(G.x+deltaX(d),levelY(d)+.8,-d),c.radius,0xff7335,c.power);
        return w.i<c.steps.length;
      }
      case 'shoal54':
        seek(s,petGun(),c.count,c.power,'gold');
        return w.i<c.waves;
    }
    return false;
  }
  function intercept(s,dt){
    const a=R.awake54,c=s.params;
    if(a.next[s.id]>sim||(a.probe-=dt)>0)return;
    a.probe=.12;
    // 不为待机巡逻创建全场目标列表，只在有可击破弹体时锁定最先抵达的一枚。
    let incoming=null,soonest=Infinity;
    for(const h of hazards){
      if(!h.live||h.passed||!(h.hp>0)||!(h.d>0)||h.d>c.range||!(h.bolt53||h.kind==='ball'))continue;
      const eta=h.duration>0?Math.max(0,h.duration-h.age):h.d/Math.max(1,G.v+(h.dv||0));
      if(eta<soonest){incoming=h;soonest=eta}
    }
    if(!incoming)return;
    const q=shootables().find(q=>q.ref===incoming);
    if(!q||!ready(s))return;
    chainBeam(petGun(),q.p,'ice',1.44);flash(q.p,1.34,0x93ffec);hit(q,c.power);
  }
  function tick(dt){
    if(!running())return;
    const a=R.awake54;
    if(a.guard){const kind=a.guard;a.guard='';react(kind)}
    if(a.shieldAt&&sim>=a.shieldAt){
      const pearl=active('pearl');a.shieldAt=0;
      if(pearl?.id==='bulwark54')restoreShield(pearl.params.energy,pearl.name);
    }
    if(a.ambush&&sim>=a.ambush.end)a.ambush=null;
    formation(active('wing')?.id==='carrier54'&&(wingBuff()||G.flying));
    const fleet=active('fleet');
    if(fleet?.id==='escort54')intercept(fleet,dt);
    for(let i=a.waves.length-1;i>=0&&running();i--){
      const w=a.waves[i];
      if(sim>=w.at&&!pulse(w))a.waves.splice(i,1);
    }
  }
  return {cfg,paths,active,candidates,names,progress,summary,tip,relicStyles,focus,offer,select,clearScene,guard,onHit,event,tick};
})();

function awakenHit54(q,power,source){awakeKit54.onHit(q,power,source)}
function awakeSummary54(){return styles59.summary()+awakeKit54.summary()}
function awakened54(){return awakeKit54.names()}
function awakeTick54(dt){styles59.flush();awakeKit54.tick(dt)}
function awakeGuard54(kind){
  if(kind==='shield')legendKit56.shield();
  awakeKit54.guard(kind);
}
