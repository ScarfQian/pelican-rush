// 信息密度独立于渲染档位。道路中央保留给目标、落点和弹道。
const hudPrefs57=(()=>{
  const key='pelican.rush.hud.v5.9',root=$('hud'),right=document.createElement('div');
  right.id='readout57';right.append($('clock'),$('voyageMeter'),$('tidePanel54'),$('buffs'));
  root.append(right);$('health').after($('impactNote'));
  const pressure=document.createElement('div');
  pressure.id='surgeMeter58';pressure.hidden=true;
  pressure.innerHTML='<b id="pressureRead58"></b><span aria-hidden="true"><i id="pressureFill58"></i></span><strong id="waveRead58" hidden></strong>';
  const move=document.createElement('div');move.id='move59';move.hidden=true;
  $('model').after(pressure,move);
  $('slideL').setAttribute('aria-label','向左闪避');
  $('slideR').setAttribute('aria-label','向右闪避');
  const map={compact:'精简',standard:'标准',pro:'专业'};
  let style='standard',motion='auto';
  const system=matchMedia('(prefers-reduced-motion: reduce)');
  try{
    const prefs=JSON.parse(localStorage.getItem(key)??localStorage.getItem('pelican.rush.hud.v5.8'));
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
function surgeHud58(){
  const box=$('surgeMeter58');
  if(box.hidden!==weekly56)box.hidden=weekly56;
  if(!weekly56){
    const pressure=clamp(G.pressureShot58||0,0,100),full=pressure>=100;
    const age=sim-G.volleyAt58,firing=age>=0&&age<.54;
    const ready=full&&pressureKit58.status59()==='ready';
    box.classList.toggle('armed58',ready);box.classList.toggle('firing58',firing);
    hudText('pressureRead58',firing?'潮压齐射':ready?'命中齐射':full?'已蓄满 · 等待释放':'潮压 '+Math.floor(pressure)+'%');
    meter57('pressureFill58',pressure/100);
    const wave=$('waveRead58'),time=G.wave58||0;
    if(wave.hidden===(time>0))wave.hidden=time<=0;
    if(time>0)hudText('waveRead58','破浪冲程 '+(Math.ceil(time*10)/10).toFixed(1)+'s');
  }
  const cd=G.dodgeCD,display=cd>0?(Math.ceil(cd*10)/10).toFixed(1)+'s':'闪避';
  if($('slideL').lastChild.nodeValue!==display){
    $('slideL').lastChild.nodeValue=$('slideR').lastChild.nodeValue=display;
    $('finger').classList.toggle('cool58',cd>0);
  }
}
function liveHud57(){
  const bar=$('bossPanel'),visible=G.stage===3;
  if(bar.hidden===visible)bar.hidden=!visible;
  if(visible)bossHud53();
  if($('alert').hidden===!!G.notice)$('alert').hidden=!G.notice;
  impactHud();
  const stamp=G.hp+'|'+G.maxHp+'|'+G.stage+'|'+G.shield+'|'+G.map+'|'+G.state+'|'+!!G.dodgeCD+'|'+G.rank+'|'+G.level+'|'+!!G.super+'|'+!!G.flying+
    '|'+G.pressureShot58+'|'+G.volleyAt58+'|'+!!G.wave58+'|'+weekly56+'|'+(H>W);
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
  const line=practice56?(isDrill58()?'配装复练':'试炼')+' · 潮位 '+G.tide56:weekly56?'每周三岛 · '+Math.min(3,G.voyages+1)+' / 3':lead>0&&lead<=6?'精英将至 · '+Math.ceil(lead)+' 秒':(isRush58()?'深海速战':G.cycle+' 周目')+' · '+phase;
  hudText('tideLine54',line+(!practice56&&G.stage===3&&G.tide56?' · 潮位 '+G.tide56:''));
  const t=G.roadSeconds;
  el.style.setProperty('--distance54',Math.min(1,t/routeLength));
  el.classList.toggle('intense',G.stage===3||[2,5].includes(G.tidePhase54));
}
function drawHud(){
  if(!liveHud57())return;
  surgeHud58();
  counterHud59();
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
  const hearts=$('hearts'),heartKey=G.hp+'|'+G.maxHp+'|'+(H>W);
  if(hearts.dataset.health58!==heartKey){
    const count=H>W?1:G.maxHp,have=Math.min(G.hp,count);
    const glyph=icon('heart');
    htmlIf(hearts,glyph.repeat(have)+glyph.replace('class="ico"','class="ico lost"').repeat(count-have));
    hearts.dataset.health58=heartKey;
  }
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
}
const rayInk57={water:'#2fdcff',ice:'#c5fbff',gold:'#ffd135',ocean:'#2dcdfa',vortex:'#b97dff',bolt:'#ffeb42',fishgun:'#ffac21',laser:'#bc98ff'};
const beamBudget58=[[2,2,4,3],[3,3,6,3],[7,6,9,3],[10,8,12,3]];
function drawRays(dt){
  const q=fxQuality57(),factor=clamp(H/1080,.54,1),lite=q<2||reduced;
  // 每束只更新一次时间。即使跨过了显示帧，新发射的光束也有首帧。
  let count=0;
  for(const o of rays){
    // tracer 会复用对象，只依赖它每次重置的 t。
    o.t+=o.t===0?Math.min(dt,o.len*.22):dt;
    if(o.t<0||o.t>=o.len)continue;
    rays[count++]=o;
  }
  rays.length=count;
  if(!count)return;
  // 同伴、穿透后的弹道、主炮、齐射依次绘制，互不挤占显示额度。
  for(let layer=0;layer<4;layer++){
    let left=beamBudget58[reduced?0:q][layer];
    for(let j=count-1;j>=0&&left>0;j--){
      const o=rays[j];
      if((o.volley58?3:!o.main?0:o.depth58?1:2)!==layer)continue;
      if(paintRay58(o,layer,factor,lite,q))left--;
    }
  }
}
function paintRay58(o,layer,factor,lite,q){
    const main=layer>=2,burst=layer===3;
    const t=o.t/o.len,laser=o.style==='laser'||o.level===8,bolt=o.style==='bolt'||o.level===7;
    const color=burst?'#55ffe7':o.paint||rayInk57[o.style]||'#29efff';
    const w=factor*(burst?7:main?Math.min(11,o.charged?10:o.level===9?8:o.level===4?4:5*o.scale):Math.min(3.1,2.4*o.scale));
    const x=o.a[0]*W,y=o.a[1]*H,u=o.b[0]*W,v=o.b[1]*H;
    if(!(Math.max(abs(x),abs(y),abs(u),abs(v))<Math.max(W,H)*12)||
       x<0&&u<0||x>W&&u>W||y<0&&v<0||y>H&&v>H)return false;
    const distance=Math.hypot(x-u,y-v);
    if(distance<4)return false;
    ctx.save();ctx.globalAlpha=(1-t*t)*(burst?.95:o.alpha*(main?.88:.57))*(reduced?.77:1);
    ctx.lineCap='round';ctx.lineJoin='round';
    const solid=reduced||burst||laser||bolt||o.level===9,curve=bolt||o.style==='vortex';
    const start=solid?0:Math.max(0,t-(o.level===4?.06:.3));
    const stop=1-Math.min(.19,(o.contact58?2:main?9:13)/distance);
    const end=solid?stop:Math.min(stop,.56+t*1.7);
    if(start>=end){ctx.restore();return false}
    ctx.beginPath();
    const steps=curve&&!lite?(main?9:4):1;
    for(let k=0;k<=steps;k++){
      const f=mix(start,end,k/steps),jolt=reduced||k===0||k===steps?0:bolt?sin(o.seed*121+k*12.8)*w*1.7:sin(k*1.31)*w;
      const a=mix(x,u,f)+jolt,b=mix(y,v,f)-jolt;
      if(!k)ctx.moveTo(a,b);else ctx.lineTo(a,b);
    }
    ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();
    if(main&&(!lite||burst)){
      ctx.lineWidth=Math.max(.9,w*(o.charged?.54:.31));ctx.strokeStyle='#faffff';ctx.stroke();
      if(!lite&&o.level<=3){
        ctx.fillStyle='#bfffff';
        for(let k=1;k<=q;k++){
          const f=mix(start,end,k/(q+1));
          ctx.beginPath();ctx.arc(mix(x,u,f)+w*1.87*sin(k*13+t*6),mix(y,v,f)+w*1.79*cos(k+t*6),w*.31,0,TAU);ctx.fill();
        }
      }else if(!lite&&!burst&&(o.level===5||o.level===6||o.level===9||o.level===10)){
        const f=o.level===9?.82:Math.min(1,.14+1.1*t);
        ctx.translate(mix(x,u,f),mix(y,v,f));ctx.rotate(Math.atan2(v-y,u-x));ctx.lineWidth=w*.27;ctx.strokeStyle=color;
        const count=o.level===10?3:o.level===6?2:1;
        for(let a=0;a<count;a++){ctx.beginPath();ctx.ellipse(-a*w*1.34,0,w*.52,w*(1.02+.5*t),0,0,TAU);ctx.stroke()}
      }
    }
    ctx.restore();return true;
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
const fxPoint58=new V();
function roadEdge58(){
  if(G.flying||G.saved||G.air>1)return;
  const side=G.x<0?-1:1,open=split(0),outside=widthAt(0)-.69-abs(G.x);
  const inside=G.lockedLane&&open>.03?abs(G.x)-open-.35:Infinity;
  const gap=Math.min(outside,inside);
  if(gap>.89)return;
  const inner=inside<outside,sign=inner?-side:side;
  const sharp=gap<.29,red=sharp?'#ff6848':'#ffdc66';
  const q=fxQuality57(),n=q>1&&!reduced?5:2;
  ctx.save();ctx.strokeStyle=red;ctx.lineWidth=sharp?4:3;
  ctx.globalAlpha=.96-.51*clamp(gap,0,1);
  ctx.beginPath();
  for(let i=0;i<n;i++){
    const d=(G.chase?1.3:3.1)+i*1.64;
    if(inner&&split(d)<.05)break;
    const x=deltaX(d)+side*(inner?split(d)+.12:widthAt(d)-.18);
    const p=fxPoint58.set(x,levelY(d)+.19,-d).project(view);
    if(p.z>1||p.z< -1||abs(p.x)>1.1)continue;
    const u=(1+p.x)*W*.5,v=(1-p.y)*H*.5,size=clamp(H*.14/(d+5),4,14);
    ctx.moveTo(u,v-size);ctx.lineTo(u-sign*size,v);ctx.lineTo(u,v+size);
  }
  ctx.stroke();
  // 窄屏第一视角下路沿可能完全离开视锥，保留朝安全方向的边缘箭头。
  const edge=sign<0?4:W-4;
  ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(edge,H*.57-11);ctx.lineTo(edge-sign*9,H*.57);
  ctx.lineTo(edge,H*.57+11);ctx.stroke();ctx.restore();
}
// 跟随实体而非准星。冰面裂隙与甲片都只覆盖短暂的一次反馈。
function materialOverlay58(h,q){
  const frozen=h.ice>0,kind=h.kickType58,age=sim-h.kick57;
  const chip=kind==='break'&&age>=0&&age<.25,crack=kind==='ice'&&age>=0&&age<.22;
  if(!frozen&&!crack&&!chip||!h.o||h.d<=0)return;
  const p=fxPoint58.copy(h.o.position);p.y+=h.cy||0;p.project(view);
  if(p.z>1||p.z< -1||abs(p.x)>1.2||abs(p.y)>1.2)return;
  const x=(1+p.x)*W*.5,y=(1-p.y)*H*.5;
  const r=clamp(H*.72*h.w/Math.max(1,h.d+view.position.z),7,68);
  ctx.save();ctx.translate(x,y);
  if(frozen){
    ctx.strokeStyle='#a8f7ff';ctx.lineWidth=1.8;ctx.fillStyle='rgba(134,229,255,.11)';
    ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();ctx.stroke();
  }
  if(crack||chip){
    const f=age/(chip?.25:.22),travel=reduced?.16:f,n=q<2||reduced?3:5;
    ctx.globalAlpha=Math.min(1,1.6*(1-f));
    ctx.strokeStyle=chip?'#fff7d5':'#dcffff';ctx.lineWidth=1.6;
    ctx.fillStyle='#83abc5';ctx.beginPath();
    for(let j=0;j<n;j++){
      const a=j*TAU/n+h.phase,c=cos(a),s=sin(a);
      if(chip){
        const d=r*(.58+.69*travel),u=c*d,v=s*d+travel*travel*14,l=clamp(r*.24,3,9);
        ctx.moveTo(u,v);ctx.lineTo(u+c*l-s*l,v+s*l+c*l);ctx.lineTo(u+c*l*1.45,v+s*l*1.45);ctx.closePath();
      }else{
        const d=r*(.67+.23*travel);
        ctx.moveTo(c*r*.18,s*r*.18);ctx.lineTo(c*d*.58-s*3,s*d*.58+c*3);
        ctx.lineTo(c*d*.69+s*2,s*d*.69-c*2);ctx.lineTo(c*d,s*d);
      }
    }
    if(chip)ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}
function atmosphere(){
  const min=Math.min(W,H);
  const q=fxQuality57();
  if(!reduced&&(G.super||G.inv||G.dodge||G.slomo))
    screenGlow57(G.super||G.inv?'255,202,26':'56,241,255',0,G.dodge||G.super?.32:.18);
  if(G.weather>.05){
    ctx.save();ctx.globalAlpha=G.weather*.48;ctx.strokeStyle='#dfffff';ctx.lineWidth=1.39;ctx.beginPath();
    for(let j=0;j<(reduced?14:q===0?22:q===1?46:108);j++){
      const y=(j*.07654+(reduced?0:sim*(.8+(j%4)*.14)))%1*H,x=(j*.618035+.41-y*.00031)%1*W;
      ctx.moveTo(x,y);ctx.lineTo(x-4,y+min*.038);
    }
    ctx.stroke();ctx.restore();
  }
  if(G.inked){
    ctx.save();ctx.globalAlpha=Math.min(.94,G.inked*1.65);ctx.fillStyle='#210e39';
    ctx.beginPath();
    for(let i=0;i<4;i++){
      const x=W*(.5+(i%2?1:-1)*(.19+.124*sin(i*7.91))),y=H*(.4+.205*cos(i*1.69));
      for(let j=0;j<19;j++){
        const r=min*(j<2?.119:.012+.026*(1+sin(21*j)));
        const u=x+sin(j*3.84)*min*.104,v=y+cos(j*2.263)*min*.117;
        ctx.moveTo(u+r,v);ctx.arc(u,v,r,0,TAU);
      }
    }
    ctx.fill();ctx.restore();
  }
  if(G.ultFlash&&!reduced){ctx.fillStyle='rgba(255,241,114,'+G.ultFlash*.51+')';ctx.fillRect(0,0,W,H)}
  for(const h of hazards)if(h.live&&(h.ice>0||sim-h.kick57<.25))materialOverlay58(h,q);
  roadEdge58();
}

function sightStatus58(x,y,r){
  const loss=G.wound55,age=loss?sim-loss.at:Infinity;
  const struck=age>=0&&age<.79,burstAge=sim-G.volleyAt58,burst=!weekly56&&burstAge>=0&&burstAge<.42;
  const ready=!weekly56&&pressureKit58.status59()==='ready';
  if(!G.dodgeCD&&!struck&&!burst&&!ready&&!G.charging)return;
  ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
  if(G.charging){
    const cut=-PI/2+TAU*chargeThreshold59,window59=chargeRatio59();
    ctx.strokeStyle='#072841';ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,r+10,0,TAU);ctx.stroke();
    ctx.beginPath();ctx.strokeStyle=window59?'#fff567':G.charge>=chargeThreshold59?'#ffbb38':'#81fbff';ctx.lineWidth=window59?5:3;
    ctx.arc(0,0,r+10,-PI/2,-PI/2+TAU*G.charge);ctx.stroke();
    ctx.save();ctx.rotate(cut);ctx.strokeStyle='white';ctx.lineWidth=2.5;ctx.beginPath();
    ctx.moveTo(r+6,0);ctx.lineTo(r+15,0);ctx.stroke();ctx.restore();
    if(window59){
      ctx.strokeStyle='#fffaac';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,r+19,-PI/2,-PI/2+TAU*window59);ctx.stroke();
    }
  }
  if(burst||ready){
    const f=burst?burstAge/.42:0;
    ctx.strokeStyle=burst?'#75fff5':'#ffda54';ctx.lineWidth=burst?3.4:2.5;
    ctx.globalAlpha=burst?1-f:1;
    for(let j=0;j<3;j++){
      const a=-PI/2+(j-1)*.48;
      ctx.beginPath();ctx.arc(0,0,r+15+(reduced?0:12*f),a-.145,a+.145);ctx.stroke();
    }
    ctx.globalAlpha=1;
  }
  const size=clamp(Math.min(W,H)*.022,12,18);
  ctx.textAlign='center';ctx.textBaseline='middle';
  if(G.dodgeCD){
    const readyPart=clamp(1-G.dodgeCD/dodgeCooldown(),0,1);
    const from=PI*.25,until=from+PI*.5*readyPart;
    ctx.strokeStyle='#092d49';ctx.lineWidth=5;
    ctx.beginPath();ctx.arc(0,0,r+15,from,PI*.75);ctx.stroke();
    ctx.strokeStyle='#70ffff';ctx.lineWidth=3;
    ctx.beginPath();ctx.arc(0,0,r+15,from,until);ctx.stroke();
    if(!touch&&H-y>r+42&&(!struck||y>=r+48)){
      const cd='闪避 '+(Math.ceil(G.dodgeCD*10)/10).toFixed(1)+'s';
      ctx.font='800 '+size+'px sans-serif';ctx.strokeStyle='#08223e';ctx.fillStyle='#acffff';
      const dx=clamp(x,3*size,W-3*size)-x,dy=r+18+size;
      ctx.strokeText(cd,dx,dy);ctx.fillText(cd,dx,dy);
    }
  }
  if(struck){
    const side=loss.side,off=clamp(x+side*size*1.9,3*size,W-3*size)-x;
    const shift=r+24+size+(reduced?0:age*8);
    const dy=clamp(y+(y<r+48?shift:-shift),size,H-size)-y;
    const value=(side<0?'◀ ':'')+'−'+(loss.before-loss.after)+' ♥'+(side>0?' ▶':'');
    ctx.globalAlpha=clamp((.79-age)*5,0,1);
    ctx.font='900 '+Math.round(size*(loss.heavy?1.42:1.22))+'px sans-serif';
    ctx.strokeStyle='#591025';ctx.lineWidth=5;ctx.fillStyle='#fff0e3';
    ctx.strokeText(value,off,dy);ctx.fillText(value,off,dy);
    const a=side<0?PI:side>0?0:-PI/2;
    ctx.strokeStyle='#ff514a';ctx.lineWidth=4;
    ctx.beginPath();ctx.arc(0,0,r+20,a-.34,a+.34);ctx.stroke();
  }
  ctx.restore();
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
    ctx.beginPath();
    for(let i=0;i<32;i++){
      const a=i*2.39996,r=.38+((sim*1.8+i*.218)%1)*.31;
      ctx.moveTo(cos(a)*W*r,sin(a)*H*r);ctx.lineTo(cos(a)*W*(r+.056),sin(a)*H*(r+.056));
    }
    ctx.stroke();ctx.restore();
  }
  ctx.lineCap='round';
  const [x,y]=cross();
  atmosphere();drawSkillFX();drawRays(dt);drawMarks57();drawDamage54(x,y);
  for(const h of hazards)drawEnemy(h);
  if(G.echo59?.until>sim&&G.stage!==3){
    const ghost=project(new V(G.echo59.x+deltaX(7),levelY(7)+1.25,-7));
    ctx.save();ctx.globalAlpha=clamp(G.echo59.until-sim,0,.83);
    ctx.translate(ghost[0]*W,ghost[1]*H);
    ctx.strokeStyle='#fff1a2';ctx.lineWidth=3;ctx.setLineDash([6,4]);
    ctx.beginPath();ctx.ellipse(0,0,13,21,0,0,TAU);ctx.stroke();
    ctx.fillStyle='#15334f';ctx.fillRect(-18,24,36,16);ctx.fillStyle='#fff1a2';
    ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText('诱饵',0,36);ctx.restore();
  }
  const aim59=aimTarget59(x,y),hot=aim59?.q,weak59=aim59?.weak,guard59=aim59?.blocked;
  ctx.save();ctx.translate(x,y);
  const r=clamp(min*.016,8,17)+(reduced&&G.hit>0?-1.8:game.recoil*1.55);
  const color=weak59?'#ffe14e':guard59?'#72dcff':hot?'#ff574e':'#ffffff';
  if(guard59){
    ctx.beginPath();ctx.moveTo(-6,-r-15);ctx.lineTo(6,-r-15);ctx.lineTo(5,-r-9);ctx.lineTo(0,-r-5);ctx.lineTo(-5,-r-9);ctx.closePath();
    ctx.lineWidth=3;ctx.strokeStyle='#082644';ctx.stroke();ctx.fillStyle=color;ctx.fill();
  }
  for(const [w,c] of [[5,'rgba(7,39,68,.91)'],[2.21,color]]){
    ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke();
    for(let j=0;j<4;j++){
      ctx.beginPath();ctx.moveTo(0,-r-4);ctx.lineTo(0,-r-9);ctx.stroke();ctx.rotate(PI/2);
    }
    ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,0,w*.695,0,TAU);ctx.fill();
  }
  if(aim59?.edge){
    ctx.lineWidth=3;ctx.strokeStyle=color;ctx.beginPath();
    for(const sign of [-1,1]){ctx.moveTo(sign*(r+13),-3);ctx.lineTo(sign*(r+13),3)}
    ctx.stroke();
  }
  aimCue57(r);
  sightStatus58(x,y,r);
  ctx.restore();
  let numbers58=0;
  for(let i=floaters.length-1;i>=0;i--){
    const t=floaters[i];t.t+=dt;
    if(t.t>=t.life){floaters.splice(i,1);continue}
    const f=t.t/t.life;
    const numeric=t.msg.startsWith('+');
    if(numeric&&++numbers58>(G.notice&&$('alert').classList.contains('danger')?1:reduced||lowGraphics?2:4))continue;
    ctx.save();
    const px=clamp(t.x*W,62,W-62),py=t.y*H-(.036+(reduced?0:f*.093))*min;
    const clear=abs(px-x)<(numeric?86:132)&&abs(py-y)<79;
    ctx.translate(px,clear?clamp(y+(y>H*.39?-1:1)*(82+min*.025),16,H-16):py);
    if(!reduced)ctx.rotate(-.065);
    ctx.globalAlpha=Math.min(1,(1-f)*2.93)*(numeric?.84:1);ctx.textAlign='center';
    const s=clamp(min*(numeric?.025:.042),15,42)*(reduced?1:1+sin(Math.min(f*4,1)*PI)*.13);
    ctx.font=numeric?s+'px Lilita,sans-serif':'900 '+s*.71+'px sans-serif';
    ctx.lineJoin='round';ctx.lineWidth=clamp(min*.009,5,9);ctx.strokeStyle='#0b2b47';ctx.strokeText(t.msg,0,0);
    ctx.fillStyle=t.color;ctx.fillText(t.msg,0,0);ctx.restore();
  }
}
