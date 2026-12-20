// 潮压的充能、消耗与飞行中的鱼雷分开。开火时快照满槽资格，实损结算后才可消耗。
const pressureKit58=(()=>{
  const gains={weak:[10,.30],break:[24,.16],interrupt:[32,.4],dodge:[20,.28],elite:[32,.18]};
  let firing=false,following=false;
  const enabled=()=>!weekly56&&G.state==='race'&&G.hp>0;
  const armed=()=>enabled()&&!firing&&G.pressureShot58>=100;
  function add(kind){
    const rule=gains[kind],key='press58:'+kind;
    if(!rule||!enabled()||firing||following||armed()||!powerReady54(key))return;
    armPower54(key,rule[1]);
    G.pressureShot58=Math.min(100,(G.pressureShot58||0)+rule[0]);
    if(G.pressureShot58===100)hitAudio57('ready58');
  }
  function follow(q){
    if(!enabled()||following||firing)return;
    following=true;
    try{breakFollow58(q)}finally{following=false}
  }
  function foe(q){
    return q.type==='boss'?q.part?.key!=='decoy':
      q.type==='object'&&!!(q.ref.monsterId||seaNames[q.ref.kind])&&!q.ref.passed;
  }
  // 决战保留的最后一点本体生命不能消耗满槽。金环部件仍可被齐射破坏。
  const eligible59=q=>alive(q)&&foe(q)&&!coreLocked59(q);
  function status59(){
    if(!(G.pressureShot58>=100))return 'charging';
    return armed()&&!following&&powerReady54('volley58')&&legendKit56.canProc57()&&
      !(G.stage===3&&B.dead)&&shootables().some(eligible59)?'ready':'waiting';
  }
  // 在首个可伤敌的主弹接触时预约，早于命中共鸣和自动技能。命中后才确定齐射中心。
  function reserve59(shot,q){
    if(!shot?.armed58||shot.reserved59||following||!armed()||!powerReady54('volley58')||!eligible59(q))return;
    shot.reserved59=legendKit56.reserveProc59(shot);
  }
  function close59(shot,spent=false){
    if(!shot?.reserved59)return;
    legendKit56.settleProc59(shot,spent);
    shot.reserved59=false;
    shot.anchor58=null;
  }
  function mark(shot,q){
    if(!shot?.reserved59||shot.anchor58||!foe(q)||!armed())return;
    // 末只敌人被主弹击败时立即还位，后面同一轮的遗物与命中技能仍可使用它。
    if(!eligible59(q)&&!shootables().some(o=>eligible59(o)&&o.p.distanceToSquared(q.p)<=18*18)){
      close59(shot);return;
    }
    shot.anchor58=q;
  }
  function release(shot,origin){
    const anchor=shot?.anchor58;
    if(!shot?.reserved59||!anchor||!armed()||following||!powerReady54('volley58')||G.stage===3&&B.dead)return;
    // 等原有高阶炮、命中技与分身都完成，再从当前快照选敌。首领的多个部位只占一席。
    const targets=[],keys=new Set(),key=q=>q.type==='boss'?B:q.ref;
    if(G.stage===3)invalidateTargets57();
    const options=shootables();
    let closest=null,best=Infinity;
    for(const q of options){
      if(!eligible59(q))continue;
      const d=q.p.distanceToSquared(anchor.p);
      if(d>18*18)continue;
      if(key(q)===key(anchor)&&q.part===anchor.part){closest=q;break}
      if(d<best){closest=q;best=d}
    }
    // 空枪、无敌阶段、击杀后周围无敌人和触发额度用尽都保留满槽。
    if(!closest)return;
    targets.push(closest);keys.add(key(closest));
    for(const q of options){
      if(targets.length===3)break;
      if(!eligible59(q)||keys.has(key(q))||q.p.distanceToSquared(anchor.p)>18*18)continue;
      targets.push(q);keys.add(key(q));
    }
    firing=true;
    try{
      const power=1.2+.24*shot.level;
      // 三束分配给至多三名敌人。落在同一个目标的束合并结算一次，不再触发主炮回调。
      let lane=-1;
      for(let i=0;i<targets.length&&enabled();i++){
        const q=targets[i];
        if(!eligible59(q))continue;
        const count=i?1:4-targets.length;
        const uv=project(q.p);
        // 原地失效或只打在免伤层上时不扣槽。首束实损统一结算这一次齐射。
        if(!damage(q,power*count,'pressure58',null,q.p,uv))continue;
        if(shot.reserved59){
          close59(shot,true);
          armPower54('volley58',2.4);
          G.pressureShot58=0;G.volleyAt58=sim;G.surges58++;
          hitAudio57('volley58');
        }
        for(let j=0;j<count;j++,lane++){
          const dx=lane*Math.min(.047,.073*H/W);
          tracer([origin[0]+dx,origin[1]+.014*Math.abs(lane)],uv,'ice',1.25,
            {level:10,volley58:true},0,true);
        }
        if(!reduced&&fxQuality57()>0)burst(q.p.x,q.p.y,q.p.z,1.55,0x69fff1);
      }
    }finally{firing=false}
  }
  return {add,follow,armed,mark,release,status59,reserve59,close59};
})();
function addPressure58(kind){pressureKit58.add(kind)}
