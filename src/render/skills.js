// 弹道只表现已结算的攻击，不向战斗队列写回命中。
const secondTurret=group(duck,.265,1.083,-.259);
rod(secondTurret,ink,[0,0,0],[0,0,-.426],.086);
torus(secondTurret,flat(0x7cffff),0,0,-.438,.075,.019);
secondTurret.visible=false;
function sparkMark(p,color,radius){
  R.frames.push({p:p.clone(),color:'#'+color.toString(16).padStart(6,'0'),radius,end:sim+.32});
}
function guidedArc(from,to,style,i){
  const color=style==='gold'?'#ffdc4c':style==='ice'?'#84ffff':'#3db5ff';
  R.frames.push({p:from.clone(),b:to.clone(),color,sign:i%2?-1:1,arc:.7+.2*i,end:sim+.21});
}
const skillUV58=[0,0],skillCap58=[3,5,9,13];
function skillRadius58(p,r){return clamp(H*r/Math.max(1.5,view.position.z-p.z),4,H*.26)}
function drawSkillFX(){
  if(!endless||G.state==='home')return;
  const quality=reduced?0:fxQuality57(),simple=quality<2,frost=ability('frost');
  const frames=R.frames;
  let used=0;
  for(const m of frames)if(m.end>sim)frames[used++]=m;
  frames.length=used;
  if(!frost&&!used&&!R.vortices.length)return;
  ctx.save();
  ctx.lineCap='round';
  for(const v of R.vortices){
    project(v.p,skillUV58);
    const x=skillUV58[0]*W,y=skillUV58[1]*H,radius=skillRadius58(v.p,v.radius);
    if(x< -radius||x>W+radius||y< -radius||y>H+radius)continue;
    ctx.save();ctx.translate(x,y);
    ctx.strokeStyle=evolved('blizzard')?'#a2fcff':'#eed9ff';
    ctx.fillStyle='rgba(61,29,141,.11)';ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(0,0,radius,.61*radius,0,0,TAU);ctx.fill();
    const arms=reduced?0:simple?2:4,steps=simple?6:13;
    ctx.globalAlpha=.61;
    for(let i=0;i<arms;i++){
      for(let j=0;j<=steps;j++){
        const a=i*TAU/arms+sim*2.1+j*1.84/steps,d=radius*(.19+.81*j/steps);
        if(j===0)ctx.moveTo(cos(a)*d,sin(a)*d*.61);
        else ctx.lineTo(cos(a)*d,sin(a)*d*.61);
      }
    }
    ctx.stroke();
    ctx.restore();
  }
  for(let i=used-1;i>=Math.max(0,used-skillCap58[quality]);i--){
    const m=frames[i];project(m.p,skillUV58);
    const x=skillUV58[0]*W,y=skillUV58[1]*H;
    ctx.strokeStyle=ctx.fillStyle=m.color;ctx.lineWidth=2;
    if(m.b){
      project(m.b,skillUV58);
      const bx=skillUV58[0]*W,by=skillUV58[1]*H,t=clamp(1-(m.end-sim)/.21,0,1);
      const steps=simple?3:6;
      ctx.globalAlpha=reduced?.34:.69;
      ctx.beginPath();
      if(reduced){ctx.moveTo(x,y);ctx.lineTo(bx,by)}
      else for(let k=0;k<=steps;k++){
        const f=Math.max(0,t-.22*(1-k/steps)),bend=sin(f*PI);
        ctx.lineTo(mix(x,bx,f)+bend*m.sign*35,mix(y,by,f)-bend*m.arc*61);
      }
      ctx.stroke();
    }else{
      const q=(m.end-sim)/.32,n=simple?4:8,r=skillRadius58(m.p,m.radius)*(reduced?.77:1.27-q);
      ctx.globalAlpha=Math.min(.69,q);ctx.beginPath();
      for(let j=0;j<n;j++){
        const a=j*TAU/n,dx=cos(a)*r,dy=sin(a)*r;
        ctx.moveTo(x+dx*.53,y+dy*.53);ctx.lineTo(x+dx,y+dy);
      }
      ctx.stroke();
    }
  }
  ctx.globalAlpha=.73;
  if(frost)for(const q of shootables()){
    if(q.ref?.ice>0||!chilled(foeID(q)))continue;
    project(q.p,skillUV58);
    const x=skillUV58[0]*W,y=skillUV58[1]*H,r=skillRadius58(q.p,q.r);
    ctx.strokeStyle='#a2fcff';ctx.lineWidth=2.3;
    ctx.beginPath();
    for(let i=0;i<=6;i++)ctx.lineTo(x+cos(i*PI/3)*r,y+sin(i*PI/3)*r);
    ctx.stroke();
  }
  ctx.restore();
}

