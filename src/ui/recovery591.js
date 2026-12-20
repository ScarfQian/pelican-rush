// 在引擎前挂载。列表只存固定阶段、错误类型和行号，不能把页面地址、异常原文或玩家信息带出。
const rescue591=(()=>{
  'use strict';
  const el=id=>document.getElementById(id);
  const args=new URLSearchParams(location.search),safe=args.get('safe')==='1',preview=args.get('preview')==='1';
  const compat=safe||args.get('quality')==='lite',lite=compat||args.get('lite')==='1';
  const link=new URL(location.href);
  link.search='';link.hash='';
  link.searchParams.set('safe','1');link.searchParams.set('v','5.9.1');
  el('safe591').href=el('recover').href=link.href;
  const key='pelican.rush.diagnostics.591',box=el('diagnosis591');
  const title=el('diagHint591'),history=[];
  const stageNames={
    init:'加载引擎',menu:'主菜单绘制',motion:'骑手动画',coast:'海湾背景',wardrobe:'外观预览',
    resize:'调整画面',gpu:'创建 3D 画面',lost:'图形连接中断',restore:'重建画面',wait:'等待恢复',
    preload:'准备赛道',race:'赛道绘制',step:'对局更新',entry:'进入比赛',start:'启动',online:'在线入口'
  };
  const types=['TypeError','RangeError','ReferenceError','SyntaxError','SecurityError','InvalidStateError','Error','WebGL','Timeout','ContextLost'];
  const allowed=/^[0-9T:.Z-]+ [a-z]+ [A-Za-z]+(?: @\d{1,7}:\d{1,7}){0,4}$/;
  let ok=false,failed=false,read=()=>({state:'正在准备',quality:lite?'省电':'自动'}),retry=null;
  if(!preview)try{
    const rows=JSON.parse(sessionStorage.getItem(key));
    if(Array.isArray(rows))for(const r of rows.slice(-5)){
      if(typeof r==='string'&&allowed.test(r)&&Object.hasOwn(stageNames,r.split(' ')[1])&&types.includes(r.split(' ')[2]))history.push(r);
    }
  }catch{}
  function record(stage,err){
    if(preview)return;
    const name=types.includes(err?.name)?err.name:'Error';
    const frames=Array.from(String(err?.stack||'').matchAll(/:(\d{1,7}):(\d{1,7})\)?(?:\n|$)/g)).slice(0,4);
    const pos=frames.map(m=>' @'+m[1]+':'+m[2]).join('');
    history.push(new Date().toISOString()+' '+stage+' '+name+pos);
    if(history.length>5)history.shift();
    try{sessionStorage.setItem(key,JSON.stringify(history))}catch{}
    console.warn('Pelican Rush 5.9.1 · '+stageNames[stage]+' · '+name+pos);
  }
  function note(label,text){
    el('health591').hidden=!label;
    el('health591').textContent=label;
    title.textContent=text;
    if(box.open)refresh();
  }
  function refresh(){
    const {state,quality,canRetry,inRide}=read();
    const lines=history.map(row=>{
      const [time,step,...rest]=row.split(' ');
      return time+'  '+stageNames[step]+'\n'+rest.join(' ');
    });
    el('diagText591').value=['鹈鹕飞骑 V5.9.1 · '+(location.protocol==='file:'?'本地':'网页'),
      state+' · '+quality+' · '+innerWidth+'×'+innerHeight,
      '启动方式 · '+(compat?'兼容模式':lite?'省电模式':'常规模式'),
      ...lines.reverse(),...(lines.length?[]:['本页暂无异常记录'])].join('\n');
    el('retry591').hidden=!canRetry||!retry;
    el('safe591').hidden=!!inRide;
  }
  function show(){
    refresh();
    el('copyState591').textContent='';
    if(!title.textContent)title.textContent='主菜单运行正常。遇到异常时，可复制下方摘要反馈。';
    if(!box.open)box.showModal();
  }
  function fatal(err){
    if(failed||preview)return;
    failed=true;
    if(err)record('start',err);
    const message='准备游戏时遇到问题。可切换到兼容模式，保留已有存档。';
    el('loading').textContent=message;title.textContent=message;
    el('boot').hidden=el('recover').hidden=el('bootInfo591').hidden=false;
  }
  el('health591').onclick=el('bootInfo591').onclick=show;
  el('retry591').onclick=()=>{box.close();retry?.()};
  el('copy591').onclick=async()=>{
    const target=el('diagText591');
    try{
      await navigator.clipboard.writeText(target.value);
      el('copyState591').textContent='已复制诊断摘要';
    }catch{
      target.focus();target.select();el('copyState591').textContent='摘要已选中，请用系统复制功能复制。';
    }
  };
  // 只捕获这份单文件自身的启动错误，不接管扩展或第三方页面异常。
  window.addEventListener('error',e=>{
    if(!ok&&e.error&&e.filename?.split(/[?#]/)[0]===location.href.split(/[?#]/)[0])record('init',e.error);
  });
  document.addEventListener('DOMContentLoaded',()=>{if(!ok&&!preview)fatal()},{once:true});
  return {safe,lite,record,note,show,fatal,ready(info,again){
    read=info;retry=again;ok=true;el('boot').hidden=true;
  }};
})();
