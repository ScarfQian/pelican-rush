// 接收真实命中结果。打断的充能先于任何画质、距离与可见性裁剪。
const ink57={normal:'#73efff',block:'#56baff',armor:'#a4bfd5',ice:'#a4f9ff',weak:'#ffe361',crit:'#ff993b',
  break:'#d8ffff',elite:'#ffd858',interrupt:'#ffdc49',auto:'#c9dbe6',kill:'#6ef5ff'};
const impactLife57={normal:.078,block:.168,armor:.105,ice:.18,weak:.18,crit:.145,break:.57,elite:.58,interrupt:.53,auto:.067,kill:.215};
const marks57=[],impactRank57=['auto','block','normal','armor','ice','kill','crit','weak','break','elite','interrupt'];
let muzzle57=null,aimMark57=null,hitTint57=null,legendPaint57='';
function clearImpacts57(){
  marks57.length=0;aimMark57=muzzle57=hitTint57=null;legendPaint57='';
  invalidateTargets57();barrelTrim58.reset();strikeScene59.clear();
}
function shotPaint57(shot){
  if(shot.volley58)return '#55ffe7';
  if(shot.perfect)return '#ffce31';
  const ray=barrelTrim58.paint()?.ray;
  if(ray)return ray;
  const id=endless?legendKit56.specId():'';
  return ({siege:'#ff8c39',prism:'#cc9eff',volley:'#40f7ed'})[id]||
    (shot.charged||G.overdrive?'#ffe567':specials.includes(shot.style)?rayInk57[shot.style]:
    ['','#49dfff','#5edbff','#55ead8','#ffde71','#29ddff','#89faff','#a9baff','#e29bff','#ffbd4d','#54ffe1'][shot.level]);
}
function fireCue57(shot,origin){
  const rate=G.cadence/Math.max(.01,G.wait);
  const base=shot.perfect?1.31:shot.charged?1.16:[0,.44,.48,.54,.48,.89,.8,.67,.69,.98,1][shot.level]||.8;
  G.recoil=reduced?0:base*Math.min(1,Math.sqrt(6/Math.max(rate,1)));
  muzzle57={origin,at:sim,power:base,paint:shotPaint57(shot),level:shot.level,charged:shot.charged,perfect:shot.perfect};
  fireAudio57(shot);
}
function defenseCue57(kind,src){
  const side=Number.isFinite(src)?src-G.x:0;
  if(kind==='hurt'||!hitTint57||sim-hitTint57.at>.3)hitTint57={kind,side:abs(side)>.22?Math.sign(side):0,at:sim};
  if(kind==='hurt')audioDanger57();
  hitAudio57(kind);
}
function impact57(kind,at,own=false,host=null,u,v){
  const level=impactRank57.indexOf(kind),direct=own||level>=impactRank57.indexOf('break');
  if(own&&(!aimMark57||G.hit<=0||aimMark57.at!==sim||aimMark57.level<=level)){
    G.hit=kind==='armor'?.09:kind==='normal'?.075:kind==='block'?.145:.12;
    aimMark57={at:sim,level,kind};
  }
  if(kind==='elite')G.eliteStart57=sim;
  if(kind==='interrupt'){addPressure58('interrupt');invalidateTargets57()}
  if(direct)hitAudio57(kind);
  if(!direct&&kind!=='kill')kind='auto';
  if(u===undefined)[u,v]=at?.isVector3?project(at):[.5,.41];
  if(!(u>-.08&&u<1.08&&v>-.08&&v<1.08))return;
  const age=impactLife57[kind],rank=kind==='auto'?0:level;
  // 同一目标上的密集子弹合并，低优先级标记不顶掉破甲和反制。
  for(let i=marks57.length-1;i>=0;i--){
    const prev=marks57[i];
    if(sim-prev.at>.045)break;
    if(kind===prev.kind&&(host?host===prev.host:abs(u-prev.u)+abs(v-prev.v)<.015))return;
  }
  const cap=reduced?7:[7,12,20,27][fxQuality57()];
  if(marks57.length>=cap){
    const i=marks57.findIndex(m=>m.level<=rank||sim-m.at>=m.age);
    if(i<0)return;
    marks57.splice(i,1);
  }
  if(kind==='kill'||kind==='elite')legendPaint57=barrelTrim58.paint()?.kill||'';
  const color=(kind==='kill'||kind==='elite')&&legendPaint57||ink57[kind];
  marks57.push({kind,level:rank,age,at:sim,u,v,color,host,amount:kind==='elite'?(G.surge54===2?2:1):0});
}
// 低画质与减少动态效果保留材质轮廓，减掉碎片飞散。所有路径以真实接触点为原点。
function hitShape58(k,t){
  const age=reduced?.23:t,r=5+age*8;
  ctx.save();ctx.lineWidth=2.2;ctx.globalAlpha=(1-t)*.97;
  ctx.beginPath();
  if(k==='weak'){
    ctx.arc(0,0,3,0,TAU);ctx.fill();ctx.beginPath();
    for(let i=0;i<4;i++){
      const h=8+(1-age)*7;
      ctx.moveTo(-4,-h-4);ctx.lineTo(0,-h);ctx.lineTo(4,-h-4);ctx.rotate(PI*.5);
    }
  }else if(k==='ice'){
    for(let i=0;i<6;i++){
      const l=r+(i%2?5:11);
      ctx.moveTo(0,-2);ctx.lineTo(2,-r);ctx.lineTo(-1,-l);
      ctx.moveTo(2,-r);ctx.lineTo(6,-r-2);ctx.rotate(TAU/6);
    }
  }else if(k==='block'){
    ctx.fillStyle='#103359';ctx.lineWidth=2.3;
    ctx.moveTo(-10,-7);ctx.lineTo(0,-11);ctx.lineTo(10,-7);
    ctx.quadraticCurveTo(11,5,0,11);ctx.quadraticCurveTo(-11,5,-10,-7);ctx.closePath();
    ctx.fill();ctx.moveTo(-4,0);ctx.lineTo(4,0);
  }else if(k==='armor'){
    ctx.moveTo(-r,-6);ctx.lineTo(0,-9);ctx.lineTo(r,-6);ctx.lineTo(r*.83,3);
    ctx.lineTo(0,10);ctx.lineTo(-r*.83,3);ctx.closePath();ctx.moveTo(-4,0);ctx.lineTo(4,0);
  }else if(k==='kill'||k==='interrupt'){
    ctx.rotate(PI*.25);ctx.lineWidth=k==='interrupt'?4:2.5;
    for(let i=0;i<4;i++){
      ctx.moveTo(0,r*.47);ctx.lineTo(0,r+6);
      if(k==='interrupt'){ctx.moveTo(-5,r+10);ctx.lineTo(5,r+10)}
      ctx.rotate(PI*.5);
    }
  }else if(k==='elite'){
    ctx.moveTo(-13,-6);ctx.lineTo(-6,0);ctx.lineTo(0,-11);ctx.lineTo(6,0);ctx.lineTo(13,-6);
    ctx.lineTo(9,6);ctx.lineTo(-9,6);ctx.closePath();ctx.moveTo(-8,10);ctx.lineTo(8,10);
  }else if(k==='break'){
    ctx.moveTo(-4,-13);ctx.lineTo(3,-4);ctx.lineTo(-3,2);ctx.lineTo(5,12);
  }
  ctx.stroke();ctx.restore();
}
function drawNozzle58(m,scale){
  const level=m.level,age=(sim-m.at)/(m.perfect?.135:m.charged?.102:.068),r=scale*m.power*(touch?19:24);
  if(reduced||age<0||age>=1)return;
  ctx.save();ctx.translate(m.origin[0]*W,m.origin[1]*H);
  ctx.globalAlpha=.84*(1-age);ctx.fillStyle=ctx.strokeStyle=m.paint;
  ctx.lineWidth=Math.max(1.4,scale*2.8);ctx.scale(r,r);ctx.lineWidth/=r;
  ctx.beginPath();
  if(m.charged){
    // 完美炮的外环向内收、四角向外展开。用轮廓区分两档，避免仅靠颜色辨别。
    ctx.arc(0,0,.4+.65*age,0,TAU);ctx.stroke();
    if(m.perfect){
      ctx.strokeStyle='#fff7c0';ctx.beginPath();ctx.arc(0,0,1.1-.56*age,0,TAU);ctx.stroke();
      ctx.rotate(PI*.25);ctx.beginPath();
      for(let i=0;i<4;i++){
        ctx.moveTo(-.13,-.56);ctx.lineTo(0,-1.35-age*.45);
        ctx.lineTo(.13,-.56);ctx.closePath();ctx.rotate(PI*.5);
      }
      ctx.fill();
    }
  }else if(level<=3){
    // 一、二、三股短水柱，与实体枪管和实际散射数一致。
    for(let i=0;i<level;i++){
      const x=(i-(level-1)/2)*.87;
      ctx.moveTo(x*.47,0);ctx.quadraticCurveTo(x-.35,-.54,x,-1.32);
      ctx.quadraticCurveTo(x+.35,-.54,x*.47,0);
    }
    ctx.fill();
  }else if(level===4||level===9){
    for(const s of [-1,1]){
      const x=s*(level===9?.47:.22);
      ctx.moveTo(x,.4);ctx.lineTo(x,level===9?-1.67:-.98);
      if(level===9){ctx.moveTo(x*1.4,-.56);ctx.lineTo(x,-1)}
    }
    ctx.stroke();
  }else if(level===5||level===6||level===10){
    const count=level===10?3:level===6?2:1;
    for(let i=0;i<count;i++){
      ctx.beginPath();const radius=.45+i*.29+age*.52;
      ctx.ellipse(0,-.28*i,radius,radius*(level===6?.49:.87),0,0,TAU);ctx.stroke();
    }
  }else if(level===7){
    for(let j=0;j<3;j++){
      ctx.moveTo(0,0);ctx.lineTo(-.17,-.52);ctx.lineTo(.14,-.59);ctx.lineTo(-.1,-1.36);ctx.rotate(TAU/3);
    }
    ctx.stroke();
  }else{
    ctx.moveTo(0,-1.4);ctx.lineTo(.56,0);ctx.lineTo(0,1.4);ctx.lineTo(-.56,0);ctx.closePath();ctx.fill();
  }
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,.24,0,TAU);ctx.fill();ctx.restore();
}
function drawMarks57(){
  const scale=clamp(Math.min(W,H)/840,.65,1.32);
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  for(let i=marks57.length-1;i>=0;i--){
    const m=marks57[i],t=(sim-m.at)/m.age;
    if(t>=1||t<0){marks57.splice(i,1);continue}
    const x=m.u*W,y=m.v*H,k=m.kind;
    const chip=k==='break',elite=k==='elite',gold=k==='interrupt',steel=k==='armor',crit=k==='crit';
    const wave=chip?t*m.age/.205:elite?t*m.age/.218:t;
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    ctx.strokeStyle=ctx.fillStyle=m.color;
    if(k==='auto'){
      ctx.globalAlpha=(1-t)*.76;ctx.beginPath();ctx.arc(0,0,2.5,0,TAU);ctx.fill();ctx.restore();continue;
    }
    if(wave<1&&k!=='normal'&&!crit)hitShape58(k,wave);
    if(k!=='block'&&wave<1&&(!reduced||k==='normal'||crit)){
      const w=reduced?.18:wave,rad=7+Math.sqrt(w)*(gold?48:elite?42:chip?31:steel?9:18);
      ctx.globalAlpha=(1-wave)*.93;ctx.lineWidth=gold||elite?4:2.7;
      if(!steel&&k!=='normal'&&k!=='ice'&&k!=='kill'){
        ctx.beginPath();ctx.arc(0,0,rad,0,TAU);ctx.stroke();
        if(gold||k==='weak'){
          ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,rad+5,0,TAU);ctx.stroke();
        }
      }
      if(chip&&wave<.27){ctx.fillStyle='#fff';ctx.globalAlpha=.27*(1-wave/.27);ctx.fill();ctx.fillStyle=m.color;ctx.globalAlpha=1-wave}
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
  if(muzzle57)drawNozzle58(muzzle57,scale);
  ctx.restore();
}
function aimCue57(r){
  if(!aimMark57||G.hit<=0)return;
  const k=aimMark57.kind,a=k==='armor',strong=aimMark57.level>=impactRank57.indexOf('kill');
  if(k==='block'){
    ctx.save();ctx.translate(0,r+24);ctx.strokeStyle=ink57.block;
    hitShape58(k,clamp(1-G.hit/.145,0,1));ctx.restore();return;
  }
  ctx.save();ctx.rotate(PI/4);ctx.strokeStyle=ink57[k];ctx.lineWidth=a?2.4:strong?4:3;
  for(let i=0;i<4;i++){
    ctx.beginPath();ctx.moveTo(0,-r-3);ctx.lineTo(0,-r-(a?8:strong?16:11));ctx.stroke();
    if(k==='crit'){ctx.beginPath();ctx.moveTo(3,-r-4);ctx.lineTo(3,-r-12);ctx.stroke()}
    if(k==='weak'){ctx.beginPath();ctx.moveTo(-4,-r-13);ctx.lineTo(0,-r-17);ctx.lineTo(4,-r-13);ctx.stroke()}
    ctx.rotate(PI/2);
  }
  ctx.restore();
}
