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
function raceRule(v){
  const group=choice(v.group,GROUPS),mode=choice(v.mode,MODES);
  return {group,mode,metric:choice(v.metric||'score',mode==='endless'?['score','time']:['score'])};
}
function calendar(now){
  const t=new Date(now+ZONE),year=t.getUTCFullYear(),month=t.getUTCMonth();
  const monday=Date.UTC(year,month,t.getUTCDate()-(t.getUTCDay()+6)%7)-ZONE;
  return {season:t.toISOString().slice(0,7),seasonEnd:Date.UTC(year,month+1,1)-ZONE,monday};
}
function roomCode(code){
  const s=String(code||'').trim().toUpperCase();
  need(/^BAY-[A-F0-9]{10}$/.test(s),'请输入完整的 BAY 房间码');return s;
}
// 每个版本有固定入口，使用各自的计分规则。身份共用，榜单、参赛房间及成绩分开。
function makeLeague(RULES,prefix){
const roomCols=`SELECT r.code,r.name,r.owner+1000 AS owner,r.division AS "group",r.mode,r.metric,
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
  return {hero:int(l.hero,0,7),skin:int(l.skin,0,9),bike:int(l.bike,0,7),gun:int(l.gun,0,5)};
}
function snapshot(v,mode){
  need(Array.isArray(v.skills)&&v.skills.length<=6&&Array.isArray(v.evolutions)&&v.evolutions.length<=3);
  const skills=v.skills.map(x=>({id:choice(x.id,seq),level:int(x.level,1,5)}));
  const levels=new Map(skills.map(x=>[x.id,x.level]));
  need(levels.size===skills.length&&(mode==='endless'||!skills.length));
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
const bestSort=m=>m==='time'?'seconds DESC,score DESC,finished ASC,run ASC':
 'score DESC,bosses DESC,combo DESC,finished ASC,run ASC';
// 先取每人的最佳一局，再计算榜位。筛选条件和排序字段只取自服务端限定集合。
function standings(filter,metric){
  const order=bestSort(metric);
  return `WITH eligible AS (SELECT s.*,ROW_NUMBER() OVER(PARTITION BY s.player ORDER BY ${order}) AS personal
    FROM scores s WHERE s.status='accepted' AND s.rules=? AND ${filter}),
    ranked AS (SELECT *,ROW_NUMBER() OVER(ORDER BY ${order}) AS place FROM eligible WHERE personal=1) `;
}
const projection=`SELECT a.run,a.player+1000 AS id,p.name,a.place AS rank,a.division AS "group",a.mode,
  a.score,a.seconds,a.combo,a.bosses,a.hits,a.dodges,a.meters,a.finished AS finishedAt,
  l.level,l.look,l.skills,l.evolutions,l.badges FROM ranked a
  JOIN players p ON p.id=a.player JOIN loadouts l ON l.run=a.run `;
function unpack(row){
  if(!row)return null;
  const r={...row};
  for(const k of ['look','skills','evolutions','badges'])r[k]=JSON.parse(r[k]);
  return r;
}
async function archiveSeasons(db,now){
  const season=await one(db,'SELECT id FROM seasons WHERE archived=0 AND ends<=? ORDER BY ends LIMIT 1',now);
  if(!season)return;
  const requests=['score','time'].map(metric=>{
    const order=bestSort(metric);
    return q(db,`INSERT OR IGNORE INTO season_results(season,rules,division,mode,metric,player,run,place)
      WITH games AS (SELECT *,ROW_NUMBER() OVER(PARTITION BY rules,division,mode,player ORDER BY ${order}) AS own
       FROM scores WHERE status='accepted' AND season=? ${metric==='time'?"AND mode='endless'":''})
      SELECT season,rules,division,mode,?,player,run,ROW_NUMBER() OVER(PARTITION BY rules,division,mode ORDER BY ${order})
      FROM games WHERE own=1`,season.id,metric);
  });
  requests.push(q(db,'UPDATE seasons SET archived=1 WHERE id=?',season.id));
  await db.batch(requests);
}
async function board(db,query,p,now,light=false){
  const {season,seasonEnd,monday}=calendar(now);
  let {group,mode,metric}=raceRule(query);
  const page=int(Number(query.page||1),1,1000000),size=int(Number(query.size||20),1,100);
  const subject=query.player?int(Number(query.player),1001)-1000:0;
  let conditions='s.division=? AND s.mode=?',args=[RULES,group,mode];
  if(query.room){
    need(p,'请先登记骑手',401);
    const room=await roomInfo(db,query.room,p.id);
    group=room.group;mode=room.mode;metric=room.metric;
    conditions='s.room=?';args=[RULES,room.code];
  }else{
    const period=query.period||'week';
    if(period==='week'){conditions+=' AND s.finished>=?';args.push(monday)}
    else if(period!=='all'){
      need(period==='season'||/^\d{4}-(0[1-9]|1[0-2])$/.test(period));
      conditions+=' AND s.season=?';args.push(period==='season'?season:period);
    }
  }
  const base=standings(conditions,metric),me=p?.id||0;
  const mine=base+projection+'WHERE a.place BETWEEN (SELECT place-1 FROM ranked WHERE player=?) AND (SELECT place FROM ranked WHERE player=?) ORDER BY a.place DESC';
  if(light){
    const rows=await many(db,mine,...args,me,me);return {me:unpack(rows[0]),above:unpack(rows[1])};
  }
  const jobs=[
    q(db,base+projection+'ORDER BY a.place LIMIT ? OFFSET ?',...args,size,(page-1)*size),
    q(db,base+'SELECT COUNT(*) AS n FROM ranked',...args),
    q(db,'SELECT COUNT(DISTINCT player) AS n FROM scores WHERE status=? AND rules=?','accepted',RULES),
    q(db,"SELECT DISTINCT season AS id FROM scores WHERE rules=? AND status='accepted' ORDER BY id DESC LIMIT 24",RULES),
    q(db,base+projection+'ORDER BY a.finished DESC LIMIT 5',...args)
  ];
  if(me)jobs.push(q(db,mine,...args,me,me));
  if(subject)jobs.push(q(db,base+projection+'WHERE a.player=?',...args,subject));
  const data=(await db.batch(jobs)).map(x=>x.results);
  const own=me?data[5]:[];
  return {rows:data[0].map(unpack),total:data[1][0].n,participants:data[2][0].n,
    seasons:[...new Set([season,...data[3].map(x=>x.id)])],changes:data[4].map(unpack),
    me:unpack(own[0]),above:unpack(own[1]),found:subject?unpack(data.at(-1)[0]):null,season,seasonEnd,now};
}
async function riderPage(db,id){
  const player=await one(db,'SELECT * FROM players WHERE id=?',id);
  need(player,'未找到这位骑手',404);
  const sets=GROUPS.flatMap(group=>MODES.flatMap(mode=>(mode==='endless'?['score','time']:['score']).map(metric=>({group,mode,metric}))));
  const best=await db.batch(sets.map(x=>q(db,standings('s.division=? AND s.mode=?',x.metric)+projection+'WHERE a.player=?',RULES,x.group,x.mode,id)));
  const records=best.flatMap((res,i)=>res.results.map(row=>({...unpack(row),metric:sets[i].metric})));
  const honors=await many(db,`SELECT season,division AS "group",mode,metric,place AS rank FROM season_results
     WHERE player=? AND place<=3 AND rules=? ORDER BY season DESC,place LIMIT 48`,id,RULES);
  return {player:publicPlayer(player),records,honors};
}
async function finish(db,v,p,now){
  need(typeof v.run==='string'&&/^[0-9a-f]{32}$/.test(v.run));
  const r=await one(db,'SELECT * FROM runs WHERE id=? AND player=? AND rules=?',v.run,p.id,RULES);
  need(r,'找不到本局记录',404);
  const group=r.division,mode=r.mode,metric='score',who={group,mode,metric};
  let old=null;
  if(r.state==='open'){
    const elapsed=(now-r.started)/1000;
    need(elapsed<=86400,'本局提交期限已过',410);
    const score=int(v.score),seconds=int(v.seconds,0,86400),bosses=int(v.bosses,0,1000);
    const combo=int(v.combo),dodges=int(v.dodges),meters=int(v.meters),hits=int(v.hits);
    const build=snapshot(v,mode);
    const end=choice(v.end,['retire','failure','win','timeout']);
    // 客户端仍负责模拟，异常数据只留待复核，不会冒充服务端重演。
    const issues=[];
    if(seconds>elapsed+8)issues.push('clock');
    if((end==='retire'&&seconds<10)||seconds<1)issues.push('duration');
    if(end==='win'&&(mode!=='adventure'||seconds<134||bosses!==1))issues.push('victory');
    if(end==='timeout'&&(mode==='endless'||seconds<(mode==='quick'?59:179)))issues.push('timeout');
    if(bosses>(mode==='endless'?Math.floor((seconds+1)/120):mode==='quick'?0:1))issues.push('boss');
    if(score>20000+seconds*65000||hits>seconds*30+8||combo>seconds*120+50||dodges>seconds*6+3||meters>seconds*25+70)issues.push('pace');
    const picks=build.skills.reduce((n,k)=>n+k.level,0);
    if(picks>1+Math.floor((seconds+1)/30)+bosses)issues.push('cards');
    const state=issues.length?'review':'accepted';
    const {season,seasonEnd}=calendar(now);
    const prev=await board(db,{...who,period:'all'},p,now,true);
    old=prev.me?.rank??null;
    const [look,badges,skills,evolutions]=[build.look,build.badges,build.skills,build.evolutions].map(x=>JSON.stringify(x));
    await db.batch([
      q(db,'INSERT OR IGNORE INTO seasons(id,ends) VALUES(?,?)',season,seasonEnd),
      q(db,`INSERT OR IGNORE INTO scores(run,player,division,mode,rules,season,room,finished,score,seconds,combo,bosses,dodges,meters,hits,status)
        SELECT id,player,division,mode,rules,?,CASE WHEN EXISTS(
          SELECT 1 FROM rooms z JOIN room_members m ON m.code=z.code
          WHERE z.code=runs.room AND z.rules=runs.rules AND m.player=runs.player AND m.joined<=runs.started AND z.ends>?
        ) THEN room ELSE NULL END,?,?,?,?,?,?,?,?,? FROM runs WHERE id=? AND player=? AND state='open'`,
        season,now,now,score,seconds,combo,bosses,dodges,meters,hits,state,r.id,p.id),
      q(db,`INSERT OR IGNORE INTO loadouts(run,level,look,badges,skills,evolutions)
        SELECT id,?,?,?,?,? FROM runs WHERE id=? AND player=? AND state='open'`,build.level,look,badges,skills,evolutions,r.id,p.id),
      q(db,`UPDATE players SET level=?,look=?,badges=? WHERE id=? AND EXISTS(
        SELECT id FROM runs WHERE id=? AND state='open') AND ?='accepted'
        AND NOT EXISTS(SELECT 1 FROM runs WHERE player=? AND state='accepted' AND started>?)`,
        build.level,look,badges,p.id,r.id,state,p.id,r.started),
      q(db,`UPDATE runs SET state=?,reason=? WHERE id=? AND state='open'`,state,issues.join(','),r.id)
    ]);
  }
  const saved=await one(db,'SELECT * FROM scores WHERE run=?',r.id);
  need(saved,'本局尚未入库，请稍后重试',503);
  if(saved.status!=='accepted')return {status:'review',run:r.id};
  const payload={run:r.id,status:'accepted',old,score:saved.score,seconds:saved.seconds};
  for(const period of ['all','week','season'])payload[period]=await board(db,{...who,period},p,now,true);
  if(mode==='endless')payload.survival=await board(db,{...who,metric:'time',period:'all'},p,now,true);
  if(saved.room&&await one(db,'SELECT 1 AS ok FROM room_members WHERE code=? AND player=?',saved.room,p.id)){
    payload.room=await board(db,{...who,room:saved.room},p,now,true);
    payload.roomMetric=(await roomInfo(db,saved.room,p.id)).metric;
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
  const device=v.deviceKey||req.headers.get('X-Rider-Key');
  const p=device&&/^[a-f0-9]{64}$/.test(device)?await one(db,'SELECT * FROM players WHERE device_hash=?',await digest(device)):null;
  if(!write&&path==='/board'){
    ctx.waitUntil(archiveSeasons(db,now));
    return board(db,params,p,now);
  }
  if(!write&&/^\/players\/\d+$/.test(path)){
    await archiveSeasons(db,now);
    return riderPage(db,int(Number(path.slice(9)),1001)-1000);
  }
  if(!write&&path==='/invite')return {room:await roomInfo(db,params.code)};
  if(write&&(path==='/register'||path==='/recover')){
    await limit(db,'identity|'+(req.headers.get('CF-Connecting-IP')||'anonymous'),now,60,600000);
    const key=random(32),recovery=random(24),a=await digest(key),b=await digest(recovery);
    let rider;
    if(path==='/register'){
      need(!p,'已有在线骑手，请直接使用或改名',409);
      rider=await one(db,'INSERT INTO players(name,device_hash,recovery_hash,look,created) VALUES(?,?,?,?,?) RETURNING *',
        label(v.name),a,b,JSON.stringify(lookOf(v.look)),now);
    }else{
      const code=String(v.code||'').toLowerCase().replace(/[\s-]/g,'');
      need(/^[a-f0-9]{48}$/.test(code),'恢复码格式不正确');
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
    need(await one(db,'SELECT 1 AS ok FROM room_members WHERE code=? AND player=?',code,p.id),'房间已满、已封榜或邀请码无效',409);
    return {room:await roomInfo(db,code,p.id)};
  }
  if(write&&path==='/leave'){
    const room=await roomInfo(db,v.code,p.id);
    await q(db,'DELETE FROM room_members WHERE code=? AND player=?',room.code,p.id).run();
    return {left:true};
  }
  if(write&&path==='/start'){
    await limit(db,'run|'+p.id,now,90,600000);
    const {group,mode}=raceRule(v);need(v.rules===RULES,'请刷新游戏以使用当前规则',409);
    const code=v.room?roomCode(v.room):null;
    if(code){
      const room=await roomInfo(db,code,p.id);
      need(room.endsAt>now&&room.group===group&&room.mode===mode,'好友赛已结束或赛程不匹配',409);
    }
    const run=random(16);
    await q(db,'INSERT INTO runs(id,player,rules,division,mode,room,started) VALUES(?,?,?,?,?,?,?)',
       run,p.id,RULES,group,mode,code,now).run();
    return {run,started:now};
  }
  if(write&&path==='/finish'){
    await limit(db,'finish|'+p.id,now,120,600000);
    return finish(db,v,p,now);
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
const legacy=makeLeague('5.1','/api'),tide=makeLeague('5.2','/api/5.2');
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
    const route=url.pathname.startsWith('/api/5.2/')?tide:legacy;
    const data=await route(request,env.DB,ctx,url);
    return Response.json(data,{headers:cors});
  }catch(err){
    const known=err instanceof Rejection;
    return Response.json({error:known?err.message:'赛会服务暂时繁忙，请稍后重试'},
      {status:known?err.status:503,headers:cors});
  }
}
export default {fetch:handle};
