;(function(){
'use strict';
const config=window.PRLeagueConfig,root='pelican.rush.online.51.',inflight=new Map();
const offline=location.origin!==new URL(config.playURL).origin||!location.pathname.startsWith('/pelican-rush/');
// 骑手证与跳过登记的选择沿用。好友房、补交记录按计分版本拆分。
const storageKey=k=>(k==='account'||k==='skip'?root:'pelican.rush.online.'+config.rules+'.')+k;
const local={};
function get(k,otherwise=null){
  try{return JSON.parse(localStorage.getItem(storageKey(k)))??local[k]??otherwise}catch{return local[k]??otherwise}
}
function put(k,v){
  local[k]=v;
  try{localStorage.setItem(storageKey(k),JSON.stringify(v));return true}catch{return false}
}
let account=get('account');
function remember(value){
  account=value;put('account',value);
  window.dispatchEvent(new Event('pr-identity'));
}
function failure(s,status=0){return Object.assign(new Error(s),{status})}
async function api(path,body){
  if(offline)throw failure('请在官网打开在线排行榜');
  const identity=account,send=body!==undefined||!!identity?.key;
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),13000);
  let response,result;
  try{
    const options={signal:ctrl.signal,credentials:'omit',redirect:'error',cache:'no-store'};
    if(send){
      options.method='POST';options.headers={'Content-Type':'text/plain;charset=UTF-8'};
      options.body=JSON.stringify({...body,deviceKey:identity?.key,readOnly:body===undefined});
    }
    response=await fetch(config.endpoint+path,options);
    result=await response.json();
  }catch{throw failure('暂时无法连接排行榜，请检查网络后重试。')}
  finally{clearTimeout(timer)}
  if(!response.ok){
    if(response.status===401&&identity&&identity===account)remember(null);
    throw failure(result.error||'排行榜暂时不可用',response.status);
  }
  return result;
}
async function identify(path,values){
  if(!put('skip',true))throw failure('浏览器不允许保存骑手证，请先开启本地存储。');
  const result=await api(path,values);
  remember(result);
  return result.player;
}
function queueKey(id){return 'queue.'+id}
function pendingFor(id){
  const data=get(queueKey(id),[]);
  return Array.isArray(data)?data.filter(x=>x?.data?.run&&x.until>Date.now()):[];
}
function drop(id,run){
  put(queueKey(id),pendingFor(id).filter(x=>x.data.run!==run));
}
function sendOne(id,record){
  const {data}=record;
  if(inflight.has(data.run))return inflight.get(data.run);
  const order=api('/finish',data).then(result=>{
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
  if(id!==account?.player.id)throw failure('骑手已切换，本局不提交。',409);
  const record={started:ticket.started,until:(ticket.localStart||Date.now())+config.pendingHours*3600000,data:{...data,run:ticket.run}};
  put(queueKey(id),[...pendingFor(id).filter(x=>x.data.run!==ticket.run),record].slice(-40));
  return sendOne(id,record);
}
async function retry(){
  const id=account?.player.id;
  if(!id||offline)return;
  const records=pendingFor(id);put(queueKey(id),records);
  for(const row of records){
    if(account?.player.id!==id)return;
    try{await sendOne(id,row)}catch(e){if(!e.status||e.status>=500||e.status===429)throw e}
  }
}
async function share(text,url){
  if(navigator.share){
    try{await navigator.share({title:'鹈鹕飞骑 · 潮汐试炼',text,url});return}
    catch(e){if(e.name==='AbortError')return}
  }
  const s=text+'\n'+url;
  try{await navigator.clipboard.writeText(s);return '已复制'}catch{window.prompt('复制下面的内容分享给好友',s)}
}
function play({group='growth',mode='endless',room=null}={}){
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
  offline,api,finish,play,share,retry,playURL:config.playURL,rules:config.rules,
  skills:config.skills,evolutions:config.evolutions,catalog:config.catalog,
  get player(){return account?.player||null},
  get skipped(){return !!get('skip')},
  get room(){const r=account&&get('room.'+account.player.id);return r?.endsAt>Date.now()?r:null},
  setRoom:r=>{if(account)put('room.'+account.player.id,r||null)},
  pending:()=>account?pendingFor(account.player.id).length:0,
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
  if(e.key===root+'account'||!e.key){
    delete local.account;account=get('account');window.dispatchEvent(new Event('pr-identity'));
  }
});
const restore=()=>retry().catch(()=>{});
window.addEventListener('online',restore);
if(!offline&&account)restore();
})();
