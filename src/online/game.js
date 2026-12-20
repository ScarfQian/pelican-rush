const league=window.PRCloud;
// 骑手证沿用 V5.3 服饰编号。变身、形态和武器实战等级均不属于外观。
league.outfit=()=>league.raceLook54(profile.equipped);
let raceTicket=null;
function rankLink(){
  const r=league.room;
  $('rankEntry').title=league.player?league.player.name+' #'+league.player.id+(r?' · '+r.name:''):'V5.5 在线排行榜与好友赛';
  $('rankEntry').classList.toggle('connected',!!league.player);
}
function startOnline(){
  const mode=bayRunMode(),group=bayRules(),selected=league.room;
  const room=selected?.mode===mode&&selected.group===group?selected:null;
  const session=raceTicket={mode,group,id:league.player?.id,room,look:league.outfit(),week53:G.week53,localStart:Date.now()};
  if(!session.id||league.offline)return;
  const params={mode,group,rules:league.rules};
  if(mode==='endless'&&group==='fair')params.week53=session.week53;
  session.ready=league.api('/start',{...params,room:room?.code}).catch(e=>{
    if(!room||league.player?.id!==session.id||![403,404,409].includes(e.status))throw e;
    session.room=null;session.missedRoom=room.name;
    if(league.room?.code===room.code)league.setRoom(null);
    return league.api('/start',params);
  }).catch(e=>{
    session.failure=e.message;
    if(raceTicket===session&&G.state==='race')say(e.status===422?'公平组周次不符 · 本局仅记录本机':'本局只记录本机成绩',2.6);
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
  caption.textContent=`猎手总榜 · 第 ${stats.cycle} 周目 · 完成 ${stats.voyages} 圈 · 击败 ${stats.bosses} · 无伤 ${stats.flawless}`;
  panel.append(caption);
  resultText(panel,`本局打断 ${stats.interrupts} 次 · 损失 ${stats.wounds} 心 · 恢复 ${stats.healed} 心 · 护盾格挡 ${stats.blocks} 次`);
  const grid=document.createElement('div');
  const add=(metric,value,unit)=>{
    const result=stats.ranks[metric];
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
function onlineReceipt(copy){
  const s=raceTicket;if(!s)return;
  const card=document.createElement('section');card.className='leagueReceipt';
  const numbers=document.createElement('div'),buttons=document.createElement('div');
  numbers.setAttribute('aria-live','polite');card.append(numbers,buttons);
  copy.insertBefore(card,$('points')?.nextSibling||null);
  const opts={group:s.group,mode:s.mode,player:s.id};
  if(!league.configured){
    resultText(numbers,'V5.5 排行榜尚未开放，本局成绩保存在此设备。');
    return;
  }
  resultButton(buttons,league.offline?'前往官网':'查看榜单',()=>window.PRBoard.open(opts));
  if(!s.ready){
    resultText(numbers,league.offline?'离线版 · 本局记录保存在此设备':'本局仅保存在本机，下次出发前可登记在线骑手。');
    if(!league.offline)resultButton(buttons,'登记骑手',()=>window.PRBoard.open({...opts,tab:'identity'}));
    return;
  }
  // 在离开结算界面之前固定整局统计，异步请求只操作该局的回执。
  if(!s.receipt){
    const data={
      score:G.score,seconds:Math.floor(G.elapsed),hits:G.hits,combo:G.longest,dodges:G.perfect,
      meters:Math.round(G.distance),bosses:s.mode==='endless'?G.bossCount:Number(champion),
      ...(s.mode==='endless'?{
        interrupts:G.breaks55,wounds:G.wounds,healed:G.healed,blocks:G.blocks,
        voyages:G.voyages,flawless:G.flawless,times:{...G.times},weaponLevel:G.level,
        totalDamage:Math.round(G.totalDamage54),peakDamage:Math.round(G.peakDamage54)
      }:{}),
      end:G.retired?'retire':champion?'win':s.mode!=='endless'&&!G.time?'timeout':'failure',
      // 只提交原基础技能树和进化，不把觉醒计入选卡次数。
      skills:R.order.filter(id=>Object.prototype.hasOwnProperty.call(league.skills,id)).map(id=>({id,level:R.levels[id]})),
      evolutions:R.evolved.filter(id=>Object.prototype.hasOwnProperty.call(league.evolutions,id)),
      level:bayLevel(profile.xp),look:s.look,badges:BAY.achievements.filter(a=>profile.badges.includes(a.id)).map(a=>a.name)
    };
    s.receipt=s.ready.then(ticket=>{
      if(!ticket)return null;
      s.run=ticket.run;
      return league.finish(s.id,{...ticket,localStart:s.localStart},data);
    });
  }
  numbers.textContent='正在同步成绩…';
  s.receipt.then(res=>{
    numbers.replaceChildren();
    if(!res)return resultText(numbers,'未能在线开局，本局仅保存在本机。'+(s.failure||''));
    if(res.status!=='accepted')return resultText(numbers,'成绩待复核，暂不参与排名。');
    const rank=x=>x?.me?'第 '+x.me.rank+' 名':'暂无名次';
    const now=res.all.me,prev=res.all.above;
    const up=now&&res.old&&res.old>now.rank?' ↑'+(res.old-now.rank):'';
    const weekly=(res.previousWeek?'开局周 ':'本周 ')+rank(res.week);
    resultText(numbers,`${s.group==='fair'?'公平':'成长'}组 · ${weekly} · ${res.seasonId} 赛季 ${rank(res.season)}`);
    if(res.previousWeek)resultButton(buttons,'查看开局周',()=>window.PRBoard.open({...opts,period:'week:'+res.expedition.week53}));
    resultText(numbers,'得分总榜 '+rank(res.all)+up+(res.survival?' · 生存总榜 '+rank(res.survival):''));
    if(now&&prev)resultText(numbers,`距 ${prev.name} 还差 ${bayNum(prev.score-now.score+1)} 分即可反超`);
    else if(now?.rank===1)resultText(numbers,'你目前是得分总榜第一名！');
    if(res.expedition)expeditionReceipt54(numbers,res.expedition,opts);
    if(res.room){
      const status=res.roomEligible===false?'本局未达上榜条件 · ':res.room.me?.run===res.run?'本局上榜 · ':'沿用个人最佳 · ';
      resultText(numbers,`${s.room?.name||'好友房'} · ${league.metricLabels[res.roomMetric]} · ${status}${rank(res.room)}`);
      resultButton(buttons,'好友房',()=>window.PRBoard.open({...opts,room:s.room}));
    }else if(s.missedRoom)resultText(numbers,'开局时无法参加「'+s.missedRoom+'」，本局仅计入世界榜。');
    else if(s.room)resultText(numbers,'本局仅计入世界榜，好友房已结束或已退出。');
    const tour=res.expedition;
    const extra=tour?`抵达第 ${tour.cycle} 周目，完成 ${tour.voyages} 圈，击败 ${tour.bosses} 只首领。总有效伤害 ${bayNum(tour.totalDamage)} 点，峰值 ${bayNum(tour.peakDamage)} 点/秒。`:'';
    resultButton(buttons,'分享战绩',()=>league.share(`我在《鹈鹕飞骑 V5.5》${s.group==='fair'?'公平':'成长'}组拿到 ${bayNum(res.score)} 分，骑行 ${timeLabel(res.seconds)}。${extra}来挑战我！`,league.playURL+'?player='+s.id));
  }).catch(e=>{
    numbers.textContent=league.player?.id===s.id&&league.pending(s.run)?
      '成绩已留在本机，联网后会尝试补交。开局 24 小时后截止。':e.message;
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
    switchRules(group==='fair');
    modeSelect(['adventure','quick'].includes(mode)?mode:'endless');
    start();
  }
  window.addEventListener('pr-play',e=>{e.preventDefault();begin(e.detail)});
  if(league.offline)return;
  const query=new URLSearchParams(location.search),code=(query.get('room')||'').toUpperCase();
  const launch=query.get('go')==='1';
  if(launch)history.replaceState(null,'',location.pathname);
  if(/^BAY-[0-9A-F]{10}$/.test(code)&&(!launch||league.room?.code!==code))board.open({invite:code});
  else if(launch&&league.player)begin({group:query.get('group'),mode:query.get('mode')});
  else if(query.has('metric'))board.open({player:query.get('player'),metric:query.get('metric'),
    group:query.get('group'),mode:query.get('mode'),period:query.get('period')});
  else if(/^\d+$/.test(query.get('player')||''))board.open({tab:'profile',player:Number(query.get('player'))});
  else if(!league.skipped&&!league.player)board.open({first:true,group:bayRules(),mode:bayRunMode()});
}
