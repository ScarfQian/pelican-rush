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
function drawSkillFX(){
  if(!endless||G.state==='home')return;
  ctx.save();
  const screen=p=>{const a=project(p);return [a[0]*W,a[1]*H]};
  const size=(p,r)=>clamp(H*r/Math.max(1.5,view.position.z-p.z),4,H*.26);
  ctx.lineCap='round';
  for(const v of R.vortices){
    const [x,y]=screen(v.p),radius=size(v.p,v.radius);
    ctx.save();ctx.translate(x,y);
    ctx.strokeStyle=evolved('blizzard')?'#a2fcff':'#eed9ff';
    ctx.fillStyle='rgba(61,29,141,.17)';ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(0,0,radius,.61*radius,0,0,TAU);ctx.fill();
    for(let i=0;i<5;i++){
      ctx.beginPath();
      for(let j=0;j<25;j++){
        const a=i*TAU/5+sim*3+j*.074,d=radius*(.075+j/26);
        ctx.lineTo(cos(a)*d,sin(a)*d*.61);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  R.frames=R.frames.filter(m=>sim<m.end);
  for(const m of R.frames){
    const [x,y]=screen(m.p);
    ctx.save();ctx.strokeStyle=ctx.fillStyle=m.color;ctx.lineWidth=3;
    if(m.b){
      const [bx,by]=screen(m.b),t=clamp(1-(m.end-sim)/.21,0,1);
      const point=v=>[mix(x,bx,v)+sin(v*PI)*m.sign*35,mix(y,by,v)-sin(v*PI)*m.arc*61];
      ctx.beginPath();
      for(let k=0;k<=8;k++)ctx.lineTo(...point(Math.max(0,t-.22+k*.0275)));
      ctx.stroke();
      const tip=point(t);ctx.beginPath();ctx.arc(...tip,5,0,TAU);ctx.fill();
    }else{
      const q=(m.end-sim)/.32;ctx.globalAlpha=q;
      for(let i=0;i<12;i++){
        const a=i*TAU/12,r=size(m.p,m.radius)*(1.34-q);
        ctx.beginPath();ctx.moveTo(x+cos(a)*r*.27,y+sin(a)*r*.27);
        ctx.lineTo(x+cos(a)*r,y+sin(a)*r);ctx.stroke();
      }
    }
    ctx.restore();
  }
  if(ability('frost'))for(const q of shootables()){
    if(!chilled(foeID(q)))continue;
    const [x,y]=screen(q.p),r=size(q.p,q.r);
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
function drawDamage54(){
  const tags=powerClock54.labels;
  if(!endless||!tags.length||G.state==='home')return;
  const now=G.elapsed,life=.66;
  while(tags.length&&now-tags[0].at>=life)tags.shift();
  if(!tags.length)return;
  const base=clamp(Math.min(W,H)*.026,14,25);
  ctx.save();
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
  ctx.strokeStyle='#082742';ctx.lineWidth=base*.21;
  for(const tag of tags){
    const [prefix,color]=damageInk54[tag.kind];
    const t=clamp((now-tag.at)/life,0,1),side=tag.slot%2?1:-1;
    const emph=tag.kind==='crit'||tag.kind==='weak';
    const size=base*(tag.auto?.7:tag.kind==='armor'?.8:emph?1.25:1)*(reduced?1:1+.13*sin(Math.min(1,t*3)*PI));
    const x=clamp(tag.u*W+side*base*(3.25+(reduced?0:t*1.05)),3.25*base,W-3.25*base);
    const y=clamp(tag.v*H+base*(.95+1.37*Math.floor(tag.slot/2)-(reduced?0:t*1.7)),base,H-base);
    const n=tag.amount<.05?'<0.1':tag.amount<10?tag.amount.toFixed(1):Math.round(tag.amount);
    const value=prefix+n;
    ctx.globalAlpha=Math.min(1,(1-t)*2.8);
    ctx.font='900 '+Math.round(size)+'px sans-serif';ctx.fillStyle=color;
    ctx.strokeText(value,x,y,base*6.2);ctx.fillText(value,x,y,base*6.2);
  }
  ctx.restore();
}
