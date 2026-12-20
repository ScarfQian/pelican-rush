sourceNames54.mimic59='夺招反击';
function resetCounter59(){
  Object.assign(G,{trueHits59:0,weakHits59:0,cannonHits59:0,perfectDodges59:0,steps59:0,deepSeconds59:0,
    stolen59:0,imprint59:-1,peak59:null,lights59:Array(8).fill(0),mimic59:null,offer59:-1,trial59:null,echo59:null,wind59:false});
  styles59.reset();
}
function counterBoss59(){
  G.echo59=null;G.wind59=false;G.trial59=null;
  if(!endless||practice56||weekly56||G.secret||isRush58()&&rushMode58.bosses)return;
  G.trial59={isle:G.map,start:G.breaks55,count:0,won:false};
}
function winMove59(){
  const m=G.trial59;
  if(!m||m.won||G.stage!==3)return;
  m.won=true;
  addText('破解成功 · 击败首领后夺招','#ffe278',.31,.60,1.12);
  sound('gold');
}
function onImpact59(q,info){
  if(!info.primary||info.amount<=0)return;
  const enemy=q.type==='boss'||q.type==='object'&&(q.ref.monsterId||seaNames[q.ref.kind]);
  if(!enemy)return;
  G.trueHits59++;
  if(info.weak)G.weakHits59++;
  if(info.perfect)G.cannonHits59++;
  styles59.impact(q,info);
  const m=G.trial59;
  if(m&&!m.won&&q.type==='boss'&&G.stage===3){
    if(info.weak)m.count++;
    if(m.isle===1&&info.charged&&info.weak||m.isle===3&&info.broken||
       m.isle===5&&m.count>=3||m.isle===6&&info.perfect)winMove59();
  }
  if(!G.mimic59||G.stage===3||G.secret)return;
  const id=G.mimic59.id;
  if(id===1&&info.charged||id===2&&info.perfect||id===3&&info.broken||id===5&&info.charged||id===6&&info.charged)useMove59(id,q);
}
function counterDodge59(){
  if(G.stage===3&&[0,2,4,7].includes(G.trial59?.isle))winMove59();
  const id=G.mimic59?.id;
  if(id===0||id===4)useMove59(id);
}
function clearedIsland59(){
  const n=G.map,trial=G.trial59;
  const won=trial?.isle===n&&(trial.won||G.breaks55>trial.start);
  G.offer59=won?n:-1;
  if(won){G.imprint59=n;G.stolen59++}
  G.lights59[n]|=1|(won?2:0)|(G.lastWin.clean?4:0)|(lap54()>=9?8:0)|(G.style59===islandStyle59(n)?16:0);
  G.trial59=null;G.echo59=null;G.wind59=false;
  sampleReplay59();
}
function offerSteal59(next){
  const n=G.offer59,old=G.mimic59,moves=CONFIG.counter59.moves,move=moves[n];
  G.offer59=-1;
  if(!move)return next();
  const equip=()=>{G.mimic59={id:n,uses:move.uses,at:0};next()};
  const held=old&&moves[old.id];
  const keep=held&&old.uses>0;
  expeditionPanel53('夺取招式 · '+move.name,'已破解'+regions[n].name+'首领 · 公路自动触发 · 同时携带一种',[
    {name:move.name,icon:regions[n].icon,tag:'夺招 · '+move.uses+' 次',shade:regions[n].shade,tint:regions[n].tint,
      desc:move.description+'。冷却 '+move.delay+' 秒。',action:keep?'替换原招式':'装备',next:equip},
    {name:keep?held.name:'轻装出发',icon:keep?regions[old.id].icon:'wind',tag:keep?'保留 · '+old.uses+' 次':'暂不装备',
      desc:keep?held.description+'。保留剩余次数和冷却。':'收藏照常点亮，下一次破解后还能重新选择。',action:'继续远征',next}
  ],true);
}
function lureTarget59(h,normal){
  const echo=G.echo59;
  return echo&&sim<echo.until&&!h.elite&&h.d<33&&!G.secret&&G.stage!==3?echo.x:normal;
}
function canMimic59(id){
  const m=G.mimic59;
  return m?.id===id&&m.uses>0&&sim>=m.at&&G.state==='race'&&G.hp>0&&!G.secret&&G.stage!==3&&!weekly56;
}
function payMove59(id){
  const move=CONFIG.counter59.moves[id];
  G.mimic59.at=sim+move.delay;G.mimic59.uses--;
  addText(move.name,'#9ffff3',.33,.53,.7);note(280,740,.13,.042,'triangle');
}
function ripple59(id,q){
  const center=q?q.p:new V(G.x,.7,0),radius=id===3?6.4:id===7?8:16;
  const targets=[];
  for(const enemy of shootables()){
    if(!alive(enemy)||enemy.type!=='object'||enemy.ref.passed)continue;
    const h=enemy.ref;
    if(!(h.monsterId||seaNames[h.kind])||h.d<=.8)continue;
    if(id===6){
      if(q.ref===h||h.d<=q.ref.d||h.d-q.ref.d>16||abs(h.x-q.ref.x)>1.55)continue;
    }else if(id===0){if(h.d>17||h.locked||h.elite)continue}
    else if(id===5){if(!h.move?.shot||h.d>33)continue}
    else if(enemy.p.distanceToSquared(center)>radius*radius)continue;
    if((id===1||id===2)&&(h.elite||h.locked))continue;
    targets.push(enemy);
    if(targets.length>=(id===6?2:5))break;
  }
  return targets;
}
function useMove59(id,q=null,landing=false){
  if(!landing&&!canMimic59(id))return;
  if(id===4){
    if(!hazards.some(h=>h.live&&h.monsterId&&!h.locked&&!h.elite&&h.d<33))return;
    G.echo59={x:clamp(G.x-(G.dx>=0?2.65:-2.65),-3.62,3.62),until:sim+2};
  }else if(id===7&&!landing){
    G.glideLeft+=.35;G.wind59=true;
  }else{
    const victims=ripple59(id,q);
    let removed=0;
    if(id===5)for(const h of hazards){
      if(h.live&&h.bolt53&&h.d>.85&&h.d<14){h.live=false;removed++}
    }
    if(!victims.length&&!removed&&!landing)return;
    if(removed)invalidateTargets57();
    for(const target of victims){
      if(!alive(target))continue;
      const h=target.ref;
      if(id===0){h.d+=3;h.ice=Math.max(.3,h.ice||0)}
      else if(id===1||id===2||id===5)h.ice=Math.max(h.ice||0,id===2?1.6:id===5?.9:1.2);
      else damage(target,id===3?5.2:id===6?3.2:4.2,'mimic59');
      if(!reduced&&fxQuality57()>0)burst(target.p.x,target.p.y,target.p.z,1.2,id===3?0xff8d39:0x5efaff);
    }
    if(!reduced&&(landing||id===0||id===5))burst(G.x,.3,-2,4.2,0x80ecff);
  }
  if(!landing)payMove59(id);
}
function counterHud59(){
  const line=$('move59'),trial=G.trial59,m=G.mimic59,moves=CONFIG.counter59.moves;
  let txt='';
  if(endless&&!weekly56&&!G.secret){
    if(G.stage===3&&trial){
      if(G.breaks55>trial.start&&!trial.won)winMove59();
      txt=trial.won?'已破解 · 击败后获得'+moves[trial.isle].name:'夺招 · '+moves[trial.isle].goal;
    }else if(m&&G.stage!==3&&m.uses>0){
      txt=moves[m.id].name+' ×'+m.uses+' · '+(m.at>sim?Math.ceil(m.at-sim)+' 秒':'就绪');
    }
  }
  if(line.hidden===!!txt)line.hidden=!txt;
  if(txt)hudText('move59',txt);
  const threatened=G.notice>0&&$('alert').classList.contains('danger')||G.stage===3&&B.charge>0&&B.charge<1.15;
  $('hud').classList.toggle('threat59',!!threatened);
}
