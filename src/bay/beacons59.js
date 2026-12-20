function litCount59(mask){
  let count=0;
  for(let bit=1;bit<=16;bit<<=1)if(mask&bit)count++;
  return count;
}
function towerCount59(p){return p.beacons59.towers.reduce((sum,v)=>sum+litCount59(v),0)}
function islandStyle59(i){return ['breaker','barrage','control','survival','dodge','barrage','breaker','dodge'][i]}
function settleBeacons59(next,t){
  if(!endless||bayExcluded56())return;
  const bank=next.beacons59,notices=t.honors56;
  let lit=0;
  G.lights59.forEach((mask,i)=>{
    const prev=bank.towers[i];bank.towers[i]|=mask;
    lit+=litCount59(bank.towers[i])-litCount59(prev);
    if(prev!==31&&bank.towers[i]===31)notices.push(CONFIG.maps[i].name+'灯塔点亮 · '+CONFIG.counter59.looks[i]);
  });
  if(lit)notices.push('灯塔点亮 '+lit+' 层 · 总计 '+towerCount59(next)+'/40');
  const earned=[G.weakHits59+3*G.cannonHits59,G.perfect*3+G.steps59,G.bossCount*2+G.stolen59*3,0,Math.floor(G.deepSeconds59)];
  CONFIG.counter59.careers.forEach((row,i)=>{
    const prev=bank.careers[i];
    bank.careers[i]=Math.min(row.target,i===3?towerCount59(next):prev+earned[i]);
    if(prev<row.target&&bank.careers[i]===row.target)notices.push(row.title+'达成 · '+row.name);
  });
}
// 仅使用本地规则表里的名称、颜色、静态图标；存档只提供经过校验的计数和位掩码。
function beaconPanel59(chip){
  const data=profile.beacons59;
  const jobs=CONFIG.counter59.careers.map((r,i)=>{
    const v=data.careers[i];
    return `<article class="honorCard56"><h4>${r.title}<b>${v} / ${r.target}</b></h4><p>${r.goal}</p>${portProgress(v,r.target)}${chip('job59-'+i)}</article>`;
  });
  const isles=CONFIG.maps.map((m,i)=>{
    const mask=data.towers[i],count=litCount59(mask),style=CONFIG.styles59.styles[islandStyle59(i)].name;
    const steps=['击败首领','完成夺招条件并击败首领','首领战无伤','第 9 圈起击败首领',style+'通关'];
    const tiles=steps.map((s,n)=>`<li class="${mask&(1<<n)?'lit59':''}">${mask&(1<<n)?'✓':'○'} ${s}</li>`).join('');
    const panes=steps.map((s,n)=>`<path fill="${mask&(1<<n)?m.tint:'#244465'}" d="M${15+n*1.1} ${73-n*10}h${32-n*2.2}l-.9 -8h${-30.2+n*2.2}z"/>`).join('');
    const move=CONFIG.counter59.moves[i];
    return `<article class="honorCard56 isle59" style="--sea:${m.tint}"><h4>${m.name}<b>${count} / 5</b></h4>
      <div><svg viewBox="0 0 62 88" aria-hidden="true"><path fill="${count===5?'#ffdd62':'#245579'}" d="M31 3 46 13H16zM22 15h18v8H22zM9 76h44v6H9z"/>${panes}</svg><ul>${tiles}</ul></div>
      <p><b>${move.name}</b> · ${move.goal}<br>${move.description}</p>${chip('light59-'+i)}</article>`;
  });
  return `<div class="bayFlex"><strong>群岛灯塔</strong><b>${towerCount59(profile)} / 40</b></div>
    <p class="portTip">无限远征结算时点灯。每岛五项可以跨局完成，全部点亮解锁该岛水炮涂装。职业进度按有效主炮命中与实战记录累计。</p>
    <div class="honorGrid56 lightGrid59">${isles.join('')}</div>
    <div class="bayFlex"><strong>职业精通</strong><b>${data.careers.filter((v,i)=>v>=CONFIG.counter59.careers[i].target).length} / 5</b></div>
    <div class="honorGrid56 lightGrid59">${jobs.join('')}</div>`;
}
