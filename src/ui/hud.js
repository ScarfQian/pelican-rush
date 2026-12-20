function htmlIf(el,s){if(el.__last!==s){el.innerHTML=s;el.__last=s}}
function hudText(id,value){
  const el=$(id),text=String(value);
  if(el.textContent!==text)el.textContent=text;
}
function tideHud54(){
  const el=$('tidePanel54');
  el.hidden=!endless;
  if(!endless)return;
  const f=combatForm54(),next=CONFIG.power.forms[f+1];
  hudText('formLine54',form54()+(next?' · '+G.voyages+'/'+next.bosses+' 圈':' · 完成突破'));
  const phase=G.stage===3?'首领决战':G.secret?'寻宝':tide54.phases[Math.max(0,G.tidePhase54)]||'换段';
  const ends=phaseEnds55(),road=G.stage!==3&&!G.secret;
  const elite=road&&(G.tidePhase54===1||G.tidePhase54===4)?ends[G.tidePhase54]:0;
  const lead=elite?elite-G.roadSeconds:0;
  const line=practice56?'试炼 · 潮位 '+G.tide56:weekly56?'每周三岛 · '+Math.min(3,G.voyages+1)+' / 3':lead>0&&lead<=6?'精英将至 · '+Math.ceil(lead)+' 秒':G.cycle+' 周目 · '+phase;
  hudText('tideLine54',line+(!practice56&&G.stage===3&&G.tide56?' · 潮位 '+G.tide56:''));
  const t=G.roadSeconds;
  el.style.setProperty('--distance54',Math.min(1,t/routeLength));
  el.classList.toggle('intense',G.stage===3||[2,5].includes(G.tidePhase54));
}
function drawHud(){
  const seconds=Math.max(0,Math.ceil(G.time));
  hudText('time',timeLabel(endless?G.elapsed:seconds));
  $('clock').classList.toggle('danger',!endless&&seconds<=10);
  $('rankFlash').hidden=!endless||!G.rankFx;
  if(endless){
    const segment=G.elapsed%unitTime;
    hudText('tier','第 '+(G.rank+1)+' 阶');
    hudText('nextRank',practice56?'练习':Math.ceil(unitTime-segment)+'s 升级');
    const held=$('holdCards55'),recent=R.lastAuto55;
    const hand=R.pending.length&&!R.cards.length;
    held.hidden=!hand&&!(recent&&G.elapsed<recent.until);
    if(!held.hidden)hudText('holdCards55',hand?
      (G.stage===3||G.secret?'战后':'休整')+'选卡 ×'+R.pending.length:
      '自动 · '+recent.name+' ×'+recent.count);
    $('rankBar').style.width=(segment/unitTime*100)+'%';
    $('rankBox').classList.toggle('levelUp',G.rankFx>0);
    hudText('powerRead','伤害 +'+rankDamage(G.rank)+'%');
    hudText('rateRead','射速 +'+rate54(G.rank)+'%');
  }
  hudText('speed',Math.round(G.v*3.6));hudText('gameScore',G.score);
  $('combo').hidden=G.combo<1;
  const tier=multiplier(),word=({1:'GOOD',2:'GREAT',3:'AWESOME',5:'AMAZING',8:'LEGENDARY'})[tier];
  hudText('combo',word+' '+G.combo+' ×'+tier);
  $('tip').style.opacity=G.notice?0:clamp(G.toast*3.12,0,1);
  $('alert').hidden=!G.notice;
  if(!G.secret)drawContract();
  else $('place').hidden=G.secret!=='gold';
  tourHud53();drawPact56();
  $('bossPanel').hidden=G.stage!==3;
  if(G.stage===3)bossHud53();
  $('energy').style.width=(G.super?100*G.super/G.superDuration:G.energy)+'%';
  $('nitro').style.width=(100*G.nitro/G.maxNitro)+'%';
  hudText('percent',G.super?Math.ceil(G.super)+'s':Math.floor(G.energy)+'%');
  $('ult').classList.toggle('ready',G.energy>=100||G.super>0);
  htmlIf($('hearts'),icon('heart').repeat(G.hp)+icon('heart').replace('class="ico"','class="ico lost"').repeat(Math.max(0,G.maxHp-G.hp)));
  impactHud();
  tideHud54();
  htmlIf($('model'),'<b>Lv.'+gun54()+'</b>'+(G.special&&!G.super?lootInfo[G.fxMode][0]:gunName54())+'<small>'+coreMeter()+'</small>');
  const tags=[];
  const tag=(i,label)=>tags.push('<span>'+icon(i)+label+'</span>');
  if(endless){
    const carry=(icon,name,t)=>{if(t>0)tag(icon,name+' '+(Math.ceil(t*10)/10).toFixed(1)+'s')};
    carry('snowflake','冰冻 · 横闪',G.frozen54);
    if(G.chill54&&!G.frozen54)tag('snowflake','寒气 '+Math.ceil(G.chill54)+'%');
    carry('seal-warning','中毒',G.poison54);
    carry('seal-warning','诅咒',G.curse54);
    carry('lightning','冷却加速',G.wash54);
    carry('fire','漂移增伤',G.driftPower54);
  }
  if(G.overdrive)tag('fire','×2 · '+Math.ceil(G.overdrive)+'s');
  if(G.special&&!G.super)tag(lootInfo[G.fxMode][2],Math.ceil(G.special)+'s');
  if(G.shield)tag('shield','护盾 ×1');
  const guard=guardName(),duration=G.super||G.inv||G.saved||G.ifr;
  if(guard)tag(G.inv||G.super?'star':'shield',guard+' '+(Math.ceil(duration*10)/10).toFixed(1)+'s');
  if(G.mag)tag('magnet',Math.ceil(G.mag)+'s');
  if(G.pet||ability('duck'))tag('bird',G.pet&&ability('duck')?'双炮':'小鸭');
  if(ability('shell')&&!G.shield)tag('shield','充能 '+Math.ceil(Math.max(0,amount('shell')-R.shieldTime))+'s');
  if(G.fish)tag('fish',G.fish);
  tag('coins',G.spoils);
  if(fairRide)tag('flag-checkered','公平');
  htmlIf($('buffs'),tags.join(''));
  const jumpLabel=G.flying?'上升':G.trick?'空翻':G.gliding?'收翼':G.glideArmed?'待展翼':G.glided?'下落':R.wingActive?'展翼':'跳跃';
  if($('jump').lastChild.nodeValue!==jumpLabel)$('jump').lastChild.nodeValue=jumpLabel;
  $('slideL').style.opacity=$('slideR').style.opacity=G.dodgeCD?.44:1;
}
function drawRays(dt){
  for(let j=rays.length-1;j>=0;j--){
    const o=rays[j];o.t+=dt;
    if(o.t>o.len){rays.splice(j,1);continue}
    const t=o.t/o.len,laser=o.style==='laser',bolt=o.style==='bolt';
    const color=({water:'#2fdcff',ice:'#c5fbff',gold:'#ffd135',ocean:G.super?'#ffd32b':'#2dcdfa',vortex:'#b97dff',bolt:'#ffeb42',fishgun:'#ffac21'})[o.style]||'#29efff';
    const w=clamp(H*.01,3.6,10)*o.scale;
    const x=o.a[0]*W,y=o.a[1]*H,u=o.b[0]*W,v=o.b[1]*H;
    if(Math.max(abs(x),abs(y),abs(u),abs(v))>W*12)continue;
    ctx.save();ctx.globalAlpha=1-t*.85;ctx.lineCap='round';ctx.lineJoin='round';
    let mat=color;
    if(laser){
      const g=ctx.createLinearGradient(x,y,u,v);
      ['#f55','#ffce2b','#15ffa6','#61e4ff','#ad65ff','#fd45d7'].forEach((c,i)=>g.addColorStop(i/5,c));mat=g;
    }
    ctx.beginPath();
    for(let k=0;k<=15;k++){
      const q=k/15,f=laser||bolt?q:mix(Math.max(0,t-.24),Math.min(1,t*2+.4),q);
      const jolt=bolt&&k>0&&k<15?sin(o.seed*121+k*12.8)*w*1.7:o.style==='vortex'?sin(k*1.31)*w:0;
      const a=mix(x,u,f)+jolt,b=mix(y,v,f)-jolt;
      if(!k)ctx.moveTo(a,b);else ctx.lineTo(a,b);
    }
    for(const [col,size] of [[laser?mat:'#01568b',laser?2.2:1.36],[mat,laser?1.81:1],['#ffffff',.328]]){
      ctx.strokeStyle=col;ctx.lineWidth=size*w;ctx.stroke();
    }
    ctx.fillStyle='#bfffff';
    for(let k=1;k<7;k++){
      const a=k/7;ctx.beginPath();ctx.arc(mix(x,u,a)+w*1.94*sin(k*13+t*6),mix(y,v,a)+w*1.73*cos(k+t*6),w*.206,0,TAU);ctx.fill();
    }
    ctx.restore();
  }
}
function atmosphere(){
  const min=Math.min(W,H);
  if(G.super||G.inv||G.shield||G.gliding||G.dodge||G.slomo){
    const color=G.super||G.inv?'255,202,26':'56,241,255';
    const f=ctx.createRadialGradient(W*.5,H*.5,min*.235,W*.5,H*.5,Math.hypot(W,H)*.548);
    f.addColorStop(0,'rgba('+color+',0)');f.addColorStop(1,'rgba('+color+','+(G.dodge||G.super?.5:.23)+')');
    ctx.fillStyle=f;ctx.fillRect(0,0,W,H);
  }
  if(G.weather>.05){
    ctx.save();ctx.globalAlpha=G.weather*.48;ctx.strokeStyle='#dfffff';ctx.lineWidth=1.39;ctx.beginPath();
    for(let j=0;j<(lowGraphics?55:165);j++){
      const y=(j*.07654+sim*(.8+(j%4)*.14))%1*H,x=(j*.618035+.41-y*.00031)%1*W;
      ctx.moveTo(x,y);ctx.lineTo(x-4,y+min*.038);
    }
    ctx.stroke();ctx.restore();
  }
  if(G.inked){
    ctx.save();ctx.globalAlpha=Math.min(.94,G.inked*1.65);ctx.fillStyle='#210e39';
    for(let i=0;i<4;i++){
      const x=W*(.5+(i%2?1:-1)*(.19+.124*sin(i*7.91))),y=H*(.4+.205*cos(i*1.69));
      for(let j=0;j<19;j++){
        const r=min*(j<2?.119:.012+.026*(1+sin(21*j)));
        ctx.beginPath();ctx.arc(x+sin(j*3.84)*min*.104,y+cos(j*2.263)*min*.117,r,0,TAU);ctx.fill();
      }
    }
    ctx.restore();
  }
  if(G.ultFlash&&!reduced){ctx.fillStyle='rgba(255,241,114,'+G.ultFlash*.51+')';ctx.fillRect(0,0,W,H)}
  for(const h of hazards){
    if(!h.live||h.ice<=0)continue;
    const p=poolPoint(h).project(view);if(p.z>1||p.z< -1)continue;
    ctx.beginPath();ctx.arc((1+p.x)*W/2,(1-p.y)*H/2,clamp(H*.73/Math.max(1,h.d),8,71),0,TAU);
    ctx.fillStyle='rgba(141,238,255,.48)';ctx.fill();ctx.strokeStyle='#ebffff';ctx.stroke();
  }
}

