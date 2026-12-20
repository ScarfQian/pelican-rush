// 仅无限远征使用。战斗节拍以 B.phase 为准，选卡和暂停不会推进蓄力、援军或演出。
const bossStorm54=(()=>{
  // 两列攻击分别对应沿岸第一击和成功反制后的回击。岛序与主航线一致，隐藏首领不读此表。
  const coast58=[
    {name:'浪口',move:['breaker56','ink'],task:'跃浪',parts:'关节'},
    {name:'毒林',move:['vine','pounce'],task:'过绿幕',parts:'毒腺',mount:[2.58,3.14,2.57]},
    {name:'冰隙',move:['wall','shard'],task:'刹车',parts:'冰晶'},
    {name:'冷泉',move:['lava','meteor'],task:'穿冷泉',parts:'翼核',mount:[2.22,4.02,1.08]},
    {name:'沙脊',move:['sand','sandstorm'],task:'射金桶',parts:'颚甲',mount:[2.48,4.28,3.14]},
    {name:'电网',move:['orbital','shock'],task:'冲刺',parts:'武装'},
    {name:'灯塔',move:['anchor','ghostfire'],task:'点灯',parts:'舷炮',mount:[2.61,2.69,3.35]},
    {name:'气流',move:['lightning','feather'],task:'滑翔',parts:'雷羽',mount:[2.45,4.18,1.42]}
  ];
  function tactics58(spec,lap){
    if(!endless||weekly56||G.secret||CONFIG.bosses[G.map]?.id!==spec.id)return null;
    const coast=coast58[G.map];
    if(!coast||lap<9&&G.tide56<6)return null;
    return {coast,shore:lap>=9,parts:lap>=17,wall:lap>=25||G.tide56>=6,
      escort:lap>=33,relay:lap>=49,remix:lap>=65};
  }
  // 按最低横向速度估算转向、从边线回到安全带的时间，触屏多留一小段操作余量。
  function travel58(x){
    const accel=G.slip?4:G.weather>.47?4.8:10.4;
    const away=Math.max(0,Math.sign(G.x-x)*G.dx);
    return Math.abs(x-G.x)/3.94+(1+away/3.94)/accel+(touch?.32:.2);
  }
  // 只标记本轮投影中留有余量、当前能骑到的位置。跳跃和飞行另有提示，不用横移箭头代替。
  function passage58(cue,limit){
    if(!cue.cost||cue.jump58||G.flying||G.frozen54||G.stun||!cue.lanes.length)return null;
    const guided=Number.isFinite(cue.safe58);
    let best=null,bestScore=Infinity;
    for(let i=guided?0:-3;i<=(guided?0:3);i++){
      const x=guided?cue.safe58:limit*.272*i;
      if(abs(x)>limit-.12)continue;
      const step=abs(G.x-x);
      if(step>.65&&travel58(x)>cue.time+.08)continue;
      let space=limit-abs(x);
      for(const z of cue.lanes)space=Math.min(space,abs(x-z.x)-z.r);
      if(space<.31)continue;
      if(guided)return x;
      const score=step-.55*space;
      if(score<bestScore){bestScore=score;best=x}
    }
    return best;
  }
  // 公平组静态标尺。每圈只计 120 秒赛道的成长，主弹命中折合七成。
  // 首圈按四级机关炮，其后按五级普通主弹。局内装备、暴击、技能和拖长战斗均不改门槛。
  const primaryDps55=[20,42,56,65,76,86,93,100];
  function breakGoal55(lap){
    const extra=Math.max(0,lap-8);
    const dps=primaryDps55[Math.min(lap,8)-1]+Math.min(extra,4)*5.9+Math.max(0,extra-4)*4.8;
    return Math.round(dps*(lap===1?.9:1.2));
  }
  const heavy=new Set(['cross','tail','bite','breach','wall','breakIce','snowball','dive','inferno','meteor','sweep','ram','anchor','feather','echo','partner']);
  function rules(spec){
    const lap=lap54(),tier=tier59(lap),variant=G.secret?'':stormVariant59(lap);
    // 主岛按八段改变前摇与破招门槛。周赛、隐藏航线保持原标尺。
    const main=endless&&!weekly56&&!G.secret;
    const guard=main?tier.guard+(variant==='坚甲' ? .06 : 0):1;
    const windup=main?tier.windup-(variant==='疾风' ? .10 : 0):0;
    const goal=Math.round(breakGoal55(lap)*guard);
    const plan58=tactics58(spec,lap);
    const combined56=()=>B.cycle>=3||G.tide56>=4;
    const ultimate=spec.id==='time'&&B.cycle>=5;
    const cuts=spec.id==='phoenix'?[65,30]:ultimate?[70,35,16]:[70,35];
    const title=ultimate?'终极·时空吞噬者':(variant?variant+' · ':'')+spec.name.split('·').pop();
    const salt=G.tourSeed+G.voyages*41+CONFIG.bosses.indexOf(spec)*7;
    function phase(ratio,revived){
      return revived?4:1+cuts.filter(limit=>ratio*100<=limit+1e-8).length;
    }
    // 第六周目起，只洗当前阶段已解锁的牌，不消耗出怪、遗物或子弹的随机流。
    let lastMove='',lastStage=0;
    function deck(list,stage,round){
      if(B.cycle<6)return list;
      const next=list.slice();
      let n=stream53(salt+B.cycle*71,stage*61+round);
      for(let i=next.length-1;i>0;i--){
        n=stream53(n,i);
        const j=n%(i+1);
        [next[i],next[j]]=[next[j],next[i]];
      }
      // 接力阶段不连续用同一招收尾、起手。首发金环仍由首领脚本安排。
      if(plan58?.relay&&lastStage===stage&&next[0]===lastMove){
        const i=next.findIndex(k=>k!==lastMove);
        if(i>0)[next[0],next[i]]=[next[i],next[0]];
      }
      return next;
    }
    // 援军和环境各占一整个行动窗口，永不与主招同时下达指令。
    function support(turn){
      const slot=turn%(variant==='强援'?6:8);
      if(B.cycle>=4&&slot===1)return 'partner';
      if(B.cycle>=3&&slot===3&&!G.flying)return 'elite';
      if(B.cycle>=3&&slot===5)return 'weather';
      return '';
    }
    function action(key,stage,turn){
      lastStage=stage;lastMove=key;
      const coast=key==='shore58';
      const counter55=coast?Object.values(spec.counters55)[0]:spec.counters55[key];
      const critical=!!counter55;
      const cost54=coast?2:critical?(B.band54>=8?3:2):heavy.has(key)?2:1;
      const floor=tide54.warningSeconds[cost54]+.18;
      const tempo=1.98-.18*G.pressure-.072*Math.min(4,B.cycle-1)-(G.variant===1?.07:0)+windup;
      let wait=Math.max(floor,critical?tempo+.79+(lap===1?.6:0):key==='bite'||key==='dive'?tempo+.42:tempo);
      if(key==='combo56'){
        // 靠边向外骑行要先刹住横移。用最低骑速下的转向能力预留过中线的时间，不要求横闪已冷却。
        const accel=G.slip?4:G.weather>.47?4.8:10.4;
        const turnBack=Math.max(0,Math.sign(G.x)*G.dx)/accel;
        const pace=4.49-(spec.id==='dragon'?1.16:0);
        wait=Math.max(1.94,tempo+.4,turnBack+pace/(2*accel)+(Math.abs(G.x)+1.26)/pace);
      }
      const family54='boss54/'+G.voyages+'/'+spec.id+'/'+turn;
      return {key,stage,cost54,family54,wait,counter55,guide55:critical&&lap===1,
        stagger:critical?goal:0,hit:0,spot55:null,scored55:false};
    }
    return {title,cuts,ultimate,phase,deck,support,action,combined56,plan58,travel58};
  }
  function announce(spec,stage,ultimate){
    const rage=stage>=3,word=spec.stages54[stage-1];
    const head=stage===4?(ultimate?'终极形态':'空中决战'):rage?'狂暴':'转阶段';
    warn(head+' · '+word,1.32,rage,rage?'fire':'waves');
    const pitch=180+CONFIG.bosses.indexOf(spec)*17;
    note(pitch*1.75,pitch*.57,.31,.055,'triangle');
    note(pitch*.65,pitch*(rage?1.94:1.47),.36,.047,'triangle',.21);
    if(!reduced)burst(boss.position.x,boss.position.y+3.4,boss.position.z,4.4,rage?0xff4452:0x6ffaff);
  }

  // 保留原始节点和 ID，所有附加节点在重开、换岛、回到冒险前移除。
  let ui=null;
  function unmount(){
    if(!ui)return;
    ui.panel.classList.remove('storm54','stormRage54','stormBreak54','stormRed54','stormPair56','stormReady56','stormRiposte56','stormFieldOn58','stormHit58');
    ui.name.style.removeProperty('--jolt58');
    ui.panel.style.removeProperty('--storm-hue');
    ui.panel.removeAttribute('data-cost54');
    ui.name.textContent='';
    ui.body.remove();ui.cuts.remove();
    ui=null;
  }
  function mount(spec,s){
    unmount();
    const panel=$('bossPanel'),name=$('bossName'),bar=$('bossLife');
    panel.classList.add('storm54');
    panel.style.setProperty('--storm-hue',spec.tint54);
    name.innerHTML='<strong></strong><span></span><b></b>';
    const body=document.createElement('div'),cuts=document.createElement('span');
    body.className='stormRead54';
    body.innerHTML='<div class="stormPart54"><span></span><div><b></b></div><strong hidden></strong></div>'+
      '<div class="stormInfo54"><span></span><strong></strong></div>'+
      '<div class="stormTrack54" aria-hidden="true"><b></b><b></b><b></b><b></b><em></em><i hidden></i></div>'+
      '<div class="stormField58" hidden></div>';
    cuts.className='stormCuts54';
    for(const percent of s.cuts){
      const mark=document.createElement('b');mark.style.left=percent+'%';cuts.appendChild(mark);
    }
    bar.parentNode.appendChild(cuts);panel.appendChild(body);
    const [parts,info,track,field]=body.children;
    ui={panel,name,bar,body,cuts,parts,info,track,field,marks:Array.from(track.children).slice(0,4),
      rider:track.children[4],arrow:track.lastElementChild,stage:0,spec};
    name.firstElementChild.textContent=s.title;
    draw(s);
  }
  function label(el,text){if(el.textContent!==text)el.textContent=text}
  function width(el,n){
    const value=(100*clamp(n,0,1)).toFixed(1)+'%';
    if(el.style.width!==value)el.style.width=value;
  }
  function draw(s){
    if(!ui)return;
    const {panel,name,bar,cuts,parts,info,track,marks,rider,spec,field,arrow}=ui;
    const age=sim-B.breakAt58,jolt=B.breakAt58>=0&&age>=0&&age<.24;
    panel.classList.toggle('stormHit58',jolt);
    if(jolt&&!reduced)name.style.setProperty('--jolt58',(sin(age*109)*(1-age/.24)*2.25).toFixed(2)+'px');
    else if(name.style.getPropertyValue('--jolt58'))name.style.removeProperty('--jolt58');
    panel.classList.toggle('stormFieldOn58',!!s.field58);
    field.hidden=!s.field58;
    if(s.field58){
      label(field,s.field58);
      if(field.dataset.mode!==s.mode58)field.dataset.mode=s.mode58;
    }
    if(ui.stage!==s.stage){
      ui.stage=s.stage;
      label(name.children[1],spec.stages54[s.stage-1]);
      panel.classList.toggle('stormRage54',s.stage>=3);
      cuts.hidden=s.reborn;
    }
    label(name.lastElementChild,s.lastStand57?'决战':Math.ceil(s.life*100)+'%');
    width(bar,s.life);
    const cue=s.cue,breaking=cue?.breakable;
    panel.classList.toggle('stormBreak54',!!breaking);
    panel.classList.toggle('stormRed54',cue?.cost===3);
    panel.classList.toggle('stormPair56',!!cue?.beat56);
    panel.classList.toggle('stormReady56',!!cue?.ready56);
    panel.classList.toggle('stormRiposte56',s.riposte56);
    const cost=String(cue?.cost||0);
    if(panel.dataset.cost54!==cost)panel.dataset.cost54=cost;
    parts.hidden=!breaking&&!s.plate;
    if(!parts.hidden){
      label(parts.firstElementChild,breaking?'打断 · '+cue.target55:s.plate);
      parts.lastElementChild.hidden=!breaking;
      if(breaking)label(parts.lastElementChild,Math.min(99,Math.floor(cue.stagger*100))+'%');
      width(parts.children[1].firstElementChild,breaking?cue.stagger:s.armor);
    }
    const prefix=cue?.ready56?'现在横闪 · ':cue?.beat56===1?'① ':cue?.beat56===2?'② ':cue?.beat56===3?'③ ':'';
    label(info.firstElementChild,prefix+(cue?.text||s.goal));
    label(info.lastElementChild,cue?(cue.cost?cue.cost+'♥ ':'')+Math.max(0,cue.time).toFixed(1)+'s':'');
    const show=!!cue?.lanes.length;
    track.hidden=!show;
    if(!show)return;
    const limit=widthAt(0)-.69;
    const pos=x=>clamp(.5+.5*x/limit,0,1);
    rider.style.left=(100*pos(G.x)).toFixed(2)+'%';
    const safe=passage58(cue,limit);
    track.classList.toggle('stormPath58',safe!==null);
    arrow.hidden=safe===null;
    if(safe!==null)arrow.style.left=(100*pos(safe)).toFixed(1)+'%';
    for(let i=0;i<marks.length;i++){
      const zone=cue.lanes[i],mark=marks[i];
      mark.hidden=!zone;
      if(!zone)continue;
      mark.classList.toggle('stormNext56',!!zone.beat56&&zone.beat56>cue.beat56);
      const start=pos(zone.x-zone.r),end=pos(zone.x+zone.r);
      mark.style.left=(100*start).toFixed(1)+'%';
      width(mark,end-start);
    }
  }
  function finish(){
    if(!ui)return;
    width(ui.bar,0);label(ui.name.lastElementChild,'0%');
    ui.track.hidden=ui.parts.hidden=ui.field.hidden=true;
    ui.panel.classList.remove('stormFieldOn58','stormHit58');
    ui.name.style.removeProperty('--jolt58');
    label(ui.info.firstElementChild,'击破！');label(ui.info.lastElementChild,'');
    ui.panel.classList.remove('stormRed54','stormBreak54','stormPair56','stormReady56','stormRiposte56');
    note(270,108,.27,.054,'triangle');
    note(660,990,.31,.045,'triangle',.13);
  }
  return {rules,announce,mount,unmount,draw,finish};
})();
