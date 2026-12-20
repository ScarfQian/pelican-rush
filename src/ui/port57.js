let shake59=1;
try{const pref=localStorage.getItem('pelican.rush.shake59');if(['0','0.45','1'].includes(pref))shake59=Number(pref)}catch{}
function shakeFactor59(){return reduced?0:shake59}
// 海港展示仍由 previewCamera 和现有骑手模型驱动。主页只读当前存档和开放中的周赛航线。
function refreshPort57(){
  const hero=profile.equipped.hero,name=BAY.shop.hero[hero].name;
  $('riderName57').textContent=name+' · '+BAY.shop.gun[profile.equipped.gun].name;
  const paint=honorGear56(profile,profile.honors56.paint.skin);
  const look=paint?.name||BAY.shop.skin[profile.equipped.skin].name;
  const label=name+' · '+look+' · '+BAY.shop.bike[profile.equipped.bike].name+' · '+BAY.shop.gun[profile.equipped.gun].name+'，前往基地更换骑手';
  $('riderOpen57').setAttribute('aria-label',label);
  $('riderOpen57').title=label;
  checkpointNote57();routePreview57();
}
$('riderOpen57').onclick=()=>{
  if(G.state!=='home'||bayOpen||!$('modal').hidden)return;
  portKind='hero';openPort('shop');
};
// 回到前台或在首页跨过整分钟时，更新本机续玩有效期。重新进厅再核对一次实际航线。
function updatePortTime57(){
  if(harborPreview57||document.hidden||G.state!=='home'||bayOpen)return;
  checkpointNote57();
  const trail=$('weekTrail57'),week=String(weekNumber53());
  if(trail.dataset.week!==week)routePreview57();
}
if(!harborPreview57)setInterval(updatePortTime57,60000);
document.addEventListener('visibilitychange',updatePortTime57);
window.addEventListener('storage',event=>{
  if(event.key===checkpointKey56||event.key===null)updatePortTime57();
});

function openSettings57(initial='graphics'){
  const panel=$('settingsPort57'),body=$('prefBody57');
  if(panel.open||!['home','paused'].includes(G.state)||window.PRBoard?.isOpen())return;
  const pages={graphics:graphicsSettings57,audio:settingsAudio57,hud:hudSettings57};
  const tabs=[...panel.querySelectorAll('[data-pref57]')];
  body.replaceChildren();
  for(const tab of tabs){
    const id=tab.dataset.pref57,section=document.createElement('div');
    section.id='pref57-'+id;section.className='preference57';section.hidden=true;
    section.setAttribute('aria-label',tab.textContent);
    tab.setAttribute('aria-controls',section.id);
    body.appendChild(section);
    tab.onclick=()=>{
      for(const other of tabs){
        const active=other===tab;
        other.setAttribute('aria-pressed',String(active));
        $('pref57-'+other.dataset.pref57).hidden=!active;
      }
      // 让画质和音量调节控件在有实际宽度时创建。一次打开只初始化每页一次。
      if(!section.childElementCount){
        pages[id](section);
        if(id==='graphics'){
          const info=document.createElement('button');
          info.type='button';info.id='openDiag591';info.textContent='启动诊断';
          info.onclick=rescue591.show;section.append(info);
        }
        if(id==='hud'){
          const motion=document.createElement('div');motion.className='layoutConfig57';
          motion.innerHTML='<strong>镜头震动</strong><div></div>';
          for(const [value,label] of [[0,'关闭'],[.45,'轻微'],[1,'标准']]){
            const b=document.createElement('button');b.type='button';b.textContent=label;b.value=value;
            b.setAttribute('aria-pressed',String(shake59===value));
            b.onclick=()=>{shake59=value;for(const c of motion.lastChild.children)c.setAttribute('aria-pressed',String(c===b));
              try{localStorage.setItem('pelican.rush.shake59',String(value))}catch{}};
            motion.lastChild.append(b);
          }
          section.append(motion);
          const opt=document.createElement('label'),input=document.createElement('input');
          input.type='checkbox';input.checked=slideAim58;
          input.onchange=()=>{slideAim58=input.checked;try{localStorage.setItem('pelican.rush.chargeAim58',slideAim58?'on':'off')}catch{}};
          opt.className='dragOption58';opt.append(input,'触屏按住蓄力键时可拖动瞄准，松手发射');section.append(opt);
        }
      }
      body.scrollTop=0;
    };
  }
  panel.showModal();
  (tabs.find(t=>t.dataset.pref57===initial)||tabs[0]).click();
  $('settingsClose57').focus({preventScroll:true});
}
$('settingsOpen57').onclick=openSettings57;
$('settingsClose57').onclick=()=>$('settingsPort57').close();
$('settingsPort57').addEventListener('close',()=>{
  updateSound();
  if(G.state==='paused'&&$('pauseSound'))$('pauseSound').innerHTML=icon(muted?'speaker-slash':'speaker-high')+(muted?'开声音':'静音');
});
