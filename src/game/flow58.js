// 速战从不申请排位票。练习构筑、专精和普通非排位分别保存。
let rushMode58=null, drillKit58=null,rapidStart58=false;
function isRush58(){return !!rushMode58&&solo56&&endless&&!practice56&&!weekly56}
function isDrill58(){return !!drillKit58&&practice56}
function mod58(id){return endless&&!weekly56&&!!R?.mods58?.includes(id)}
function waveEnabled58(){return endless&&solo56&&!practice56&&!weekly56&&!isRush58()&&!G.secret&&G.stage!==3}
function boostWave58(kind){
  if(!waveEnabled58()||G.state!=='race'||G.roadSeconds>=112)return;
  if(kind==='weak'){
    G.waveWeak58=sim-G.weakTime58<=1.1?G.waveWeak58+1:1;G.weakTime58=sim;
    if(G.waveWeak58<3)return;
    G.waveWeak58=0;
  }
  const length={elite:3.5,dodge:2,goal:3,weak:2,clean:5}[kind];
  if(!length)return;
  G.wave58=Math.min(5,G.wave58+length);
}
// 空档补给、首领预告、精英标记和备用契约保留时间节点。
// 所有奖励、受伤、冷却和升阶仍按有效游玩时间运行。
function advanceRoad58(dt){
  const t=G.roadSeconds;
  if(!waveEnabled58()){G.wave58=0;G.roadSeconds+=dt;return}
  if(t<65)G.cleanLeg58=G.wounds;
  const end=phaseEnds55()[4];
  if(t>=end&&!G.cleanPaid58){
    G.cleanPaid58=true;
    if(G.cleanLeg58===G.wounds)boostWave58('clean');
  }
  let extra=0;
  if(t>=112)G.wave58=0;
  if(G.wave58>0&&!(t>=50&&t<65)){
    extra=Math.max(0,Math.min(.30*Math.min(dt,G.wave58),28-G.extraRoad58));
    // 不让加速的一小步越过任何本来要在下一步发生的事件。
    for(const n of [...phaseEnds55(),...tourRules.runeSeconds,pactRules56.alternateAt,40,80]){
      if(n>t&&n<=t+dt+extra)extra=Math.min(extra,Math.max(0,n-t-dt));
    }
    G.wave58=Math.max(0,G.wave58-dt);
  }
  G.extraRoad58+=extra;
  G.roadSeconds+=dt+extra;
}
