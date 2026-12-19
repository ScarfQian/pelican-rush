const league=window.PRCloud;
league.outfit=()=>({...profile.equipped});
let raceTicket=null;
function rankLink(){
  const r=league.room;
  $('rankEntry').title=league.player?league.player.name+' #'+league.player.id+(r?' · '+r.name:''):'在线排行榜与好友赛';
  $('rankEntry').classList.toggle('connected',!!league.player);
}
function startOnline(){
  const mode=bayRunMode(),group=bayRules(),selected=league.room;
  const room=selected?.mode===mode&&selected.group===group?selected:null;
  const session=raceTicket={mode,group,id:league.player?.id,room,look:league.outfit(),localStart:Date.now()};
  if(!session.id||league.offline)return;
  const params={mode,group,rules:league.rules};
  session.ready=league.api('/start',{...params,room:room?.code}).catch(e=>{
    if(!room||![403,404,409].includes(e.status))throw e;
    session.room=null;
    if(league.room?.code===room.code)league.setRoom(null);
    return league.api('/start',params);
  }).catch(e=>{
    session.failure=e.message;
    if(raceTicket===session&&G.state==='race')say('本局只记录本机成绩',2.6);
    return null;
  });
}
function resultText(parent,text){
  const p=document.createElement('p');p.textContent=text;parent.appendChild(p);
}
function resultButton(parent,label,action){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=action;parent.appendChild(b);
}
function onlineReceipt(copy){
  const s=raceTicket;if(!s)return;
  const card=document.createElement('section');card.className='leagueReceipt';
  const numbers=document.createElement('div'),buttons=document.createElement('div');
  numbers.setAttribute('aria-live','polite');card.append(numbers,buttons);
  copy.insertBefore(card,$('points')?.nextSibling||null);
  const opts={group:s.group,mode:s.mode};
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
      meters:Math.round(G.distance),bosses:endless?G.voyages:Number(champion),
      end:G.retired?'retire':champion?'win':!endless&&!G.time?'timeout':'failure',
      skills:R.order.map(id=>({id,level:R.levels[id]})),evolutions:[...R.evolved],
      level:bayLevel(profile.xp),look:s.look,badges:BAY.achievements.filter(a=>profile.badges.includes(a.id)).map(a=>a.name)
    };
    s.receipt=s.ready.then(ticket=>ticket?league.finish(s.id,{...ticket,localStart:s.localStart},data):null);
  }
  numbers.textContent='正在同步成绩…';
  s.receipt.then(res=>{
    numbers.replaceChildren();
    if(!res)return resultText(numbers,'未能在线开局，本局仅保存在本机。'+(s.failure||''));
    if(res.status!=='accepted')return resultText(numbers,'成绩待复核，暂不参与排名。');
    const rank=x=>x?.me?'第 '+x.me.rank+' 名':'暂无名次';
    const now=res.all.me,prev=res.all.above;
    const up=now&&res.old&&res.old>now.rank?' ↑'+(res.old-now.rank):'';
    resultText(numbers,`${s.group==='fair'?'公平':'成长'}组 · 本周 ${rank(res.week)} · 本赛季 ${rank(res.season)}`);
    resultText(numbers,'得分总榜 '+rank(res.all)+up+(res.survival?' · 生存总榜 '+rank(res.survival):''));
    if(now&&prev)resultText(numbers,`距 ${prev.name} 还差 ${bayNum(prev.score-now.score+1)} 分即可反超`);
    else if(now?.rank===1)resultText(numbers,'你目前是得分总榜第一名！');
    if(res.room){
      resultText(numbers,`${s.room?.name||'好友房'} · ${res.roomMetric==='time'?'生存':'得分'} ${rank(res.room)}`);
      resultButton(buttons,'好友房',()=>window.PRBoard.open({...opts,room:s.room}));
    }else if(s.room)resultText(numbers,'本局仅计入世界榜，好友房已结束或已退出。');
    resultButton(buttons,'分享战绩',()=>league.share(`我在《鹈鹕飞骑》${s.group==='fair'?'公平':'成长'}组拿到 ${bayNum(res.score)} 分，骑行 ${timeLabel(res.seconds)}。来挑战我！`,league.playURL+'?player='+s.id));
  }).catch(e=>{
    numbers.textContent=league.pending()?'成绩已留在本机，联网后会尝试补交。开局 24 小时后截止。':e.message;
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
  else if(/^\d+$/.test(query.get('player')||''))board.open({tab:'profile',player:Number(query.get('player'))});
  else if(!league.skipped&&!league.player)board.open({first:true,group:bayRules(),mode:bayRunMode()});
}
