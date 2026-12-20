const DAY=86400000, ZONE=8*3600000;
const ORIGIN='https://scarfqian.github.io', HOME=ORIGIN+'/pelican-rush/';
const GROUPS=['growth','fair'], MODES=['endless','adventure','quick'];
const seq=['split','bank','spark','frost','eddy','fuse','stamp','sail','duck','shoal','shell','dash'];
const pairs=['shoal_burst','arc','thunder','blizzard','depth','quake','dive','wing','fleet','pearl','mirror','phantom'];
const medals=['海湾报到','百发入魂','浪尖舞者','鱼群好友','一气呵成','超级飞骑','深海猎手','海湾冠军','进化大师','乘风破浪','环岛骑士','海湾传奇'];
const emptyLook={hero:0,skin:0,bike:0,gun:0};
class Rejection extends Error{constructor(msg,status){super(msg);this.status=status}}
function need(ok,msg='数据格式不正确',status=400){if(!ok)throw new Rejection(msg,status)}
function int(n,lo=0,hi=1e9){need(Number.isSafeInteger(n)&&n>=lo&&n<=hi);return n}
function choice(v,list){need(list.includes(v),'不支持该排行规则');return v}
function label(v,max=16){
  need(typeof v==='string');
  const s=v.trim().normalize('NFKC');
  need([...s].length>=2&&[...s].length<=max&&/^[\p{Script=Han}A-Za-z0-9][\p{Script=Han}A-Za-z0-9 _·-]+$/u.test(s),
    '请使用 2～'+max+' 个汉字、英文字母或数字，首字符不能是标点');
  return s;
}
const hex=bytes=>Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('');
const random=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
const digest=async s=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))));
const q=(db,sql,...args)=>args.length?db.prepare(sql).bind(...args):db.prepare(sql);
const one=(db,sql,...args)=>q(db,sql,...args).first();
const many=async(db,sql,...args)=>(await q(db,sql,...args).all()).results;
function publicPlayer(p){
  return {id:p.id+1000,name:p.name,level:p.level,look:JSON.parse(p.look),badges:JSON.parse(p.badges),renamedAt:p.renamed};
}
const bossKeys=Array.from({length:11},(_,i)=>'speed:'+i);
// 与 config/power.json 的 weapons[].bosses 同步。临时变身不改变 G.level。
const weaponGates54=[0,0,0,0,0,1,2,4,6,8];
// 与 src/expedition/pact-run.js 的 maxTide56 同步，编号表示签约所在的主线圈。
const tideGates56=[0,3,5,9,17,25,41];
// V5.7 起使用 config/pacts.json 的 tideLaps57。
const tideGates57=[...tideGates56,49,57,65];
// D1 与前端均按最接近的十分之一秒取整，原始毫秒仅用于核验和回执。
const sprintTicks57=ms=>Math.floor((ms+50)/100);
const weekOf=now=>Math.floor((now+ZONE+3*DAY)/(7*DAY));
function calendar(now){
  const t=new Date(now+ZONE),year=t.getUTCFullYear(),month=t.getUTCMonth();
  const monday=Date.UTC(year,month,t.getUTCDate()-(t.getUTCDay()+6)%7)-ZONE;
  return {season:t.toISOString().slice(0,7),seasonEnd:Date.UTC(year,month+1,1)-ZONE,monday};
}
function roomCode(code){
  const s=String(code||'').trim().toUpperCase();
  need(/^BAY-[A-F0-9]{10}$/.test(s),'请输入完整的 BAY 房间码');return s;
}
// 同一 Worker 只按固定路径选规则。V5.3 起共享骑手证，榜单按规则分开。
function makeLeague(RULES,prefix){
const counter59=RULES==='5.9',surge58=counter59||RULES==='5.8',impact57=surge58||RULES==='5.7',pact56=impact57||RULES==='5.6',hunt55=pact56||RULES==='5.5',deep54=hunt55||RULES==='5.4',expedition=RULES==='5.3'||deep54;
// 只根据固定 API 路径选择表名，旧版的表、潮位及整秒排序保持原样。
const reportTable56=counter59?'counter_reports':surge58?'surge_reports':impact57?'impact_reports':'pact_reports';
const gates=impact57?tideGates57:tideGates56;
const modes56=pact56?[...MODES,'weekly']:MODES;
const weekly56=mode=>pact56&&mode==='weekly';
const explore56=mode=>expedition&&(mode==='endless'||weekly56(mode));
const pactMetrics56=['tide','pacts','counters'];
const pactKeys56=[...pactMetrics56,'contracts56','attempts56','vulnerableMs','bossMs','device56','spec56','sources56','counterTypes56'];
const counterKeys59=['style59','direct59','weak59','perfect59','stolen59','move59'];
const impactDetails57=row=>impact57?{elites:row.elites,...(counter59?Object.fromEntries(counterKeys59.map(k=>[k,row[k]])):{}),...(surge58?{volleys58:row.volleys58,mods58:row.mods58}:{}),...(weekly56(row.mode)?{sprintMs57:row.sprintMs57}:{})}:{};
const pactDetails56=row=>({...Object.fromEntries(pactKeys56.map(k=>[k,row[k]])),...impactDetails57(row)});
// 仅相应版本读取附表，列名和 /finish 顶层字段一致。两个 JSON 字段保留字符串。
const reportFields=(hunt55?'h.interrupts,h.wounds,h.healed,h.blocks,':'')+
  (counter59?'w.style AS style59,w.direct AS direct59,w.weak AS weak59,w.perfect_cannons AS perfect59,w.captures AS stolen59,w.last_move AS move59,':'')+
  (surge58?'w.volleys AS volleys58,w.mods AS mods58,':'')+
  (impact57?'w.elites,w.sprint_ms AS sprintMs57,':'')+
  (pact56?`w.tide,w.pacts,w.counters,w.contracts56,w.attempts56,w.vulnerable_ms AS vulnerableMs,
    w.boss_ms AS bossMs,w.device56,w.spec56,w.sources56,w.counter_types56 AS counterTypes56,`:'');
const reportJoin=(hunt55?'LEFT JOIN hunt_reports h ON h.run=s.run':'')+
  (pact56?' LEFT JOIN '+reportTable56+' w ON w.run=s.run':'');
const cycleSize54=8,cycleOf54=voyages=>1+Math.floor(voyages/cycleSize54);
// 保留原设备凭据的命名空间及 PR53- 恢复码，不重签已有骑手证。
const deviceHash=key=>digest(expedition?'5.3|'+key:key);
// 排序表达式只取自这份白名单。每打完八圈进入下一周目，隐藏战不增加圈数。
const counters=expedition?{
  voyages:'s.voyages',bosses:'s.bosses',flawless:'s.flawless',
  ...(deep54?{cycle:'1+CAST(s.voyages/'+cycleSize54+' AS INTEGER)',totalDamage:'s.total_damage',peakDamage:'s.peak_damage'}:{}),
  ...(pact56?{tide:'w.tide',pacts:'w.pacts',counters:'w.counters'}:{})
}:{};
const expeditionCounts=Object.keys(counters);
const metrics=expedition?['score','time',...expeditionCounts,...bossKeys]:['score','time'];
function raceRule(v){
  const group=choice(v.group,GROUPS),mode=choice(v.mode,modes56);
  if(weekly56(mode)){
    need(group==='fair'&&!v.room,'每周三岛仅限公平组世界周榜');
    return {group,mode,metric:choice(v.metric||'score',['score','sprint'])};
  }
  return {group,mode,metric:choice(v.metric||'score',mode==='endless'?metrics:['score'])};
}
const roomCols=`SELECT r.code,r.name,r.owner+1000 AS owner,r.division AS "group",r.mode,r.metric,r.rules,
 r.ends AS endsAt,r.capacity,(SELECT COUNT(*) FROM room_members m WHERE m.code=r.code) AS count FROM rooms r`;
async function roomInfo(db,code,member){
  const c=roomCode(code);
  const room=member?await one(db,roomCols+' JOIN room_members x ON x.code=r.code WHERE r.code=? AND x.player=? AND r.rules=?',c,member,RULES)
     :await one(db,roomCols+' WHERE r.code=? AND r.rules=?',c,RULES);
  need(room,member?'请先加入该好友赛':'此版本没有该房间，请核对邀请码与游戏版本',member?403:404);return room;
}
async function limit(db,key,now,max,windowMs){
  const win=Math.floor(now/windowMs),bucket=await digest(key+'|'+win);
  const r=await one(db,`INSERT INTO quotas(bucket,expires,uses) VALUES(?,?,1)
    ON CONFLICT(bucket) DO UPDATE SET uses=uses+1 RETURNING uses`,bucket,(win+1)*windowMs);
  need(r.uses<=max,'操作太频繁，请稍后重试',429);
  if(r.uses===1&&Math.random()<.03)await q(db,'DELETE FROM quotas WHERE expires<?',now).run();
}
function lookOf(input){
  const l=input||emptyLook;
  return {hero:int(l.hero,0,7),skin:int(l.skin,0,expedition?18:9),bike:int(l.bike,0,7),gun:int(l.gun,0,5)};
}
function snapshot(v,mode){
  const weekly=weekly56(mode);
  need(Array.isArray(v.skills)&&v.skills.length<=(weekly?4:6)&&Array.isArray(v.evolutions)&&v.evolutions.length<=(weekly?2:3));
  const skills=v.skills.map(x=>({id:choice(x?.id,seq),level:int(x.level,1,5)}));
  const levels=new Map(skills.map(x=>[x.id,x.level]));
  need(levels.size===skills.length&&(mode==='endless'||weekly||!skills.length));
  const bound=new Set();
  const evolutions=v.evolutions.map(id=>{
    const i=pairs.indexOf(id);need(i>=0);
    for(const k of [seq[i],seq[(i+1)%seq.length]]){
      need(levels.get(k)>=2&&!bound.has(k),'进化搭配无效');bound.add(k);
    }
    return id;
  });
  return {skills,evolutions,look:lookOf(v.look),level:int(v.level,1,100),
    badges:medals.filter(x=>Array.isArray(v.badges)&&v.badges.includes(x))};
}
// 个人纪录、房间、世界榜和赛季奖牌使用同一套排序。每套规则独立归档。
const families=expedition?['score','time',...expeditionCounts,'speed']:metrics;
function standings(filter,metric,bySeason=false,weekly=false){
  const boss=bossKeys.indexOf(metric);
  const timed=expedition&&(metric==='speed'||boss>=0);
  const count=expeditionCounts.includes(metric);
  const contract=pact56&&pactMetrics56.includes(metric);
  const sprint=weekly&&metric==='sprint';
  need(weekly?pact56&&!bySeason&&(sprint||metric==='score'):
    timed||count||metric==='score'||metric==='time','不支持该排行规则');
  const primary=sprint?(impact57?'sprint_ticks ASC':'seconds ASC'):timed?'milliseconds ASC':count?
    'metric_value DESC'+(metric==='tide'?',voyages DESC':''):metric==='time'?'seconds DESC':'';
  const order=(primary?primary+',':'')+'score DESC,'+(metric==='score'?'bosses DESC,combo DESC,':'')+'finished ASC,run ASC';
  const partition=(bySeason?'season,':'')+'rules,division,mode,category';
  // 计时总类一次计算 11 个独立分榜。没有对应击杀记录的对局不进入该榜。
  const category=timed?"'speed:'||t.boss":`'${metric}'`;
  const join=timed?'JOIN boss_times t ON t.run=s.run'+(boss>=0?' AND t.boss='+boss:''):
    contract||weekly?'JOIN '+reportTable56+' w ON w.run=s.run':'';
  // 即使调用方只按规则查询（如个人最佳、跨月归档），默认得分榜也不能收入周赛。
  const scope=weekly?`AND s.mode='weekly' AND s.division='fair' AND s.room IS NULL AND s.week53 IS NOT NULL
    AND s.voyages=3 AND s.bosses=3 AND w.weekly_win=1`+(impact57?' AND w.sprint_ms>=360000':''):
    metric!=='score'?"AND s.mode='endless'":pact56?"AND s.mode<>'weekly'":'';
  // 排序窗口只携带名次计算所需的列。成绩详情在选出目标行后按对局主键读取。
  const field=timed?'t.milliseconds':count?'('+counters[metric]+') AS metric_value'+(metric==='tide'?',s.voyages':''):
    sprint&&impact57?'CAST((w.sprint_ms+50)/100 AS INTEGER) AS sprint_ticks':
    metric==='time'||sprint?'s.seconds':'s.bosses,s.combo';
  return `WITH entries AS (
      SELECT s.run,s.player,s.rules,s.division,s.mode,s.finished,s.score,${bySeason?'s.season,':''}
        ${category} AS category,${field}
      FROM scores s ${join} WHERE s.status='accepted' AND ${filter}
        ${scope}
        ${count?`AND (${counters[metric]})>0`:''}),
    eligible AS (SELECT *,ROW_NUMBER() OVER(PARTITION BY ${partition},player ORDER BY ${order}) AS personal
      FROM entries),
    ranked AS (SELECT *,ROW_NUMBER() OVER(PARTITION BY ${partition} ORDER BY ${order}) AS place
      FROM eligible WHERE personal=1) `;
}
const projection=`SELECT a.run,a.player+1000 AS id,p.name,a.place AS rank,a.division AS "group",a.mode,
  a.score,s.seconds,s.combo,s.bosses,s.hits,s.dodges,s.meters,a.finished AS finishedAt,
  ${expedition?`s.voyages,s.flawless,s.week53,
    (SELECT json_group_object(boss,milliseconds) FROM boss_times WHERE run=a.run) AS times,`:''}
  ${deep54?'s.total_damage AS totalDamage,s.peak_damage AS peakDamage,l.weapon_level AS weaponLevel,':''}
  ${reportFields}a.category AS metric,l.level,l.look,l.skills,l.evolutions,l.badges FROM ranked a
  JOIN scores s ON s.run=a.run AND s.rules=a.rules
  JOIN players p ON p.id=a.player JOIN loadouts l ON l.run=a.run ${reportJoin} `;
function unpack(row){
  if(!row)return null;
  const r={...row};
  for(const k of ['look','skills','evolutions','badges'])r[k]=JSON.parse(r[k]);
  if(expedition){
    if(impact57&&!weekly56(r.mode))delete r.sprintMs57;
    if(deep54&&explore56(r.mode))r.cycle=cycleOf54(r.voyages);
    if(deep54&&!explore56(r.mode)){
      delete r.totalDamage;delete r.peakDamage;delete r.weaponLevel;
      if(hunt55){delete r.interrupts;delete r.wounds;delete r.healed;delete r.blocks}
      if(pact56)for(const k of pactKeys56)delete r[k];
    }
    r.times=JSON.parse(r.times||'{}');
    const boss=bossKeys.indexOf(r.metric);
    if(boss>=0){r.boss=boss;r.milliseconds=r.times[boss]}
  }
  return r;
}
async function archiveSeasons(db,now){
  const due=`SELECT st.season FROM season_rules st JOIN seasons c ON c.id=st.season
    WHERE st.rules=? AND st.archived=0 AND c.ends<=?`;
  if(!await one(db,due+' LIMIT 1',RULES,now))return;
  // 若几个月都没人打开榜单，一次处理所有到期月份，名次逐月重新计算。
  const requests=families.map(metric=>q(db,
    standings('s.rules=? AND s.season IN ('+due+')',metric,true)+`INSERT OR IGNORE INTO season_results(season,rules,division,mode,metric,player,run,place)
      SELECT season,rules,division,mode,category,player,run,place FROM ranked`,RULES,RULES,now));
  requests.push(q(db,`UPDATE season_rules SET archived=1 WHERE rules=? AND archived=0
      AND season IN (SELECT id FROM seasons WHERE ends<=?)`,RULES,now));
  // 原日历列仅汇总所有已参赛版本的状态，不能再用它判断本版本是否已颁奖。
  requests.push(q(db,`UPDATE seasons SET archived=1 WHERE archived=0 AND ends<=?
    AND NOT EXISTS(SELECT 1 FROM season_rules st WHERE st.season=seasons.id AND st.archived=0)`,now));
  await db.batch(requests);
}
async function board(db,query,p,now,light=false){
  const {season,seasonEnd,monday}=calendar(now);
  let room=null;
  if(query.room){
    need(!weekly56(query.mode),'每周三岛没有好友房');
    need(p,'请先登记骑手',401);
    room=await roomInfo(db,query.room,p.id);
  }
  const {group,mode,metric}=raceRule(room||query);
  const weekly=weekly56(mode);
  const fairTour=expedition&&group==='fair'&&mode==='endless';
  const currentWeek=weekOf(now);
  let week=currentWeek;
  const page=int(Number(query.page||1),1,1000000),size=int(Number(query.size||20),1,100);
  const subject=query.player?int(Number(query.player),1001)-1000:0;
  let conditions='s.division=? AND s.mode=?',args=[RULES,group,mode];
  if(weekly){
    need(!room&&(query.period===undefined||query.period==='week')&&
      (query.week53===undefined||Number(query.week53)===currentWeek),'每周三岛只能查看当周世界榜');
    conditions+=' AND s.week53=?';args.push(currentWeek);
  }else if(room){
    conditions+=' AND s.room=?';args.push(room.code);
  }else{
    const period=query.period||'week';
    if(fairTour&&(period==='week'||/^week:\d{1,6}$/.test(period))){
      if(period!=='week')week=int(Number(period.slice(5)),0,currentWeek);
      conditions+=' AND s.week53=?';args.push(week);
    }else if(period==='week'){conditions+=' AND s.finished>=?';args.push(monday)}
    else if(period!=='all'){
      need(period==='season'||/^\d{4}-(0[1-9]|1[0-2])$/.test(period));
      conditions+=' AND s.season=?';args.push(period==='season'?season:period);
    }
  }
  const base=standings('s.rules=? AND '+conditions,metric,false,weekly),me=p?.id||0;
  const mine=base+projection+'WHERE a.place BETWEEN (SELECT place-1 FROM ranked WHERE player=?) AND (SELECT place FROM ranked WHERE player=?) ORDER BY a.place DESC';
  if(light){
    const rows=await many(db,mine,...args,me,me);return {me:unpack(rows[0]),above:unpack(rows[1])};
  }
  const regular=pact56?" AND mode<>'weekly'":'';
  const jobs=[
    q(db,base+projection+'ORDER BY a.place LIMIT ? OFFSET ?',...args,size,(page-1)*size),
    q(db,base+'SELECT COUNT(*) AS n FROM ranked',...args),
    q(db,base+projection+'ORDER BY a.finished DESC LIMIT 5',...args)
  ];
  if(!weekly)jobs.push(
    q(db,'SELECT COUNT(DISTINCT player) AS n FROM scores WHERE status=? AND rules=?'+regular,'accepted',RULES),
    q(db,"SELECT DISTINCT season AS id FROM scores WHERE rules=? AND status='accepted'"+regular+' ORDER BY id DESC',RULES));
  const ownIndex=jobs.length;
  if(me)jobs.push(q(db,mine,...args,me,me));
  if(subject)jobs.push(q(db,base+projection+'WHERE a.player=?',...args,subject));
  const data=(await db.batch(jobs)).map(x=>x.results);
  const own=me?data[ownIndex]:[],total=data[1][0].n;
  return {rules:RULES,group,mode,metric,room,rows:data[0].map(unpack),total,participants:weekly?total:data[3][0].n,
    ...(fairTour||weekly?{week53:week,currentWeek,weekStart:monday+(week-currentWeek)*7*DAY,
      weekEnd:monday+(week-currentWeek+1)*7*DAY}:{}),
    ...(weekly?{seasons:[]}:{seasons:[...new Set([season,...data[4].map(x=>x.id)])],season,seasonEnd}),
    changes:data[2].map(unpack),me:unpack(own[0]),above:unpack(own[1]),found:subject?unpack(data.at(-1)[0]):null,now};
}
async function seasonMedals(db,id,page=1){
  const size=48,offset=(int(page,1,1000000)-1)*size;
  const rows=await many(db,`SELECT season,division AS "group",mode,metric,place AS rank,COUNT(*) OVER() AS total
    FROM season_results WHERE player=? AND rules=? AND place<=3
    ORDER BY season DESC,place,division,mode,metric LIMIT ? OFFSET ?`,id,RULES,size,offset);
  const honorCount=rows[0]?.total||0;
  return {honors:rows.map(({total,...medal})=>medal),honorCount,
    nextHonors:offset+rows.length<honorCount?page+1:null};
}
async function riderPage(db,id,now){
  const player=await one(db,'SELECT * FROM players WHERE id=?',id);
  need(player,'未找到这位骑手',404);
  // 同一昵称可以在两个版本参赛，档案以当前版本最近一次已接收对局的装扮为准。
  const last=await one(db,`SELECT l.level,l.look,l.badges FROM scores s JOIN loadouts l ON l.run=s.run
    JOIN runs r ON r.id=s.run AND r.rules=s.rules WHERE s.player=? AND s.rules=? AND s.status='accepted'
    ORDER BY r.started DESC,s.finished DESC LIMIT 1`,id,RULES);
  // 从旧版首次进入时保留骑手证，不把另一版的等级和勋章当作本版战绩。
  const jobs=families.map(metric=>
    q(db,standings('s.rules=?',metric)+projection+'WHERE a.player=? ORDER BY a.division,a.mode,a.category',RULES,id));
  if(pact56)for(const metric of ['score','sprint']){
    jobs.push(q(db,standings('s.rules=? AND s.week53=?',metric,false,true)+projection+
      'WHERE a.player=?',RULES,weekOf(now),id));
  }
  const best=last?await db.batch(jobs):[];
  const records=best.flatMap(res=>res.results.map(unpack));
  const current=publicPlayer({...player,...(last||{level:1,badges:'[]'})});
  return {player:current,records,...await seasonMedals(db,id)};
}
// 每局只存同一首领的最短一次用时。后续循环的重复击杀照常计入总数。
function expeditionResult(v,seconds,bosses,week53,issues,weekly=false){
  const voyages=int(v.voyages,0,1000),flawless=int(v.flawless,0,4000);
  need(v.times&&typeof v.times==='object'&&!Array.isArray(v.times),'缺少首领用时');
  let normal=0,hidden=0,sum=0;
  const times=Object.entries(v.times).map(([key,value])=>{
    need(/^(?:[0-9]|10)$/.test(key),'未知首领');
    const ms=int(value,1,DAY);
    if(Number(key)<8)normal++;else hidden++;
    sum+=ms;
    return [Number(key),ms];
  });
  const extra=bosses-voyages,seen=new Set(times.map(([id])=>id));
  // 每周三岛可以从凤凰岛起步。只接受开局周路线的已通关前缀，不能套用无限首岛规则。
  if(weekly){
    const route=[0,3,6].map(offset=>(week53+offset)%8);
    if(v.week53!==week53||voyages>3||bosses!==voyages||flawless>bosses||times.length!==voyages||
       hidden||route.slice(0,voyages).some(id=>!seen.has(id)))issues.push('weekly-route');
    if((v.end==='win')!==(voyages===3)||v.end==='win'&&seconds<360)issues.push('weekly-finish');
    if(voyages*120000+sum>(seconds+1)*1000+times.length)issues.push('boss-time');
    return {voyages,flawless,times};
  }
  // 前七圈地图不重复，第八圈固定凤凰。每圈结束后才能进入其隐藏航线。
  if(extra<0||flawless>bosses||normal!==Math.min(voyages,8)||seen.has(7)!==(voyages>=8)||
      hidden>extra||extra>hidden*voyages)issues.push('expedition');
  if((seen.has(8)&&![1,4,6].some(id=>seen.has(id)))||
      (seen.has(9)&&voyages<9)||(seen.has(10)&&voyages<17))issues.push('hidden-route');
  // 单局时间向下取整，每个最快用时单独四舍五入，且不含每圈的 120 秒赛道。
  if(voyages*120000+sum>(seconds+1)*1000+times.length)issues.push('boss-time');
  if(week53!==null&&((v.week53!==undefined&&v.week53!==week53)||(voyages&&!seen.has(0))))issues.push('fair-week');
  return {voyages,flawless,times};
}
function array56(raw,max){
  need(typeof raw==='string'&&raw.length<=2048,'战报字段应为 JSON 数组字符串');
  let a;
  try{a=JSON.parse(raw)}catch{throw new Rejection('战报数组格式不正确',400)}
  need(Array.isArray(a)&&a.length<=max,'战报数组长度不正确');
  return a;
}
function pactResult56(v,result,seconds,totalDamage,weekly,issues){
  const tide=int(v.tide,0,gates.length-1),pacts=int(v.pacts),counters=int(v.counters);
  const contracts56=int(v.contracts56),attempts56=int(v.attempts56);
  const vulnerableMs=int(v.vulnerableMs,0,DAY),bossMs=int(v.bossMs,0,DAY);
  const device56=choice(v.device56,['touch','mouse']),spec56=v.spec56;
  // 未获得专精时允许空名。标签仅作展示，拒绝标记、控制字符和任意嵌套数据。
  const name=s=>typeof s==='string'&&[...s].length<=16&&/\p{Script=Han}/u.test(s)&&
    /^[\p{Script=Han}A-Za-z0-9][\p{Script=Han}A-Za-z0-9 ·_-]*$/u.test(s);
  need(spec56===''||name(spec56),'专精名称无效');
  const sources=array56(v.sources56,6);
  let sum=0;
  for(const entry of sources){
    need(Array.isArray(entry)&&entry.length===2&&name(entry[0]),'伤害来源格式不正确');
    sum+=int(entry[1],0,Number.MAX_SAFE_INTEGER);
  }
  const types=array56(v.counterTypes56,3);
  need(types.length===3,'反制分类必须包含射击、极限、环境三项');
  const successes=types.reduce((n,x)=>n+int(x),0);
  // 分项独立四舍五入。只上报前六项，因此合计可以小于总伤害。
  if(!Number.isSafeInteger(sum)||sum>totalDamage+Math.ceil(sources.length/2))issues.push('sources');
  // 常规航线和周赛不签约。潮位与完成量按已通关的主线圈数校验。
  const wins=result.voyages;
  if(wins<gates[tide]||contracts56>Math.max(0,wins-gates[1]+1)||
    pacts>Math.min(contracts56,Math.max(0,wins-gates[4]+1))||
    (tide>0)!==(contracts56>0)||(tide>=4)!==(pacts>0)||weekly&&contracts56)issues.push('pact');
  // 反制总数受机会数限制，极限反击还要对应有效的极限闪避。
  // 第 17 圈正在进行时就能获得高阶反制，即使该场尚未通关。
  const windowLimit=Math.ceil(bossMs/1000)+v.bosses+1;
  // V5.7 非蓄力反击及提前引爆沙虫桶都可独立记一次机会，只有金环打断计入 interrupts。
  if(counters>successes||types[1]>v.dodges||(impact57?successes>attempts56:types[0]+types[2]>v.interrupts)||
    v.interrupts>Math.min(successes,attempts56)||attempts56>Math.min(seconds+1,windowLimit)||
    successes>windowLimit*2||
    counters>0&&(weekly||wins+1<gates[4]||seconds+1<120*gates[4]))issues.push('counter');
  if(vulnerableMs>bossMs||bossMs>(seconds+1)*1000||bossMs+120000*wins>(seconds+1)*1000+v.bosses||
    (!bossMs&&(result.times.length||attempts56||successes)))issues.push('boss-window');
  if(spec56&&(weekly||v.weaponLevel!==10))issues.push('specialization');
  return {tide,pacts,counters,contracts56,attempts56,vulnerableMs,bossMs,device56,spec56,
    sources56:JSON.stringify(sources),counterTypes56:JSON.stringify(types)};
}
async function expeditionReceipt(db,saved){
  const jobs=(weekly56(saved.mode)?[]:[...expeditionCounts,'speed']).map(metric=>
    q(db,standings('s.rules=? AND s.division=?',metric)+
      `SELECT category,place,run,${metric==='speed'?'milliseconds':'metric_value'} AS value
       FROM ranked WHERE player=?`,RULES,saved.division,saved.player));
  jobs.push(q(db,'SELECT boss,milliseconds FROM boss_times WHERE run=?',saved.run));
  const rows=await db.batch(jobs);
  const times=Object.fromEntries(rows.pop().results.map(t=>[t.boss,t.milliseconds]));
  const ranks=Object.fromEntries(rows.flatMap(x=>x.results.map(t=>[t.category,{rank:t.place,value:t.value,best:t.run===saved.run}])));
  return {voyages:saved.voyages,bosses:saved.bosses,flawless:saved.flawless,times,ranks,week53:saved.week53,
    ...(pact56?pactDetails56(saved):{}),
    ...(hunt55?{interrupts:saved.interrupts,wounds:saved.wounds,healed:saved.healed,blocks:saved.blocks}:{}),
    ...(deep54?{cycle:cycleOf54(saved.voyages),totalDamage:saved.total_damage,
      peakDamage:saved.peak_damage,weaponLevel:saved.weapon_level}:{})};
}
async function finish(db,v,p,now){
  need(typeof v.run==='string'&&/^[0-9a-f]{32}$/.test(v.run));
  const r=await one(db,'SELECT * FROM runs WHERE id=? AND player=? AND rules=?',v.run,p.id,RULES);
  need(r,'找不到本局记录',404);
  const group=r.division,mode=r.mode,metric='score',who={group,mode,metric};
  const weekly=weekly56(mode),explore=explore56(mode);
  if(impact57){
    need(v.rules===RULES&&v.mode===mode&&v.group===group&&(v.room??null)===r.room,
      '结算版本、组别、赛程或好友房与开局不符',409);
    if(explore&&group==='fair')need(v.week53===weekOf(r.started),'结算周次与开局航线不符',409);
    need(weekly||v.sprintMs57===undefined,'只有每周三岛提交竞速计时');
  }else if(pact56){
    need((v.mode===undefined||v.mode===mode)&&(v.group===undefined||v.group===group),'结算赛程与开局不符',409);
  }
  if(weekly)need(group==='fair'&&!r.room&&!v.room,'每周三岛不能绑定好友房',409);
  let old=null;
  if(r.state==='open'){
    const elapsed=(now-r.started)/1000;
    need(elapsed<=86400,'本局提交期限已过',410);
    const score=int(v.score,0,explore?Number.MAX_SAFE_INTEGER:1e9),seconds=int(v.seconds,0,86400);
    const bosses=int(v.bosses,0,explore?4000:1000);
    const elites=impact57?int(v.elites):null;
    if(counter59){
      const direct=int(v.direct59);
      int(v.weak59,0,direct);int(v.perfect59,0,direct);
      int(v.stolen59,0,mode==='endless'?bosses:0);
      int(v.move59,-1,7);
      need((v.move59>=0)===(v.stolen59>0),'夺招记录与实际通关数不符');
      choice(v.style59,mode==='endless'?['none','breaker','barrage','dodge','control','survival']:['none']);
    }
    const volleys=surge58?int(v.volleys58):0;
    const mods=surge58?array56(v.mods58,2):[];
    if(surge58){
      need(mods.every(id=>['boost','berserk','glass','cold','storm','frame'].includes(id))&&
        new Set(mods).size===mods.length&&(!mods.length||mode==='endless'),'双刃技能无效');
    }
    const sprintMs57=impact57&&weekly?int(v.sprintMs57,0,DAY):null;
    const combo=int(v.combo),dodges=int(v.dodges),meters=int(v.meters),hits=int(v.hits);
    const build=snapshot(v,mode);
    const end=choice(v.end,['retire','failure','win','timeout']);
    // 客户端仍负责模拟，异常数据只留待复核，不会冒充服务端重演。
    const issues=[];
    if(seconds>elapsed+8)issues.push('clock');
    if((end==='retire'&&seconds<10)||seconds<1)issues.push('duration');
    if(end==='win'&&!weekly&&(mode!=='adventure'||seconds<134||bosses!==1))issues.push('victory');
    if(end==='timeout'&&(weekly||mode==='endless'||seconds<(mode==='quick'?59:179)))issues.push('timeout');
    const week53=explore&&group==='fair'?weekOf(r.started):null;
    const result=explore?expeditionResult(v,seconds,bosses,week53,issues,weekly):{voyages:0,flawless:0,times:[]};
    // 周目由服务端推算，觉醒、专精和临时变身不占用基础技能及装扮字段。
    const deepRun=deep54&&explore;
    const report=hunt55&&explore?[v.interrupts,v.wounds,v.healed,v.blocks].map(x=>int(x)):null;
    // 深海之心提升上限的同时会治疗，零损血也可以有恢复记录。
    if(report&&(report[0]>seconds+1||report[1]>(seconds+1)*6+8||
       report[2]>report[1]+bosses*4||report[3]>(seconds+1)*4+8))issues.push('combat');
    const totalDamage=deepRun?int(v.totalDamage,0,Number.MAX_SAFE_INTEGER):0;
    const peakDamage=deepRun?int(v.peakDamage,0,Number.MAX_SAFE_INTEGER):0;
    const weaponLevel=deepRun?int(v.weaponLevel,1,weaponGates54.length):null;
    const pact=pact56&&explore?pactResult56(v,result,seconds,totalDamage,weekly,issues):null;
    if(impact57&&elites>Math.ceil((seconds+1)/2)+2*bosses+4)issues.push('elites');
    if(impact57&&weekly){
      // 赛道按有效时间，首领阶段按战斗步长。极限闪避让 0.55 秒的步长变为 38%。
      // 最多多算一帧（75 ms），保留整秒向下取整和各首领毫秒四舍五入的误差。
      const kills=result.times.reduce((n,[,ms])=>n+ms,0);
      const combatMs=Math.max(kills,pact.bossMs);
      const saving=.62*Math.min(combatMs+75,dodges*625);
      const minimum=Math.max(seconds*1000,result.voyages*120000+combatMs)-saving;
      if(sprintMs57>(seconds+1)*1000||sprintMs57>now-r.started+8000||
          sprintMs57+result.times.length+1<minimum||end==='win'&&sprintMs57<360000)issues.push('sprint-clock');
    }
    if(deepRun&&(result.voyages<weaponGates54[weaponLevel-1]||weekly&&weaponLevel<5))issues.push('weapon');
    // 单局秒数向下取整，峰值和总量分别四舍五入。每个整秒段均不超过滚动一秒峰值。
    if(deepRun&&(peakDamage>totalDamage||totalDamage>(seconds+1)*(peakDamage+.5)+.5))issues.push('damage');
    const regular=explore?result.voyages:bosses;
    if(regular>(mode==='endless'||weekly?Math.floor((seconds+1)/120):mode==='quick'?0:1))issues.push('boss');
    // 射速保留时间余量后，激光叠加芯片、连发、雷鸣和都市超频时可能超过旧上限。火山冷却水幕与都市超频不在同一岛。
    // V5.6 第八圈通关后才可能拿到风轮增压。十级炮的雷霆弹幕最高再提高 50%。
    const legendRate=pact56&&explore&&result.voyages>=8?1.14*(weaponLevel===10?1.5:1):1;
    const hitLimit=hunt55&&explore?
      Math.ceil((1.74*1.14+.94)*1.36*(group==='growth'?1.2:1)*legendRate*(mods.includes('berserk')?1.35:1)/.083)*(seconds+1):seconds*30;
    if(score>20000+seconds*65000||hits>hitLimit+8||combo>seconds*120+50||dodges>seconds*6+3||meters>seconds*25+70)issues.push('pace');
    const picks=build.skills.reduce((n,k)=>n+k.level,0);
    // 每 30 秒一张，普通和隐藏首领各给一张，隐藏战不增加已完成圈数。
    if(picks>1+Math.floor((seconds+1)/30)+bosses)issues.push('cards');
    const state=issues.length?'review':weekly&&end!=='win'?'unranked':'accepted';
    const {season,seasonEnd}=calendar(now);
    if(!weekly||state==='accepted'&&week53===weekOf(now)){
      const prev=await board(db,{...who,period:weekly?'week':'all'},p,now,true);
      old=prev.me?.rank??null;
    }
    const [look,badges,skills,evolutions]=[build.look,build.badges,build.skills,build.evolutions].map(x=>JSON.stringify(x));
    const reports=[];
    if(pact||impact57){
      const fields=impact57?['elites','sprint_ms']:[];
      const values=impact57?[elites,sprintMs57]:[];
      if(counter59){
        fields.push('style','direct','weak','perfect_cannons','captures','last_move');
        values.push(...counterKeys59.map(k=>v[k]));
      }
      if(surge58){fields.push('volleys','mods');values.push(volleys,JSON.stringify(mods))}
      if(pact){
        fields.push('tide','pacts','counters','contracts56','attempts56','vulnerable_ms','boss_ms',
          'device56','spec56','sources56','counter_types56','weekly_win');
        values.push(...pactKeys56.map(k=>pact[k]),Number(weekly&&end==='win'&&state==='accepted'));
      }
      reports.push(q(db,`INSERT INTO ${reportTable56}(run,${fields.join(',')})
        SELECT id,${fields.map(()=>'?').join(',')} FROM runs WHERE id=? AND player=? AND rules=? AND state='open'`,
        ...values,r.id,p.id,RULES));
    }
    // scores.season 是既有非空外键。周赛只引用日历，不激活月度赛季或参加奖牌归档。
    await db.batch([
      q(db,'INSERT OR IGNORE INTO seasons(id,ends) VALUES(?,?)',season,seasonEnd),
      ...(weekly?[]:[q(db,'INSERT OR IGNORE INTO season_rules(rules,season) VALUES(?,?)',RULES,season)]),
      q(db,`INSERT ${pact56?'':'OR IGNORE'} INTO scores(run,player,division,mode,rules,season,room,finished,score,seconds,combo,bosses,dodges,meters,hits,status,voyages,flawless,week53,total_damage,peak_damage)
        SELECT id,player,division,mode,rules,?,CASE WHEN EXISTS(
          SELECT 1 FROM rooms z JOIN room_members m ON m.code=z.code
          WHERE z.code=runs.room AND z.rules=runs.rules AND m.player=runs.player AND m.joined<=runs.started AND z.ends>?
          ${pact56?"AND runs.mode<>'weekly' AND z.mode=runs.mode AND z.division=runs.division":''}
        ) THEN room ELSE NULL END, ?,?,?,?, ?,?,?,?, ?,?,?,?, ?,?
        FROM runs WHERE id=? AND player=? AND rules=? AND state='open'`,
        season,now, now,score,seconds,combo, bosses,dodges,meters,hits, state,result.voyages,result.flawless,week53,
        totalDamage,peakDamage,r.id,p.id,RULES),
      ...(report?[q(db,`INSERT ${pact56?'':'OR IGNORE'} INTO hunt_reports(run,interrupts,wounds,healed,blocks)
        SELECT id,?,?,?,? FROM runs WHERE id=? AND player=? AND rules=? AND state='open'`,
        ...report,r.id,p.id,RULES)]:[]),
      ...reports,
      ...result.times.map(([boss,ms])=>q(db,`INSERT INTO boss_times(run,boss,milliseconds)
        SELECT id,?,? FROM runs WHERE id=? AND player=? AND rules=? AND state='open'`,boss,ms,r.id,p.id,RULES)),
      q(db,`INSERT ${pact56?'':'OR IGNORE'} INTO loadouts(run,level,look,badges,skills,evolutions,weapon_level)
        SELECT id,?,?,?,?,?,? FROM runs WHERE id=? AND player=? AND rules=? AND state='open'`,
        build.level,look,badges,skills,evolutions,weaponLevel,r.id,p.id,RULES),
      q(db,`UPDATE players SET level=?,look=?,badges=? WHERE id=? AND EXISTS(
        SELECT id FROM runs WHERE id=? AND player=? AND rules=? AND state='open') AND ?='accepted'
        AND NOT EXISTS(SELECT 1 FROM runs WHERE player=? AND state='accepted' AND started>?)`,
        build.level,look,badges,p.id,r.id,p.id,RULES,state,p.id,r.started),
      q(db,`UPDATE runs SET state=?,reason=? WHERE id=? AND player=? AND rules=? AND state='open'`,state,issues.join(','),r.id,p.id,RULES)
    ]);
  }
  const saved=await one(db,`SELECT s.*,${reportFields}l.weapon_level FROM scores s JOIN loadouts l ON l.run=s.run ${reportJoin}
    WHERE s.run=? AND s.player=? AND s.rules=?`,r.id,p.id,RULES);
  need(saved,'本局尚未入库，请稍后重试',503);
  if(weekly&&(saved.status==='accepted'||saved.status==='unranked')){
    const previousWeek=saved.week53!==weekOf(now);
    const ranked=saved.status==='accepted'&&!previousWeek;
    const receipt={run:r.id,status:saved.status,ranked,previousWeek,week53:saved.week53,old,
      score:saved.score,seconds:saved.seconds,...pactDetails56(saved),expedition:await expeditionReceipt(db,saved)};
    // 失败、退赛和跨周补交只向本人返回其已存战报，不关联其他对局的排名。
    for(const [key,category] of [['week','score'],['sprint','sprint']]){
      receipt[key]=ranked?await board(db,{...who,metric:category,period:'week'},p,now,true):{me:null,above:null};
      const best=receipt[key].me;
      if(best)receipt.expedition.ranks[category]={rank:best.rank,best:best.run===r.id,
        value:key==='week'?best.score:impact57?sprintTicks57(best.sprintMs57)/10:best.seconds};
    }
    return receipt;
  }
  if(saved.status!=='accepted')return {status:'review',run:r.id};
  const payload={run:r.id,status:'accepted',old,score:saved.score,seconds:saved.seconds,seasonId:saved.season,...impactDetails57(saved)};
  const previousWeek=expedition&&mode==='endless'&&group==='fair'&&saved.week53!==weekOf(now);
  // 补交和重复领取回执时，固定使用已入库对局的公平周次和结算赛季。
  for(const key of ['all','week','season']){
    const period=key==='week'&&previousWeek?'week:'+saved.week53:key==='season'&&expedition?saved.season:key;
    payload[key]=await board(db,{...who,period},p,now,true);
  }
  if(mode==='endless')payload.survival=await board(db,{...who,metric:'time',period:'all'},p,now,true);
  if(expedition&&mode==='endless'){
    payload.expedition=await expeditionReceipt(db,saved);
    if(pact56)Object.assign(payload,pactDetails56(saved));
    payload.previousWeek=previousWeek;
  }
  if(saved.room&&await one(db,`SELECT 1 AS ok FROM room_members m JOIN rooms r ON r.code=m.code
    WHERE m.code=? AND m.player=? AND r.rules=?`,saved.room,p.id,RULES)){
    payload.room=await board(db,{...who,room:saved.room},p,now,true);
    payload.roomMetric=(await roomInfo(db,saved.room,p.id)).metric;
    if(payload.expedition){
      const metric=payload.roomMetric;
      payload.roomEligible=expeditionCounts.includes(metric)?payload.expedition[metric]>0:
        !bossKeys.includes(metric)||!!payload.expedition.times[bossKeys.indexOf(metric)];
    }
  }
  return payload;
}
async function serve(req,db,ctx,url){
  const now=Date.now(),path=url.pathname.slice(prefix.length),params=Object.fromEntries(url.searchParams);
  let write=req.method==='POST';
  let v={};
  if(write){
    need(Number(req.headers.get('content-length')||0)<=16384,'请求过大',413);
    const raw=await req.text();need(raw.length<=16384,'请求过大',413);
    try{v=JSON.parse(raw)}catch{throw new Rejection('请求格式不正确',400)}
    need(v&&typeof v==='object'&&!Array.isArray(v));
  }
  // 带身份的只读请求也可以走 POST，设备凭据不进入 URL 和访问日志。
  if(write&&v.readOnly===true)write=false;
  if(v.rules!==undefined||params.rules!==undefined){
    need((v.rules===undefined||v.rules===RULES)&&(params.rules===undefined||params.rules===RULES),
      '榜单版本不一致，请从对应版本进入',409);
  }
  const device=v.deviceKey||req.headers.get('X-Rider-Key');
  const p=device&&/^[a-f0-9]{64}$/.test(device)?await one(db,'SELECT * FROM players WHERE device_hash=?',await deviceHash(device)):null;
  if(!write&&path==='/board'){
    if(!weekly56(params.mode))ctx.waitUntil(archiveSeasons(db,now));
    return board(db,params,p,now);
  }
  const profilePath=!write&&path.match(/^\/players\/(\d+)(\/honors)?$/);
  if(profilePath){
    const id=int(Number(profilePath[1]),1001)-1000;
    await archiveSeasons(db,now);
    return profilePath[2]?seasonMedals(db,id,Number(params.page||1)):riderPage(db,id,now);
  }
  if(!write&&path==='/invite'){
    const room=await roomInfo(db,params.code);
    const joined=!!p&&!!await one(db,'SELECT 1 FROM room_members WHERE code=? AND player=?',room.code,p.id);
    return {room,joined};
  }
  if(write&&(path==='/register'||path==='/recover')){
    await limit(db,'identity|'+(req.headers.get('CF-Connecting-IP')||'anonymous'),now,60,600000);
    // 远征和深海共用 PR53- 恢复码，旧站仍使用原格式。
    const key=random(32),recovery=(expedition?'PR53-':'')+random(24);
    const a=await deviceHash(key),b=await digest(recovery);
    let rider;
    if(path==='/register'){
      need(!p,'已有在线骑手，请直接使用或改名',409);
      rider=await one(db,'INSERT INTO players(name,device_hash,recovery_hash,look,created) VALUES(?,?,?,?,?) RETURNING *',
        label(v.name),a,b,JSON.stringify(lookOf(v.look)),now);
    }else{
      const raw=String(v.code||'').toLowerCase().replace(/\s/g,'');
      if(expedition)need(/^pr53-[a-f0-9]{48}$/.test(raw),'请使用 V5.3 至 V5.9 通用的 PR53- 恢复码');
      const code=expedition?'PR53-'+raw.slice(5):raw.replace(/-/g,'');
      need(expedition||/^[a-f0-9]{48}$/.test(code),'恢复码格式不正确');
      rider=await one(db,'UPDATE players SET device_hash=?,recovery_hash=? WHERE recovery_hash=? RETURNING *',a,b,await digest(code));
      need(rider,'恢复码无效或已经用过',403);
    }
    return {player:publicPlayer(rider),key,recovery};
  }
  need(p,'请登记在线骑手或使用恢复码重新连接',401);
  if(!write&&path==='/me')return {player:publicPlayer(p)};
  if(write&&path==='/rename'){
    const rider=await one(db,'UPDATE players SET name=?,renamed=? WHERE id=? AND renamed<=? RETURNING *',label(v.name),now,p.id,now-7*DAY);
    need(rider,'每 7 天可改名一次',409);return {player:publicPlayer(rider)};
  }
  if(!write&&path==='/rooms'){
    return {rooms:await many(db,roomCols+' JOIN room_members x ON x.code=r.code WHERE x.player=? AND r.rules=? ORDER BY r.ends DESC LIMIT 200',p.id,RULES)};
  }
  if(write&&path==='/rooms'){
    need(!weekly56(v.mode),'每周三岛不开放好友房');
    await limit(db,'create|'+p.id,now,12,DAY);
    const {group,mode,metric}=raceRule(v);
    const code='BAY-'+random(5).toUpperCase(),end=now+DAY*int(v.days,1,30);
    await db.batch([
      q(db,'INSERT INTO rooms(code,owner,name,division,mode,metric,capacity,created,ends,rules) VALUES(?,?,?,?,?,?,?,?,?,?)',
        code,p.id,label(v.name,24),group,mode,metric,int(v.capacity,2,50),now,end,RULES),
      q(db,'INSERT INTO room_members(code,player,joined) VALUES(?,?,?)',code,p.id,now)
    ]);
    return {room:await roomInfo(db,code,p.id)};
  }
  if(write&&path==='/join'){
    await limit(db,'join|'+p.id,now,45,600000);
    const code=roomCode(v.code);
    await q(db,`INSERT OR IGNORE INTO room_members(code,player,joined) SELECT code,?,? FROM rooms
      WHERE code=? AND rules=? AND ends>? AND (SELECT COUNT(*) FROM room_members m WHERE m.code=rooms.code)<capacity`,
      p.id,now,code,RULES,now).run();
    need(await one(db,`SELECT 1 FROM room_members m JOIN rooms r ON r.code=m.code
      WHERE m.code=? AND m.player=? AND r.rules=?`,code,p.id,RULES),'房间已满、已封榜或邀请码无效',409);
    return {room:await roomInfo(db,code,p.id)};
  }
  if(write&&path==='/leave'){
    const room=await roomInfo(db,v.code,p.id);
    await q(db,`DELETE FROM room_members WHERE code=? AND player=?
      AND EXISTS(SELECT 1 FROM rooms WHERE code=? AND rules=?)`,room.code,p.id,room.code,RULES).run();
    return {left:true};
  }
  if(write&&path==='/start'){
    await limit(db,'run|'+p.id,now,90,600000);
    const {group,mode}=raceRule(v);need(v.rules===RULES,'请刷新游戏以使用当前规则',409);
    const fairWeek=group==='fair'&&explore56(mode);
    if(fairWeek)need(v.week53===weekOf(now),'公平组周赛已更换或设备时间有误，请核对北京时间后重新出发。',422);
    const code=v.room?roomCode(v.room):null;
    if(code){
      const room=await roomInfo(db,code,p.id);
      need(room.endsAt>now&&room.group===group&&room.mode===mode,'好友赛已结束或赛程不匹配',409);
    }
    const run=random(16);
    await q(db,'INSERT INTO runs(id,player,rules,division,mode,room,started) VALUES(?,?,?,?,?,?,?)',
       run,p.id,RULES,group,mode,code,now).run();
    return {run,started:now,rules:RULES,...(impact57?{player:p.id+1000,mode,group,room:code}:{}),
      ...(fairWeek?{week53:weekOf(now)}:{})};
  }
  if(write&&path==='/finish'){
    await limit(db,'finish|'+p.id,now,120,600000);
    const receipt=await finish(db,v,p,now);
    return impact57?{...receipt,rules:RULES}:receipt;
  }
  if(write&&path==='/report'){
    await limit(db,'report|'+p.id,now,20,DAY);
    need(typeof v.run==='string'&&typeof v.reason==='string'&&v.reason.trim().length>0);
    need(await one(db,"SELECT 1 AS ok FROM scores WHERE run=? AND rules=? AND status='accepted'",v.run,RULES),'无此成绩',404);
    await q(db,'INSERT OR IGNORE INTO reports(run,reporter,reason,created) VALUES(?,?,?,?)',
      v.run,p.id,v.reason.trim().slice(0,300),now).run();
    return {ok:true};
  }
  throw new Rejection('没有这个操作',404);
}
return serve;
}
const legacy=makeLeague('5.1','/api'),tide=makeLeague('5.2','/api/5.2'),
  islands=makeLeague('5.3','/api/5.3'),deepSea54=makeLeague('5.4','/api/5.4'),
  hunt55=makeLeague('5.5','/api/5.5'),pact56=makeLeague('5.6','/api/5.6'),
  impact57=makeLeague('5.7','/api/5.7'),surge58=makeLeague('5.8','/api/5.8'),counter59=makeLeague('5.9','/api/5.9');
