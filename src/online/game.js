const league=window.PRCloud;
// 骑手证沿用 V5.3 服饰编号。变身、形态和武器实战等级均不属于外观。
league.outfit=()=>league.raceLook54(profile.equipped);
let raceTicket=null;
// 补交由共用客户端管理，练习和非排位续玩期间暂停自动重试。
league.localRun56=()=>G.state!=='home'&&(practice56||solo56);
function rankLink(){
  const r=league.room;
  $('rankEntry').title=league.player?league.player.name+' #'+league.player.id+(r?' · '+r.name:''):'V5.9 在线排行榜与好友赛';
  $('rankEntry').classList.toggle('connected',!!league.player);
}
function startOnline(){
  raceTicket=null;
  if(practice56||solo56)return;
  const mode=weekly56?'weekly':bayRunMode(),group=weekly56?'fair':bayRules(),selected=weekly56?null:league.room;
  const room=selected?.mode===mode&&selected.group===group?selected:null;
  const session=raceTicket={mode,group,id:league.player?.id,room,look:league.outfit(),week53:G.week53,localStart:Date.now()};
  if(!session.id||league.offline)return;
  const params={mode,group,rules:league.rules};
  if(mode==='weekly'||(mode==='endless'&&group==='fair'))params.week53=session.week53;
  session.ready=league.api('/start',{...params,room:room?.code}).catch(e=>{
    if(!room||league.player?.id!==session.id||![403,404,409].includes(e.status))throw e;
    session.room=null;session.missedRoom=room.name;
    if(league.room?.code===room.code)league.setRoom(null);
    return league.api('/start',params);
  }).catch(e=>{
    session.failure=e.message;
    if(raceTicket===session&&G.state==='race')say(e.status===422?'本周航线已更新 · 本局不参榜':'未能在线开局 · 本局不参榜',2.6);
    return null;
  });
}
function resultText(parent,text){
  const p=document.createElement('p');p.textContent=text;parent.appendChild(p);
}
function resultButton(parent,label,action){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=action;parent.appendChild(b);return b;
}
// 回执只使用服务器已经接受的那一局，重新开跑也不改变分享内容。
function expeditionReceipt54(parent,stats,opts){
  const panel=document.createElement('details');
  panel.className='leagueJourney';
  const caption=document.createElement('summary');
  caption.textContent=`契约总榜 · 第 ${stats.cycle} 周目 · ${stats.voyages} 圈 · 首领 ${stats.bosses} · 精英 ${stats.elites} · 无伤 ${stats.flawless}`;
  panel.append(caption);
  resultText(panel,`本局打断 ${stats.interrupts} 次 · 损失 ${stats.wounds} 心 · 恢复 ${stats.healed} 心 · 护盾格挡 ${stats.blocks} 次`);
  resultText(panel,`完成契约 ${stats.contracts56} 份 · 最高潮位 ${stats.tide || '—'} · 高阶契约 ${stats.pacts} 份 · 高阶反制 ${stats.counters} 次`);
  const grid=document.createElement('div');
  const add=(metric,value,unit)=>{
    const result=stats.ranks?.[metric];
    if(!result)return;
    const format=n=>metric==='cycle'?'第 '+n+' 周目':unit?bayNum(n)+' '+unit:league.lapTime(n);
    const button=resultButton(grid,league.metricLabels[metric]+' · '+format(value),
      ()=>window.PRBoard.open({...opts,period:'all',metric}));
    const rank=document.createElement('span');
    rank.textContent=(result.best?'本局创下个人最佳':'个人最佳 '+format(result.value))+' · 总榜 #'+result.rank;
    button.classList.toggle('leagueBest',result.best);
    button.append(rank);
  };
  add('cycle',stats.cycle,'周目');
  if(stats.tide)add('tide',stats.tide,'级');
  if(stats.pacts)add('pacts',stats.pacts,'份');
  if(stats.counters)add('counters',stats.counters,'次');
  if(stats.totalDamage)add('totalDamage',stats.totalDamage,'点');
  if(stats.peakDamage)add('peakDamage',stats.peakDamage,'点/秒');
  if(stats.voyages)add('voyages',stats.voyages,'圈');
  if(stats.bosses)add('bosses',stats.bosses,'只');
  if(stats.flawless)add('flawless',stats.flawless,'次');
  for(const [id,ms] of Object.entries(stats.times))add('speed:'+id,ms);
  if(!grid.childElementCount)return;
  resultText(panel,'首行是本局成绩，次行是个人最佳及当前名次。点选可查看总榜。');
  panel.append(grid);parent.append(panel);
}
// 三岛只展示开局周的两项成绩。跨周回执不把本周的名次套到上周的对局。
function trioReceipt56(numbers,buttons,s,res){
  const data=s.data56;
  if(res.status==='review')return resultText(numbers,'三岛成绩待复核，暂不参与排名。');
  const score=bayNum(res.score),time=league.sprintTime57(res.sprintMs57);
  const summary=time+' · '+score+' 分 · 精英 '+bayNum(res.elites)+' 只';
  if(data.end!=='win'){
    resultText(numbers,'完成 '+data.voyages+' / 3 岛 · '+summary);
    resultText(numbers,'通关三岛后可参加得分榜和竞速榜。');
    return;
  }
  resultText(numbers,'三岛完赛 · '+summary);
  if(res.previousWeek)return resultText(numbers,'开局周已结束，本局不参加新一周的排名。');
  if(res.status!=='accepted'||!res.ranked)return resultText(numbers,'本局未计入三岛周榜。');
  const best=(label,entry)=>entry?.me?label+' #'+entry.me.rank+(entry.me.run===res.run?'（本局）':''):'';
  const places=[best('得分',res.week),best('竞速',res.sprint)].filter(Boolean);
  if(places.length)resultText(numbers,'本周个人最佳排名　'+places.join('　'));
  const personal=res.sprint?.me;
  if(personal&&personal.run!==res.run)resultText(numbers,'本周最快 '+league.sprintTime57(personal.sprintMs57));
  const url=new URL(league.playURL);
  url.search=new URLSearchParams({mode:'weekly',group:'fair',metric:'score',period:'week',player:s.id});
  resultButton(buttons,'分享三岛战绩',()=>league.share('我在《鹈鹕飞骑 V5.9》通关了每周三岛！'+score+' 分，用时 '+time+'，击败 '+bayNum(res.elites)+' 只精英。来挑战本周航线！',url.href));
}
function onlineReceipt(copy){
  const s=raceTicket;if(!s||practice56||solo56)return;
  const weekly=s.mode==='weekly',tourMode=weekly||s.mode==='endless';
  // 等待回执、游客挑战和断网时也显示本局的竞速钟，不用生存整秒代替。
  const localClock57=weekly?'三岛计时 '+league.sprintTime57(G.sprintMs57)+' · 精英 '+bayNum(G.elites)+' 只　':'';
  const card=document.createElement('section');card.className='leagueReceipt';
  const numbers=document.createElement('div'),buttons=document.createElement('div');
  numbers.setAttribute('aria-live','polite');card.append(numbers,buttons);
  const points=$('points');
  if(points?.parentNode===copy)points.after(card);else copy.prepend(card);
  const opts={group:s.group,mode:s.mode,player:s.id,...(weekly?{period:'week',metric:'score'}:{})};
  if(!league.configured){
    resultText(numbers,localClock57+'V5.9 排行榜尚未开放，本局不参与排名。');
    return;
  }
  resultButton(buttons,league.offline?'前往官网':weekly?'三岛得分榜':'查看榜单',()=>window.PRBoard.open(opts));
  if(weekly&&!league.offline)resultButton(buttons,'三岛竞速榜',()=>window.PRBoard.open({...opts,metric:'sprint'}));
  if(!s.ready){
    resultText(numbers,weekly?localClock57+(league.offline?'离线版 · 本局不参加三岛周榜。':'本局为游客挑战。下次出发前登记骑手证，即可参加三岛周榜。'):
      league.offline?'离线版 · 本局记录保存在此设备':'本局仅保存在本机，下次出发前可登记在线骑手。');
    if(!league.offline)resultButton(buttons,'登记骑手',()=>window.PRBoard.open({...opts,tab:'identity'}));
    return;
  }
  // 在离开结算界面之前固定整局统计，异步请求只操作该局的回执。
  if(!s.receipt){
    const data=s.data56={
      rules:league.rules,mode:s.mode,group:s.group,score:G.score,seconds:Math.floor(G.elapsed),hits:G.hits,combo:G.longest,dodges:G.perfect,
      style59:s.mode==='endless'?(G.style59||'none'):'none',direct59:G.trueHits59,weak59:G.weakHits59,
      perfect59:G.cannonHits59,stolen59:G.stolen59,move59:G.imprint59,
      elites:G.elites,volleys58:G.surges58,mods58:JSON.stringify(R.mods58||[]),...(tourMode&&s.group==='fair'?{week53:s.week53}:{}),
      ...(weekly?{sprintMs57:Math.round(G.sprintMs57)}:{}),
      meters:Math.round(G.distance),bosses:tourMode?G.bossCount:Number(champion),
      ...(tourMode?{
        ...pactPayload56(),
        interrupts:G.breaks55,wounds:G.wounds,healed:G.healed,blocks:G.blocks,
        voyages:G.voyages,flawless:G.flawless,times:{...G.times},weaponLevel:G.level,
        totalDamage:Math.round(G.totalDamage54),peakDamage:Math.round(G.peakDamage54)
      }:{}),
      end:G.retired?'retire':champion&&(!weekly||(G.voyages===3&&G.bossCount===3))?'win':!tourMode&&!G.time?'timeout':'failure',
      // 只提交原基础技能树和进化，不把觉醒计入选卡次数。
      skills:R.order.filter(id=>Object.prototype.hasOwnProperty.call(league.skills,id)).map(id=>({id,level:R.levels[id]})),
      evolutions:R.evolved.filter(id=>Object.prototype.hasOwnProperty.call(league.evolutions,id)),
      level:bayLevel(profile.xp),look:s.look,badges:BAY.achievements.filter(a=>profile.badges.includes(a.id)).map(a=>a.name)
    };
    s.receipt=s.ready.then(ticket=>{
      if(!ticket)return null;
      s.run=ticket.run;
      // 等在线开局与好友房回退完成后，再锁定实际参赛房。切换赛程不会污染补交快照。
      return league.finish(s.id,{...ticket,localStart:s.localStart},{...data,room:s.room?.code??null});
    });
  }
  numbers.textContent=localClock57+'正在同步成绩…';
  s.receipt.then(res=>{
    numbers.replaceChildren();
    if(!res)return resultText(numbers,localClock57+'未能在线开局，本局不参与排名。'+(s.failure||''));
    if(weekly)return trioReceipt56(numbers,buttons,s,res);
    if(res.status!=='accepted')return resultText(numbers,'成绩待复核，暂不参与排名。');
    const rank=x=>x?.me?'第 '+x.me.rank+' 名':'暂无名次';
    const now=res.all.me,prev=res.all.above;
    const up=now&&res.old&&res.old>now.rank?' ↑'+(res.old-now.rank):'';
    const weekRank=(res.previousWeek?'开局周 ':'本周 ')+rank(res.week);
    resultText(numbers,`${s.group==='fair'?'公平':'成长'}组 · ${weekRank} · ${res.seasonId} 赛季 ${rank(res.season)}`);
    if(res.previousWeek)resultButton(buttons,'查看开局周',()=>window.PRBoard.open({...opts,period:'week:'+res.expedition.week53}));
    resultText(numbers,'得分总榜 '+rank(res.all)+up+(res.survival?' · 生存总榜 '+rank(res.survival):'')+' · 精英 '+bayNum(res.elites)+' 只');
    if(now&&prev)resultText(numbers,`距 ${prev.name} 还差 ${bayNum(prev.score-now.score+1)} 分即可反超`);
    else if(now?.rank===1)resultText(numbers,'你目前是得分总榜第一名！');
    if(res.expedition)expeditionReceipt54(numbers,{...s.data56,...res.expedition},opts);
    if(res.room){
      const status=res.roomEligible===false?'本局未达上榜条件 · ':res.room.me?.run===res.run?'本局上榜 · ':'沿用个人最佳 · ';
      resultText(numbers,`${s.room?.name||'好友房'} · ${league.metricLabels[res.roomMetric]} · ${status}${rank(res.room)}`);
      resultButton(buttons,'好友房',()=>window.PRBoard.open({...opts,room:s.room}));
    }else if(s.missedRoom)resultText(numbers,'开局时无法参加「'+s.missedRoom+'」，本局仅计入世界榜。');
    else if(s.room)resultText(numbers,'本局仅计入世界榜，好友房已结束或已退出。');
    const tour=res.expedition&&{...s.data56,...res.expedition};
    const extra=tour?`抵达第 ${tour.cycle} 周目，完成 ${tour.voyages} 圈，击败 ${tour.bosses} 只首领、${tour.elites} 只精英。总有效伤害 ${bayNum(tour.totalDamage)} 点，峰值 ${bayNum(tour.peakDamage)} 点/秒。`+
      (tour.tide?'最高潮位 '+tour.tide+' 级，高阶契约 '+tour.pacts+' 份。':'')+(tour.counters?'高阶反制 '+tour.counters+' 次。':''):'';
    resultButton(buttons,'分享战绩',()=>league.share(`我在《鹈鹕飞骑 V5.9》${s.group==='fair'?'公平':'成长'}组拿到 ${bayNum(res.score)} 分，骑行 ${timeLabel(res.seconds)}。${extra}来挑战我！`,league.playURL+'?player='+s.id));
  }).catch(e=>{
    numbers.textContent=localClock57+(league.player?.id===s.id&&league.pending(s.run)?
      '成绩已留在本机，联网后会尝试补交。开局 24 小时后截止。':e.message);
  });
}
function launchOnline(){
  const board=window.PRBoard;
  rankLink();
  $('rankEntry').onclick=()=>board.open({group:bayRules(),mode:bayRunMode()});
  window.addEventListener('pr-identity',rankLink);
  window.addEventListener('pr-board-close',rankLink);
  function begin({mode,group}){
    if(!['home','end'].includes(G.state))return;
    if(mode==='weekly')return startWeekly56();
    rushMode58=null;drillKit58=null;rapidStart58=false;weekly56=practice56=solo56=false;
    switchRules(group==='fair');
    modeSelect(['adventure','quick'].includes(mode)?mode:'endless');
    start();
  }
  window.addEventListener('pr-play',e=>{e.preventDefault();begin(e.detail)});
  if(new URLSearchParams(location.search).get('mode')==='rush')return openHarbor56();
  if(league.offline)return;
  const query=new URLSearchParams(location.search),code=(query.get('room')||'').toUpperCase();
  const launch=query.get('go')==='1';
  if(launch)history.replaceState(null,'',location.pathname);
  if(query.get('mode')==='weekly'){
    if(launch)return begin({mode:'weekly',group:'fair'});
    return board.open({mode:'weekly',group:'fair',period:'week',metric:query.get('metric'),player:query.get('player')});
  }
  if(/^BAY-[0-9A-F]{10}$/.test(code)&&(!launch||league.room?.code!==code))board.open({invite:code});
  else if(launch&&league.player)begin({group:query.get('group'),mode:query.get('mode')});
  else if(query.has('metric'))board.open({player:query.get('player'),metric:query.get('metric'),
    group:query.get('group'),mode:query.get('mode'),period:query.get('period')});
  else if(/^\d+$/.test(query.get('player')||''))board.open({tab:'profile',player:Number(query.get('player'))});
  else if(!league.skipped&&!league.player)board.open({first:true,group:bayRules(),mode:bayRunMode()});
}
