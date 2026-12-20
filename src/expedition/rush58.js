// 速战的圈数只决定关卡条件。战绩只按本局实际击破的首领数记录。
  const rushKey58='pelican.rush.sprints.v5.9',shelfKey58='pelican.rush.kits.v5.9';
  function rushMenu58(){
    const known=CONFIG.bosses.flatMap((b,i)=>canPractice56(i)?[i]:[]);
    return [
      {id:'sprint',label:'极速远征',time:'8–12 分',hint:'5 级炮 · 三岛入门',laps:[1,2,3],maps:[0,2,5]},
      {id:'deep',label:'深海突袭',time:'12–18 分',hint:'16 圈起 · 四岛连战',laps:[16,17,18,19],maps:[6,1,3,7]},
      {id:'peak',label:'巅峰挑战',time:'15–20 分',hint:'49 至 65 圈 · 双刃、遗物、传奇与重配',laps:[49,53,57,61,65],maps:[4,3,5,6,7]},
      {id:'wheel',label:'首领车轮战',time:'约 10–20 分',hint:known.length?'跳过公路 · 连战 '+known.length+' 位':'远征遇见首领后开放',
        bosses:known,laps:known.map((_,i)=>Math.min(65,9+8*i)),maps:known.map(i=>Math.min(7,i))}
    ];
  }
  function readLocal58(key,fallback){
    try{return JSON.parse(localStorage.getItem(key))||fallback}catch{return fallback}
  }
  function storeLocal58(key,value){
    try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}
  }
  const rushId58=m=>m.id==='wheel'?m.id+'-'+m.bosses.join('-'):m.id;
  function refreshRush58(){
    const list=$('rushList58'),stats=readLocal58(rushKey58,{});
    list.replaceChildren();
    for(const mode of rushMenu58()){
      const btn=document.createElement('button'),heading=document.createElement('b'),desc=document.createElement('span'),best=document.createElement('small');
      const record=stats[rushId58(mode)];
      btn.type='button';btn.disabled=!mode.laps.length;
      heading.textContent=mode.label;desc.textContent=mode.hint;
      best.textContent=record?'最远 '+record.cleared+'/'+mode.laps.length+' · 最高 '+bayNum(record.score)+' 分'+(record.time?' · 最快 '+timeLabel(record.time):''):mode.time;
      if(mode.id==='peak'){
        btn.title='通关得 C 级藏章。无伤击破 1 位、无伤击破 3 位、完成 3 项契约各升一级，最高 S 级。';
        const crown=record?.peak59;
        if(crown){
          best.textContent+=' · '+crown.grade+' 级藏章「逆潮之冠」';
          btn.title+='\n获章用时 '+timeLabel(crown.time)+' · 无伤 '+crown.clean+' · 契约 '+crown.pacts;
        }
      }
      btn.append(heading,desc,best);list.appendChild(btn);
      btn.onclick=()=>{
        rushMode58={...mode,kit:+$('spec58').value};
        launchMode56('rush');
      };
    }
    drawShelf58();
  }
  function recordRush58(){
    if(G.retired||G.elapsed<1)return;
    const all=readLocal58(rushKey58,{}),id=rushId58(rushMode58),last=all[id]||{};
    all[id]={cleared:Math.max(last.cleared||0,G.rushCleared58),score:Math.max(last.score||0,G.score),
      time:champion?Math.min(last.time||Infinity,G.elapsed):last.time||0};
    if(rushMode58.id==='peak'){
      const result=G.peak59;
      if(last.peak59)all[id].peak59=last.peak59;
      // 藏章连同达成时的整局表现一起保存。未完赛、同级较慢的成绩不会覆盖它。
      if(champion&&result&&(!last.peak59||result.stars>last.peak59.stars||
          result.stars===last.peak59.stars&&result.time<last.peak59.time))all[id].peak59=result;
    }
    G.rushWrite58=storeLocal58(rushKey58,all);
  }
  function prepareRush58(i){
    const m=rushMode58,lap=m.laps[i],extra=m.bosses?.[i]>=8;
    G.rushIndex58=i;G.rushCleared58=i;G.rushWrite58=null;
    G.voyages=lap-1+Number(extra);G.cycle=1+Math.floor((lap-1)/8);
    G.tide56=maxTide56(lap);
    G.rushRanks58=Math.max(G.rushRanks58,(lap-1)*routeLength/unitTime-Math.floor(G.elapsed/unitTime));
    G.rank=G.rushRanks58+Math.floor(G.elapsed/unitTime);
    G.strength=1+rankDamage(G.rank)/100;G.cadence=1+rate54(G.rank)/100;
  }
  function startRush58(){
    const m=rushMode58;
    G.level=m.id==='sprint'?5:10;
    seedKit58(m.kit);
    if(m.id!=='sprint'){
      const presets=[['depth','shoal_burst','mirror'],['blizzard','arc','wing'],['thunder','fleet','phantom']];
      const count=m.id==='deep'?2:3;
      for(const pair of presets[m.kit].slice(0,count)){
        for(const id of recipeMap.get(pair).requires){
          for(let n=0;n<buildRules.maxLevel;n+=buildRules.levelPerPick)applyCard(spec(id));
        }
      }
      G.energy=100;G.shield=1;
    }
    resetPower54();updateBar();
    if(!m.bosses)return false;
    setScreen(true);enterWheel58(true);return true;
  }
  function enterWheel58(first){
    const m=rushMode58,i=G.rushIndex58,n=m.bosses[i];
    if(!first){clearRoad53();G.stage=0;setRegion53(m.maps[i]);resetLapRelics53()}
    G.secret=n>=8?CONFIG.bosses[n].id:'';
    G.routeWait=false;G.state='race';setExpeditionScenery();nextStage(3);
    cameraRace(0);actorStep(0,0);coast(0,0,false);roadFrame();
    returnRoad53();say('车轮战 '+(i+1)+' / '+m.bosses.length+' · '+CONFIG.bosses[n].name,3.2);render();
  }
  function finishRushBoss58(){
    if(G.rushCleared58!==G.rushIndex58)return;
    G.rushCleared58=G.rushIndex58+1;
    G.laps56.push({map:G.map,hp:G.hp,clean:G.lastWin.clean,ms:G.lastWin.ms,tide:rushMode58.bosses?0:G.tide56,won:G.pactReady56});
    sound('finish');
    if(G.rushCleared58===rushMode58.laps.length){
      champion=true;
      endGame(rushMode58.id==='peak'?peakFinish59():rushMode58.label+'完赛');return;
    }
    if(G.pactReady56&&!rushMode58.bosses){healRider(1,'契约补给');gain(25)}
    G.routeWait=true;G.nitro=G.maxNitro;
    if(rushMode58.id==='sprint'){
      G.voyages=G.rushCleared58;
      upgrade54();
    }
    R.rolls=Math.min(offerRules.rerollCap,R.rolls+offerRules.rerollRewardPerBoss);
    // 第 2–4 站的专属选择各占一次首领奖励。现有升级、觉醒照常先结算。
    if(rushMode58.id!=='peak'||G.rushCleared58===1)queueReward('boss',offerRules.perBossDefeated);
    if(R.pending.length)startChoices();else afterDraft53();
  }
  function nextRush58(){
    const m=rushMode58,i=G.rushCleared58,map=m.maps[i],boss=CONFIG.bosses[m.bosses?.[i]??map];
    if(!G.routeWait||i!==G.rushIndex58+1||i>=m.laps.length)return;
    if(m.id==='peak'&&i>=2&&!G.laps56[i-1].reward59){
      if(G.lastWin.peakOffered59)return;
      G.lastWin.peakOffered59=true;
      offerPeak59(i,nextRush58);return;
    }
    warmIsland58(map);
    function carry(defend){
      if(defend){healRider(2,'速战补给');G.shield=Math.max(G.shield,1);R.shieldTime=0}
      else{G.energy=100;G.pressureShot58=100}
      prepareRush58(i);
      if(m.bosses)enterWheel58(false);else enterRegion53(map);
    }
    expeditionPanel53(m.label+' · '+i+' / '+m.maps.length,'下一站 · '+regions[map].name+' · 第 '+m.laps[i]+' 圈 · '+tierLabel59(m.laps[i])+' · '+boss.name,[
      {tag:'稳住阵脚',name:'整备',icon:'shield',action:'恢复出战',desc:'恢复 2 心，获得至少 1 层护盾。',shade:'#095276',tint:'#66f8ee',next:()=>carry(true)},
      {tag:'乘胜追击',name:'满压',icon:'lightning',action:'带齐射出战',desc:'补满变身能量和潮压。命中附近有效目标时可触发齐射。',shade:'#894519',tint:'#ffdf6a',next:()=>carry(false)}
    ],true);
  }
