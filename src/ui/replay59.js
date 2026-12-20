// 只保留最近六秒的战斗事件与招式起手参数。暂停沿用本局时钟，不录屏、不写入存档。
function drillMoment59(){
  return isDrill58()?drill56?.move59||null:null;
}
const replay59=(()=>{
  const span=6,rows=[];
  let prev=null,move=null,contact=null,venom=null,last=null;
  function reset(){
    rows.length=0;move=contact=venom=last=null;
    prev={at:G.elapsed,hit:G.lastImpact57,healed:G.healed,blocks:G.blocks,shield:!!G.shield,
      dodge:!!G.dodge,perfect:G.perfectDodges59??G.perfect,air:!G.grounded,
      ult:G.ultCount,breaks:G.breaks55,volley:G.surges58,poison:G.poison54,
      weak:G.weakHits59||0,trueHits:G.trueHits59||0,stolen:G.stolen59||0,cannon:G.cannonHits59||0};
  }
  function add(kind,label,detail='',skill=null){
    if(rows.length>=80)rows.shift();
    const row={at:G.elapsed,kind,label,detail,skill};
    rows.push(row);
    return row;
  }
  function attack(skill){
    if(!prev)reset();
    move=skill;
    add('warn',skill.name,skill.tip,skill);
  }
  // 区域伤害会同步调用 endGame。在 hurt 之前挂上本段提示，未扣血就不关联该事件。
  function zone(skill,hint,apply){
    const source={skill,hint};
    contact=source;
    try{
      const wounded=apply();
      if(wounded&&G.lastImpact57)G.lastImpact57.zone59=source;
      return wounded;
    }finally{contact=null}
  }
  // 冒险模式有独立的章鱼逻辑，训练时明确标注使用远征的同类招式。
  function adventure(msg){
    const key=({'触手重击':'cross','章鱼墨弹':'ink','水球命中':exposed()?'tide':'cannon','巨浪冲击':'wave'})[msg];
    if(!key)return null;
    return {boss:0,key,name:msg,stage:key==='tide'?3:1,cycle:1,map:0,variant:0,surge:-1,
      axis:G.x<0?-1:1,x:clamp(G.x,-3.66,3.66),turn:1,adventure:true,
      tip:key==='wave'?'等浪头接近再起跳。':key==='cannon'?'朝水球射击，或在落点前起跳。':
        key==='tide'?'瞄准双眼金环打断怒潮。':'及时离开标记车道。'};
  }
  function impact(hit){
    const source=hit.zone59||contact;
    let skill=null,hint='';
    if(hit.msg==='毒素发作'){
      skill=venom;
      hint='中毒后先拾取蓝盾或穿过水幕，毒发前及时解毒。';
    }else if(G.stage===3){
      if(!endless)skill=adventure(hit.msg);
      else if(source){skill=source.skill;hint=source.hint}
      else if(hit.msg==='水球命中'&&move?.boss===G.lastBoss58){
        skill=move;hint='朝来袭水球射击，或在抵达前横移、起跳。';
      }
    }
    if(!hint)hint=skill?.tip||({
      '断桥落水':'到断口前起跳，空中再按跳跃键滑翔到对岸。',
      '撞到广告牌':'广告牌压在上方，贴地骑过。','巨浪冲击':'看准浪头接近车轮再起跳。',
      '撞上路锥':'等路锥靠近再起跳，或提前换到空车道。','撞上木箱':'提前射碎木箱或转入空车道。',
      '货车重撞':'货车太高，留出足够的横移距离换道。','水球命中':'瞄准水球将其击破，或在抵达前起跳。'
    })[hit.msg]||(hit.dodgeCD>0?'横闪还在冷却，先移出危险车道。':'先观察攻击落点，预警收紧时横闪出危险区域。');
    const fatal=G.hp<=0;
    last={skill,hint,hit};
    add(fatal?'fatal':'loss',hit.msg+'  −'+hit.amount+' ♥',hit.before+' → '+hit.after+' ♥ · '+
      (hit.dodgeCD>0?'横闪冷却 '+hit.dodgeCD.toFixed(2)+' 秒':'横闪可用'),skill);
  }
  function sample(){
    const t=G.elapsed;
    // 挂起点恢复后 elapsed 会跳到另一时刻，不把已有的累计值算成新动作。
    if(!prev||t<prev.at||t-prev.at>1){
      reset();
      if(G.lastImpact57?.at===t)prev.hit=null;
    }
    while(rows.length&&rows[0].at<t-span)rows.shift();
    const p=prev,perfect=G.perfectDodges59??G.perfect,weak=G.weakHits59||0,hits=G.trueHits59||0;
    if(perfect>p.perfect||G.dodge&&!p.dodge)
      add('guard',(perfect>p.perfect?'完美闪避':'横闪')+(G.dodgeDir<0?' · 左':' · 右'));
    if(p.air===false&&!G.grounded&&!G.flying&&!G.super&&G.vy>0)add('guard','起跳');
    if(G.blocks>p.blocks)add('guard','护盾格挡');
    else if(G.shield&&!p.shield)add('guard','获得护盾');
    if(G.ultCount>p.ult)add('fire','变身');
    if(G.surges58>p.volley)add('fire','怒涛齐射');
    if(G.breaks55>p.breaks)add('guard','成功打断',move?.name||'金环反制');
    if(G.stolen59>p.stolen)add('guard','夺取招式',CONFIG.counter59.moves[G.imprint59]?.name);
    if(G.cannonHits59>p.cannon)add('fire','完美重炮命中');
    if(hits>p.trueHits||weak>p.weak){
      // 同一小段连射只占一行，受击、闪避、预警等重要节点始终另起一行。
      let row=rows[rows.length-1];
      if(row?.kind!=='fireHit'||t-row.at>.65){
        row=add('fireHit','有效命中');row.count=0;row.weak=0;
      }
      row.count+=Math.max(0,hits-p.trueHits);row.weak+=Math.max(0,weak-p.weak);
    }
    if(G.lastImpact57&&G.lastImpact57!==p.hit)impact(G.lastImpact57);
    if(G.poison54>p.poison){
      venom=last?.hit===G.lastImpact57&&last?.hit?.at===t?last.skill:null;
      add('loss','中毒','蓝盾或水幕可以解毒');
    }else if(p.poison&&!G.poison54){
      venom=null;
      if(t!==G.lastImpact57?.at||G.lastImpact57?.msg!=='毒素发作')add('guard','毒素消退');
    }
    if(G.healed>p.healed)add('guard','恢复 +'+(G.healed-p.healed)+' ♥','现有 '+G.hp+' ♥');
    p.at=t;p.hit=G.lastImpact57;p.healed=G.healed;p.blocks=G.blocks;p.shield=!!G.shield;
    p.dodge=!!G.dodge;p.perfect=perfect;p.air=!G.grounded;p.ult=G.ultCount;
    p.breaks=G.breaks55;p.volley=G.surges58;p.poison=G.poison54;
    p.weak=weak;p.trueHits=hits;p.stolen=G.stolen59||0;p.cannon=G.cannonHits59||0;
  }
  function el(parent,tag,cls,words){
    const node=document.createElement(tag);
    if(cls)node.className=cls;
    if(words)node.textContent=words;
    parent.appendChild(node);
    return node;
  }
  function report(overview,panel,paused,button,stats,show){
    const focus=drillMoment59(),fatal=!G.hp&&last,skill=fatal?.skill||focus;
    const total=G.trueHits59||0,weak=G.weakHits59||0;
    const seconds=Math.min(span,G.elapsed),windowName=(paused?'最近 ':'最后 ')+
      (seconds===span?span:seconds.toFixed(1))+' 秒';
    const canTrain=s=>!paused&&!G.retired&&G.stage===3&&s&&s.boss===(endless?G.lastBoss58:0);
    // 构筑只为一次可点击的练习临时读取。关卡、武器、升级档位沿用旧试炼的恢复逻辑。
    let build=null;
    function lesson(where,s,label,cls){
      if(!build)build=kitSnapshot58();
      const btn=button(where,label,()=>launchReplay58(build,s.boss,true,s),cls);
      btn.setAttribute('aria-label',label+'，'+CONFIG.bosses[s.boss].name+'，不计排名和奖励');
    }
    if(fatal||focus){
      const box=el(overview,'section','lesson59');
      if(skill){
        const spec=CONFIG.bosses[skill.boss];
        el(box,'strong','',spec.name+' · '+spec.stages54[skill.stage-1]+' / '+skill.name);
      }
      const advice=fatal?.hint||last?.hint||focus?.tip;
      if(advice)el(box,'span','',advice);
      if(canTrain(skill)){
        lesson(box,skill,'专项练习 · '+skill.name,'reportBtn57 train59');
        el(box,'small','',(skill.adventure?'冒险对应远征同类招式。':'')+'满血从预警开始，只练一轮，不计排名和奖励。');
      }
      button(box,windowName+' · 查看事件',show,'reportBtn57 goto59');
    }
    el(panel,'h3','','本局战斗表现');
    panel.insertAdjacentHTML('beforeend',stats([
      ['完美闪避',G.perfectDodges59??G.perfect],['弱点命中率',total?Math.round(weak/total*100)+'%':'—'],
      ['最长连击',G.longest],['夺招次数',G.stolen59||0]
    ]));
    el(panel,'small','','弱点命中 '+weak+' / 有效命中 '+total+'　·　完美重炮命中 '+(G.cannonHits59||0));
    el(panel,'small','','用时 '+timeLabel(G.elapsed)+'　·　击败怪物 '+G.defeated+'　·　首领 '+(endless?G.bossCount:Number(champion)));
    const block=el(panel,'section','trace59');
    el(block,'h4','',windowName+' · 关键事件');
    const list=el(block,'ol','events59'),offered=new Set();
    for(const row of rows){
      const item=el(list,'li',row.kind),ago=G.elapsed-row.at;
      el(item,'span','time59',ago<.005?'此刻':'−'+ago.toFixed(2)+' s');
      const body=el(item,'div','');
      el(body,'strong','',row.kind==='fireHit'?'命中 ×'+row.count+' · 弱点 ×'+row.weak:row.label);
      if(row.detail)el(body,'span','',row.detail);
      if(canTrain(row.skill)&&!offered.has(row.skill)){
        offered.add(row.skill);
        lesson(body,row.skill,'练习 · '+row.skill.name,'try59');
      }
    }
    if(!rows.length)el(block,'p','','这段时间没有记录到关键事件。');
    if(paused)el(panel,'small','','暂停期间只查看事件。战斗结束后可从战报练习首领招式。');
    else if(offered.size)el(panel,'small','','专项训练保留配装，重置生命和冷却。每次只练一轮，点「再练一次」重复。');
    if(last&&G.elapsed-last.hit.at<=span)el(panel,'p','debrief58','下次应对 · '+last.hint);
  }
  return {reset,sample,attack,zone,report};
})();
function resetReplay59(){replay59.reset()}
function sampleReplay59(){replay59.sample()}
