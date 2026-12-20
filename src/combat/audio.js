// 音频时钟独立于模拟帧。开局、变身、换岛和首领出场沿用 musicNext=0 的重排信号。
let musicNext=0,musicIndex=0;
const rushMixer57=(()=>{
  const channels=[
    ['weapon','武器',78],['hit','命中',88],['enemy','敌人',94],
    ['environment','环境',64],['music','音乐',62],['ui','界面',80]
  ];
  const storageKey='pelican.rush.audio.v5.9';
  const levels=Object.fromEntries(channels.map(([key,,level])=>[key,level]));
  try{
    const saved=JSON.parse(localStorage.getItem(storageKey)??localStorage.getItem('pelican.rush.audio.v5.8')??
      localStorage.getItem('pelican.rush.audio.v5.7'));
    for(const [key] of channels){
      const n=saved?.[key];
      if(Number.isFinite(n))levels[key]=Math.max(0,Math.min(100,Math.round(n)));
    }
  }catch{}
  const volume=key=>Math.pow(levels[key]/100,1.5);
  const ahead=.1,duckLevel=Math.pow(10,-6/20);
  let graph=null;
  const ready=()=>!!graph&&!muted&&!document.hidden&&audio?.state==='running';
  function gainTo(dest,value){
    const g=audio.createGain();
    g.gain.value=value;g.connect(dest);return g;
  }
  function hold(param,t){
    if(param.cancelAndHoldAtTime){param.cancelAndHoldAtTime(t);return}
    const v=param.value;
    param.cancelScheduledValues(t);param.setValueAtTime(v,t);
  }
  function slide(param,value,seconds){
    const t=audio.currentTime;
    hold(param,t);param.linearRampToValueAtTime(value,t+seconds);
  }
  function makeGraph(){
    const out=gainTo(audio.destination,0);
    // 先压缩动态，再以平滑曲线兜住多声部叠加时的瞬态峰值。
    const ceiling=audio.createWaveShaper(),curve=new Float32Array(2049);
    for(let i=0;i<curve.length;i++){
      const x=i/1024-1,a=Math.abs(x);
      curve[i]=a<=.7?x:Math.sign(x)*(.7+.22*Math.tanh((a-.7)/.22));
    }
    ceiling.curve=curve;ceiling.connect(out);
    const comp=audio.createDynamicsCompressor();
    comp.threshold.value=-18;comp.ratio.value=4;comp.knee.value=6;
    comp.attack.value=.003;comp.release.value=.14;comp.connect(ceiling);
    const mix=gainTo(comp,1.32),duck=gainTo(mix,1),bus={};
    for(const [key] of channels)bus[key]=gainTo(key==='weapon'||key==='music'?duck:mix,volume(key));
    // 只生成一次单声道白噪声。局部序列与比赛、掉落及周赛种子无关。
    const noise=audio.createBuffer(1,Math.ceil(audio.sampleRate*1.73),audio.sampleRate);
    const data=noise.getChannelData(0);
    let seed=57573;
    for(let i=0;i<data.length;i++){
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      data[i]=seed/2147483648-1;
    }
    return {out,duck,bus,noise,voices:{weapon:[],hit:[]},counts:{enemy:0,environment:0,music:0,ui:0},
      last:Object.create(null),lastShot:-1,run:0,scene:'',lastBeat:-1,retire:0};
  }
  function syncMute(){
    if(!graph||audio.state==='closed')return;
    slide(graph.out.gain,muted||document.hidden?0:1,.009);
    if(muted||document.hidden)musicNext=0;
  }
  function enable(){
    if(muted){syncMute();return}
    try{
      if(!audio||audio.state==='closed'){
        const Context=window.AudioContext||window.webkitAudioContext;
        if(!Context)return;
        audio=new Context();graph=null;
      }
      if(!graph)graph=makeGraph();
      const resume=audio.state==='running'?null:audio.resume()?.catch(()=>{});
      syncMute();
      return resume;
    }catch{} // 禁止网页音频时仍可调整音量和继续骑行。
  }
  document.addEventListener('visibilitychange',syncMute);
  function duck(){
    const t=audio.currentTime,p=graph.duck.gain;
    hold(p,t);
    // 反复警告只续期，不逐次叠乘；用户的六路推子始终保持原值。
    p.linearRampToValueAtTime(duckLevel,t+.009);
    p.setValueAtTime(duckLevel,t+.3);p.linearRampToValueAtTime(1,t+.38);
  }
  function accept(key,gap){
    const t=audio.currentTime;
    if(t-(graph.last[key]??-1)<gap)return false;
    graph.last[key]=t;return true;
  }
  function envelope(param,t,dur,level,attack=.005){
    param.setValueAtTime(0,t);
    param.linearRampToValueAtTime(level,t+Math.min(dur*.44,attack));
    if(attack>=.075)param.linearRampToValueAtTime(0,t+dur);
    else{
      // 让变调音在尾部衰减前有足够时间扫过可辨识的音程。
      param.exponentialRampToValueAtTime(level*.22,t+dur*.61);
      param.exponentialRampToValueAtTime(.00001,t+dur);
    }
    param.linearRampToValueAtTime(0,t+dur+.003);
  }
  function sweepPitch(param,t,hz,end,dur){
    param.setValueAtTime(hz,t);
    if(end!==hz)param.exponentialRampToValueAtTime(end,t+dur);
  }
  function noiseFilter(freq,q){
    const f=audio.createBiquadFilter();
    f.type='bandpass';f.frequency.value=freq;f.Q.value=q;return f;
  }
  // 低频事件、乐器及环境声用定长音符，暂停或离开比赛后不再续排。
  const limits={enemy:12,environment:12,music:18,ui:12};
  function play(key,when,hz,end,dur,amp,wave='sine',attack=.005,q=1){
    const g=graph;
    if(!levels[key]||g.counts[key]>=limits[key]||!(amp>0&&dur>0&&hz>0&&end>0))return;
    const env=gainTo(g.bus[key],0),noise=wave==='noise';
    const src=noise?audio.createBufferSource():audio.createOscillator();
    let filter;
    if(noise){
      src.buffer=g.noise;src.loop=true;
      filter=noiseFilter(hz,q);src.connect(filter);filter.connect(env);
    }else{src.type=wave;src.connect(env)}
    sweepPitch((filter||src).frequency,when,hz,end,dur);
    envelope(env.gain,when,dur,amp,attack);
    g.counts[key]++;
    src.onended=()=>{g.counts[key]--;src.disconnect();filter?.disconnect();env.disconnect()};
    if(noise)src.start(when,when%g.noise.duration);else src.start(when);
    src.stop(when+dur+.006);
  }

  // 一个发声位由主音、泛音和带通噪声组成。三个枪位、四个命中位在连射间轮用，
  // 每次仅重排已有音源的频率和包络。空闲时整池停机，菜单中不常驻振荡器。
  const capacity={weapon:3,hit:4};
  function makeVoice(group){
    const dest=graph.bus[group];
    const parts=[audio.createOscillator(),audio.createOscillator(),audio.createBufferSource()];
    const layers=parts.map((src,i)=>{
      const gain=gainTo(dest,0),filter=i===2?noiseFilter(1200,1):null;
      if(filter){
        src.buffer=graph.noise;src.loop=true;
        src.connect(filter);filter.connect(gain);
      }else src.connect(gain);
      src.start();
      return {src,filter,gain};
    });
    return {layers,until:0,priority:0};
  }
  function retire(g){
    g.retire=0;
    if(g===graph&&!muted&&!document.hidden&&audio.state==='running'&&audio.currentTime-g.used<1.6){
      g.retire=setTimeout(()=>retire(g),1800);return;
    }
    for(const pool of Object.values(g.voices)){
      for(const voice of pool)for(const l of voice.layers){
        l.src.stop();l.src.disconnect();l.filter?.disconnect();l.gain.disconnect();
      }
      pool.length=0;
    }
  }
  function voiceFor(group,priority){
    const t=audio.currentTime,pool=graph.voices[group];
    let voice=pool.find(v=>v.until<=t);
    if(!voice&&pool.length<capacity[group]){
      voice=makeVoice(group);pool.push(voice);
    }
    if(!voice){
      for(const v of pool){
        if(v.priority>priority)continue;
        if(!voice||v.priority<voice.priority||v.priority===voice.priority&&v.until<voice.until)voice=v;
      }
    }
    if(!voice)return null;
    const g=graph;
    g.used=t;
    if(!g.retire)g.retire=setTimeout(()=>retire(g),1800);
    voice.priority=priority;
    return voice;
  }
  // 音层数据为波形、起止频率、时长、振幅、延时。抢占时先淡出前一个尾音。
  function pooled(group,priority,body,ring,grain,scale=1,speed=1,pitch=1){
    if(!levels[group])return;
    const v=voiceFor(group,priority);
    if(!v)return;
    const now=audio.currentTime,t=now+(v.until>now?.004:.001);
    v.until=t;
    for(let i=0;i<3;i++){
      const {src,filter,gain}=v.layers[i],param=gain.gain,freq=(filter||src).frequency;
      hold(param,now);param.linearRampToValueAtTime(0,t);
      freq.cancelScheduledValues(now);
      const part=i===0?body:i===1?ring:grain;
      if(!part)continue;
      const [type,from,to,len,amp,delay=0]=part;
      if(!filter&&src.type!==type)src.type=type;
      const onset=t+delay*speed,dur=len*speed;
      sweepPitch(freq,onset,from*pitch,to*pitch,dur);
      envelope(param,onset,dur,amp*scale,i===2?.002:.004);
      v.until=Math.max(v.until,onset+dur+.004);
    }
  }

  // 小水枪、双管、三叉、高压、海神、脉冲、雷霆、极光、轨道、潮汐。
  // 高等级同为 ocean 弹体，仍以实际炮级选声，不用外观或变身皮肤替代。
  const guns=[
    null,
    [['sine',278,966,.093,.086],['sine',510,207,.08,.034,.022],['noise',1600,710,.064,.077]],
    [['sine',304,1050,.078,.078],['triangle',449,1430,.093,.063,.032],['noise',2000,820,.076,.081]],
    [['triangle',361,118,.139,.085],['sine',584,1230,.12,.055,.014],['noise',3210,670,.102,.108]],
    [['triangle',241,92,.076,.094],['square',822,248,.039,.024,.005],['noise',3960,1350,.048,.099]],
    [['triangle',184,48,.222,.136],['sine',316,786,.118,.049,.02],['noise',1570,180,.168,.134]],
    [['sine',224,57,.175,.137],['sine',391,98,.144,.083,.042],['noise',890,180,.096,.078]],
    [['triangle',318,71,.142,.105],['sawtooth',1730,238,.09,.037,.018],['noise',4760,861,.11,.124]],
    [['sine',485,142,.195,.105],['triangle',2140,544,.147,.063,.007],['noise',1410,4930,.084,.078]],
    [['triangle',167,38,.255,.154],['sawtooth',1210,95,.167,.042,.035],['noise',2910,285,.149,.138]],
    [['sine',224,42,.29,.162],['triangle',192,693,.194,.076,.026],['noise',1660,323,.24,.13]]
  ];
  const specialties={
    siege:[['triangle',154,33,.35,.173],['sine',98,52,.264,.117,.058],['noise',1850,129,.2,.18]],
    prism:[['sine',704,208,.16,.101],['triangle',784,2352,.19,.065,.019],['noise',5300,1770,.066,.089]],
    volley:[['triangle',450,99,.086,.101],['square',1548,425,.048,.03,.04],['noise',4100,905,.059,.102]]
  };
  const mods={
    laser:['sine',1660,219,.123,.065],fishgun:['triangle',142,619,.229,.079,.028],
    ice:['sine',2184,1980,.18,.052,.013],bolt:['sawtooth',1906,260,.089,.034],
    vortex:['triangle',728,149,.254,.073,.018]
  };
  // 音型由实际蓄力跨档触发。攻速变动、减速、提前松手不会留下固定时长的上升长音。
  const pressureNotes59={
    wind59:[0,['triangle',162,318,.103,.038],null,['noise',363,836,.077,.029]],
    heavy59:[1,['sine',339,507,.074,.059],['triangle',678,712,.045,.034,.013]],
    full59:[2,['sine',754,997,.087,.084],['triangle',1131,1496,.082,.048,.03]],
    ready58:[1,['sine',660,739,.136,.049],['triangle',988,1108,.18,.052,.087]],
    volley58:[3,['triangle',239,57,.204,.147],['sine',440,1320,.175,.082,.042],['noise',880,4310,.11,.129,.084]]
  };
  const perfectReport59=[['triangle',213,39,.252,.174],['sine',1175,1760,.177,.074,.018],['noise',4580,270,.181,.165]];
  function fire(shot={}){
    if(!ready()||!levels.weapon)return;
    const now=audio.currentTime,delta=now-graph.lastShot;
    const level=Math.min(10,Math.max(1,Math.trunc(shot.level||G.level||1)));
    const spec=level===10?legendKit56.specId():'';
    const [body,ring,grain]=specialties[spec]||guns[level];
    const charged=!!shot.charged,rapid=!charged&&(delta<.125||G.wait>0&&G.wait<.125*(G.cadence||1));
    // 同一帧的补发不堆叠。超过每秒八轮时压短包络、交替重音，保留实际蓄力发射。
    if(!charged&&delta<.058)return;
    graph.lastShot=now;
    if(delta>.24)graph.run=0;
    if(shot.perfect){
      pooled('weapon',4,...perfectReport59);
      return;
    }
    const offbeat=++graph.run%2===0;
    const scale=charged?1.24:rapid?(offbeat?.69:.84):1;
    const length=charged?1.32:rapid?Math.min(.86,.126/body[3]):1;
    pooled('weapon',charged?3:1,body,mods[shot.style]||ring,grain,scale,length,
      charged?.69:offbeat?1.036:1);
  }

  // 优先级、同类最短间隔、冲击、辨识音、材质。受伤和打断能抢占普通命中尾音。
  const impacts={
    normal:[1,.052,['sine',497,293,.064,.081],null,['noise',2460,1020,.044,.073]],
    block:[2,.104,['triangle',232,122,.082,.059],['sine',812,702,.091,.039],['noise',1340,523,.058,.052]],
    ice:[2,.086,['sine',1720,1480,.112,.062],['sine',2490,2080,.161,.037,.032],['noise',6010,2300,.071,.081]],
    kill:[3,.083,['triangle',321,117,.121,.084],['sine',742,1113,.136,.063,.026],['noise',2650,810,.094,.062]],
    armor:[2,.077,['triangle',292,156,.099,.069],['sine',1536,1481,.134,.072],['noise',3700,1860,.053,.103]],
    weak:[3,.073,['sine',665,951,.113,.083],['sine',1343,1440,.146,.056,.028],null],
    crit:[3,.081,['triangle',834,1250,.112,.093],['sine',1661,1912,.129,.059,.044],['noise',3940,1500,.046,.076]],
    break:[4,.114,['triangle',259,61,.204,.132],['triangle',1835,345,.159,.069,.022],['noise',4860,562,.189,.157]],
    elite:[4,.168,['triangle',159,46,.29,.154],['sine',494,988,.289,.101,.052],['noise',1740,350,.2,.122]],
    interrupt:[5,.144,['square',392,261,.094,.055],['triangle',784,1175,.203,.11,.078],['noise',3190,921,.089,.118]],
    hurt:[6,.16,['triangle',177,39,.4,.193],['sawtooth',119,61,.226,.072,.024],['noise',945,130,.296,.198]],
    guard:[5,.109,['sine',966,722,.171,.088],['sine',1448,1080,.216,.068,.041],['noise',5800,2890,.104,.087]]
  };
  function impact(kind='normal',multiplier=1){
    if(!ready())return;
    // 满槽提示与齐射归武器声部。沿用三个枪声位，蓄力炮和受击提示各自保留优先级。
    const cue59=pressureNotes59[kind];
    if(cue59){
      if(levels.weapon&&accept(kind,kind==='wind59'?.115:.18))pooled('weapon',...cue59);
      return;
    }
    if(kind==='hurt')danger();
    if(!levels.hit)return;
    const [priority,gap,body,ring,grain]=impacts[kind]||impacts.normal;
    if(!accept('hit:'+kind,gap))return;
    const pitch=1+Math.min(4,Math.max(0,multiplier-1))*.052;
    pooled('hit',priority,body,ring,grain,1,1,pitch);
  }
  function danger(){
    // warn 自带双音，受击另有材质音。两处同一步调用时只压低一次。
    if(ready()&&accept('duck',.009))duck();
  }
  function legacyNote(from,to,len,amp=.042,type='sine',delay=0){
    if(!ready()||!(amp>0&&from>0&&to>0&&len>0))return;
    // 旧六参数调用没有分组信息，按现有的蓄力、落地、升级等音型归路。
    if(from===243&&to===342){impact('normal');return}
    if(from===170&&to===750||from===740&&to===153||from===769&&to===213){
      pooled('weapon',0,[type,from,to,len,amp,delay]);return;
    }
    const ground=from===132&&to===48||from===245&&to===81;
    const key=ground?'environment':to===from*1.28?'ui':'enemy';
    play(key,audio.currentTime+delay,from,to,len,amp,type);
  }
  const cues={
    jump:['environment',.095,['triangle',248,697,.201,.081],['sine',603,950,.104,.036,.047]],
    wing:['environment',.094,['noise',410,2030,.202,.15],['triangle',141,391,.123,.051]],
    loot:['ui',.059,['sine',880,1120,.106,.062],['sine',1320,1550,.117,.039,.048]],
    gold:['ui',.146,['sine',659,740,.161,.07],['sine',988,1108,.204,.065,.078],['triangle',1318,1480,.245,.058,.152]],
    go:['ui',.152,['triangle',493,494,.174,.068],['sine',739,741,.151,.065,.085],['triangle',988,990,.262,.077,.18]],
    tap:['ui',.039,['sine',643,913,.072,.059],['noise',2300,1100,.031,.033]],
    tick:['enemy',.104,['triangle',589,419,.085,.069],['sine',881,716,.061,.037,.044]],
    boom:['enemy',.098,['triangle',177,43,.309,.139],['noise',1840,129,.247,.184]],
    finish:['ui',.39,['triangle',523,524,.27,.073],['triangle',659,660,.27,.068,.11],
      ['triangle',784,786,.31,.077,.22],['triangle',1047,1051,.502,.091,.346],['sine',1568,1570,.38,.044,.368]]
  };
  function cue(name,m=1){
    if(!ready())return;
    if(name==='spray'){fire({level:1});return}
    if(name==='hit'){impact('normal',m);return}
    if(name==='glass'||name==='bump'){impact(name==='glass'?'guard':'hurt');return}
    const pack=cues[name]||cues.tap;
    if(!levels[pack[0]]||!accept('cue:'+name,pack[1]))return;
    const t=audio.currentTime;
    for(let i=2;i<pack.length;i++){
      const [type,a,b,dur,amp,delay=0]=pack[i];
      play(pack[0],t+delay,a,b,dur,amp,type);
    }
  }

  // 八岛各自的主音、速度、主奏、风声中心频率、四小节低音与两小节旋律。
  // 旋律以半音记谱，空拍留给武器和命中。前进至不同赛段时保持同一首曲子的拍位。
  const scores=[
    [62,106,'sine',690,[0,-5,-3,-7],[0,4,7,null,9,7,4,2,0,null,4,7,12,9,7,null]],
    [60,114,'triangle',1560,[0,5,3,-2],[0,null,3,7,5,null,7,10,12,10,null,7,3,5,null,3]],
    [64,98,'sine',2400,[0,-5,-7,-2],[12,null,7,2,null,4,9,null,11,7,null,4,2,null,7,9]],
    [57,122,'triangle',210,[0,0,-2,-4],[0,0,3,null,7,6,3,0,10,null,7,6,3,2,3,null]],
    [62,110,'triangle',1160,[0,1,-2,-5],[0,1,4,7,null,8,7,4,5,4,1,null,7,5,4,1]],
    [61,126,'triangle',420,[0,-4,3,-2],[0,12,7,3,10,null,7,12,0,7,3,12,15,10,7,null]],
    [59,96,'sine',310,[0,-2,-5,-6],[0,null,3,null,6,7,null,10,12,null,10,6,null,3,2,null]],
    [65,116,'sine',1760,[0,-5,-3,2],[0,7,12,14,16,null,14,12,9,7,4,null,7,9,12,16]]
  ];
  const hz=n=>440*2**((n-69)/12);
  function landscape(map,score,t,step,beat){
    if(!levels.environment||step%2)return;
    const i=step%16,bar=Math.floor(step/16),air=G.flying||G.gliding;
    const speed=Math.min(1.5,(G.v||0)/18),gust=G.stormPulse||0;
    const wind=score[3]*(.79+.24*speed+.29*gust+.13*Math.sin(step*.19));
    const level=.034+.038*speed+(G.boosting?.031:0)+(air?.026:0)+gust*.052;
    const duration=beat*4;
    play('environment',t,wind,wind*1.24,duration,level,'noise',duration*.44,.68);
    if(!air&&G.air<.1&&i%4===2&&speed>.35){
      play('environment',t,1370+speed*580,780,.032,.029,'noise');
      play('environment',t+.046,530,250,.033,.018,'triangle');
    }
    const accent=(a,b,d,v,w='sine',delay=0,attack=.008)=>
      play('environment',t+delay,a,b,d,v,w,attack);
    if(i===0&&gust>.52)accent(126,38,.46,.069*gust,'triangle',0,.075);
    if(G.secret==='gold'&&i===8)accent(1318,1976,.293,.026);
    switch(map){
      case 0: // 岸边涌浪与远处海鸟
        if(i===0)accent(345,1030,.69,.124,'noise',0,.28);
        if(i===10&&bar%4===1){accent(1040,732,.216,.03);accent(916,618,.185,.023,'sine',.178)}
        break;
      case 1: // 树冠落雨、短促虫鸣
        if(i%4===0)accent(3450,1760,.124,.07,'noise');
        if(i===6&&bar%2===0){accent(1620,2250,.09,.023);accent(1720,2340,.073,.017,'sine',.095)}
        break;
      case 2: // 冰裂与泛音
        if(i===4||i===12)accent(3270,687,.079,.056,'noise');
        if(i===0&&bar%2===0)accent(hz(score[0]+24),hz(score[0]+23.86),.57,.028);
        break;
      case 3: // 低频地鸣与熔岩气泡
        if(i===0||i===8)accent(141,56,.52,.19,'noise',0,.19);
        if(i===6||i===12)accent(92,235+(bar%3)*33,.109,.043,'triangle');
        break;
      case 4: // 沙粒横扫、铜铃
        if(i===2)accent(2860,540,.634,.09,'noise',0,.208);
        if(i===12&&bar%3===1){accent(880,870,.38,.026);accent(1337,1345,.236,.017)}
        break;
      case 5: // 车辆掠过与路标短音
        if(i===8)accent(710,163,.399,.104,'noise',0,.109);
        if(i===2&&bar%2===0){accent(1318,1318,.066,.019,'triangle');accent(988,988,.089,.019,'triangle',.092)}
        break;
      case 6: // 雾笛与失谐回声
        if(i===0&&bar%2===0){
          const v=.026+.017*(G.fogPulse||0);
          accent(147,139,.638,v,'triangle',0,.157);accent(221,214,.56,v*.69,'sine',.079,.135);
        }
        if(i===10&&bar%2)accent(532,436,.42,.018,'sine',0,.077);
        break;
      case 7: // 穿云风切与浮岛风铃
        if(i===4)accent(990,3560,.43,.086,'noise',0,.17);
        if(i===12&&bar%2===0){accent(1175,1175,.32,.022);accent(1760,1760,.276,.016,'sine',.121)}
        break;
    }
  }
  function scoreStep(score,t,step,beat,stage,boost){
    if(!levels.music)return;
    const [root,,lead,,bass,melody]=score;
    const i=step%16,bar=Math.floor(step/16)%4,boss=stage===3;
    const depth=boss||boost?3:stage;
    const base=root+(boss?[0,-2,-5,-2][bar]:bass[bar]);
    const tone=(n,length,level,w='sine',delay=0)=>{
      const f=hz(n);
      play('music',t+delay,f,f*.998,beat*length,level,w,.009);
    };
    // 骑行主旋律和低音，第二段叠切分节奏，第三段加入和声。
    if(i%4===0||depth>=1&&i===14){
      tone(base-24+(i===8?7:0),boss?2.5:3.7,boss?.09:.075,'triangle');
      if(i%8===0||depth>=2&&i%4===0)play('music',t,154,45,.145,.109);
    }
    if(i%2===0){
      const n=melody[(step/2)%16];
      if(n!==null){
        tone(root+n+(boss&&bar%2?-12:0),boss?1.75:2.63,.049,lead);
        if(depth>=2&&i%4===2)tone(root+n+7,1.91,.018);
        if(boost&&i%4===0)tone(root+n+12,1.88,.028,'sine',.037);
      }
    }
    if(depth>=1&&(i===4||i===12))play('music',t,3200,710,.14,.082,'noise');
    if(depth>=1&&i%4===2||depth>=2&&i%4===3)play('music',t,6300,3500,.053,.045,'noise');
    if(boss){
      // 首领保留本岛动机，另叠低八度反拍及战鼓，警报只压低混音，不中断节拍。
      if(i%2===1)tone(base-12+[0,7,3,7][(i>>1)%4],1.25,.036,'triangle');
      if(i===3||i===11||i===15)play('music',t,198,69,.111,.076,'triangle');
    }
  }
  function tick(){
    if(!ready()||G.state!=='race'||!levels.music&&!levels.environment)return;
    const t=audio.currentTime;
    if(musicNext>t+ahead)return;
    const map=endless&&scores[G.map]?G.map:0,score=scores[map];
    const stage=G.stage||0,boost=G.super>0,scene=map+'/'+(G.secret||'')+'/'+(stage===3);
    const beat=15/(score[1]+stage*5+(stage===3?10:0)+(boost?9:0));
    // 只向前排 100 ms。后台、低帧和暂停恢复时丢弃过期拍，避免一次补奏多个音符。
    if(!musicNext||scene!==graph.scene||t-musicNext>.12){
      if(!musicNext||scene!==graph.scene)musicIndex=0;
      graph.scene=scene;
      musicNext=Math.max(t+.009,graph.lastBeat+beat);
    }
    while(musicNext<=t+ahead){
      const at=Math.max(t+.002,musicNext);
      graph.lastBeat=at;
      landscape(map,score,at,musicIndex,beat);
      scoreStep(score,at,musicIndex,beat,stage,boost);
      musicIndex=(musicIndex+1)%256;
      musicNext=at+beat;
    }
  }

  // 试听直接走对应分组，不触发比赛警报、命中结算或音乐重排。
  function preview(key){
    if(!ready()||!levels[key]||!accept('preview',.085))return;
    const t=audio.currentTime;
    if(key==='weapon')pooled('weapon',1,...guns[2]);
    if(key==='hit')pooled('hit',2,...impacts.weak.slice(2));
    if(key==='enemy')play(key,t,571,326,.187,.083,'triangle');
    if(key==='environment')play(key,t,510,1540,.401,.131,'noise',.147);
    if(key==='music'){
      play(key,t,293.66,293.66,.28,.068,'triangle');
      play(key,t+.101,440,440,.272,.063);
    }
    if(key==='ui')cue('tap');
  }
  function settings(container){
    const box=document.createElement('div');
    box.className='audioMix57';box.setAttribute('role','group');box.setAttribute('aria-label','分组音量');
    box.style.cssText='display:grid;gap:6px;min-width:0';
    const master=document.createElement('button'),tip=document.createElement('p');
    master.type='button';master.style.cssText='min-height:36px;padding:6px 12px;justify-self:start';
    tip.className='portTip';tip.style.margin='4px 0';
    function refresh(){
      master.textContent=muted?'开启声音':'全部静音';
      tip.textContent=muted?'当前已静音。仍可调节各组音量。':'调整后松开滑杆，可试听这一组声音。';
    }
    master.onclick=()=>{toggleSound();refresh()};
    refresh();box.append(master);
    for(const [key,title] of channels){
      const row=document.createElement('label'),label=document.createElement('span');
      const input=document.createElement('input'),output=document.createElement('output');
      row.style.cssText='display:grid;grid-template-columns:3em minmax(0,1fr) 3.5em;gap:8px;align-items:center;min-height:34px';
      input.style.cssText='width:100%;min-width:0;margin:0;accent-color:#08799e;cursor:pointer;touch-action:pan-y';
      output.style.cssText='text-align:right;font-variant-numeric:tabular-nums';
      label.textContent=title;input.type='range';input.min='0';input.max='100';input.step='1';
      input.dataset.channel57=key;input.setAttribute('aria-label',title+'音量');
      input.value=String(levels[key]);
      const display=()=>{
        output.textContent=input.value+'%';
        input.setAttribute('aria-valuetext',output.textContent);
      };
      display();
      input.oninput=()=>{
        levels[key]=input.valueAsNumber;display();
        if(graph&&audio.state!=='closed')slide(graph.bus[key].gain,volume(key),.018);
      };
      input.onchange=()=>{
        try{localStorage.setItem(storageKey,JSON.stringify(levels))}catch{}
        if(muted)return;
        const resume=enable();
        if(resume)resume.then(()=>{if(input.isConnected)preview(key)});
        else preview(key);
      };
      row.append(label,input,output);box.append(row);
    }
    box.append(tip);
    container.querySelector('.audioMix57')?.remove();
    container.append(box);
    return box;
  }
  return {enable,legacyNote,cue,tick,danger,fire,impact,settings};
})();

function audioOn(){rushMixer57.enable()}
function note(start,end,dur,volume=.042,type='sine',delay=0){
  rushMixer57.legacyNote(start,end,dur,volume,type,delay);
}
function sound(name,m=1){rushMixer57.cue(name,m)}
function music(){rushMixer57.tick()}
function audioDanger57(){rushMixer57.danger()}
function fireAudio57(shot){rushMixer57.fire(shot)}
function hitAudio57(kind){rushMixer57.impact(kind)}
function settingsAudio57(container){return rushMixer57.settings(container)}
