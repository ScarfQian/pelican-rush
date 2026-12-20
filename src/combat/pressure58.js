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
  function mark(shot,q){
    if(shot?.armed58&&!shot.anchor58&&foe(q)&&armed())shot.anchor58=q;
  }
  function release(shot,origin){
    const anchor=shot?.anchor58;
    if(!anchor||!armed()||following||!powerReady54('volley58')||G.stage===3&&B.dead||!legendKit56.canProc57())return;
    // 等原有高阶炮、命中技与分身都完成，再从当前快照选敌。首领的多个部位只占一席。
    const targets=[],keys=new Set(),key=q=>q.type==='boss'?B:q.ref;
    if(G.stage===3)invalidateTargets57();
    const options=shootables();
    let closest=null,best=Infinity;
    for(const q of options){
      if(!alive(q)||!foe(q))continue;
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
      if(!alive(q)||!foe(q)||keys.has(key(q))||q.p.distanceToSquared(anchor.p)>18*18)continue;
      targets.push(q);keys.add(key(q));
    }
    if(!legendKit56.claimProc57())return;
    firing=true;
    try{
      armPower54('volley58',2.4);
      G.pressureShot58=0;G.volleyAt58=sim;G.surges58++;
      hitAudio57('volley58');
      const power=1.2+.24*shot.level;
      // 三束分配给至多三名敌人。落在同一个目标的束合并结算一次，不再触发主炮回调。
      let lane=-1;
      for(let i=0;i<targets.length&&enabled();i++){
        const q=targets[i];
        if(!alive(q))continue;
        const count=i?1:4-targets.length;
        const uv=project(q.p);
        for(let j=0;j<count;j++,lane++){
          const dx=lane*Math.min(.047,.073*H/W);
          tracer([origin[0]+dx,origin[1]+.014*Math.abs(lane)],uv,'ice',1.25,
            {level:10,volley58:true},0,true);
        }
        damage(q,power*count,'pressure58',null,q.p,uv);
        if(!reduced&&fxQuality57()>0)burst(q.p.x,q.p.y,q.p.z,1.55,0x69fff1);
      }
    }finally{firing=false}
  }
  return {add,follow,armed,mark,release};
})();
function addPressure58(kind){pressureKit58.add(kind)}
