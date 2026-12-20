// 周目统计按进入本周目时的快照作差。后续隐藏航线仍计入整局纪录。
function resetSummary54(){
  G.reviewReady54=false;
  G.tourBase54={interrupts:G.breaks55,loss:G.wounds,hits:G.defeated,flawless:G.flawless,damage:G.totalDamage54,elapsed:G.elapsed,
    sources:{...G.sources54},relics:[...G.tourLog.relics]};
}
function showReview54(){
  const b=G.tourBase54,total=Math.max(0,G.totalDamage54-b.damage);
  const count=n=>Math.round(n).toLocaleString('zh-CN');
  const relics=G.tourLog.relics.flatMap((n,i)=>n>b.relics[i]?[CONFIG.relics[i].name+(n-b.relics[i]>1?' ×'+(n-b.relics[i]):'')]:[]);
  const skills=R.order.map(id=>spec(id).name+' '+level(id)).concat(awakened54());
  const sources=Object.entries(G.sources54).map(([key,n])=>[sourceNames54[key]||'其他攻击',n-(b.sources[key]||0)])
    .filter(entry=>entry[1]>0).sort((a,b)=>b[1]-a[1]);
  const summary=[
    ['用时',timeLabel(G.elapsed-b.elapsed)],['击败怪物',G.defeated-b.hits],
    ['无伤首领',G.flawless-b.flawless],['有效伤害',count(total)]
  ].map(([name,value])=>`<div><small>${name}</small><strong>${value}</strong></div>`).join('');
  const bars=sources.slice(0,5).map(([name,n])=>{
    const share=Math.round(n/Math.max(1,total)*100);
    return `<div class="reviewBar54"><b>${name}</b><i><em style="width:${share}%"></em></i><span>${share}%</span></div>`;
  }).join('');
  expeditionPanel53(`第 ${G.cycle} 周目 · 八岛通关`,form54()+' · '+gunName54(),[{
    tag:'周目奖励',name:'继续远征',icon:'flag-checkered',action:'领取遗物',
    desc:'保留本局武器、技能和遗物。下一周目进入'+tourRules.cycleNames[Math.min(G.cycle,tourRules.cycleNames.length-1)]+'。',
    shade:'#083a69',tint:'#ffdc65',next:afterDraft53
  }],true);
  const card=document.createElement('section');card.id='review54';
  card.innerHTML=`<div class="reviewStats54">${summary}</div><div class="reviewDetail54">
    <div>${bars||'本周目没有伤害记录'}</div>
    <div><b>打断 ${G.breaks55-b.interrupts} 次 · 损失 ${G.wounds-b.loss} 心</b><p>本周目合计，含隐藏航线</p><b>战斗搭配</b><p>${skills.join(' · ')||'无'}</p><b>本周目获得的遗物</b><p>${relics.join(' · ')||'尚未领取'}</p></div></div>`;
  $('journeyOptions').before(card);
  if(!reduced)for(const [i,el] of [...$('journeyRoute').children].entries())el.animate(
    [{transform:'translateY(6px) scale(.74)',opacity:.4},{transform:'translateY(-6px) scale(1.1)'},{transform:'none',opacity:1}],{duration:560,delay:i*76});
  sound('gold');
}