function drawEffects(dt){
  const min=Math.min(W,H);
  ctx.clearRect(0,0,W,H);
  if(game.flash>0){
    const fade=ctx.createRadialGradient(W*.5,H*.5,min*.19,W*.5,H*.5,Math.hypot(W,H)*.518);
    fade.addColorStop(0,'rgba(255,50,12,0)');fade.addColorStop(1,'rgba(255,83,18,'+game.flash+')');
    ctx.fillStyle=fade;ctx.fillRect(0,0,W,H);
  }
  if(!lowGraphics&&!reduced&&game.v>9.4){
    ctx.save();ctx.translate(W*.5,H*.5);
    ctx.strokeStyle='rgba(245,255,255,'+Math.min(.42,(game.v-9.4)*.128)+')';ctx.lineWidth=2.4;
    for(let i=0;i<44;i++){
      const a=i*2.39996,r=.38+((sim*1.8+i*.218)%1)*.31;
      ctx.beginPath();ctx.moveTo(cos(a)*W*r,sin(a)*H*r);ctx.lineTo(cos(a)*W*(r+.056),sin(a)*H*(r+.056));ctx.stroke();
    }
    ctx.restore();
  }
  ctx.lineCap='round';
  const rayCap54=lowGraphics?32:96;
  if(rays.length>rayCap54)rays.splice(0,rays.length-rayCap54);
  atmosphere();drawRays(dt);drawSkillFX();drawDamage54();
  for(const h of hazards)drawEnemy(h);
  const [x,y]=cross(),hot=cast(x,y,shootables())[0];
  ctx.save();ctx.translate(x,y);
  const r=clamp(min*.016,8,17)+game.recoil*3;
  const color=hot?'#ffec38':'#ffffff';
  for(const [w,c] of [[5,'rgba(7,39,68,.91)'],[2.21,color]]){
    ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke();
    for(let j=0;j<4;j++){
      ctx.beginPath();ctx.moveTo(0,-r-4);ctx.lineTo(0,-r-9);ctx.stroke();ctx.rotate(PI/2);
    }
    ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,0,w*.695,0,TAU);ctx.fill();
  }
  if(G.charging||G.dodgeCD){
    ctx.beginPath();ctx.strokeStyle=G.charging?'#ffe935':'#58efff';ctx.lineWidth=5;
    ctx.arc(0,0,r+11,-PI/2,-PI/2+TAU*(G.charging?G.charge:1-G.dodgeCD/dodgeCooldown()));ctx.stroke();
  }
  if(game.hit>0){
    ctx.rotate(.7854);ctx.strokeStyle='#ffed4b';ctx.lineWidth=4.65;
    for(let j=0;j<4;j++){
      ctx.beginPath();ctx.moveTo(0,-r-3);ctx.lineTo(0,-r-14);ctx.stroke();ctx.rotate(PI/2);
    }
  }
  ctx.restore();
  for(let i=floaters.length-1;i>=0;i--){
    const t=floaters[i];t.t+=dt;
    if(t.t>=t.life){floaters.splice(i,1);continue}
    const f=t.t/t.life;
    ctx.save();
    ctx.translate(clamp(t.x*W,62,W-62),t.y*H-(.036+f*.093)*min);
    ctx.rotate(-.089);ctx.globalAlpha=Math.min(1,(1-f)*2.93);ctx.textAlign='center';
    const s=clamp(min*.049,26,60)*(1+sin(Math.min(f*4,1)*PI)*.23);
    ctx.font=t.msg.startsWith('+')?s+'px Lilita,sans-serif':'900 '+s*.71+'px sans-serif';
    ctx.lineJoin='round';ctx.lineWidth=clamp(min*.009,5,9);ctx.strokeStyle='#0b2b47';ctx.strokeText(t.msg,0,0);
    ctx.fillStyle=t.color;ctx.fillText(t.msg,0,0);ctx.restore();
  }
}
