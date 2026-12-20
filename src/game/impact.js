const impactRules=CONFIG.progression.impact;
function impactCost(h){
  const base=h.cost54||h.damage54||(h.elite||impactRules.heavy.includes(h.kind)?2:1);
  return clamp(base,1,endless&&lap54()>=8?3:2);
}
function impactNote(text,kind,life=1.05){
  // 紧邻的保护提示不能盖掉上一击的伤害和来源。
  if(kind==='clear'&&G.wound55?.until>sim)return;
  if(kind==='safe'&&G.impact&&G.impact.until>sim&&G.impact.kind!=='safe')return;
  G.impact={text,kind,until:sim+life};
}
function healRider(n,source){
  const actual=Math.min(n,G.maxHp-G.hp);
  if(actual<=0||G.hp<=0||G.state==='end')return 0;
  tally56(G.recovery56,source,actual);
  G.hp+=actual;G.healed+=actual;G.lastHealTime=G.elapsed;
  if(G.impact?.kind==='loss'&&G.impact.until>sim){
    impactNote(G.impact.text+' · 回血 +'+actual,'loss');
  }else impactNote(source+'  +'+actual+' ♥','heal');
  return actual;
}
function guardName(){
  if(G.super)return '变身无敌';
  if(G.inv)return '无敌星';
  if(G.saved)return '救援保护';
  if(G.ifr)return '短暂保护';
  return '';
}
// 扣血、盾、免伤与致命一击只在这里结算。出怪节奏不影响已经抵达的攻击。
function hurt(amount,msg,force=false,family='',sourceX){
  if(G.state!=='race'||!G.hp||G.bossWon)return false;
  amount=clamp(amount,1,endless&&lap54()>=8?3:2);
  if(endless&&family){
    // 同一轮弹幕或爆炸至多结算一次，盾也按整轮处理。
    if(G.families54.has(family))return false;
    G.families54.set(family,sim+2.75);
  }
  if(endless&&amount===3&&(G.frozen54||G.stun))return false;
  const guard=guardName()||(!force&&G.dodge>.095?'横闪避开':'');
  if(guard){
    tally56(G.guards56,guard,1);
    impactNote(guard+' · 未受伤','safe',.58);
    return false;
  }
  if(G.shield){
    tally56(G.guards56,'护盾',1);
    G.shield=0;G.blocks++;R.shieldTime=0;
    G.ifr=impactRules.shieldProtection;
    impactNote('护盾破裂 · 挡下 '+amount+' ♥','shield');
    defenseCue57('guard',sourceX);mirrorVolley();if(endless)awakeGuard54('shield');
    return false;
  }
  if(relicSave53(amount)){tally56(G.guards56,'黄金沙漏',1);return false}
  const lost=Math.min(amount,G.hp);
  // 独立保留受击瞬间的血量变化，即使紧接着拾取红心或获得保护也能看清。
  const heavy=amount>1,offset=Number.isFinite(sourceX)?sourceX-G.x:0;
  G.wound55={before:G.hp,after:G.hp-lost,at:sim,until:sim+1.55,
    heavy,side:abs(offset)>.22?Math.sign(offset):0};
  G.lastImpact57={msg:msg||'撞击',before:G.hp,after:G.hp-lost,amount:lost,
    dodgeCD:G.dodgeCD,shield:!!G.shield,at:G.elapsed};
  tally56(G.taken56,msg||'撞击',lost);
  G.hp-=lost;G.wounds+=lost;G.lastWound=msg;G.lastHitTime=G.elapsed;
  R.shieldTime=0;G.combo=G.comboLife=0;
  const protection=impactRules.hitProtection+boostOf('tough');
  G.ifr=Math.min(1.05,protection);refundNitro56(protection-G.ifr);
  // 三岛沿用原赛制。车架改装只缓冲重击，不抵消生命损失，也不能把低速碰撞变成加速。
  const frameBonus=heavy&&endless&&!weekly56&&mod58('frame');
  const keep=weekly56?(heavy?.32:.51):heavy?(frameBonus?.80:.70):.82;
  const duration=weekly56?(heavy?.66:.42):heavy?(frameBonus?.26:.32):.20;
  const retained=G.v*(keep+boostOf('frame')/100);
  G.v=weekly56?Math.max(2.7,retained):Math.min(G.v,retained);
  G.slow=duration*(1+boostOf('shocks')/100);
  G.damage=.47;G.flash=heavy?.7:.52;G.jolt=heavy?.34:.23;
  impactNote((msg||'撞击')+'  −'+lost+' ♥','loss',1.35);
  defenseCue57('hurt',sourceX);
  if(!G.hp&&revive53()){
    G.healed+=G.hp;tally56(G.recovery56,'凤凰涅槃',G.hp);
    impactNote('凤凰涅槃  +'+G.hp+' ♥','heal',1.6);
  }
  if(G.hp&&endless)awakeGuard54('hit');
  drawHud();
  if(!G.hp)endGame('体力耗尽');
  return true;
}

// 以车轮接触线为准，按这一小步实际经过的距离插值。越过后不再用尾缘补判一次。
function crossing(h,previousD,front){
  if(h.d>front)return null;
  const u=previousD>front?clamp((previousD-front)/(previousD-h.d),0,1):1;
  return {x:mix(G.prevX,G.x,u),y:mix(G.prevAir,G.air,u),u};
}
function cleanJump(h){
  if(G.grounded||G.trick||G.super||G.inv||G.saved||G.flying||!R.wingActive||G.dodge)return;
  if(h.kind==='bird'||h.kind==='sign'||h.kind==='slap')return;
  G.clearedJump=true;
}
function impactHud(){
  const panel=$('health'),note=$('impactNote'),m=G.impact;
  const low=G.hp>0&&G.hp<=Math.max(1,Math.floor(G.maxHp*.3));
  panel.classList.toggle('critical',low);
  panel.classList.toggle('struck',G.damage>0);
  const loss=G.wound55;
  const recent=loss&&loss.until>sim;
  if($('wound55').hidden===!!recent)$('wound55').hidden=!recent;
  if(recent)hudText('wound55',loss.before+' → '+loss.after+' ♥');
  hudText('hpRead',G.hp+'/'+G.maxHp);
  if(m&&sim<m.until){
    if(note.dataset.kind!==m.kind)note.dataset.kind=m.kind;
    hudText('impactNote',m.text);if(note.hidden)note.hidden=false;
    const opacity=String(Math.min(1,(m.until-sim)*6));
    if(note.style.opacity!==opacity)note.style.opacity=opacity;
  }else if(!note.hidden){note.hidden=true;note.textContent=''}
  const air=$('airRead'),cue=rideCue();
  air.classList.toggle('timed',!!cue);
  $('jump').classList.toggle('timed',cue==='现在起跳');
  if(cue){
    hudText('airRead',cue);if(air.hidden)air.hidden=false;
  }else if(R.wingActive&&!G.flying&&!G.saved&&!G.super&&G.air>0){
    const label=G.trick?'空翻':G.gliding?'滑翔':G.glideArmed?'准备展翼':G.vy>0?'起跳':'下落';
    hudText('airRead',label+' · '+G.air.toFixed(1)+' m');if(air.hidden)air.hidden=false;
  }else if(!air.hidden)air.hidden=true;
}
