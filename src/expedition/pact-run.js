const weeklyRoute56=week=>[0,3,6].map(offset=>(week+offset)%8);
const maxTide56=lap=>[3,5,9,17,25,41].filter(n=>lap>=n).length;
const risk56=['常规海域','强化精英','协同包夹','岛屿灾害加剧','首领组合技','多轮战术','极限深潮'];
function resetPactRun56(){
  Object.assign(G,{startLook56:{...profile.equipped},tide56:practice56?drill56.tide:0,topTide56:0,pacts56:0,pactTotal56:0,pactCoins56:0,provision56:false,
    counters56:0,attempts56:0,counterTypes56:[0,0,0],exposedTime56:0,bossTime56:0,
    cloakNext56:0,guards56:{},taken56:{},recovery56:{},laps56:[],targetHits:0,contractsDone:0,preferTide56:null});
  if(weekly56)G.level=5;
}
function tally56(table,key,n){
  if(table)table[key]=(table[key]||0)+n;
}
function counter56(kind){
  const i=['shot','dodge','env'].indexOf(kind);
  if(i<0)return;
  G.counterTypes56[i]++;
  if(G.tide56>=4)G.counters56++;
}
function provision56(){
  function refill(kind){
    if(kind==='heart'&&G.hp<G.maxHp)healRider(1,'战后修复');
    else if(kind==='shield'&&!G.shield){G.shield=1;R.shieldTime=0}
    else if(kind==='heart')gain(20);
    else G.overdrive=Math.max(G.overdrive,4);
    afterDraft53();
  }
  expeditionPanel53('战后补给 · 选一项','第 9 圈起主航线补给需要取舍，氮气已加满。',[
    {name:'修复',icon:'heart',tag:G.hp+' / '+G.maxHp+' 心',shade:'#943355',tint:'#ffdcdc',desc:'恢复 1 心。满血时改为补充变身能量。',action:G.hp<G.maxHp?'恢复 1 心':'能量 +20',next:()=>refill('heart')},
    {name:'护航',icon:'shield',tag:G.shield?'已有护盾':'护盾空缺',desc:'获得一次格挡。已有护盾时改为强化火力。',action:G.shield?'至少 4 秒双倍伤害':'补充 1 盾',next:()=>refill('shield')}
  ]);
}
function settlePact56(base){
  const tide=G.tide56,won=tide>0&&G.pactReady56;
  if(won){
    G.pactTotal56++;
    G.topTide56=Math.max(G.topTide56,tide);
    if(tide>=4)G.pacts56++;
    G.pactCoins56+=Math.floor(base*tide/10);
    G.lastWin.pact=tide;
  }
  G.laps56.push({map:G.map,hp:G.hp,tide,won,ms:G.lastWin.ms,clean:G.lastWin.clean});
}
function tideChoice56(i,candidates){
  const max=maxTide56(G.voyages+1);
  const launch=t=>{G.tide56=t;enterRegion53(i)};
  if(!max){launch(0);return}
  let level=Math.min(max,G.preferTide56||max);
  const island=regions[i],name=pactName56(i);
  function redraw(){
    expeditionPanel53(island.name+' · '+name,'第 '+(G.voyages+1)+' 圈 · 达标再击败本岛首领可领取奖金，未达标不扣资源。',[
      {tag:'潮位 '+level+' / '+max+' · '+risk56[level],name,icon:island.icon,shade:island.shade,tint:island.tint,
        desc:pactGoal56(i,level)+'。<br>基础航段收入 +'+10*level+'% · 传说首选概率 +'+level*4.5+' 个百分点',
        action:'签下契约',next:()=>{G.preferTide56=level;launch(level)}},
      {tag:'潮位 0',name:'常规航线',icon:'anchor',desc:'保留原有赛段委托和本岛奖励，跳过额外的契约与风险。',action:'直接启程',next:()=>launch(0)}
    ]);
    const menu=document.createElement('div');menu.id='tideMenu56';
    for(let t=1;t<=6;t++){
      const b=document.createElement('button');b.type='button';b.disabled=t>max;
      b.textContent=t>max?'第 '+[3,5,9,17,25,41][t-1]+' 圈':'潮位 '+t;
      b.setAttribute('aria-pressed',String(level===t));b.title=risk56[t];
      b.onclick=()=>{level=t;redraw();$('tideMenu56').children[t-1].focus({preventScroll:true})};
      menu.appendChild(b);
    }
    const back=document.createElement('button');back.textContent='返回选岛';back.onclick=()=>regionChoice53(candidates);
    menu.appendChild(back);$('journeyOptions').before(menu);
  }
  redraw();
}
function damageList56(){
  return Object.entries(G.sources54).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([id,n])=>[sourceNames54[id]||'其他攻击',Math.round(n)]);
}
function pactPayload56(){
  return {tide:G.topTide56,pacts:G.pacts56,counters:G.counters56,contracts56:G.pactTotal56,attempts56:G.attempts56,
    vulnerableMs:Math.round(G.exposedTime56*1000),bossMs:Math.round(G.bossTime56*1000),device56:touch?'touch':'mouse',
    spec56:legendSpec56()||'',sources56:JSON.stringify(damageList56()),counterTypes56:JSON.stringify(G.counterTypes56)};
}
