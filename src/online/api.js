;(function(){
'use strict';
const config=window.PRLeagueConfig,inflight=new Map();
// 只向 V5.3 原站的 V5.7 路径发送共享凭据。配置错误或误用旧脚本时仅保留本机成绩。
function leagueEndpoint(){
  if(config.rules!=='5.7'||!config.endpoint)return null;
  try{
    const url=new URL(config.endpoint);
    if(url.origin!=='https://pelican-rush-expedition.qwj-1120.chatgpt.site'||
        url.username||url.password||url.search||url.hash||url.pathname.replace(/\/$/,'')!=='/api/5.7')return null;
    url.pathname='/api/5.7';
    return url;
  }catch{return null}
}
const endpoint=leagueEndpoint();
const offline=new URLSearchParams(location.search).get('preview')==='1'||!endpoint||location.origin!==new URL(config.playURL).origin||!location.pathname.startsWith('/pelican-rush/');
// 只有身份及登记提示沿用 V5.3 键。房间与补交队列不会读取、改写或清空历史版本的键。
const storageKey=k=>'pelican.rush.online.'+(k==='account'||k==='skip'?'5.3':config.rules)+'.'+
  (endpoint?.host||'unconfigured')+'.'+k;
const local={};
const bossNames=config.bossNames;
const metricLabels={score:'得分',time:'生存时间',voyages:'世界远征',bosses:'首领猎手',flawless:'完美挑战',
  cycle:'最高周目',totalDamage:'单局总有效伤害',peakDamage:'峰值每秒伤害',
  tide:'最高契约潮位',pacts:'高阶契约',counters:'高阶反制',sprint:'三岛竞速'};
bossNames.forEach((name,id)=>{metricLabels['speed:'+id]='极速 · '+name});
const lapTime=ms=>Math.floor(ms/1000)+'.'+String(ms%1000).padStart(3,'0')+'s';
// 与 D1 的 CAST((sprint_ms+50)/100 AS INTEGER) 一致。先取整再拆分，避免出现 60.0 秒。
const sprintTicks57=ms=>Math.floor((Math.round(ms)+50)/100);
function sprintTime57(ms){
  if(!Number.isFinite(ms)||ms<0)return '—';
  const ticks=sprintTicks57(ms),minutes=Math.floor(ticks/600);
  const pad=n=>String(n).padStart(2,'0');
  const head=minutes>=60?Math.floor(minutes/60)+':'+pad(minutes%60):String(minutes);
  return head+':'+pad(Math.floor(ticks/10)%60)+'.'+ticks%10;
}
// 战斗中的新形态不写入骑手证。登记、开局和领奖台共用 V5.3 的四个外观栏。
const lookBounds54={hero:7,skin:18,bike:7,gun:5};
function raceLook54(source){
  const look={};
  for(const [key,max] of Object.entries(lookBounds54)){
    const i=source?.[key];
    look[key]=Number.isInteger(i)&&i>=0&&i<=max?i:0;
  }
  return look;
}
function get(k,otherwise=null){
  try{return JSON.parse(localStorage.getItem(storageKey(k)))??local[k]??otherwise}catch{return local[k]??otherwise}
}
function put(k,v){
  local[k]=v;
  try{localStorage.setItem(storageKey(k),JSON.stringify(v));return true}catch{return false}
}
const validCode=code=>/^PR53-[a-f0-9]{48}$/i.test(code);
function readAccount(){
  const saved=!offline&&get('account');
  return saved?.player?.id&&validCode(saved.recovery)&&/^[a-f0-9]{64}$/.test(saved.key)?saved:null;
}
let account=readAccount();
function remember(value){
  account=value;put('account',value);
  window.dispatchEvent(new Event('pr-identity'));
}
function failure(s,status=0){return Object.assign(new Error(s),{status})}
async function api(path,body){
  if(!endpoint)throw failure('V5.7 排行榜服务尚未配置，当前仅保存本机成绩。');
  if(offline)throw failure('请在官网打开在线排行榜');
  if(body?.rules!==undefined&&body.rules!==config.rules)throw failure('请从开局版本提交成绩。',409);
  if(path==='/recover'&&!validCode(body?.code))throw failure('请输入 V5.3 至 V5.7 通用的 PR53- 恢复码。');
  const identity=path==='/recover'?null:account,send=body!==undefined||!!identity?.key;
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),13000);
  let response,result;
  try{
    const options={signal:ctrl.signal,credentials:'omit',redirect:'error',cache:'no-store'};
    if(send){
      options.method='POST';options.headers={'Content-Type':'text/plain;charset=UTF-8'};
      options.body=JSON.stringify({...body,rules:config.rules,deviceKey:identity?.key,readOnly:body===undefined});
    }
    response=await fetch(endpoint.href+path,options);
    result=await response.json();
  }catch{throw failure('暂时无法连接排行榜，请检查网络后重试。')}
  finally{clearTimeout(timer)}
  if(!response.ok){
    if(response.status===401&&identity&&identity===account)remember(null);
    throw failure(result.error||'排行榜暂时不可用',response.status);
  }
  if(result?.rules!=null&&result.rules!==config.rules)throw failure('榜单版本不符，请刷新页面。',409);
  return result;
}
async function identify(path,values){
  if(path==='/recover')values={code:String(values.code||'').replace(/\s/g,'')};
  if(!put('skip',!!get('skip')))throw failure('浏览器不允许保存骑手证，请先开启本地存储。');
  const result=await api(path,values);
  put('skip',true);remember(result);
  if(pendingFor(result.player.id).length)restore();
  return result.player;
}
function queueKey(id){return 'queue.'+id}
function validPending57(item,id){
  return item?.rules===config.rules&&item.player===id&&item.data?.rules===config.rules&&
    /^[a-f0-9]{32}$/.test(item.data.run)&&item.until>Date.now();
}
function pendingFor(id){
  const data=get(queueKey(id),[]);
  return Array.isArray(data)?data.filter(x=>validPending57(x,id)):[];
}
function drop(id,run){
  put(queueKey(id),pendingFor(id).filter(x=>x.data.run!==run));
}
function sendOne(id,record){
  const {data}=record;
  if(!validPending57(record,id)||account?.player.id!==id)throw failure('请使用开局时的骑手证在 V5.7 补交。',409);
  if(inflight.has(data.run))return inflight.get(data.run);
  const order=api('/finish',data).then(result=>{
    if(result?.rules!==record.rules||result.run!==data.run)throw failure('回执与本局不匹配，已保留待补交成绩。',409);
    drop(id,data.run);
    if(account?.player.id===id&&result.status==='accepted'&&record.started>=(account.started||0)){
      remember({...account,started:record.started,player:{...account.player,look:data.look,level:data.level,badges:data.badges}});
    }
    return result;
  }).catch(e=>{
    if([400,404,410,413].includes(e.status))drop(id,data.run);
    throw e;
  }).finally(()=>inflight.delete(data.run));
  inflight.set(data.run,order);
  return order;
}
async function finish(id,ticket,data){
  if(id!==account?.player.id||ticket.player!==id)throw failure('骑手已切换，本局不提交。',409);
  if(ticket.rules!==config.rules||data.rules!==ticket.rules||data.mode!==ticket.mode||data.group!==ticket.group||
      (data.room??null)!==ticket.room||!/^[a-f0-9]{32}$/.test(ticket.run))throw failure('开局版本或赛程不匹配，本局不提交。',409);
  if(data.group==='fair'&&(data.mode==='weekly'||data.mode==='endless')&&
      (!Number.isSafeInteger(ticket.week53)||data.week53!==ticket.week53))
    throw failure('本局航线与在线开局周次不符。',409);
  const record={rules:ticket.rules,player:id,started:ticket.started,until:(ticket.localStart||Date.now())+config.pendingHours*3600000,
    data:{...data,run:ticket.run,week53:ticket.week53}};
  if(record.until<=Date.now())throw failure('本局已超过 24 小时补交期限。',410);
  put(queueKey(id),[...pendingFor(id).filter(x=>x.data.run!==ticket.run),record]);
  return sendOne(id,record);
}
async function retry(){
  const id=account?.player.id;
  const counts={accepted:0,review:0,rejected:0,unranked:0};
  if(!id||offline)return counts;
  const records=pendingFor(id);put(queueKey(id),records);
  for(const row of records){
    if(account?.player.id!==id||cloud.localRun56?.())break;
    try{
      const result=await sendOne(id,row);
      if(result.status==='accepted'&&result.ranked!==false)counts.accepted++;
      else if(result.status==='review')counts.review++;
      else counts.unranked++;
    }catch(e){
      // 回执或版本不匹配时保留原局，继续同步其他凭据，不让一条冲突阻塞整个队列。
      if(e.status===409)continue;
      if(![400,404,410,413].includes(e.status))throw e;
      counts.rejected++;
    }
  }
  return counts;
}
async function share(text,url){
  if(navigator.share){
    try{await navigator.share({title:'鹈鹕飞骑 · 浪涌回响',text,url});return}
    catch(e){if(e.name==='AbortError')return}
  }
  const s=text+'\n'+url;
  try{await navigator.clipboard.writeText(s);return '已复制'}catch{window.prompt('复制下面的内容分享给好友',s)}
}
function play({group='growth',mode='endless',room=null}={}){
  if(room&&room.rules!==config.rules)throw failure('请从对应版本进入好友房。',409);
  // 三岛是单独的公平周赛，不解绑玩家在常规赛程选中的好友房。
  if(mode==='weekly'){group='fair';room=null}
  const detail={group,mode,room:room||null};
  if(room?.code)cloud.setRoom(room);
  window.PRBoard?.close();
  const ev=new CustomEvent('pr-play',{detail,cancelable:true});
  if(!window.dispatchEvent(ev))return;
  const url=new URL(config.playURL);
  url.search=new URLSearchParams({group,mode,go:'1',...(room?.code?{room:room.code}:{})});
  location.assign(url);
}
const cloud=window.PRCloud={
  offline,configured:!!endpoint,api,finish,play,share,retry,playURL:config.playURL,rules:config.rules,
  skills:config.skills,evolutions:config.evolutions,catalog:config.catalog,bossNames,metricLabels,lapTime,raceLook54,
  sprintTicks57,sprintTime57,
  get player(){return account?.player||null},
  get skipped(){return !!get('skip')},
  get room(){const r=account&&get('room.'+account.player.id);return r?.rules===config.rules&&r.mode!=='weekly'&&r.endsAt>Date.now()?r:null},
  setRoom:r=>{if(account&&(!r||(r.rules===config.rules&&r.mode!=='weekly')))put('room.'+account.player.id,r||null)},
  pending:run=>{
    const records=account?pendingFor(account.player.id):[];
    return run?records.some(x=>x.data.run===run):records.length;
  },
  register:name=>identify('/register',{name,look:cloud.outfit?.()}),
  recover:code=>identify('/recover',{code}),
  recovery:()=>account?.recovery||'',
  rename:async name=>{
    const {player}=await api('/rename',{name});
    if(account?.player.id===player.id)remember({...account,player});
    return player;
  },
  skip:()=>put('skip',true)
};
window.PRQR=(el,url)=>{
  const qr=qrcode(0,'M');qr.addData(String(url));qr.make();
  el.innerHTML=qr.createSvgTag({cellSize:4,margin:16,scalable:true});
  el.firstElementChild.setAttribute('aria-label','扫码打开分享链接');
};
window.addEventListener('storage',e=>{
  if(!offline&&(e.key===storageKey('account')||!e.key)){
    delete local.account;account=readAccount();window.dispatchEvent(new Event('pr-identity'));
  }
});
const restore=()=>{if(!offline&&!cloud.localRun56?.())retry().catch(()=>{})};
window.addEventListener('online',restore);
if(!offline&&account)restore();
})();