const cors={
  'Access-Control-Allow-Origin':ORIGIN,
  'Access-Control-Allow-Methods':'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers':'Content-Type, X-Rider-Key',
  'Access-Control-Max-Age':'600',
  'Cache-Control':'no-store',
  'X-Content-Type-Options':'nosniff'
};
async function handle(request,env,ctx){
  const url=new URL(request.url);
  if(url.pathname==='/')return Response.redirect(HOME+'leaderboard/',302);
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
  try{
    need(url.pathname.startsWith('/api/'),'页面不存在',404);
    need(['GET','POST'].includes(request.method),'请求方法不支持',405);
    const origin=request.headers.get('Origin');
    need(!origin||origin===ORIGIN||origin===url.origin,'请从官方游戏页访问',403);
    const route=url.pathname.startsWith('/api/5.9/')?counter59:url.pathname.startsWith('/api/5.8/')?surge58:url.pathname.startsWith('/api/5.7/')?impact57:
      url.pathname.startsWith('/api/5.6/')?pact56:url.pathname.startsWith('/api/5.5/')?hunt55:
      url.pathname.startsWith('/api/5.4/')?deepSea54:url.pathname.startsWith('/api/5.3/')?islands:
      url.pathname.startsWith('/api/5.2/')?tide:legacy;
    const data=await route(request,env.DB,ctx,url);
    return Response.json(data,{headers:cors});
  }catch(err){
    const known=err instanceof Rejection;
    return Response.json({error:known?err.message:'赛会服务暂时繁忙，请稍后重试'},
      {status:known?err.status:503,headers:cors});
  }
}
export default {fetch:handle};