// 与积分飘字分开，向准星两侧展开。伤害记录按目标和类型合并，渲染只读其时间戳。
const damageInk54={
  normal:['','#fffef6'],armor:['▰ 护甲 ','#c0d6e4'],crit:['✦ 暴击 ','#ff9b40'],weak:['◎ 弱点 ','#ffe553'],
  ice:['冰 ','#91ffff'],bolt:['雷 ','#dfb6ff'],tide:['潮 ','#78ffc0']
};
const numberCap58=[3,4,6,8],numberSlots58=Array.from({length:8},()=>({tag:null,x:0,y:0,amount:0}));
function drawDamage54(aimX,aimY){
  const tags=powerClock54.labels;
  if(!endless||!tags.length||G.state==='home')return;
  const now=G.elapsed,life=.66;
  let expired=0;
  while(expired<tags.length&&now-tags[expired].at>=life)expired++;
  if(expired)tags.splice(0,expired);
  if(!tags.length)return;
  const base=clamp(Math.min(W,H)*.024,14,23),cap=numberCap58[reduced?0:fxQuality57()];
  // 在渲染缓冲中归并短时同类伤害。优先保留手动命中的弱点和暴击，归并值不写回战报。
  let count=0;
  for(let layer=0;layer<3;layer++){
    for(let j=tags.length-1;j>=0;j--){
      const tag=tags[j],emph=tag.kind==='crit'||tag.kind==='weak';
      if((tag.auto?2:emph?0:1)!==layer)continue;
      let i=0;
      for(;i<count;i++){
        const top=numberSlots58[i].tag;
        if(top.who===tag.who&&top.kind===tag.kind&&top.auto===tag.auto&&top.at-tag.at<=.32)break;
      }
      if(i<count){numberSlots58[i].amount+=tag.amount;continue}
      if(count>=cap)continue;
      const entry=numberSlots58[count++];
      entry.tag=tag;entry.amount=tag.amount;
    }
  }
  ctx.save();
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
  ctx.strokeStyle='#082742';ctx.lineWidth=base*.21;
  for(let i=0;i<count;i++){
    const entry=numberSlots58[i],tag=entry.tag,amount=entry.amount;
    const [prefix,color]=damageInk54[tag.kind]||damageInk54.normal;
    const t=clamp((now-tag.at)/life,0,1);
    const emph=tag.kind==='crit'||tag.kind==='weak';
    const size=base*(tag.auto?.78:tag.kind==='armor'?.85:emph?1.15:1)*(reduced?1:1+.09*sin(Math.min(1,t*3)*PI));
    const pad=base*3,center=tag.u*W;
    const side=center<pad*2?1:center>W-pad*2?-1:tag.slot%2?1:-1;
    let x=clamp(center+side*base*(2.65+(reduced?0:t*.65)),pad,W-pad);
    let y=clamp(tag.v*H+base*(.8+1.42*Math.floor(tag.slot/2)-(reduced?0:t*1.34)),base,H-base);
    // 给准星及两条冷却弧留出空白，相邻数字向上下错开。
    if(abs(x-aimX)<pad+35&&abs(y-aimY)<80){
      const direction=aimX<2*pad+38?1:aimX>W-2*pad-38?-1:side;
      x=clamp(aimX+direction*(pad+38),pad,W-pad);
    }
    const step=base*1.35*(y>H*.74?-1:1);
    let fits=false;
    for(let row=0;row<4;row++){
      fits=true;
      for(let j=0;j<i;j++){
        const prev=numberSlots58[j];
        if(abs(x-prev.x)<pad*1.6&&abs(y-prev.y)<base*1.25){fits=false;break}
      }
      if(fits)break;
      y+=step;
    }
    entry.x=x;entry.y=fits?y:-100;entry.tag=null;
    if(!fits||y<base||y>H-base)continue;
    const n=amount<.05?'<0.1':amount<10?amount.toFixed(1):Math.round(amount);
    const value=prefix+n;
    ctx.globalAlpha=Math.min(tag.auto?.72:1,(1-t)*2.8);
    ctx.font='900 '+Math.round(size)+'px sans-serif';ctx.fillStyle=color;
    ctx.strokeText(value,x,y,pad*1.95);ctx.fillText(value,x,y,pad*1.95);
  }
  ctx.restore();
}
