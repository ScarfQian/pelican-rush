// 信息密度独立于渲染档位。道路中央保留给目标、落点和弹道。
const hudPrefs57=(()=>{
  const key='pelican.rush.hud.v5.7',root=$('hud'),right=document.createElement('div');
  right.id='readout57';right.append($('clock'),$('voyageMeter'),$('tidePanel54'),$('buffs'));
  root.append(right);$('health').after($('impactNote'));
  const map={compact:'精简',standard:'标准',pro:'专业'};
  let style='standard',motion='auto';
  const system=matchMedia('(prefers-reduced-motion: reduce)');
  try{
    const prefs=JSON.parse(localStorage.getItem(key));
    if(Object.hasOwn(map,prefs?.style))style=prefs.style;
    if(['auto','calm','full'].includes(prefs?.motion))motion=prefs.motion;
  }catch{}
  const apply=()=>{
    root.dataset.layout57=style;
    reduced=motion==='auto'?system.matches:motion==='calm';
    document.body.classList.toggle('calm57',reduced);
  };
  function settings(container){
    const panel=document.createElement('div');
    panel.className='layoutConfig57';
    for(const [title,options,isStyle] of [['战斗信息',map,true],['镜头与动效',{auto:'跟随系统',calm:'减弱动态',full:'完整'},false]]){
      const row=document.createElement('div'),header=document.createElement('strong');
      header.textContent=title;panel.append(header,row);
      const refresh=()=>{for(const b of row.children)b.setAttribute('aria-pressed',String(b.value===(isStyle?style:motion)))};
      for(const [value,label] of Object.entries(options)){
        const b=document.createElement('button');b.type='button';b.value=value;b.textContent=label;
        b.onclick=()=>{
          if(isStyle)style=value;else motion=value;
          apply();refresh();sound('tap');
          try{localStorage.setItem(key,JSON.stringify({style,motion}))}catch{}
        };row.append(b);
      }
      refresh();
    }
    const tip=document.createElement('p');
    tip.textContent='精简模式突出生命、武器和预警。专业模式展开增伤、射速和状态名称。减弱动态会收起后坐、震屏和全屏闪光。';
    panel.append(tip);container.append(panel);
  }
  if(system.addEventListener)system.addEventListener('change',apply);
  apply();return {settings};
})();
function hudSettings57(container){hudPrefs57.settings(container)}
function meter57(id,value){
  const el=$(id),to=Math.round(clamp(value,0,1)*500)/500;
  if(el.__ratio57!==to){el.style.transform='scaleX('+to+')';el.__ratio57=to}
}
let drawnAt57=-1,criticalStamp57='';
const buffPeak57=new Map();
function liveHud57(){
  const bar=$('bossPanel'),visible=G.stage===3;
  if(bar.hidden===visible)bar.hidden=!visible;
  if(visible)bossHud53();
  if($('alert').hidden===!!G.notice)$('alert').hidden=!G.notice;
  impactHud();
  const stamp=G.hp+'|'+G.maxHp+'|'+G.stage+'|'+G.shield+'|'+G.map+'|'+G.state+'|'+!!G.dodgeCD+'|'+G.rank+'|'+G.level+'|'+!!G.super+'|'+!!G.flying;
  if(G.elapsed>=drawnAt57&&G.elapsed-drawnAt57<.0995&&criticalStamp57===stamp)return false;
  if(G.elapsed<=0||G.elapsed<drawnAt57)buffPeak57.clear();
  drawnAt57=G.elapsed;criticalStamp57=stamp;return true;
}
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
  if(!liveHud57())return;
  const seconds=Math.max(0,Math.ceil(G.time));
  hudText('time',weekly56?league.sprintTime57(Math.round(G.sprintMs57)):timeLabel(endless?G.elapsed:seconds));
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
    meter57('rankBar',segment/unitTime);
    $('rankBox').classList.toggle('levelUp',G.rankFx>0);
    hudText('powerRead','伤害 +'+rankDamage(G.rank)+'%');
    hudText('rateRead','射速 +'+rate54(G.rank)+'%');
  }
  hudText('speed',Math.round(G.v*3.6));hudText('gameScore',G.score);
  $('combo').hidden=G.combo<1;
  const tier=multiplier(),word=({1:'GOOD',2:'GREAT',3:'AWESOME',5:'AMAZING',8:'LEGENDARY'})[tier];
  hudText('combo',word+' '+G.combo+' ×'+tier);
  $('tip').style.opacity=G.notice?0:clamp(G.toast*3.12,0,1);
  if(!G.secret)drawContract();
  else $('place').hidden=G.secret!=='gold';
  tourHud53();drawPact56();
  meter57('energy',G.super?G.super/G.superDuration:G.energy/100);
  meter57('nitro',G.nitro/G.maxNitro);
  hudText('percent',G.super?Math.ceil(G.super)+'s':Math.floor(G.energy)+'%');
  $('ult').classList.toggle('ready',G.energy>=100||G.super>0);
  htmlIf($('hearts'),icon('heart').repeat(G.hp)+icon('heart').replace('class="ico"','class="ico lost"').repeat(Math.max(0,G.maxHp-G.hp)));
  tideHud54();
  htmlIf($('model'),'<b>Lv.'+gun54()+'</b>'+(G.special&&!G.super?lootInfo[G.fxMode][0]:gunName54())+'<small>'+coreMeter()+'</small>');
  const tags=[];
  const tag=(i,label,txt='',t=0)=>{
    if(tags.length>=6)return;
    let ratio=1;
    if(t>0){
      const peak=Math.max(t,buffPeak57.get(label)||0);buffPeak57.set(label,peak);
      ratio=Math.ceil(t/peak*12)/12;
    }
    tags.push('<span title="'+label+' '+txt+'" aria-label="'+label+' '+txt+'"><i style="--left57:'+ratio.toFixed(3)+'turn">'+icon(i)+'</i><em>'+label+'</em>'+txt+'</span>');
  };
  const guard=guardName(),duration=G.super||G.inv||G.saved||G.ifr;
  if(guard)tag(G.inv||G.super?'star':'shield',guard,Math.ceil(duration)+'s',duration);
  if(G.shield)tag('shield','护盾','×1');
  if(endless){
    const carry=(icon,name,t)=>{if(t>0)tag(icon,name,Math.ceil(t)+'s',t);else buffPeak57.delete(name)};
    carry('snowflake','冰冻 · 横闪',G.frozen54);
    if(G.chill54&&!G.frozen54)tag('snowflake','寒气',Math.ceil(G.chill54)+'%');
    carry('seal-warning','中毒',G.poison54);
    carry('seal-warning','诅咒',G.curse54);
    carry('lightning','冷却加速',G.wash54);
    carry('fire','漂移增伤',G.driftPower54);
  }
  if(G.overdrive)tag('fire','双倍',Math.ceil(G.overdrive)+'s',G.overdrive);
  if(G.special&&!G.super)tag(lootInfo[G.fxMode][2],lootInfo[G.fxMode][0],Math.ceil(G.special)+'s',G.special);
  if(G.mag)tag('magnet','磁铁',Math.ceil(G.mag)+'s',G.mag);
  if(G.pet||ability('duck'))tag('bird','伙伴',G.pet&&ability('duck')?'双炮':'小鸭');
  if(ability('shell')&&!G.shield)tag('shield','充能',Math.ceil(Math.max(0,amount('shell')-R.shieldTime))+'s');
  if(fairRide)tag('flag-checkered','公平组','公平');
  if(G.fish)tag('fish','小鱼',G.fish);
  tag('coins','金币',G.spoils);
  htmlIf($('buffs'),tags.join(''));
  const jumpLabel=G.flying?'上升':G.trick?'空翻':G.gliding?'收翼':G.glideArmed?'待展翼':G.glided?'下落':R.wingActive?'展翼':'跳跃';
  if($('jump').lastChild.nodeValue!==jumpLabel)$('jump').lastChild.nodeValue=jumpLabel;
  $('slideL').style.opacity=$('slideR').style.opacity=G.dodgeCD?.44:1;
}
const rayInk57={water:'#2fdcff',ice:'#c5fbff',gold:'#ffd135',ocean:'#2dcdfa',vortex:'#b97dff',bolt:'#ffeb42',fishgun:'#ffac21',laser:'#bc98ff'};
function drawRays(dt){
  const q=fxQuality57(),factor=clamp(H/1080,.54,1),lite=q<2;
  for(let j=rays.length-1;j>=0;j--){
    const o=rays[j];o.t+=dt;
    if(o.t>o.len){rays.splice(j,1);continue}
    const t=o.t/o.len,laser=o.style==='laser'||o.level===8,bolt=o.style==='bolt'||o.level===7;
    const color=o.paint||rayInk57[o.style]||'#29efff';
    const w=factor*Math.min(14,o.charged?12:o.level===9?10:o.level===4?4:5*o.scale);
    const x=o.a[0]*W,y=o.a[1]*H,u=o.b[0]*W,v=o.b[1]*H;
    if(!(Math.max(abs(x),abs(y),abs(u),abs(v))<W*12))continue;
    ctx.save();ctx.globalAlpha=(1-t*t)*o.alpha;ctx.lineCap='round';ctx.lineJoin='round';
    const solid=laser||bolt||o.level===9,curve=bolt||o.style==='vortex';
    const start=solid?0:Math.max(0,t-(o.level===4?.06:.3)),end=solid?1:Math.min(1,.56+t*1.7);
    ctx.beginPath();
    const steps=curve&&!lite?10:1;
    for(let k=0;k<=steps;k++){
      const f=mix(start,end,k/steps),jolt=reduced||k===0||k===steps?0:bolt?sin(o.seed*121+k*12.8)*w*1.7:sin(k*1.31)*w;
      const a=mix(x,u,f)+jolt,b=mix(y,v,f)-jolt;
      if(!k)ctx.moveTo(a,b);else ctx.lineTo(a,b);
    }
    ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();
    if(!lite){
      ctx.lineWidth=Math.max(.9,w*(o.charged?.54:.31));ctx.strokeStyle='#faffff';ctx.stroke();
      if(o.main&&o.level<=3&&!reduced){
        ctx.fillStyle='#bfffff';
        for(let k=1;k<=q;k++){
          const f=mix(start,end,k/(q+1));
          ctx.beginPath();ctx.arc(mix(x,u,f)+w*1.87*sin(k*13+t*6),mix(y,v,f)+w*1.79*cos(k+t*6),w*.31,0,TAU);ctx.fill();
        }
      }else if(o.main&&!reduced&&[5,6,9,10].includes(o.level)){
        const f=o.level===9?.82:Math.min(1,.14+1.1*t);
        ctx.translate(mix(x,u,f),mix(y,v,f));ctx.rotate(Math.atan2(v-y,u-x));ctx.lineWidth=w*.27;ctx.strokeStyle=color;
        const count=o.level===10?3:o.level===6?2:1;
        for(let a=0;a<count;a++){ctx.beginPath();ctx.ellipse(-a*w*1.34,0,w*.52,w*(1.02+.5*t),0,0,TAU);ctx.stroke()}
      }
    }
    ctx.restore();
  }
}
const glow57={stamp:'',colors:new Map()};
function screenGlow57(rgb,side,amount){
  const stamp=W+'|'+H+'|'+pixelRatio;
  if(stamp!==glow57.stamp){glow57.colors.clear();glow57.stamp=stamp}
  const key=rgb+'|'+side;
  let grad=glow57.colors.get(key);
  if(!grad){
    grad=side?ctx.createLinearGradient(W*(.5+side*.23),0,side>0?W:0,0):
      ctx.createRadialGradient(W*.5,H*.5,Math.min(W,H)*.25,W*.5,H*.5,Math.hypot(W,H)*.515);
    grad.addColorStop(0,'rgba('+rgb+',0)');grad.addColorStop(1,'rgb('+rgb+')');
    glow57.colors.set(key,grad);
  }
  ctx.save();ctx.globalAlpha=amount;ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);ctx.restore();
}
function atmosphere(){
  const min=Math.min(W,H);
  if(!reduced&&(G.super||G.inv||G.dodge||G.slomo))
    screenGlow57(G.super||G.inv?'255,202,26':'56,241,255',0,G.dodge||G.super?.32:.18);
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
  if(hitTint57){
    const t=(sim-hitTint57.at)/.3;
    if(t>=1)hitTint57=null;
    else{
      const hurt=hitTint57.kind==='hurt',side=hitTint57.side;
      if(!reduced)screenGlow57(hurt?'255,48,44':'81,238,255',side,.45*(1-t));
      ctx.save();ctx.strokeStyle=hurt?'#ff4249':'#6ffeff';ctx.lineWidth=9;ctx.globalAlpha=1-t*t;
      if(!side||reduced)ctx.strokeRect(1,1,W-2,H-2);
      if(side){
        ctx.beginPath();ctx.moveTo(side<0?0:W,H*.4);ctx.lineTo(side<0?18:W-18,H*.5);
        ctx.lineTo(side<0?0:W,H*.6);ctx.stroke();
      }
      ctx.restore();
    }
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
  atmosphere();drawRays(dt);drawSkillFX();drawMarks57();drawDamage54();
  for(const h of hazards)drawEnemy(h);
  const [x,y]=cross(),hot=cast(x,y,shootables())[0];
  ctx.save();ctx.translate(x,y);
  const r=clamp(min*.016,8,17)+(reduced&&G.hit>0?-1.8:game.recoil*1.55);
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
  aimCue57(r);
  ctx.restore();
  for(let i=floaters.length-1;i>=0;i--){
    const t=floaters[i];t.t+=dt;
    if(t.t>=t.life){floaters.splice(i,1);continue}
    const f=t.t/t.life;
    ctx.save();
    ctx.translate(clamp(t.x*W,62,W-62),t.y*H-(.036+f*.093)*min);
    ctx.rotate(-.089);ctx.globalAlpha=Math.min(1,(1-f)*2.93);ctx.textAlign='center';
    const s=clamp(min*(t.msg.startsWith('+')?.029:.044),16,44)*(reduced?1:1+sin(Math.min(f*4,1)*PI)*.19);
    ctx.font=t.msg.startsWith('+')?s+'px Lilita,sans-serif':'900 '+s*.71+'px sans-serif';
    ctx.lineJoin='round';ctx.lineWidth=clamp(min*.009,5,9);ctx.strokeStyle='#0b2b47';ctx.strokeText(t.msg,0,0);
    ctx.fillStyle=t.color;ctx.fillText(t.msg,0,0);ctx.restore();
  }
}
