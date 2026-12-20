// 深潮契约只保留本局的专精、共鸣、传奇和冷却。装备、真实遗物等级与武器核心由原系统持有。
const legendKit56=(()=>{
  const cfg=CONFIG.power.legend,forms=CONFIG.power.forms,overdrive=CONFIG.power.overdrive;
  const specIds=Object.keys(cfg.specs),boonIds=Object.keys(cfg.boons);
  const relicIds=Object.keys(cfg.resonances),styles=Object.entries(CONFIG.awaken.styles);
  const maxRank=cfg.costs.length+1;
  const enabled=()=>endless&&!weekly56&&(!practice56||isDrill58());
  const running=()=>enabled()&&G.state==='race'&&G.hp>0;
  const full=()=>enabled()&&(G.level>=CONFIG.power.weapons.length||
    s.specs.length>0&&(isRush58()||isDrill58()));
  const capacity=()=>Math.min(cfg.slots,Math.max(Math.floor(G.voyages/cfg.period),isDrill58()?s.drillSlots58:0));
  const dual=()=>G.voyages>=forms[9].bosses||isDrill58()&&s.specs.length===2;
  const fresh=()=>({specs:[],active:0,plan:'',reselectAt:0,refit57:0,boons:[],award:0,slots:[],off:[],until:{},procs57:[],drillSlots58:0});
  let s=fresh(),mark=null,burn=null,shieldPulse=false,probe=0,dock=null,reticle=null;
  let weakTarget58=null,circuitTarget58=null,breakTarget58=null;
  let glideStamp58=-1,glideExtra58=0,seenKills58=0;
  // power.js 在本模块前声明伤害来源。各次级来源独立统计，不回调主弹命中效果。
  for(const id of ['reflect58','dual58','execute58','circuit58'])sourceNames54[id]=cfg.boons[id].name;
  sourceNames54.stormRider58=CONFIG.power.mods58.storm.name;
  const current=()=>full()?s.specs[s.active]:null;
  const rank=()=>current()?.level||0;
  const selected=id=>current()?.id===id;
  const finalOf57=slot=>slot?.level===maxRank&&slot.branch57?
    cfg.finals57[slot.id].find(v=>v.id===slot.branch57):null;
  const branch57=()=>finalOf57(current())?.id||'';
  const nextRefit57=()=>Math.max(cfg.refitFrom57,cfg.period*(Math.floor(G.voyages/cfg.period)+1));
  // 一个附加技能释放只记一次，范围命中、后续跳伤和实际伤害统计均不走这个入口。
  // 使用与伤害窗口相同的实战秒数。暂停、换岛、换专精和读档都不能刷新额度。
  // 预约只在主弹同步结算期间持有。飞行中的鱼雷、空枪和失效目标均不占用下一帧额度。
  let reservedShot59=null;
  function canProc57(){
    if(!endless)return true;
    if(G.state!=='race'||G.hp<=0)return false;
    const times=s.procs57;
    while(times.length&&G.elapsed-times[0]>=1)times.shift();
    return times.length+Number(!!reservedShot59)<Math.min(8,cfg.procLimit57);
  }
  function claimProc57(){
    if(!endless)return true;
    if(!canProc57())return false;
    s.procs57.push(G.elapsed);
    return true;
  }
  function reserveProc59(shot){
    if(!shot||reservedShot59||!canProc57())return false;
    reservedShot59=shot;
    return true;
  }
  function settleProc59(shot,spent){
    if(!shot||reservedShot59!==shot)return;
    reservedShot59=null;
    if(spent&&endless)s.procs57.push(G.elapsed);
  }
  const hasBoon58=id=>enabled()&&(s.boons.includes(id)||trialBoon59(id));
  const bonus=id=>hasBoon58(id)?(cfg.boons[id].value??1):1;
  const remaining=key=>Math.max(0,(s.until[key]||0)-sim);
  const arm=(key,time)=>{s.until[key]=sim+time};
  const shortName=()=>current()?cfg.specs[current().id].short:'';
  const cooldownKeys=[...relicIds,'mark','swap','storm','volley','focus','pursuit','stormRider58',
    ...boonIds.filter(id=>cfg.boons[id].cd)];
  function clearCombat(){
    reservedShot59=null;
    mark=null;burn=null;shieldPulse=false;probe=0;
    weakTarget58=circuitTarget58=breakTarget58=null;
    if(reticle)reticle.hidden=true;
  }
  function reset(){
    clearCombat();s=fresh();glideStamp58=-1;glideExtra58=0;seenKills58=G.defeated||0;
    if(dock)dock.hidden=true;
  }
  function seed58(index){
    if(!isRush58()||!Number.isInteger(index)||index<0||index>=specIds.length||s.specs.length)return false;
    // 速战的起始炮级由赛程决定。专精只给一级，绝不抬高武器、核心或通关圈数。
    s.specs.push({id:specIds[index],level:1,branch57:''});
    s.active=0;s.plan='forge';s.reselectAt=nextRefit57();
    return true;
  }
  function dump(){
    const left={};
    for(const key of cooldownKeys)if(remaining(key))left[key]=remaining(key);
    return {specs:s.specs.map(v=>({...v})),active:s.active,plan:s.plan,reselectAt:s.reselectAt,
      refit57:s.refit57,procs57:s.procs57.map(t=>G.elapsed-t).filter(age=>age>=0&&age<1),
      award:s.award,boons:s.boons.slice(),slots:s.slots.slice(),off:s.off.slice(),left};
  }
  function restore(data){
    reset();
    if(!enabled()||!data||typeof data!=='object')return;
    const number=(v,max)=>Number.isFinite(v)?clamp(Math.floor(v),0,max):0;
    const unique=(arr,ids)=>[...new Set(Array.isArray(arr)?arr.filter(id=>ids.includes(id)):[])];
    const drill=isDrill58();
    if((full()||drill||isRush58())&&Array.isArray(data.specs)){
      for(const item of data.specs){
        if(!specIds.includes(item?.id)||s.specs.some(o=>o.id===item.id))continue;
        const slot={id:item.id,level:Math.max(1,number(item.level,maxRank)),branch57:item.branch57};
        slot.branch57=finalOf57(slot)?.id||'';
        s.specs.push(slot);
        if(s.specs.length===(dual()||drill?2:1))break;
      }
      s.active=number(data.active,Math.max(0,s.specs.length-1));
      if(s.specs.length){
        s.plan=['forge','drive'].includes(data.plan)?data.plan:'';
        s.reselectAt=number(data.reselectAt,G.voyages+cfg.period)||G.voyages+cfg.period;
      }
    }
    s.refit57=number(data.refit57,G.voyages);
    if(!drill&&Array.isArray(data.procs57))s.procs57=data.procs57.slice(-8)
      .filter(age=>Number.isFinite(age)&&age>=0&&age<1).map(age=>G.elapsed-age).sort((a,b)=>a-b);
    const awards=Math.max(0,Math.floor((G.voyages-forms[9].bosses)/cfg.period));
    s.award=drill?Math.max(number(data.award,1e6),unique(data.boons,boonIds).length):number(data.award,awards);
    s.boons=unique(data.boons,boonIds).slice(0,Math.min(cfg.slots,s.award));
    if(drill)s.drillSlots58=unique(data.slots,relicIds).length;
    s.slots=unique(data.slots,relicIds).slice(0,capacity());
    s.off=unique(data.off,relicIds).filter(id=>!s.slots.includes(id));
    for(const key of cooldownKeys){
      const value=data.left?.[key];
      if(!drill&&Number.isFinite(value)&&value>0)arm(key,Math.min(value,30));
    }
    sync(false);
  }
  function eligible(id){
    if(!enabled()||!capacity()||G.runRelics?.[id]!==3)return false;
    return R.evolved.some(pair=>{
      const card=awakeKit54.active(pair);
      return card&&CONFIG.awaken.styles[card.style].relic===id;
    });
  }
  const resonant=id=>s.slots.includes(id)&&eligible(id);
  function sync(fill=true){
    // 仅在获得奖励或切换觉醒路径时自动填槽，读档与暂停页保留玩家腾出的空位。
    s.slots=s.slots.filter(eligible).slice(0,capacity());
    if(!enabled())return;
    if(fill)for(const id of relicIds){
      if(s.slots.length>=capacity())break;
      if(!s.slots.includes(id)&&!s.off.includes(id)&&eligible(id))s.slots.push(id);
    }
    if(!resonant('blast'))burn=null;
    if(!resonant('whale'))shieldPulse=false;
    if(!resonant('totem')&&R.seekers.length)R.seekers=R.seekers.filter(b=>b.awake54!=='glide56');
  }
  function resonanceText(id){
    if(resonant(id))return '共鸣Ⅳ · '+cfg.resonances[id].name;
    return eligible(id)?'共鸣可装':'';
  }
  const cost=()=>s.plan==='forge'&&current()?cfg.costs[rank()-1]:0;
  const coreLabel=()=>!full()?'超载':!current()||!s.plan?'预存':cost()?'专精':'超载';
  function bank(){
    if(!full()||G.level<CONFIG.power.weapons.length)return false;
    if(!current()||!s.plan)return true;
    if(!cost())return false;
    const before=rank();
    while(cost()&&G.cores>=cost()){
      G.cores-=cost();current().level++;
    }
    if(rank()>before){
      pop(shortName()+'专精 Lv.'+rank()+(rank()===maxRank?' · 暂停选终极分支':''),'#ffe579',.41);
      sound('gold');
    }
    return !!cost();
  }
  function setSpec(id,replace=false){
    if(!full()||!specIds.includes(id)||s.specs.some(o=>o.id===id))return;
    if(replace){
      if(!current()||G.voyages<s.reselectAt)return;
      current().id=id;current().branch57='';
      s.reselectAt=nextRefit57();
      if(G.voyages>=cfg.refitFrom57&&G.voyages%cfg.period===0)s.refit57=G.voyages;
    }else if(s.specs.length<(dual()?2:1)){
      if(!s.specs.length)s.reselectAt=nextRefit57();
      s.specs.push({id,level:1,branch57:''});
    }
  }
  function setFinal57(slot,id){
    if(!slot||slot.level!==maxRank||slot.branch57||!cfg.finals57[slot.id].some(v=>v.id===id))return;
    slot.branch57=id;
  }
  function setPlan(plan){
    if(!current())return;
    s.plan=plan;
    if(plan==='forge')bank();
  }
  function specCard(id,next){
    const v=cfg.specs[id];
    return {name:v.name,icon:v.icon,tag:'十级专精',tint:v.color,shade:'#12365b',desc:v.desc,action:'装备专精',next};
  }
  function offerFinal57(slot,next){
    const rule=cfg.specs[slot.id];
    expeditionPanel53(rule.name+' · 终极分支',(slot===current()?'当前':'备用')+'专精已达 Lv.5 · 两项选一，重配时可改选',
      cfg.finals57[slot.id].map(v=>({name:v.name,desc:v.desc,tag:'终极 · '+rule.short,
        icon:rule.icon,tint:rule.color,shade:'#12365b',action:'装备分支',next:()=>{
          setFinal57(slot,v.id);beforeGate(next);
        }})));
  }
  function offerRefit57(next){
    // 同一主线里程碑只发一次。换槽不改变另一槽、在途特效、核心或冷却。
    function finish(slot,id){
      if(slot){
        slot.id=id;slot.branch57='';
        s.reselectAt=nextRefit57();
      }else s.reselectAt=G.voyages;
      s.refit57=G.voyages;
      beforeGate(next);
    }
    const keep={name:'沿用配置',icon:'arrow-fat-right',tag:'稍后调整',
      desc:'保留现有专精和分支。本次重配可留到暂停页使用，次数不累积。',action:'继续',next:()=>finish()};
    function choose(slot){
      const cards=specIds.filter(id=>!s.specs.some(v=>v.id===id)).map(id=>({
        ...specCard(id,()=>finish(slot,id)),action:'换为'+cfg.specs[id].short+' Lv.'+slot.level
      }));
      if(finalOf57(slot))cards.push({name:'改选终极分支',icon:cfg.specs[slot.id].icon,tag:'保留专精',
        desc:cfg.specs[slot.id].name+' · 当前为「'+finalOf57(slot).name+'」。',action:'重新二选一',next:()=>finish(slot,slot.id)});
      cards.push(s.specs.length===1?keep:{...keep,name:'重新选槽',desc:'返回选择当前或备用专精。',action:'返回',next:show});
      expeditionPanel53('重配 · '+cfg.specs[slot.id].name,'第 '+G.voyages+' 圈 · 保留 Lv.'+slot.level+'、剩余核心与冷却',cards,true);
    }
    function show(){
      if(s.specs.length===1){choose(current());return}
      const cards=s.specs.map(slot=>({...specCard(slot.id,()=>choose(slot)),
        tag:(slot===current()?'当前':'备用')+' · Lv.'+slot.level,action:'重配此槽',
        desc:finalOf57(slot)?.name||cfg.specs[slot.id].desc}));
      expeditionPanel53('第 '+G.voyages+' 圈 · 专精重配','任选一个槽更换专精或终极分支，保留等级。',[...cards,keep]);
    }
    show();
  }
  function beforeGate(next){
    if(!enabled()){next();return}
    sync();clearCombat();
    if(full()&&s.specs.length<(dual()?2:1)){
      const second=!!s.specs.length;
      const cards=specIds.filter(id=>!s.specs.some(o=>o.id===id)).map(id=>specCard(id,()=>{
        setSpec(id);beforeGate(next);
      }));
      expeditionPanel53(second?'永恒海神 · 备用专精':'终极潮汐炮 · 选择专精',
        second?'用切换按钮或 B 键切换专精，两者独立升级。':'Lv.5 开启终极分支。第 24 圈起每 8 圈可重配一次，保留等级。',cards);
      return;
    }
    if(current()&&!s.plan){
      const choose=plan=>()=>{setPlan(plan);beforeGate(next)};
      expeditionPanel53('后续核心怎么用？','已存 '+G.cores+' 枚 · 可在暂停页随时更改',[
        {name:'锻造专精',tag:'长期成长',icon:'anchor',desc:'依次消耗 '+cfg.costs.join('、')+' 枚核心强化当前专精。升满后自动超载。',action:'优先升级',next:choose('forge')},
        {name:'保持超载',tag:'即时火力',icon:'lightning',desc:'沿用每 '+overdrive.cores+' 枚核心换 '+overdrive.seconds+' 秒双倍伤害。已有超载结束后再消耗。',action:'优先双倍',next:choose('drive')}
      ]);
      return;
    }
    if(current()&&!G.lastWin?.secret&&G.voyages>=cfg.refitFrom57&&
       G.voyages%cfg.period===0&&s.refit57<G.voyages){offerRefit57(next);return}
    const pending=s.specs.find(slot=>slot.level===maxRank&&!finalOf57(slot));
    if(pending){offerFinal57(pending,next);return}
    const round=Math.floor((G.voyages-forms[9].bosses)/cfg.period);
    if(round>s.award&&G.voyages%cfg.period===0){offerBoons(round,next);return}
    next();
  }
  function offerBoons(round,next){
    // 用独立的圈数派生序列，重开替换页、读档或进入隐藏航线均不会重抽候选。
    const pool=boonIds.filter(id=>!s.boons.includes(id)),options=[];
    for(let i=0;i<3;i++)options.push(pool.splice(stream53(G.tourSeed+round,560+i)%pool.length,1)[0]);
    function take(id,index){
      if(index>=0)s.boons[index]=id;
      s.award=round;next();
    }
    const card=(id,action,fn)=>({...cfg.boons[id],tag:'传奇强化',shade:'#402574',tint:'#ffe28b',action,next:fn});
    function select(id){
      if(s.boons.length<cfg.slots){take(id,s.boons.length);return}
      const slots=s.boons.map((old,i)=>card(old,'替换此项',()=>take(id,i)));
      slots.push({name:'再看三选一',icon:'arrow-counter-clockwise',tag:'暂不替换',desc:'返回原来的三项候选。',action:'返回',next:show});
      expeditionPanel53('装入「'+cfg.boons[id].name+'」','三个传奇槽已满，选择一项换下。',slots,true);
    }
    function show(){
      const cards=options.map(id=>card(id,s.boons.length<cfg.slots?'装备':'选择替换',()=>select(id)));
      if(s.boons.length===cfg.slots)cards.push({name:'保持当前搭配',tag:'不替换',icon:'shield',
        desc:s.boons.map(id=>cfg.boons[id].name).join(' · '),action:'继续航行',next:()=>take('',-1)});
      expeditionPanel53('传奇强化 · 三选一','第 '+G.voyages+' 圈 · 已使用 '+s.boons.length+' / '+cfg.slots+' 槽',cards,s.boons.length===cfg.slots);
    }
    show();
  }

  // 基础倍率、间隔和范围与暂停页共用，目标相关倍率仅由 damage 在命中时结算。
  function output(source,charged){
    if(!enabled())return 1;
    const gun=source==='gun'||source==='riderCopy';
    let factor=gun?bonus('tide'):1;
    if(source==='gun'&&(G.air>.18||G.gliding||G.flying))factor*=bonus('sky57');
    if(charged||source==='tide54')factor*=bonus('rift');
    if(source==='gun'&&remaining('pursuit')&&resonant('edge'))factor*=cfg.resonances.edge.factor;
    const item=current();
    if(!item)return factor;
    const rule=cfg.specs[item.id];
    if(item.id==='siege'&&(gun||source==='blast'||source==='tide54')){
      factor*=rule.damage+(item.level-1)*rule.growth;
      const fin=finalOf57(item);
      if(fin){
        if(gun&&charged)factor*=fin.charge||1;
        if(source==='blast')factor*=fin.splash||1;
        if(source==='tide54')factor*=fin.tide||1;
      }
    }
    if(item.id==='volley'&&gun)factor*=rule.damage;
    if(item.id==='prism'&&source==='blast')factor*=rule.splash;
    return factor;
  }
  function interval(){
    if(!enabled())return 1;
    let t=1/bonus('drive');
    if(selected('siege'))t*=cfg.specs.siege.interval;
    if(selected('volley'))t/=cfg.specs.volley.rate+(rank()-1)*cfg.specs.volley.growth;
    return t;
  }
  const radius=()=>selected('siege')?cfg.specs.siege.radius*(finalOf57(current())?.radius||1):1;
  const marked=q=>!!mark&&mark.end>sim&&foeID(q)===mark.key;
  const piercing=(q,source)=>source==='execute58'||marked(q)||selected('prism')&&(source==='gun'||source==='riderCopy');
  function targetScale(q,source,weak){
    if(source==='gun')weakTarget58=weak?q:null;
    const direct=source==='gun'||source==='riderCopy'||source==='aurora54'||source==='rail54';
    let factor=marked(q)?forms[7].multiplier*(direct?bonus('lock57'):1):1;
    if(selected('prism')&&direct&&(weak||armoured54(q))){
      const fin=finalOf57(current());
      factor*=cfg.specs.prism.damage+(rank()-1)*cfg.specs.prism.growth;
      factor*=(weak?fin?.weak:fin?.plate)||1;
    }
    return factor;
  }
  function counter(q,source){
    if(source==='gun'&&ready('fang')&&B.titan?.counterTarget55(q)===true&&claimProc57()){
      use('fang');arm('focus',cfg.resonances.fang.duration);
      pop('共鸣 · 精准打断','#ffe476',.37);
    }
  }
  function breakScale(){
    if(!enabled())return 1;
    const scale=bonus('ring')*(selected('prism')?cfg.specs.prism.counter:1)*
      (finalOf57(current())?.counter||1)*(remaining('focus')&&resonant('fang')?cfg.resonances.fang.factor:1);
    return Math.min(1.6,scale);
  }
  const ready=id=>resonant(id)&&!remaining(id);
  const use=id=>arm(id,cfg.resonances[id].cd*bonus('chorus'));
  const enemy=q=>q.type==='boss'||!!(q.ref?.monsterId&&!q.ref.passed&&!q.ref.lead);
  const projectile=q=>q.ref?.bolt53||q.ref?.kind==='ball';
  const order=q=>marked(q)?0:q.type==='boss'&&B.titan?.counterTarget55(q)?1:
    q.ref?.elite?2:q.type==='boss'?3:4;
  function targetsAt(center,range,count,includeShots=false){
    const choices=shootables().filter(q=>(enemy(q)||includeShots&&projectile(q))&&q.p.z<0&&q.p.distanceTo(center)<range+q.r);
    choices.sort((a,b)=>order(a)-order(b)||a.p.distanceToSquared(center)-b.p.distanceToSquared(center));
    return picked54(choices,count);
  }
  function strike(q,power,source='resonance56',style){
    if(!running()||!alive(q)||source==='resonance56'&&!allowEvolvedHit(q))return false;
    return damage(q,power,source,style?{style}:null);
  }
  function bolt(q,power,source){
    const high=q.p.clone();high.y+=7;high.z-=.7;
    chainBeam(high,q.p,'bolt',1.86);
    if(!reduced&&!lowGraphics)burst(q.p.x,q.p.y,q.p.z,1.3,0xb8baff);
    strike(q,power,source,'bolt');
  }
  function shock(id,p,color,style){
    const c=cfg.resonances[id];
    use(id);
    burst(p.x,p.y,p.z,c.radius,color);
    for(const q of targetsAt(p,c.radius,8,id==='whale')){
      const center=id==='worm'&&q.p.distanceTo(p)<c.radius*.5;
      strike(q,c.power*(center?2:1),'resonance56',style);
    }
  }
  function collapse(p){
    if(running()&&ready('worm'))shock('worm',p,0xdb84ff,'vortex');
  }
  function shield(){
    if(running()&&ready('whale'))shieldPulse=true;
  }
  // 传奇技能先锁定目标，再消耗冷却和主弹触发额度。每次释放只取首领的一个部件。
  const ready58=id=>hasBoon58(id)&&!remaining(id);
  const identity58=q=>q.type==='boss'?B:q.ref;
  function trigger58(id,fromGun=false){
    if(!running()||!ready58(id)||fromGun&&!claimProc57())return false;
    arm(id,cfg.boons[id].cd);
    return true;
  }
  function will58(fromGun){
    if(G.hp!==1||G.maxHp<=1||!trigger58('will58',fromGun))return;
    const c=cfg.boons.will58;
    if(healRider(c.heal,c.name))sound('loot');
  }
  function stormRider58(){
    if(!mod58('storm')||remaining('stormRider58'))return;
    const c=CONFIG.power.mods58.storm,list=targetsAt(pilot(),c.radius,c.targets);
    if(!list.length)return;
    arm('stormRider58',c.cd);
    for(const q of list)if(running()&&alive(q))bolt(q,c.power,'stormRider58');
  }
  function reflect58(){
    if(!ready58('reflect58'))return;
    const c=cfg.boons.reflect58;
    let incoming=null,left=Infinity;
    for(const h of hazards){
      if(!h.live||h.passed||!h.bolt53&&h.kind!=='ball'||h.hp<=0||h.d<=0||h.d>c.radius)continue;
      const eta=h.duration>0?h.duration-h.age:h.d/Math.max(1,G.v+(h.dv||0));
      if(eta>=0&&eta<left){incoming=h;left=eta}
    }
    if(!incoming)return;
    const list=shootables(),shot=list.find(q=>q.ref===incoming&&alive(q));
    if(!shot)return;
    const owner=incoming.shooter&&list.find(q=>q.ref===incoming.shooter&&enemy(q)&&alive(q));
    const back=owner||targetsAt(shot.p,48,1)[0];
    if(!back||!trigger58('reflect58'))return;
    chainBeam(pilot(),shot.p,'ice',1.28);
    strike(shot,Math.max(1,incoming.hp),'reflect58','ice');
    if(incoming.live||!running()||!alive(back))return;
    chainBeam(shot.p,back.p,'gold',1.61);
    strike(back,c.power,'reflect58','gold');
  }
  function dualBurst58(){
    if(!ready58('dual58'))return;
    const c=cfg.boons.dual58,center=pilot();
    const lit=q=>{
      const key=foeID(q);
      return q.ref?.ice>0||q.type==='boss'&&B.ice>0||chilled(key)||
        burn?.key===key||G.burns53?.get(key)?.end>sim;
    };
    const targets=shootables().filter(q=>enemy(q)&&alive(q)&&q.p.z<0&&q.p.distanceTo(center)<=c.radius+q.r)
      .map(q=>({q,primed:lit(q)})).sort((a,b)=>Number(b.primed)-Number(a.primed)||order(a.q)-order(b.q));
    const list=picked54(targets.map(v=>v.q),c.targets);
    if(!list.length||!trigger58('dual58'))return;
    for(const q of list){
      if(!running()||!alive(q))continue;
      const primed=lit(q);
      if(q.type==='boss')B.ice=Math.max(B.ice||0,freezeTime58(Math.min(.65,c.freeze)));
      else q.ref.ice=Math.max(q.ref.ice||0,freezeTime58(c.freeze));
      chainBeam(center,q.p,primed?'gold':'ice',1.38);
      if(!reduced&&!lowGraphics)burst(q.p.x,q.p.y,q.p.z,1.64,primed?0xff9539:0x7feaff);
      strike(q,primed?c.power:c.base,'dual58',primed?'gold':'ice');
    }
  }
  function follow58(main){
    // 武器统一回调也接收连锁和溅射，只认同一次主弹实际击穿的部位。
    if(!main?.p||breakTarget58!==main||!running()||!ready58('execute58')||!canProc57())return;
    breakTarget58=null;
    const c=cfg.boons.execute58,origin=pilot(),dir=main.p.clone().sub(origin);
    if(dir.lengthSq()<.001)return;
    dir.normalize();
    const line=[];
    for(const q of shootables()){
      if(!enemy(q)||!alive(q))continue;
      const offset=q.p.clone().sub(origin),along=offset.dot(dir);
      if(along>0&&along<=c.range&&offset.lengthSq()-along*along<=(q.r+c.width)**2)line.push({q,along});
    }
    const victims=picked54(line.sort((a,b)=>a.along-b.along).map(v=>v.q),c.targets);
    if(!victims.length||!trigger58('execute58',true))return;
    chainBeam(origin,origin.clone().addScaledVector(dir,c.range),'laser',2.2);
    for(const q of victims)strike(q,c.power,'execute58','laser');
  }
  function circuit58(main){
    if(!hasBoon58('circuit58'))return;
    const c=cfg.boons.circuit58,key=identity58(main),gen=key.generation,old=circuitTarget58;
    circuitTarget58={key,gen,at:sim};
    if(!old||old.key===key&&old.gen===gen||sim-old.at>c.window||remaining('circuit58')||!canProc57())return;
    const choices=shootables().filter(q=>alive(q)&&enemy(q)&&identity58(q)!==key&&
      q.p.distanceTo(main.p)<=c.radius+q.r);
    choices.sort((a,b)=>a.p.distanceToSquared(main.p)-b.p.distanceToSquared(main.p));
    const list=picked54(choices,c.targets);
    if(!list.length||!trigger58('circuit58',true))return;
    let from=main.p;
    for(const q of list){
      if(!running()||!alive(q))continue;
      chainBeam(from,q.p,'bolt',1.45);strike(q,c.power,'circuit58','bolt');from=q.p;
    }
  }
  function glide58(){
    // 同一击杀可能同时到达即时回调和战斗帧末尾。按真实怪物击杀数去重。
    if(seenKills58===G.defeated)return;
    seenKills58=G.defeated;
    if(!running()||!G.gliding||G.flying||G.glideLeft<=0||!ready58('air58'))return;
    if(glideStamp58!==G.jumpStart55){glideStamp58=G.jumpStart55;glideExtra58=0}
    const c=cfg.boons.air58,extra=Math.min(c.seconds,c.limit-glideExtra58);
    if(extra<.001||!trigger58('air58'))return;
    G.glideLeft+=extra;glideExtra58+=extra;
    // 仅放缓下落，避免刚续上滑翔就着地，也不提供额外起跳。
    G.vy=Math.max(G.vy,-.45);
    pop('空中霸主 · 滑翔 +'+extra.toFixed(2)+' 秒','#8df9ff',.38);
  }
  function perfect(){
    if(!running())return;
    will58(false);stormRider58();
    if(!running())return;
    if(ready('edge')){
      use('edge');arm('pursuit',cfg.resonances.edge.duration);
      pop('追风强袭 · 主弹 +60%','#91feff',.37);
    }
    const c=forms[8];
    if(G.voyages<c.bosses||remaining('storm'))return;
    const list=targetsAt(pilot(),c.radius,c.targets);
    if(!list.length)return;
    arm('storm',c.cooldown*bonus('tempest'));
    for(const q of list)bolt(q,c.power,'storm56');
  }
  function onHit(q){
    // 只接收已实际扣血的主弹。所有派生伤害使用单独来源，不能再进入这个分支。
    breakTarget58=null;
    if(!running()||!enemy(q)||!canProc57())return;
    if(q.part?.key!=='decoy'&&(q.part?.life<=0||q.ref?.plateFloor===1))breakTarget58=q;
    if(weakTarget58===q)will58(true);
    circuit58(q);
    if(!running()||!canProc57())return;
    if(ready('permafrost')&&(q.ref?.ice>0||chilled(foeID(q))||q.type==='boss'&&B.ice>0)&&claimProc57()){
      shock('permafrost',q.p,0x99ffff,'ice');
    }
    if(ready('thunder')&&canProc57()){
      const first=targetsAt(q.p,16,1)[0];
      if(first&&claimProc57()){use('thunder');bolt(first,cfg.resonances.thunder.power,'resonance56')}
    }
    if(ready('blast')&&alive(q)&&claimProc57()){
      use('blast');
      const c=cfg.resonances.blast;
      burn={key:foeID(q),at:sim+c.period,left:c.count};
    }
  }
  function volley(){
    if(!running())return;
    const storm=selected('volley')&&!remaining('volley'),extra=ready('chip');
    if((!storm&&!extra)||!canProc57())return;
    const center=pilot(),c=cfg.specs.volley,r=cfg.resonances.chip;
    const fin=storm?finalOf57(current()):null;
    const count=fin?.targets||c.targets;
    const list=targetsAt(center,55,Math.max(count,r.targets));
    if(!list.length)return;
    if(storm&&claimProc57()){
      arm('volley',(fin?.cooldown||c.cooldown)*bonus('tempest'));
      const arcs=fin?.id==='net'?Math.min(count,list.length):count;
      for(let i=0;i<arcs;i++){
        const q=fin?.id==='fork'?list[0]:list[i%list.length];if(!alive(q))continue;
        const from=center.clone();from.x+=i%2 ? .73 : -.73;from.z-=1.2;
        chainBeam(from,q.p,'bolt',1.12);strike(q,c.power*(fin?.power||1),'spec56','bolt');
      }
    }
    if(extra&&running()&&list.slice(0,r.targets).some(alive)&&claimProc57()){
      use('chip');
      for(const [i,q] of list.slice(0,r.targets).entries()){
        if(!alive(q))continue;
        if(!reduced&&!lowGraphics)guidedArc(center,q.p,'ocean',i);
        else chainBeam(center,q.p,'ocean');
        strike(q,r.power);
      }
    }
  }
  function intercept(){
    const c=cfg.resonances.drones;
    let first=null,eta=Infinity;
    for(const h of hazards){
      if(!h.live||h.passed||h.d<=0||h.d>c.radius||h.hp<=0||!h.bolt53&&h.kind!=='ball')continue;
      const t=h.duration>0?h.duration-h.age:h.d/Math.max(1,G.v+h.dv);
      if(t<eta){first=h;eta=t}
    }
    if(!first)return;
    const q=shootables().find(o=>o.ref===first);
    if(!q)return;
    use('drones');
    chainBeam(new V(G.x+(q.p.x<G.x?-1.4:1.4),G.air+2.5,-2.6),q.p,'ice',1.62);
    strike(q,c.power,'resonance56','ice');
  }
  function switchSpec(){
    if(!running()||!dual()||s.specs.length!==2||remaining('swap'))return;
    s.active=1-s.active;
    arm('swap',forms[9].cooldown);
    dualBurst58();
    pop('切换 · '+shortName()+' Lv.'+rank(),cfg.specs[current().id].color,.36);
    sound('wing');
  }
  function markEnemy(){
    const c=forms[7];
    if(!running()||G.voyages<c.bosses||remaining('mark'))return;
    const [x,y]=cross();
    const q=cast(x,y,shootables().filter(enemy),.38)[0]||targetsAt(pilot(),64,1)[0];
    if(!q){say('前方暂无标记目标',1.15);return}
    mark={key:foeID(q),end:sim+c.duration};
    arm('mark',c.cooldown);probe=0;
    sparkMark(q.p,0xff8248,q.r+1);sound('tick');
    pop('深渊标记 · 破甲集火','#ffb279',.33);
  }

  // 同一组按钮支持键鼠和触屏。HUD 只在解锁主动动作后建立，标记沿用实际可命中的部件。
  function ensureDock(){
    if(dock)return;
    dock=document.createElement('div');dock.id='legendDock56';
    for(const [key,caption,fn] of [['V','标记破甲',markEnemy],['B','切换专精',switchSpec]]){
      const button=document.createElement('button');
      button.type='button';button.title=caption+' · '+key;
      button.innerHTML='<kbd>'+key+'</kbd><span>'+caption+'</span>';
      button.onclick=event=>{event.stopPropagation();fn()};
      dock.appendChild(button);
    }
    $('status').appendChild(dock);
    reticle=document.createElement('div');reticle.id='legendMark56';reticle.hidden=true;
    reticle.setAttribute('aria-hidden','true');$('hud').appendChild(reticle);
  }
  window.addEventListener('keydown',event=>{
    if(event.repeat||event.ctrlKey||event.altKey||event.metaKey||event.defaultPrevented||
       !['KeyV','KeyB'].includes(event.code)||!running())return;
    if(event.code==='KeyV')markEnemy();else switchSpec();
  });
  function updateDock(){
    if(G.voyages<forms[7].bosses&&s.specs.length<2)return;
    ensureDock();
    const [a,b]=dock.children;
    const update=(btn,title,key)=>{
      const t=Math.ceil(remaining(key)),label=t?title+' '+t+'s':title;
      if(btn.lastChild.textContent!==label)btn.lastChild.textContent=label;
      btn.disabled=t>0;
    };
    dock.hidden=false;a.hidden=G.voyages<forms[7].bosses;
    if(!a.hidden)update(a,'标记','mark');
    b.hidden=s.specs.length<2;
    if(!b.hidden)update(b,'切'+cfg.specs[s.specs[1-s.active].id].short,'swap');
    if(mark&&mark.end<=sim)mark=null;
    if(!mark){reticle.hidden=true;return}
    const q=shootables().find(o=>enemy(o)&&marked(o));
    if(!q){mark=null;reticle.hidden=true;return}
    const [u,v]=project(q.p);
    reticle.hidden=u<0||u>1||v<0||v>1||q.p.z>=view.position.z;
    if(!reticle.hidden){
      reticle.style.left=(100*u)+'%';reticle.style.top=(100*v)+'%';
    }
  }
  function tick(dt){
    if(!running())return;
    breakTarget58=null;
    glide58();
    if(shieldPulse){
      shieldPulse=false;
      if(ready('whale'))shock('whale',pilot(),0x80faff,'ice');
    }
    if(burn&&sim>=burn.at){
      const q=shootables().find(o=>foeID(o)===burn.key);
      if(!q||!resonant('blast'))burn=null;
      else{
        const c=cfg.resonances.blast;
        burn.at=sim+c.period;if(--burn.left<=0)burn=null;
        burst(q.p.x,q.p.y,q.p.z,1.12,0xff8143);strike(q,c.power);
      }
    }
    if((G.gliding||G.flying)&&ready('totem')){
      const c=cfg.resonances.totem;
      use('totem');
      launch(pilot(),c.targets,c.power*100,true,'ice',1,'glide56');
    }
    if((probe-=dt)>0)return;
    probe=mark?.06:.12;
    updateDock();
    reflect58();
    if(running()&&ready('drones'))intercept();
  }
  function menu(container){
    if(!enabled()||!container)return;
    sync(false);
    container.querySelector('.legendPanel56')?.remove();
    const box=document.createElement('section');
    box.className='legendPanel56';container.appendChild(box);
    function btn(text,kind,id,chosen=false,locked=false){
      return '<button type="button" data-task="'+kind+'" data-id="'+id+'" aria-pressed="'+chosen+'"'+(locked?' disabled':'')+'>'+text+'</button>';
    }
    function render(){
      const slot=current(),free=s.slots.length<capacity();
      let html='<h3>逆潮反击 · 武器工坊</h3>'+
        '<p>主弹触发的附加技能每秒共用 8 次释放机会。主弹照常射击，连锁和范围内的多次命中只占一次。削韧加成合计最高 1.6 倍。</p>';
      const edges=edgeCards58.filter(v=>mod58(v.id));
      if(edges.length)html+='<h4>本局双刃 · '+edges.length+' / 2</h4>'+edges.map(v=>
        '<p><b>'+v.name+'</b>　'+v.gain+'　·　'+v.cost+'</p>').join('');
      if(!full())html+='<p>主炮达到十级后，选择重炮、穿甲或弹幕。专精 Lv.5 解锁终极分支。第 24 圈起每 8 圈可重配一次，第 32 圈解锁标记，第 40 圈追加雷暴，第 48 圈开启备用专精。</p>';
      else{
        const choosing=s.specs.length<(dual()?2:1);
        const canChange=slot&&!choosing&&G.voyages>=s.reselectAt;
        html+='<h4>武器专精 · '+(slot?cfg.specs[slot.id].name+' Lv.'+slot.level:'待选')+'</h4>';
        if(slot){
          html+='<p>'+cfg.specs[slot.id].desc+'</p>';
          if(s.specs.length===2){
            const other=s.specs[1-s.active];
            html+='<p>备用 · '+cfg.specs[other.id].name+' Lv.'+other.level+' '+(finalOf57(other)?.name||'')+'　战斗时用切换按钮或 B 键切换。</p>';
          }
          html+='<p>'+(canChange?'可重配当前专精一次，等级保留。下次补充在第 '+nextRefit57()+' 圈。':'通关 '+s.reselectAt+' 圈后可重配当前专精。')+'</p>';
          const fin=finalOf57(slot);
          if(fin){
            html+='<div class="legendFinal57"><b>终极 · '+fin.name+'</b><small>'+fin.desc+'</small></div>';
            if(canChange){
              const alt=cfg.finals57[slot.id].find(v=>v.id!==fin.id);
              html+=btn('<b>重配为「'+alt.name+'」</b><small>'+alt.desc+'</small>','switchFinal57',alt.id);
            }
          }else if(slot.level===maxRank){
            html+='<h4>终极分支 · 二选一</h4><div class="legendChoices57">'+cfg.finals57[slot.id].map(v=>
              btn('<b>'+v.name+'</b><small>'+v.desc+'</small>','final57',v.id)).join('')+'</div>';
          }else html+='<p>Lv.5 可选终极分支 · '+cfg.finals57[slot.id].map(v=>v.name).join(' / ')+'</p>';
        }
        if(choosing||canChange){
          html+='<div class="legendSelect56">';
          for(const id of specIds){
            if(s.specs.some(o=>o.id===id))continue;
            const c=cfg.specs[id];
            const label=canChange?'改选':slot?'备用':'选择';
            html+=btn('<b>'+label+' · '+c.name+'</b><small>'+c.desc+'</small>',canChange?'replace':'choose',id);
          }
          html+='</div>';
        }
        if(slot){
          const need=cfg.costs[rank()-1];
          html+='<h4>核心去向 · 已存 '+G.cores+' 枚</h4><div class="legendSwitch56">'+
            btn(need?'锻造 · '+need+' 枚升一级':'已满级，自动超载','plan','forge',s.plan==='forge',!need)+
            btn('超载 · '+overdrive.cores+' 枚换 '+overdrive.seconds+' 秒双倍','plan','drive',s.plan==='drive')+'</div>'+
            '<p>只强化当前专精，满五级自动改为超载。选锻造会立即使用已存核心。</p>';
        }
      }
      if(G.voyages>=forms[7].bosses)html+='<p>按 V 标记准星内的敌人，无目标时优先标记金环或精英。集火 5 秒，破甲并增伤 20%，冷却 10 秒。</p>';
      if(G.voyages>=forms[8].bosses)html+='<p>极限闪避引发雷暴，至多击中 5 个敌人，基础冷却 3 秒。</p>';
      html+='<h4>遗物共鸣 · '+s.slots.length+' / '+capacity()+'</h4>'+
        '<p>第 8、16、24 圈各开一槽。对应觉醒搭配三级遗物可激活第四级效果，遗物保留三级。空槽自动装入，满槽先卸下再更换。</p>';
      let available='',later='';
      for(const [style,{relic:id}] of styles){
        const r=relicTable53.get(id),c=cfg.resonances[id],equipped=resonant(id);
        const content='<b>'+c.name+' · '+r.name+'</b><small>'+style+' · '+c.desc+' 冷却 '+Number((c.cd*bonus('chorus')).toFixed(2))+' 秒。</small>';
        if(eligible(id))available+=btn('<em>'+(equipped?'卸下 Ⅳ':free?'装入':'槽已满')+'</em>'+content,'echo',id,equipped,!equipped&&!free);
        else later+='<div>'+content+'<small>遗物 '+(G.runRelics[id]||0)+'/3 · '+(R.evolved.some(pair=>awakeKit54.active(pair)?.style===style)?'已有此觉醒':'待觉醒')+'</small></div>';
      }
      html+='<div class="legendSelect56">'+available+'</div>';
      if(later)html+='<details><summary>查看未激活的共鸣</summary>'+later+'</details>';
      html+='<h4>传奇强化 · '+s.boons.length+' / '+cfg.slots+'</h4>';
      for(const id of s.boons){
        const left=remaining(id);
        html+='<p><b>'+cfg.boons[id].name+'</b>　'+cfg.boons[id].desc+
          (left?' 还需 '+left.toFixed(1)+' 秒。':'')+'</p>';
      }
      html+='<p>第 56 圈起每通关 8 圈，从尚未装备的传奇强化中抽取 3 项供选择。共 '+boonIds.length+' 项，满槽时可替换或保留。</p>';
      box.innerHTML=html;
    }
    box.onclick=event=>{
      const button=event.target.closest('button[data-task]');
      if(!button||button.disabled||G.state!=='paused'||!enabled())return;
      const {task,id}=button.dataset;
      if(task==='echo'&&eligible(id)){
        if(s.slots.includes(id)){
          s.slots=s.slots.filter(k=>k!==id);
          if(!s.off.includes(id))s.off.push(id);
        }else if(s.slots.length<capacity()){
          s.off=s.off.filter(k=>k!==id);s.slots.push(id);
        }
        sync(false);
      }else if(task==='final57')setFinal57(current(),id);
      else if(task==='switchFinal57'&&G.voyages>=s.reselectAt&&finalOf57(current())&&
              cfg.finals57[current().id].some(v=>v.id===id&&v.id!==branch57())){
        current().branch57=id;s.reselectAt=nextRefit57();
        if(G.voyages%cfg.period===0)s.refit57=G.voyages;
      }else if(task==='plan'&&['forge','drive'].includes(id))setPlan(id);
      else if(task==='replace'||task==='choose')setSpec(id,task==='replace');
      sound('tap');
      // 暂停页上方也显示核心数、主炮面板、当前专精和觉醒。复用原有渲染，保留滚动位置。
      const sheet=container.closest('.sheet');
      if(container!==$('copy')||!sheet){render();return}
      const top=sheet.scrollTop,expanded=box.querySelector('details')?.open;
      showDialog('paused');
      const panel=container.querySelector('.legendPanel56'),details=panel.querySelector('details');
      if(details&&expanded)details.open=true;
      const same=[...panel.querySelectorAll('button:enabled')].find(b=>b.dataset.id===id);
      (same||panel.querySelector('button:enabled'))?.focus({preventScroll:true});
      sheet.scrollTop=top;
    };
    render();
  }
  return {reset,dump,restore,clearCombat,full,shortName,coreLabel,cost,bank,planned:()=>!!s.plan,specId:()=>current()?.id||'',
    beforeGate,menu,breakScale,canProc57,claimProc57,reserveProc59,settleProc59,branch57,bonus,output,interval,radius,targetScale,marked,piercing,counter,
    seed58,follow58,glide58,
    sync,resonant,resonanceText,collapse,onHit,shield,perfect,volley,tick};
})();
function legendReset56(){legendKit56.reset()}
function seedKit58(index){return legendKit56.seed58(index)}
function breakFollow58(q){legendKit56.follow58(q)}
function glideKill58(){legendKit56.glide58()}
function legendTick56(dt){legendKit56.tick(dt)}
function legendMenu56(container){legendKit56.menu(container)}
function legendBeforeGate56(next){legendKit56.beforeGate(next)}
function legendSpec56(){return legendKit56.shortName()}
function legendCoreLabel56(){return legendKit56.coreLabel()}
function legendDump56(){return legendKit56.dump()}
function legendRestore56(data){legendKit56.restore(data)}
function breakScale56(){return legendKit56.breakScale()}
function legendResonance56(id){return legendKit56.resonanceText(id)}
function legendRelicLevel56(id){return legendKit56.resonant(id)?4:(G.runRelics?.[id]||0)}
