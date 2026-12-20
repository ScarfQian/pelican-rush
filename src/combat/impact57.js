// 命中效果只消费已经结算的结果。所有时间使用模拟时钟，不改车速、碰撞和计分。
const ink57={normal:'#73efff',armor:'#a4bfd5',weak:'#ffe361',crit:'#ff993b',
  break:'#d8ffff',elite:'#ffd858',interrupt:'#ffdc49',auto:'#c9dbe6',kill:'#6ef5ff'};
const impactLife57={normal:.116,armor:.09,weak:.18,crit:.16,break:.94,elite:.52,interrupt:.43,auto:.09,kill:.25};
const marks57=[],impactRank57=['auto','normal','armor','kill','crit','weak','break','elite','interrupt'];
let muzzle57=null,aimMark57=null,hitTint57=null,legendPaint57='';
function clearImpacts57(){
  marks57.length=0;aimMark57=muzzle57=hitTint57=null;legendPaint57='';
  invalidateTargets57();
}
function shotPaint57(shot){
  const id=endless?legendKit56.specId():'';
  return ({siege:'#ff8c39',prism:'#cc9eff',volley:'#40f7ed'})[id]||
    (shot.charged||G.overdrive?'#ffe567':
    ['','#49dfff','#5edbff','#55ead8','#ffde71','#29ddff','#89faff','#a9baff','#e29bff','#ffbd4d','#54ffe1'][shot.level]);
}
function fireCue57(shot,origin){
  const rate=G.cadence/Math.max(.01,G.wait);
  const base=shot.charged?1.16:[0,.44,.48,.54,.48,.89,.8,.67,.69,.98,1][shot.level]||.8;
  G.recoil=reduced?0:base*Math.min(1,Math.sqrt(6/Math.max(rate,1)));
  muzzle57={origin,at:sim,power:base,paint:shotPaint57(shot),arms:shot.level===10?8:shot.level===7?3:5};
  fireAudio57(shot);
}
function defenseCue57(kind,src){
  const side=Number.isFinite(src)?src-G.x:0;
  if(kind==='hurt'||!hitTint57||sim-hitTint57.at>.3)hitTint57={kind,side:abs(side)>.22?Math.sign(side):0,at:sim};
  if(kind==='hurt')audioDanger57();
  hitAudio57(kind);
}
function impact57(kind,at,own=false,host=null){
  const level=impactRank57.indexOf(kind),direct=own||level>=6;
  if(own&&(!aimMark57||G.hit<=0||aimMark57.at!==sim||aimMark57.level<=level)){
    G.hit=kind==='armor'?.09:kind==='normal'?.075:.12;
    aimMark57={at:sim,level,kind};
  }
  if(kind==='elite')G.eliteStart57=sim;
  if(kind==='interrupt')invalidateTargets57();
  if(direct)hitAudio57(kind==='kill'?'normal':kind);
  if(!direct&&kind!=='kill')kind='auto';
  if(!own&&kind==='auto'&&fxQuality57()===0)return;
  const uv=at?.isVector3?project(at):[.5,.41];
  if(!(uv[0]>-.08&&uv[0]<1.08&&uv[1]>-.08&&uv[1]<1.08))return;
  const u=uv[0],v=uv[1],age=impactLife57[kind];
  // 同一目标上的密集子弹合并，低优先级标记不顶掉破甲和反制。
  for(let i=marks57.length-1;i>=0;i--){
    const prev=marks57[i];
    if(sim-prev.at>.045)break;
    if(kind===prev.kind&&(host?host===prev.host:abs(u-prev.u)+abs(v-prev.v)<.015))return;
  }
  const cap=[7,12,20,27][fxQuality57()];
  if(marks57.length>=cap){
    const i=marks57.findIndex(m=>m.level<=level||sim-m.at>=m.age);
    if(i<0)return;
    marks57.splice(i,1);
  }
  if(kind==='kill'||kind==='elite')legendPaint57=cosmetic57()?.kill||'';
  const color=(kind==='kill'||kind==='elite')&&legendPaint57||ink57[kind];
  marks57.push({kind,level:kind==='auto'?0:level,age,at:sim,u,v,color,host,amount:kind==='elite'?(G.surge54===2?2:1):0});
}
function drawMarks57(){
  const scale=clamp(Math.min(W,H)/840,.65,1.32);
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  for(let i=marks57.length-1;i>=0;i--){
    const m=marks57[i],t=(sim-m.at)/m.age;
    if(t>=1||t<0){marks57.splice(i,1);continue}
    const x=m.u*W,y=m.v*H,k=m.kind;
    const chip=k==='break',elite=k==='elite',gold=k==='interrupt',steel=k==='armor',crit=k==='crit';
    const wave=chip?t*m.age/.30:elite?t*m.age/.25:t;
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    ctx.strokeStyle=ctx.fillStyle=m.color;
    if(k==='auto'){
      ctx.globalAlpha=1-t;ctx.beginPath();ctx.arc(0,0,3,0,TAU);ctx.fill();ctx.restore();continue;
    }
    if(wave<1){
      const w=reduced?.18:wave,rad=7+Math.sqrt(w)*(gold?56:elite?46:chip?31:steel?9:18);
      ctx.globalAlpha=(1-wave)*.93;ctx.lineWidth=gold||elite?4:2.7;
      if(!steel&&k!=='normal'){
        ctx.beginPath();ctx.arc(0,0,rad,0,TAU);ctx.stroke();
        if(gold||k==='weak'){
          ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,rad+5,0,TAU);ctx.stroke();
        }
      }
      if(chip&&wave<.27){ctx.fillStyle='#fff';ctx.globalAlpha=.55*(1-wave/.27);ctx.fill();ctx.fillStyle=m.color;ctx.globalAlpha=1-wave}
      const count=gold?4:crit?6:elite||chip?(fxQuality57()>=2?11:6):4;
      ctx.beginPath();
      for(let n=0;n<count;n++){
        const a=TAU*n/count+(.11*n*n)%1,dx=cos(a),dy=sin(a);
        const len=rad*(.85+.24*sin(n*4)),sz=(chip||elite?9:steel?5:7)*(1-.5*w);
        ctx.moveTo(dx*len,dy*len);
        if(chip||elite){
          ctx.lineTo(dx*(len+sz)-dy*4,dy*(len+sz)+dx*4);
          ctx.lineTo(dx*(len+sz*1.6),dy*(len+sz*1.6));ctx.closePath();
        }else ctx.lineTo(dx*(len+sz),dy*(len+sz));
      }
      if(chip||elite)ctx.fill();else ctx.stroke();
    }
    if(chip||gold){
      ctx.globalAlpha=Math.min(1,(1-t)*3.5);ctx.font='900 18px sans-serif';
      ctx.strokeStyle='#092341';ctx.lineWidth=4;ctx.textAlign='center';
      const msg=gold?'打断':'破甲',yy=-30-(reduced?0:14*t);
      ctx.strokeText(msg,0,yy);ctx.fillText(msg,0,yy);
    }
    ctx.restore();
    if(elite){
      const f=reduced?1:Math.max(0,(t-.16)/.84)**2;
      const a=mix(x,Math.min(119,W*.23),f),b=mix(y,Math.min(140,H*.23),f)-(reduced?0:sin(f*PI)*45);
      ctx.save();ctx.translate(a,b);ctx.strokeStyle='#102e4c';ctx.lineWidth=4;
      ctx.fillStyle=m.color;ctx.textAlign='center';ctx.font='900 18px sans-serif';
      ctx.strokeText('◆ +'+m.amount,0,0);ctx.fillText('◆ +'+m.amount,0,0);ctx.restore();
    }
  }
  if(muzzle57&&!reduced&&sim-muzzle57.at<.047){
    const m=muzzle57,r=scale*m.power*24;
    ctx.save();ctx.translate(m.origin[0]*W,m.origin[1]*H);ctx.globalAlpha=.83*(1-(sim-m.at)/.047);
    ctx.fillStyle=m.paint;ctx.beginPath();
    for(let i=0;i<m.arms*2;i++){const a=PI*i/m.arms,d=i%2?r:r*.33;ctx.lineTo(cos(a)*d,sin(a)*d)}
    ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,r*.28,0,TAU);ctx.fill();ctx.restore();
  }
  ctx.restore();
}
function aimCue57(r){
  if(!aimMark57||G.hit<=0)return;
  const k=aimMark57.kind,a=k==='armor',strong=aimMark57.level>=4;
  ctx.save();ctx.rotate(PI/4);ctx.strokeStyle=ink57[k];ctx.lineWidth=a?2.4:strong?4:3;
  for(let i=0;i<4;i++){
    ctx.beginPath();ctx.moveTo(0,-r-3);ctx.lineTo(0,-r-(a?8:strong?16:11));ctx.stroke();
    if(k==='crit'){ctx.beginPath();ctx.moveTo(3,-r-4);ctx.lineTo(3,-r-12);ctx.stroke()}
    if(k==='weak'){ctx.beginPath();ctx.moveTo(-4,-r-13);ctx.lineTo(0,-r-17);ctx.lineTo(4,-r-13);ctx.stroke()}
    ctx.rotate(PI/2);
  }
  ctx.restore();
}
