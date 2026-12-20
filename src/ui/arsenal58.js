// 收藏只在试炼中读取。基础伤害、装备和技能保留，治疗、护盾、倒计时与待结算奖励重置。
  function kitSnapshot58(){
    return bayClone({
      lap:lap54(),boss:G.lastBoss58,tide:G.tide56,weapon:G.level,rank:G.rank,hp:G.maxHp,
      gear:rideLoadout,look:G.startLook56,order:R.order,levels:R.levels,evolved:R.evolved,
      style59:G.style59,mimic59:G.mimic59&&{id:G.mimic59.id,uses:G.mimic59.uses},
      masteries:R.masteries,mods:R.mods58,relics:G.runRelics,legend:legendDump56(),
      active:Object.fromEntries(Object.entries(R.awake54.active).map(([id,card])=>[id,card.side54]))
    });
  }
  function kits58(){
    const list=readLocal58(shelfKey58,[]);
    return Array.isArray(list)?list.filter(k=>k&&Array.isArray(k.order)&&Array.isArray(k.mods)&&
      Array.isArray(k.evolved)&&Number.isInteger(k.lap)&&k.lap>=1&&k.lap<=10000&&Number.isInteger(k.weapon)&&
      !!arsenal54.weapons[k.weapon-1]).slice(0,6):[];
  }
  const kitInt58=(n,hi,lo=0)=>Number.isFinite(n)?clamp(Math.floor(n),lo,hi):lo;
  function restoreKit58(k){
    // 单招只来自刚结束的对局，和收藏架里的持久配装分开。隐藏战保留原来的岛屿与周目。
    const move=drillMoment59();
    if(move){
      G.map=move.map;G.variant=move.variant;G.cycle=move.cycle;
      startTide54();G.surge54=move.surge;
    }
    const copied=k.mimic59;
    if(Number.isInteger(copied?.id)&&CONFIG.counter59.moves[copied.id]){
      // 仅复原当时还能使用的招式。不补发夺招次数、契约进度或灯塔记录。
      G.mimic59={id:copied.id,uses:kitInt58(copied.uses,CONFIG.counter59.moves[copied.id].uses),at:0};
    }
    const perks=Object.fromEntries(bayItems.map(item=>[item.id,kitInt58(k.gear?.perks?.[item.id],profile.upgrades[item.id]||0)]));
    rideLoadout={perks,hero:kitInt58(k.gear?.hero,BAY.shop.hero.length-1,-1)};
    if(k.look&&bayParts.every(id=>profile.owned[id]?.includes(k.look[id]))){
      G.startLook56=pickSafe56(k.look,bayParts);paintGarage(G.startLook56);paintHonors56();
    }
    G.hp=G.maxHp=kitInt58(k.hp,32,1);
    G.nitro=G.maxNitro=100+boostOf('tank');G.superDuration=impactRules.transformSeconds+boostOf('transform');
    G.rank=kitInt58(k.rank,100000);
    G.strength=1+rankDamage(G.rank)/100;G.cadence=(1+rate54(G.rank)/100)*(G.surge54===3?1.14:1);
    for(const id of k.order){
      if(!skillList.some(s=>s.id===id)||R.order.includes(id)||R.order.length===buildRules.slots)continue;
      R.order.push(id);R.levels[id]=kitInt58(k.levels?.[id],buildRules.maxLevel,1);
    }
    for(const id of k.evolved){
      const route=recipeMap.get(id);
      if(!route||!route.requires.every(x=>!R.pairs[x]&&level(x)>=buildRules.levelForEachIngredient))continue;
      R.evolved.push(id);
      for(const part of route.requires)R.pairs[part]=id;
      const side=k.active?.[id];
      if((side===0||side===1)&&route.requires.every(x=>level(x)===buildRules.maxLevel))R.awake54.active[id]=awakeKit54.paths.get(id)[side];
    }
    for(const s of masteryList){
      const n=kitInt58(k.masteries?.[s.id],10000);if(n)R.masteries[s.id]=n;
    }
    R.mods58=edgeCards58.filter(c=>k.mods.includes(c.id)).map(c=>c.id).slice(0,2);
    for(const [id,r] of relicTable53){
      const n=kitInt58(k.relics?.[id],r.values.length);
      if(n&&Object.keys(G.runRelics).length<tourRules.relicSlots)G.runRelics[id]=n;
    }
    legendRestore56(k.legend);
  }
  function launchReplay58(k,boss,fromLoss=false,move59=null){
    if(!['home','end'].includes(G.state)||window.PRBoard?.isOpen()||$('bayAsk').open)return;
    const met=G.state==='end'&&G.stage===3&&boss===(endless?G.lastBoss58:0);
    if(move59&&(!met||move59.boss!==boss))return;
    if(!CONFIG.bosses[boss]||(!canPractice56(boss)&&!(fromLoss&&met)))return;
    drill56={boss,lap:k.lap,tide:pactDepth56(k.tide),weapon:k.weapon,build:''};
    if(move59)drill56.move59=move59;
    drillKit58=k;launchMode56('replay');
  }
  function drawShelf58(){
    const list=$('shelf58'),kits=kits58();list.replaceChildren();
    $('kitsOpen58').textContent='我的构筑 · '+kits.length+' / 6';
    const note=document.createElement('p');
    note.textContent='在暂停或结算的「构筑」页收藏。保留最近 6 套，选择下方试炼首领后可带入练习。';
    list.appendChild(note);
    for(const k of kits){
      const row=document.createElement('div'),info=document.createElement('span'),btn=document.createElement('button');
      const style=styles59.name(k.style59||'');
      info.textContent='第 '+k.lap+' 圈 · '+arsenal54.weapons[k.weapon-1].name+' · '+(style?style+' · ':'')+(k.evolved.map(id=>recipeMap.get(id)?.name).filter(Boolean).join(' / ')||k.order.length+' 项技能');
      btn.type='button';btn.textContent='带入试炼';btn.disabled=!CONFIG.bosses.some((_,i)=>canPractice56(i));
      btn.onclick=()=>launchReplay58(k,+$('enemy56').value);
      row.append(info,btn);list.appendChild(row);
    }
  }
  $('kitsOpen58').onclick=()=>{
    const shelf=$('shelf58');shelf.hidden=!shelf.hidden;
    $('kitsOpen58').setAttribute('aria-expanded',String(!shelf.hidden));
  };
  function reportExtras58(overview,damage,defense,build,paused,button){
    function note(where,words){
      const msg=document.createElement('p');msg.className='debrief58';msg.textContent=words;where.appendChild(msg);
    }
    if(!weekly56)note(damage,'潮压齐射 '+G.surges58+' 次 · 剩余潮压 '+Math.floor(G.pressureShot58)+'%');
    if(isRush58())note(overview,'第 '+lap54()+' 圈难度 · '+risk56[G.tide56]+' · '+legendSpec56());
    if(!paused&&endless&&G.stage===3&&G.lastBoss58>=0&&(!G.hp||drillMoment59())){
      const k=kitSnapshot58();
      button(overview,'用本局构筑练整场 · '+CONFIG.bosses[k.boss].name,()=>launchReplay58(k,k.boss,true));
    }
    if(!endless)return;
    for(const id of R.mods58){
      const c=CONFIG.power.mods58[id];note(build,'双刃 · '+c.name+'　'+c.gain+'，'+c.cost);
    }
    if(!weekly56){
      const save=button(build,'收藏本局构筑 · 仅供练习',()=>{
        const ok=storeLocal58(shelfKey58,[kitSnapshot58(),...kits58().slice(0,5)]);
        save.textContent=ok?'已收藏 · 在远征厅带入试炼':'本机存储不可用，未能收藏';save.disabled=ok;
      });
    }
    button(build,'查看十级武器演示',()=>openArsenal58(G.level));
  }
  function openArsenal58(level){
    const pane=$('arsenal58'),canvas=$('shot58'),pen=canvas.getContext('2d');
    const strip=$('levelStrip58'),info=$('previewInfo58');
    let frame=0,current=level,start=0;
    function scene(now){
      if(!pane.open||!pen)return;
      const t=Math.min(1,(now-start)/1200),u=Math.min(1,t*2.6),n=current;
      const color=['','#74eafe','#56fbfa','#86caff','#ffe16c','#ffa14c','#00ffda','#c7afff','#6fffee','#ed94ff','#ffe889'][n];
      const gradient=pen.createLinearGradient(0,0,800,270);
      gradient.addColorStop(0,'#071d3c');gradient.addColorStop(1,'#126382');pen.fillStyle=gradient;pen.fillRect(0,0,800,280);
      function stroke(points,width,tint){
        pen.lineCap='round';pen.lineJoin='round';pen.strokeStyle=tint;pen.lineWidth=width;
        pen.beginPath();for(const [x,y] of points)pen.lineTo(x,y);pen.stroke();
      }
      function circle(x,y,r,fill){
        pen.beginPath();pen.arc(x,y,r,0,Math.PI*2);pen.fillStyle=fill;pen.fill();
      }
      for(let i=0;i<20;i++)stroke([[i*44,0],[i*44-50,280]],1,'#88ebff18');
      const recoil=15*Math.sin(Math.PI*Math.min(1,t*4));
      pen.save();pen.translate(-recoil,0);
      stroke([[55,155],[40,197]],26,'#faae2e');stroke([[50,140],[151,140]],62,'#108eae');
      stroke([[59,124],[138,124]],12,'#3aede7');
      const lanes=n===2?2:n===3?3:1;
      for(let i=0;i<lanes;i++){
        const y=140+(i-(lanes-1)/2)*26;
        stroke([[145,y],[201+n*2,y]],lanes===1?34:16,color);
        stroke([[207+n*2,y],[211+n*2,y]],lanes===1?48:20,'#f3faff');
      }
      circle(81,140,19,'#072948');circle(81,140,12,color);pen.restore();
      const marks=n===7?[[502,140],[575,71],[648,200],[728,132]]:n===4||n===6||n===9?[[492,140],[601,140],[710,140]]:[[633,140]];
      for(const [x,y] of marks){
        circle(x,y,34,'#051a37');circle(x,y,26,u>=1?'#fff7d5':'#ff7259');circle(x,y,16,'#141f42');circle(x,y,9,color);
      }
      pen.globalAlpha=Math.max(.12,1-Math.max(0,t-.48)*2.6);
      const end=marks.at(-1)[0],x=222+(end-222)*u;
      if(n===7){
        let last=[222,140];
        for(const [i,p] of marks.entries()){
          const f=clamp(u*4-i,0,1),z=[last[0]+(p[0]-last[0])*f,last[1]+(p[1]-last[1])*f];
          if(f>0)stroke([last,[(last[0]+z[0])/2,(last[1]+z[1])/2-17],z],6,color);last=p;
        }
      }else for(let i=0;i<lanes;i++){
        const off=(i-(lanes-1)/2),y=140+off*(n===3?26+58*u:26);
        stroke([[n<=5?Math.max(220,x-108):220,140+off*26],[x,y]],n===9?22:n===8?12:5,color);
        circle(x,y,n===5?21:n===10?26:8,'#f7ffff');
      }
      if(u>=1)for(const [x,y] of marks){
        const blast=n===10?116:n===5?76:n===8?58:36;
        pen.beginPath();pen.arc(x,y,12+blast*Math.min(1,(t-.38)*2.5),0,Math.PI*2);
        pen.strokeStyle=color;pen.lineWidth=n>=9?11:5;pen.stroke();
      }
      pen.globalAlpha=1;
      if(t<1)frame=requestAnimationFrame(scene);
    }
    function run(still=false){
      cancelAnimationFrame(frame);start=performance.now()-(still?590:0);
      if(still){scene(start+590);cancelAnimationFrame(frame)}else frame=requestAnimationFrame(scene);
    }
    function choose(w){
      current=w.level;
      for(const b of strip.children)b.setAttribute('aria-pressed',String(+b.value===current));
      info.textContent='Lv.'+current+' · '+w.name+'　'+w.desc+(current===1?' 开局装备。':' 升级需 '+w.cores+' 枚核心'+(w.bosses?'，通关 '+w.bosses+' 圈':'')+'。')+(w.cooldown?' 招式冷却 '+w.cooldown+' 秒。':'');
      run(reduced);
    }
    strip.replaceChildren();
    for(const w of arsenal54.weapons){
      const b=document.createElement('button');b.type='button';b.value=String(w.level);b.textContent=w.level;b.title=w.name;
      b.onclick=()=>choose(w);strip.appendChild(b);
    }
    $('replayShot58').onclick=()=>run();
    pane.onclose=()=>cancelAnimationFrame(frame);
    pane.showModal();choose(arsenal54.weapons[level-1]);
  }
  $('weaponOpen58').onclick=()=>openArsenal58(1);
  $('weaponClose58').onclick=()=>$('arsenal58').close();
