// 群岛远征。布景仅读取比赛状态，不参与碰撞，也不消耗关卡、掉落和选卡的随机序列。
function setExpeditionScenery(){archipelago53.reset()}
function sceneryStep(dt,dz,draw){archipelago53.step(dt,dz,draw)}
// 速战在生成补给面板前调用单岛入口。任务只在面板绘制完毕、仍等待选择时执行。
function warmIsland58(index){warmIslands59([index])}
function warmIslands59(indices){
  const plans=indices.filter(i=>Number.isInteger(i)&&i>=0&&i<regions.length).map(i=>archipelago53.warm(i));
  queueWarm59('expedition',plans);
}

const archipelago53=(()=>{
  const root=group(gameCoast);
  const strips=[],draws=[],motions=[],owned=[];
  const dayWhite=0xfffbea,brass=0xec9d39,cyan=0x75ffed,ocean=0x21669a;
  const luminous=flat(0xffec9f),foam=flat(0xd5ffff);
  const css=n=>'#'+n.toString(16).padStart(6,'0');
  const frac=x=>x-Math.floor(x);
  const noise=i=>frac(sin(i*31.781+17.193)*17532.076);
  const ring=(p,c,x,y,z,r,axis='z',thin=false)=>{
    const o=torus(p,c,x,y,z,1,thin?.023:.073,axis,24,5);o.scale.setScalar(r);return o;
  };
  let active=false,style='',part=0,variant=0,rule58=0,boss=false,clock=0,scroll=0,look;
  let airDust=null,cloudGlow=null,skyGuide54=null;
  const domeMat=new T.MeshBasicMaterial({side:T.BackSide,fog:false,depthWrite:false});
  const cachedSky58=islandCache58(tex=>tex===domeMat.map,tex=>tex.dispose());
  const haze=new T.Color(),overcast=new T.Color(),skyLit=new T.Color(),skyShade=new T.Color();
  const white=new T.Color(0xffffff),stormTint=new T.Color(0x8494c2);
  const lavaGlare54=new T.Color(0xff5418),pulseGlow54=new T.Color(0x47edff);
  // 天顶、低空、地平线、近景、远水、地表类型、三段路面、栏杆和嵌条。
  const palettes={
    bay:    [0x0659bd,0x52d8ff,0xfff4d1,0x09e3d7,0x048ad6,0,[0x637489,0x586579,0xad754c],0x216886,0xffe592],
    jungle: [0x056384,0x77dcaf,0xfef1ae,0x0d9275,0x154c62,0,[0x986847,0x9b6741,0x57756a],0x544031,0xffde76],
    ice:    [0x254dc1,0x94dbff,0xffedef,0x29bbd8,0x265dba,0,[0x73b7da,0x6193c2,0x476ca7],0x376194,0xacffff],
    lava:   [0x210e42,0xc63431,0xffb03a,0xe44a12,0x591428,1,[0x403848,0x373746,0x553545],0x261e36,0xffb24f],
    sand:   [0x146eae,0xf6ba6d,0xffefa6,0xffcc75,0xd87741,2,[0xd99b5b,0xbc7342,0xb5865c],0x823e32,0xffeb9f],
    neon:   [0x0a1029,0x4a288c,0xcf60c8,0x262651,0x10172d,3,[0x393d63,0x26314a,0x252753],0x485a9d,0x67fff3],
    ghost:  [0x090f27,0x183c5b,0x5acaad,0x104657,0x11203b,0,[0x564c52,0x4f4050,0x334963],0x382d43,0x78ffce],
    sky:    [0x1540ba,0x73c4ff,0xfff4d8,0xe0f8ff,0x6399e3,4,[0x8aaad2,0x5977a3,0xd7b77a],0x9a672f,0xffffcc],
    gold:   [0x5441b4,0xffb442,0xfff793,0x31d6be,0x177f9a,0,[0xc68033],0x874324,0xfff6a5],
    dragon: [0x00122a,0x014463,0x138fa6,0x0b7286,0x031630,0,[0x27606a],0x0e3c57,0x7fffea],
    shadow: [0x090617,0x462461,0xf089bd,0x533175,0x180d36,5,[0x3c294e],0x5b4285,0xf699ff],
    time:   [0x04072b,0x20164c,0x7652b7,0x543f98,0x120b35,5,[0x292745],0x585b9c,0x78eaff]
  };
  // 变体有各自的天光、地表和实体地标。Boss 沿用第三段的地貌，移走横跨战区的建筑。
  const skies={
    bay:   [[0x1c2b59,0x426786,0x97bcca],[0x45174e,0xcf4852,0xffbf7c]],
    jungle:[[0x143958,0x217276,0x9acfaf],[0x53438a,0xfba94f,0xffed9e]],
    ice:   [[0x395293,0xf29baa,0xffe5b0],[0x080d34,0x14457b,0x60bfbe]],
    lava:  [[0x370c30,0xd1232c,0xff763a],[0x17162f,0x443352,0xaf6979]],
    sand:  [[0x9e3939,0xd37a36,0xffd98d],[0x171939,0x493162,0xe47961]],
    neon:  [[0x080f21,0x131932,0x475684],[0x16125b,0x362caf,0x58c6fd]],
    ghost: [[0x280e2d,0x602349,0xe16c75],[0x0c1e36,0x16465c,0x7aa5ae]],
    sky:   [[0x15265e,0x456597,0x9cc9ff],[0x150d40,0x45236e,0xfe9759]]
  };
  // 天色和风云分开取样。周期轮换不依赖进入岛屿的顺序，也不读取战斗种子。
  function climate58(index,cycle,leg,battle,rule,secret=''){
    if(secret)return palette(secret,0,0,battle,0,0);
    const key=regions[index].slug,chosen=themeVariant58(index),n=Math.max(0,cycle-1);
    const phase=chosen>=0?chosen:rule;
    const hour=(n*(1+index%2)+leg+Math.floor(n/3))%3;
    const cloud=Math.floor(noise(103+index*31+n*13+leg*3+phase*61)*3);
    return palette(key,leg,phase,battle,rule,cloud,hour);
  }
  function palette(style,part,variant,boss,rule,cover,hour=1){
    const [top,mid,fog,near,far,bed,paths,rail,trim]=palettes[style];
    const a={top,mid,fog,near,far,bed,path:paths[part]||paths[0],rail,trim,
      key:0xfff0d6,light:2.12,density:.0095,depth:-2.65,stars:false,rain:0,clouds:true,
      phase:variant,cover,hour,style};
    if(style==='bay'){
      a.depth=-2.21;
      if(hour===0)Object.assign(a,{top:0x5164b5,mid:0xffaa84,fog:0xffebad,near:0x39c9bb,far:0x336aad,key:0xffd0a0,light:1.95,trim:0xffd686});
      if(hour===1)Object.assign(a,{top:0x0358c2,mid:0x5fe3fb,fog:0xfff5ca,near:0x03e2cb,far:0x0877c9,key:0xffffee,light:2.27});
      if(hour===2)Object.assign(a,{top:0x341653,mid:0xdb525b,fog:0xffba74,near:0xb75b81,far:0x47396e,key:0xffab71,light:1.83,trim:0xffb977});
      if(variant===1)Object.assign(a,{top:0x1c2b59,mid:[0x666289,0x426786,0x593957][hour],fog:0xaabfce,near:0x197287,far:0x203f6c,cover:2});
      if(variant===2)Object.assign(a,{near:0xe44251,far:0x71365d,trim:0xffb977});
      // 原版 G.weather 参与转向阻尼。玩家选时段只改光照与反射，不改湿滑区间。
      a.rain=rule===1?.61:!rule&&part===2&&!boss?.72:0;
    }
    if(style==='jungle'){
      if(part===1){a.depth=-6.8;a.mid=0x55b5bd;a.fog=0xabeddd}
      if(part===2){a.mid=0xffd979;a.key=0xffcc89}
      if(rule===1)a.rain=.44;
      if(variant===1)a.near=0x157e75;
      if(variant===2){a.path=0xb18040;a.rail=0x93622d;a.trim=0xfff1a5}
    }
    if(style==='ice'){
      if(part===1)a.depth=-8;
      if(part===2){a.top=0x0b153d;a.mid=0x253882;a.fog=0x70c8ec}
      a.key=0xdcecff;a.stars=(part===2&&variant!==1)||variant===2;
    }
    if(style==='lava'){
      a.key=0xffad75;a.light=1.65;a.clouds=false;a.trim=0xffaf41;
      if(part===1){a.top=0x130e21;a.mid=0x37243e;a.fog=0x964342}
      if(variant===2){a.near=0x9d2c29;a.far=0x301326}
    }
    if(style==='sand'){
      a.key=0xffdcab;
      if(part===2){a.mid=0xff9871;a.fog=0xffd58d}
      if(variant===2){a.near=0x984568;a.far=0x352450;a.stars=true;a.key=0xebcdff}
    }
    if(style==='neon'){
      a.stars=true;a.clouds=false;a.light=1.43;a.depth=-15;a.key=0xbaa8ff;
      if(part===2){a.mid=0x213798;a.fog=0x77e7f6}
      if(variant===1)a.trim=0xffc661;
      if(variant===2)a.trim=0xff8ae1;
    }
    if(style==='ghost'){
      a.light=1.23;a.key=0x9cddff;a.stars=part!==0;a.density=part===0?.014:.011;
      if(part===1){a.mid=0x3b2d65;a.fog=0x7084ab}
      if(variant===1){a.near=0x641133;a.trim=0xff9481}
      if(variant===2)a.density=.016;
    }
    if(style==='sky'){
      a.depth=-22;a.key=0xffeed0;a.density=.008;
      if(part===1){a.top=0x162659;a.mid=0x4a66a7;a.fog=0xb7c8f1;a.rain=.34}
      if(part===2){a.mid=0x8caeff;a.fog=0xffdfaa}
      if(rule===1)a.rain=.42;
      if(variant===1){a.near=0x8bb9ec;a.far=0x314a84}
      if(variant===2){a.near=0xb679ae;a.far=0x3a367f;a.stars=true}
    }
    if(variant&&style!=='bay')[a.top,a.mid,a.fog]=skies[style][variant-1];
    if(skies[style]&&style!=='bay'){
      a.light*=[.94,1,.87][hour];
      if(hour===2&&a.key===0xfff0d6)a.key=0xffc38c;
    }else if(!skies[style]){
      a.clouds=style==='gold';a.stars=style==='time'||style==='shadow';a.depth=style==='time'?-24:-3.4;
      a.key=style==='gold'?0xffdf8e:style==='dragon'?0x67f8ff:0xc7aaff;
    }
    return a;
  }

  function skyTexture58(look){
    const size=fxQuality57()<2?512:1024;
    const key=[size,look.style,look.top,look.mid,look.fog,look.far,look.stars,look.cover].join('/');
    return cachedSky58(key,()=>texture(size,size/2,(g,w,h)=>paintDome58(g,w,h,look)));
  }
  function paintDome58(g,w,h,look){
    const grad=g.createLinearGradient(0,0,0,h);
    for(const [v,c] of [[0,look.top],[.29,look.top],[.445,look.mid],[.502,look.fog],[.65,look.far],[1,look.far]])grad.addColorStop(v,css(c));
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    if(look.stars){
      for(let j=1;j<=(w===512?270:880);j++){
        const x=noise(j*.51)*w,y=(.05+.416*noise(j*3))*h,s=j%17?.8:1.5;
        g.fillStyle=j%3?'#cbeaffb0':'#ffdca7c7';g.fillRect(x,y,s,s);
        if(j%37===0){g.fillStyle='#ecffff77';g.fillRect(x-2,y,5,.9);g.fillRect(x,y-2,.9,5)}
      }
    }
    // 地平线以上的高层卷云，与下方独立旋转的积云分离。
    for(let j=1;j<=(20+look.cover*16);j++){
      g.fillStyle=look.stars?'#c7aaff0a':'#fff9ea12';g.beginPath();
      g.ellipse(noise(j*9)*w,(.32+.157*noise(j*17))*h,(.018+.086*noise(j*2))*w,.6+noise(j*4)*2,.013,0,TAU);g.fill();
    }
    if(look.style==='ice'&&look.stars){
      // 低档也保留一层极光。高档另外绘制随风摆动的立体光幕。
      for(let j=0;j<w;j+=2){
        const a=j/w*TAU,y=(.421+.018*sin(a*6)+.014*cos(a*11))*h;
        const band=g.createLinearGradient(0,y-.084*h,0,y);
        band.addColorStop(0,'#af80ff00');band.addColorStop(.78,'#58ebb642');band.addColorStop(1,'#82fff59c');
        g.fillStyle=band;g.fillRect(j,y-.084*h,2,.084*h);
      }
    }
  }
  function skyPaint(){
    domeMat.map=skyTexture58(look);sky.material=domeMat;
    haze.setHex(look.fog);overcast.setHex(look.mid);
    skyLit.copy(white).lerp(haze,look.stars?.84:.37);
    skyShade.setHex(look.mid).lerp(haze,.46);
    cloudWhite.color.copy(skyLit);cloudSoft.color.copy(skyShade);clouds.visible=look.clouds;
    setSea53(look.bed,look.near,look.far,look.fog,look.trim);
    sun.color.setHex(look.key);
  }
  // 为候选岛只准备独立的纹理和程序。不能切换当前天空、道路、岛屿实例或任务状态。
  function* warm(index){
    // 速战候选卡出现时，上一站还在展示。只读取下一站圈数，不提前执行 prepareRush58。
    const next=G.rushCleared58,route=G.state!=='home'&&isRush58()&&rushMode58.maps[next]===index?rushMode58:null;
    const n=route?Math.ceil(route.laps[next]/8):G.state==='home'?1:G.cycle||1;
    const titan=route?.bosses?.[next],secret=titan>=8?CONFIG.bosses[titan].id:'';
    const leg=titan!==undefined&&!secret?2:0,rule=variantFor53(index,n);
    const a=climate58(index,n,leg,titan!==undefined,rule,secret);
    const dome=skyTexture58(a);
    yield;
    const m=a.style==='bay'&&!a.phase?decks[0]:islandDeck58(a.style,leg,a.path,a.rail,a.trim);
    yield;
    renderer.initTexture(dome);
    yield;
    yield* warmDeck58(m);
    // 各岛实际使用的弹型提前放回模型池。不会生成怪物、占用战斗对象或消耗航路随机数。
    const kinds=new Set();
    for(const entry of CONFIG.monsters){
      if(entry.map!==index)continue;
      const shot=monsterMoves53[entry.id]?.shot;
      if(shot)kinds.add('bolt53:'+shot);
    }
    for(const kind of kinds){yield;primeModel59(kind)}
  }

  // 用封装的基本体搭模型；只有同一几何的实例和每段中心位置会留到下一帧。
  // 远山沿地平线缓动，近景以路程为基准循环，桥梁不随彩虹路一起升高。
  function strip(d,pace=1,span=0){
    const node=group(root),parts=group(node);
    strips.push({d,pace,span,node,parts});
    return parts;
  }
  function moving(p,x,y,z,fn){
    const o=group(p.parent,x,y,z);
    motions.push({o,fn});return o;
  }
  function pack(){
    const buckets=new Map();
    for(const lane of strips){
      const p=lane.parts;
      p.updateWorldMatrix(true,true);
      p.traverse(o=>{
        if(!o.isMesh)return;
        const lit=!o.material.isMeshBasicMaterial,key=o.geometry.id*2+(lit?1:0);
        if(!buckets.has(key))buckets.set(key,{geo:o.geometry,lit,pieces:[]});
        buckets.get(key).pieces.push({o,node:lane.node});
      });
      p.removeFromParent();lane.parts=null;
    }
    for(const {geo,lit,pieces} of buckets.values()){
      const count=pieces.length;
      const model=new T.InstancedMesh(geo,lit?paint(0xffffff):flat(0xffffff),count);
      model.instanceMatrix.setUsage(T.DynamicDrawUsage);model.frustumCulled=false;
      pieces.forEach(({o},i)=>{
        model.setMatrixAt(i,o.matrixWorld);model.setColorAt(i,o.material.color);
      });
      // 同一段的地标直接跟随父节点，不重复上传所有实例矩阵。
      if(pieces[0].node===pieces[count-1].node){
        pieces[0].node.add(model);continue;
      }
      // 跨段合批保存连续片段。仅当路段进出视距时重排矩阵和颜色。
      const runs=[];
      for(let start=0;start<count;){
        const node=pieces[start].node;
        let end=start+1;
        while(end<count&&pieces[end].node===node)end++;
        runs.push({node,base:model.instanceMatrix.array.slice(start*16,end*16),
          colors:model.instanceColor.array.slice(start*3,end*3)});
        start=end;
      }
      root.add(model);draws.push({model,runs});
    }
  }
  function place(refreshDecor=true){
    const floor=hill(travel)+rainbowH(0),bendX=bend(travel),reach=decorReach59[fxQuality57()];
    updateDeck58(clock);
    seaLight58(clock,look,graphics57.sceneryQuality());
    water.position.y=look.depth-floor;
    let remap=false;
    for(const lane of strips){
      const {d,pace,span,node}=lane;
      if(!span){
        node.position.set(-pace*bendX,-pace*floor,-d);
      }else{
        const dist=frac((d+20-scroll*pace)/span)*span-20;
        if(node.visible!==(dist<reach)){node.visible=dist<reach;remap=true}
        if(node.visible)node.position.set(pace===1?bend(travel+dist)-bendX:-pace*bendX,pace===1?hill(travel+dist)-floor:-floor,-dist);
      }
    }
    for(const {model,runs} of draws){
      const a=model.instanceMatrix.array;
      let pos=0;
      for(const {node,base,colors} of runs){
        if(!node.visible)continue;
        if(remap){a.set(base,pos);model.instanceColor.array.set(colors,pos/16*3)}
        const v=node.position;
        for(let j=12;j<base.length;j+=16){
          a[pos+j]=v.x+base[j];a[pos+j+1]=v.y+base[j+1];a[pos+j+2]=v.z+base[j+2];
        }
        pos+=base.length;
      }
      model.count=pos/16;model.visible=pos>0;
      if(pos)model.instanceMatrix.needsUpdate=true;
      if(remap)model.instanceColor.needsUpdate=true;
    }
    if(refreshDecor){
      for(const {o,fn} of motions)if(o.parent.visible)fn(o,clock);
      islandMotion57.update(clock,scroll);
      drift();
    }
  }
  function release(){
    islandMotion57.reset();
    // 包含 batch 为风车、帆船和瀑布创建的子实例，以及粒子池。保留 geom 和 paint 的共享资源。
    root.traverse(o=>{if(o.isInstancedMesh)o.dispose()});
    for(const obj of owned)obj.dispose();
    for(let i=root.children.length-1;i>=0;i--)root.children[i].removeFromParent();
    strips.length=draws.length=motions.length=owned.length=0;
    airDust=cloudGlow=skyGuide54=null;
  }

  // 地标共用的实体部件。所有尺寸都按赛道宽度（约 11 m）标定。
  function column(p,x,y,z,h,r,body,cap){
    cyl(p,body,x,y+h/2,z,r,h,r*.8,8);
    for(const k of [0,1]){
      cyl(p,cap,x,y+h*k,z,r*1.41,.48,r*1.41,8);
      cyl(p,cap,x,y+h*k+(k?-.45:.45),z,r*1.09,.18,r*1.09,8);
    }
  }
  function gem(p,x,y,z,r,h,c,tip){
    cyl(p,c,x,y+h*.42,z,r*.69,h*.84,r*.69,5);
    cyl(p,tip,x,y+h*.93,z,r*.69,h*.2,0,5);
    cyl(p,tip,x,y+h*.17,z,r*.74,h*.05,r*.74,5);
  }
  function peak(p,x,y,z,w,h,c,cap){
    cyl(p,c,x,y+h*.5,z,w,h,0,7);
    cyl(p,cap,x,y+h*.852,z,w*.32,h*.306,0,7);
  }
  function temple(p,x,y,z,scale,body,edge,tile){
    const g=group(p,x,y,z);g.scale.setScalar(scale);
    for(let i=0;i<4;i++)box(g,body,0,.76+i*1.48,0,14-i*2.1,1.54,11.4-i*1.63);
    for(let i=0;i<11;i++)box(g,i%3?edge:body,0,.264+i*.52,7.46-i*.48,3.44,.55,1.18);
    box(g,edge,0,6.19,0,8.6,.6,6.83);
    box(g,body,0,8,-.73,6.4,3.54,4.13);
    box(g,tile,0,7.92,1.39,2.82,3.29,.31);
    for(const s of [-1,1])column(g,2.79*s,6.5,2.56,3.36,.44,body,edge);
    for(let i=0;i<3;i++)box(g,i===1?body:edge,0,10.12+.53*i,0,8.57-1.59*i,.56,7.11-1.29*i);
    ring(g,luminous,0,8.32,1.61,.74);gem(g,0,11.45,0,1.34,2,edge,luminous);
    return g;
  }
  function windRotor(p,x,y,z,r,c,speed){
    const g=moving(p,x,y,z,(o,t)=>{o.rotation.z=t*speed});
    cyl(g,brass,0,0,0,.39,.97,.39,8).rotation.x=PI/2;
    for(let i=0;i<4;i++){
      const b=group(g);b.rotation.z=i*PI/2;
      box(b,c,r*.093,r*.56,0,r*.19,r*.84,.1).rotation.y=.38;
      box(b,brass,0,r*.5,0,.097,r,.132);
    }
    batch(g);
    return g;
  }
  function chain(p,a,b,n,drop,c,r){
    let start=a;
    for(let j=1;j<=n;j++){
      const f=j/n;
      const end=[mix(a[0],b[0],f),mix(a[1],b[1],f)-4*drop*f*(1-f),mix(a[2],b[2],f)];
      rod(p,c,start,end,r,r,6);start=end;
    }
  }
  function coral(p,x,y,z,s,c,tip){
    const g=group(p,x,y,z);g.scale.setScalar(s);
    for(let i=-2;i<=2;i++){
      const h=1.54+.39*cos(i*4.3);
      rod(g,c,[0,0,0],[i*.44,.78+.12*i,.22*sin(i*3.7)],.13,.13,6);
      rod(g,c,[i*.44,.78+.12*i,.22*sin(i*3.7)],[i*.54,h,0],.097,.097,6);
      rock(g,tip,i*.54,h,0,.139,.21,.139);
    }
  }

  // 阳光海湾：帆伞沙滩、集装箱深水港、外海悬索栈桥。
  function bayHorizon(p){
    if(part===0){
      const x=21,y=9;
      for(const s of [-1,1])rod(p,0x077d9b,[x+s*5,-3,0],[x,y,0],.53,.53,8);
      const wheel=moving(p,x,y,0,(o,t)=>{o.rotation.z=t*.095});
      ring(wheel,flat(0xff5446),0,0,0,8);
      ring(wheel,flat(0xffea98),0,0,0,6.99,'z',true);
      for(let j=0;j<12;j++){
        const a=j*TAU/12;
        rod(wheel,dayWhite,[0,0,0],[8*cos(a),8*sin(a),0],.1,.1,6);
        rock(wheel,j%2?tomato:gold,8*cos(a),8*sin(a),0,.99,.87,.82);
      }
      batch(wheel);
    }else if(part===1){
      for(const s of [-1,1]){
        const h=group(p,s*23,-2,-3);h.rotation.y=s*.57;
        box(h,0x1f3854,0,1,0,25,3.4,8);
        box(h,tomato,0,2.34,0,25.2,.52,8.1);
        box(h,dayWhite,8,5,0,5,5.4,7);
        box(h,ocean,8,6.8,0,5.16,1.12,7.21);
        for(let j=0;j<8;j++)box(h,[tomato,gold,sea][j%3],-10+(j%4)*4,3.8+Math.floor(j/4)*2.55,0,3.83,2.5,6.31);
      }
    }else{
      for(let j=-3;j<=3;j++){
        if(!j)continue;
        const x=j*14,h=12+4*cos(j*2.37),z=-7*abs(j);
        cyl(p,dayWhite,x,h*.48-2,z,.66,h+4,.33,8);
        windRotor(p,x,h,z+.34,6.35,dayWhite,.48+.13*cos(j*4));
      }
    }
  }

  function bayRow(p,i){
    const x=-10.4-2*noise(i);
    if(part===0){
      rock(p,0xf7cf81,x,-1.86,0,4.2,2.06,5.38);
      rock(p,0x7ecd66,x-1.4,-.39,-1,2.4,1.15,2.67);
      cyl(p,0xb07344,x,1.05,1,.087,2.61,.087,8);
      cyl(p,i%2?tomato:sea,x,2.36,1,2.02,.85,0,10);
      cyl(p,dayWhite,x,2.57,1,1.1,.48,0,10);
      for(let j=0;j<2;j++)box(p,j?0xffab45:dayWhite,x+.68+j*.99,.23,2.15,.82,.12,2.7);
    }else if(part===1){
      box(p,0x46596b,14,-1.99,0,12.5,3.84,18.1);
      for(const z of [-6,0,6])cyl(p,ink,7.72,-1.3,z,.38,3.5,.38,8);
      box(p,0xf7b72a,7.89,.3,0,.23,.44,17.88);
      const buoy=group(p,-9.8,-1.88,0);
      cyl(buoy,tomato,0,.13,0,1.05,1.08,.525,8);
      cyl(buoy,dayWhite,0,1.5,0,.15,2.2,.15,8);
      rock(buoy,luminous,0,2.66,0,.25,.35,.25);
    }else if(!boss){
      for(const s of [-1,1]){
        const u=7.87*s;
        box(p,0x206485,u,2.97,0,.63,13.16,.84);
        for(const y of [7.89,8.53,9.19])box(p,y===8.53?tomato:dayWhite,u,y,0,.67,.55,.88);
      }
    }else for(const s of [-1,1]){
      rock(p,0x234560,s*15,-2,0,4,4+2*noise(i*s),3.5);
      rock(p,foam,s*15,-1.59,0,5.7,.28,4);
    }
  }

  // 雨林：分叉树根、垂藤和花丛组成前景；峡谷里的瀑布从岩壁落到下方河道。
  function tree(p,x,y,z,h){
    const g=group(p,x,y,z);g.scale.setScalar(h/9);
    cyl(g,0x654133,0,3,0,.85,8,.425,7);
    for(let j=0;j<4;j++){
      const a=j*1.571+.48;
      rod(g,0x805334,[cos(a)*1.9,0,sin(a)*2],[0,2.62,0],.32,.32,6);
      rod(g,0x734932,[0,4.31,0],[cos(a)*2,6.57,sin(a)*2],.28,.14,6);
      rock(g,[0x147154,0x41a641,0x256f47,0x428e38][j],cos(a)*2,7.14,sin(a)*2,2.51,1.75,2.47);
    }
    rock(g,0x78bb3f,0,8.67,0,3.12,1.86,3.14);
    for(let j=0;j<3;j++)cyl(g,0x43872a,1.64-j*1.27,4.74,2,.055,3.36+j*.92,.055,5);
  }
  function falls(p,x,y,z,h,w){
    const far=x*.13;
    rock(p,0x315857,x+Math.sign(x)*w,y+h*.38,z,w*1.37,h*.99,w*1.72);
    rock(p,0x619731,x,y+h-.33,z,w*1.03,1.42,w*1.5);
    for(let j=0;j<5;j++)box(p,[0x38bad2,0x6bebdd,0x44c8ed,0x62cdd9,0x9cfdff][j],x-far,y+h*.5,z+w*(j-2)*.35,w*.28,h,w*.38);
    for(let j=0;j<6;j++)rock(p,j%2?foam:0x6ed6de,x-far*1.44,y+.32,z+w*(j-3)*.44,w*.42,1.38*noise(j+1)+.51,w*.54);
    const veil=moving(p,x-far-Math.sign(x)*w*.19,y,z,(o,t)=>{o.position.y=y+h*(1-frac(t*.84+x))});
    for(let j=0;j<4;j++)box(veil,foam,0,0,(j-1.5)*.42*w,.12,.39+j*.3,.13);
    batch(veil);
  }
  function jungleHorizon(p){
    for(let j=-4;j<=4;j++){
      if(!j)continue;
      const x=j*15,h=18+noise(j)*22;
      rock(p,0x27585d,x,1,-abs(j)*2,10,h,10);
      rock(p,0x2c9860,x,.8*h,-abs(j)*2,9.73,h*.34,9.8);
    }
    if(part===1)falls(p,-19,-7,10,32,6.2);
    if(part===2){
      rock(p,0x517967,0,1,-16,24,6,15);
      temple(p,0,5,-16,2.54,0x628b71,brass,0x113b3f);
    }
  }
  function jungleRow(p,i){
    for(const s of [-1,1]){
      const x=13*s,j=2*i+(s===1?1:0),h=7+noise(j+5)*6;
      if(part===1){
        if(j%3===1)falls(p,15*s,-6.42,0,h+7.3,3.4);
        else{
          rock(p,0x315658,x,-1,0,5.53,h*.76,9.23);
          rock(p,0x39924c,x,.57*h,0,5.42,h*.24,8.95);
          tree(p,x,.76*h,0,h*.73);
        }
        cyl(p,0x845031,s*7.8,1.22,0,.24,3.31,.24,8);
        continue;
      }
      rock(p,0x428743,x,-1.72,0,6.7,2.16,12);
      if(part===2&&j%3===0){
        temple(p,s*17,0,0,.94,0x5a7f65,0xdbb061,0x243c34).rotation.y=-s*.68;
      }else if(part===2){
        for(const z of [-3,3])column(p,s*10,-.13,z,h*.63,.76,0x648677,0xbca164);
        if(i%2===1)box(p,0x789449,s*10,h*.63+.53,0,2.54,1.06,9.45);
      }else{
        tree(p,x,0,1,h);
        if(!touch)tree(p,s*19,-1,-5,h*1.6);
      }
      for(let k=0;k<4;k++){
        const z=k*2.7-3;
        rock(p,greens[(j+k)%4],s*8.77,.49,z,1.33,.73+noise(j+k),1.85);
        if(k%2)for(let b=0;b<3;b++)rock(p,b===1?0xffb924:0xfc4e37,s*(8.31+.27*b),1.44+.28*b,z,.29,.52,.28).rotation.z=s*(b-1)*.59;
      }
    }
  }

  // 极光是两侧可见的弯曲光幕。沿曲面分配光柱，最下沿保留一条明亮的绿色细带。
  function aurora(p,n,high,cold=false){
    const tex=texture(512,128,(g,w,h)=>{
      const grad=g.createLinearGradient(0,0,0,h);
      for(const [k,c] of [[0,'#8a4dff00'],[.37,'#8e81fc4f'],[.77,cold?'#37c9ff94':'#30ec939a'],[.93,'#a4ffffea'],[1,'#47e2dd00']])grad.addColorStop(k,c);
      g.fillStyle=grad;g.fillRect(0,0,w,h);
      for(let j=0;j<150;j++){
        const x=512*noise(j+2);
        g.fillStyle=j%4?'#37eadc12':'#edfbff2c';g.fillRect(x,h*.92,1+4*noise(j+17),-h*(.1+.58*noise(j+11)));
      }
    });
    tex.wrapS=T.RepeatWrapping;
    const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide,fog:false});
    owned.push(tex,mat);
    for(let j=0;j<n;j++){
      const curtain=moving(p,0,0,0,(o,t)=>{
        tex.offset.x=t*.029;o.rotation.y=.09*sin(t*.23+j);o.position.y=.91*sin(t*.63+j);
      });
      const pts=[],idx=[],uv=[];
      for(let k=0;k<=60;k++){
        const u=k/60,x=(u-.5)*145,a=u*9+j*3.1;
        const y=high+3.7*j+3.2*sin(a)+1.78*cos(a*2.2),z=7*cos(a)-12*j;
        pts.push(x,y,z,x,y+13+6*sin(a*.47),z+5*sin(a*.91));
        uv.push(u*2,0,u*2,1);
        const v=2*k;
        if(k<60)idx.push(v,v+2,v+1,v+1,v+2,v+3);
      }
      owned.push(surface(curtain,mat,pts,idx,uv).geometry);
    }
  }
  function iceHorizon(p){
    for(let j=-5;j<=5;j++){
      const x=j*13,h=(j?13:5)+noise(j)*18;
      peak(p,x,-5,-8-5*cos(j),11+5*noise(j+3),h,0x4788bc,0xd6faff);
      if(j%2)peak(p,x+5,-3,6,8,h*.68,0x458fab,dayWhite);
    }
    if(look.stars&&!reduced&&fxQuality57()>0)aurora(p,Math.min(fxQuality57(),variant===2?3:2),14,variant===2);
    if(part===0){
      const whale=moving(p,-19,0,18,(o,t)=>{
        o.position.y=-2.4+1.5*sin(t*.76);o.rotation.z=.14*cos(t*.76);
      });
      egg(whale,0x275176,0,0,0,6,2.14,2.47,12);
      for(const s of [-1,1])rock(whale,0x275176,-6.5,1,s*1.67,1,.49,2.3).rotation.x=s*.55;
      for(let j=-2;j<=2;j++)rod(whale,foam,[2,1,0],[2+j,6.45-abs(j)*.87,0],.11,.11,6);
      batch(whale);
    }
  }
  function iceRow(p,i){
    for(const s of [-1,1]){
      const h=4+noise(9*i+s)*8,x=s*(12+(i%2)*2);
      if(part===0){
        cyl(p,0x44aec6,x,-2,0,5.25,3,4.2,7);
        cyl(p,0xdaffff,x,-.46,0,4.27,.53,4.27,7);
        for(let j=0;j<3;j++)gem(p,x+s*(j-1),-.3,2*j-3,1.56,h*(.28+.19*j),0x67dedc,0xe4ffff);
      }else if(part===1){
        for(let j=-1;j<2;j++){
          const u=s*(11.74+noise(i+4*j)*1.53),y=h-.84+2.3*cos(j*5+i);
          cyl(p,0x458eb3,u,(y-9)*.5,j*5.44,4.65,y+9,3.72,6);
          cyl(p,0xb4f0fc,u,y,j*5.44,3.91,.84,3.91,6);
          for(let k=0;k<3;k++){
            const l=1.45+2.37*noise(k+2*j+i);
            cyl(p,0xa3edfa,u-s*3.63,y-l*.5,j*5.44+k-1,.38,l,0,5).rotation.x=PI;
          }
        }
      }else{
        rock(p,0x81b7df,x,-1.8,0,5.7,4.2,10.9);
        rock(p,0xe6faff,x,.17,0,5.85,2.73,10.12);
        for(let j=0;j<3;j++){
          const a=x+s*1.64*cos(j*4),y=h*(.44+.16*j),z=j*4-5;
          cyl(p,0x3c5572,a,2,z,.27,3,.27,6);
          for(let k=0;k<3;k++){
            const w=1.67-.31*k;
            cyl(p,0x236277,a,3+k*y*.24,z,w,2.8,0,7);
            cyl(p,0xe5f6ff,a,3.45+k*y*.24,z,w*.91,2.31,0,7);
          }
        }
      }
    }
  }

  // 黑曜石台地、支撑矿洞和喷发中的火山口。
  function volcano(p,x,y,z,r,h){
    cyl(p,0x3e263d,x,y+h*.5,z,r,h,r*.25,10);
    cyl(p,0x8b3029,x,y+h*.915,z,r*.41,h*.18,r*.246,10);
    ring(p,flat(0xff9c25),x,y+h,z,r*.263,'y');
    cyl(p,flat(0xffcc56),x,y+h+.08,z,r*.248,.28,r*.248,10);
    for(let j=0;j<5;j++){
      const a=.22+j*.62,b=a+.29;
      const pts=[[x+r*.26*cos(a),y+h,z+r*.26*sin(a)],
        [x+r*.61*cos(b),y+h*.55,z+r*.61*sin(b)],
        [x+r*.85*cos(a),y+h*.25,z+r*.85*sin(a)],
        [x+r*1.08*cos(b),y,z+r*1.08*sin(b)]];
      for(let k=0;k<3;k++)rod(p,flat(k%2?0xff9927:0xf54615),pts[k],pts[k+1],r*.053,r*.053,6);
    }
    for(let k=0;k<6;k++)rock(p,0x51314b,x+sin(k*3)*1.8,y+h+3+k*2,z-2,k*.62+1.5,k*.61+1.59,k*.74+1.5);
  }
  function lavaHorizon(p){
    volcano(p,part===2?5:-18,-4,-4,part===2?26:22,part===2?25:19);
    for(const s of [-1,1])volcano(p,s*41,-4,-12,18,22);
  }
  function lavaRow(p,i){
    for(const s of [-1,1]){
      const x=s*12,h=7+noise(i*5+s)*8;
      if(part===0){
        for(let j=0;j<4;j++){
          const a=x+1.55*sin(j*2),y=h*(.2+.35*noise(j+i));
          cyl(p,0x332b46,a,y*.5-3,j*3.25-4.81,2.72,y+1,2.72,6);
          cyl(p,0x53405c,a,y-2.5,j*3.25-4.81,2.73,.51,2.73,6);
          cyl(p,flat(0xef6235),a,y-2.88,j*3.25-4.81,2.74,.22,2.74,6);
        }
      }else if(part===1){
        rock(p,0x433047,x,3,0,5.47,h,10.73);
        rock(p,0x51394a,x,14,0,9.1,4.78,11);
        box(p,0x604138,s*7.44,5.4,0,.79,13,.73);
        rod(p,0x784431,[7.44*s,8,0],[s*4.13,11.72,0],.34,.34,6);
        for(const y of [1,6.87,10.91])box(p,0x352f44,7.44*s,y,0,.88,.4,.89);
        box(p,flat(0xff962e),6.98*s,5,0,.47,1.11,.52);
        if(s===1){
          box(p,0x604039,0,11.92,0,15.8,.71,.78);
          rock(p,0x483142,0,16,0,12,4.31,13.15);
        }
        if(i%2===0){
          for(let j=0;j<2;j++)box(p,0x7c7486,s*9,-.73,-3+1.52*j,1.18,.19,2);
          box(p,0x2f3140,8.76*s,.17,0,2.4,1.38,4.23);
          for(let j=0;j<4;j++)rock(p,j%2?flat(0xff9d27):0x632730,s*8.38,.92,j-1.42,.64,.49,.76);
        }
      }else{
        rock(p,0x4a293d,s*16,-2.4,0,5.17,3.81,5.2);
        const jet=moving(p,s*14,-3,0,(o,t)=>{o.scale.y=.28+.74*(.5+.5*sin(i*3+t*2.67))});
        cyl(jet,flat(0xfa4c0b),0,4.3,0,1.59,8.6,0,7);
        cyl(jet,flat(0xffb731),-.58*s,3.17,0,.94,6.34,0,7);
        for(let j=0;j<3;j++)rock(jet,flat(0xffd66b),s*cos(j*3)*1.13,8+j,0,.36,.58,.31);
        batch(jet);
      }
    }
  }

  // 沙漠：起伏的沙脊、风蚀砂岩柱、法老塔门和金字塔群。
  function obelisk(p,x,y,z,h,c,cap){
    const r=h*.105;
    cyl(p,c,x,y+h*.5,z,r,h,r*.6,4).rotation.y=.7854;
    cyl(p,cap,x,y+h+r*.5,z,r*.63,r,0,4).rotation.y=.7854;
    for(let k=0;k<4;k++)box(p,cap,x,y+h*(.19+.16*k),z,r*(1.36-.1*k),.17,r*(1.36-.1*k));
    box(p,c,x,y+.25,z,r*1.91,.75,r*1.91);
  }
  function sandHorizon(p){
    for(let j=-2;j<=2;j++){
      const x=j*26+8,h=(j===0?26:12)+noise(7+j)*10;
      const y=part===2?-2:-9;
      cyl(p,j%2?0xd38139:0xf8b358,x,y+h*.5,-12,h,h,0,4).rotation.y=.25;
      cyl(p,flat(0xffeda8),x,y+h*.939,-12,h*.15,h*.15,0,4).rotation.y=.25;
      rock(p,0xe2994e,x,-3,7,21,6+noise(j*13)*7,18);
    }
    if(part===2){
      for(const s of [-1,1])obelisk(p,s*15,-3,16,19,0xb76533,luminous);
    }else{
      // 半埋的门廊只在地平线一侧出现，留出道路中心和首领轮廓。
      const portico=group(p,part===0?-21:23,-2.4,22);
      portico.rotation.y=part===0?.39:-.35;
      const stone=0xb66a3f,edge=0xf5c079;
      for(let k=0;k<4;k++){
        const h=[6,14,14,9][k];
        column(portico,(k-1.5)*6,0,0,h,1.06,stone,edge);
      }
      box(portico,stone,0,15,0,11,1.8,3.1);
      box(portico,edge,0,16,0,11.9,.54,3.36);
      ring(portico,luminous,0,14.98,1.61,.72);
      box(portico,edge,6.69,11.97,0,6,.94,2.8).rotation.z=-.82;
    }
  }
  function sandRow(p,i){
    for(const s of [-1,1]){
      const j=i*2+(s>0?1:0),h=5+12*noise(j+1);
      if(part===0){
        const x=s*(17+h*.48);
        rock(p,i%2?0xf7b45c:0xef9848,x,-2,0,10.78,h*.66,13).rotation.z=s*.31;
        rock(p,0xffca69,s*12,-2.73,0,6.82,4.6,11.09);
        if(j%3===1){
          rock(p,0x5f935a,s*11,.5,0,3.95,1.75,4.61);
          rock(p,flat(0x56d4db),s*10,1.71,0,2.1,.74,3.6);
          for(let b=0;b<2;b++){
            const u=s*(10+b*2.42);
            rod(p,0x885d31,[u,1,3],[u+.73,5.5,3],.23,.23,6);
            for(let k=0;k<7;k++){
              const a=k*TAU/7;
              rock(p,greens[k%3],u+.73+cos(a),5.56,3+sin(a),1.94,.34,.59).rotation.y=-a;
            }
          }
        }
      }else if(part===1){
        for(let j=0;j<4;j++){
          const x=s*(12.42+cos(i+j)*.88);
          cyl(p,j%2?0xac4934:0xdd773d,x,(j+.5)*h*.25-2,0,4.63,h*.26,4.63,7);
          cyl(p,0xffbf67,x,(j+1)*h*.25-2,0,4.72,.31,4.72,7);
        }
        const a=s*8.3;
        cyl(p,0x347953,a,1.1,4,.37,5,.37,7);
        for(const b of [-1,1]){
          const y=1+.38*b;
          rod(p,0x4c9552,[a,y,4],[a+b*.78,y,4],.21,.21,7);
          cyl(p,0x4c9552,a+b*.78,y+.56,4,.21,1.11,.21,7);
          rock(p,0xf8554c,a+b*.78,y+1.24,4,.28,.32,.27);
        }
      }else{
        const x=s*11;
        if(i%3===0){
          obelisk(p,x,-2,0,15,0xd48749,0xffed72);
        }else{
          box(p,0xc2814a,x,3,0,6.35,12.22,7.1);
          box(p,0x303e51,x,8.55,0,6.74,.77,7.55);
          box(p,0xffc357,x,9.3,0,7.27,.57,7.86);
          for(let k=0;k<5;k++)box(p,k%2?brass:0x11868b,x-3.22*s,1.52+k*1.32,0,.13,.84,.84).rotation.x=k*.78;
          for(const z of [-2.12,2.12])column(p,x-3.69*s,0,z,8.37,.58,0xe4a35b,0x28747a);
        }
        if(!boss&&i%3===1&&s===1){
          box(p,0xc7833b,0,10.65,0,21.25,1.94,2.37);
          box(p,0x287a88,0,10.37,1.22,15.31,.74,.18);
          ring(p,luminous,0,10.48,1.45,1.21);
          for(const b of [-1,1])for(let k=0;k<4;k++)box(p,0xffc947,b*(2.21+k*1.02),10.32+k*.16,1.4,.93,1.16-k*.16,.27).rotation.z=-b*.34;
        }
      }
    }
  }

  // 霓虹都市：分层窗格、塔冠、穿城高架和独立旋转的超导线圈。
  function tower(p,x,z,w,h,seedIndex){
    const wall=[0x242448,0x171d38,0x402c63,0x253863][seedIndex%4];
    const signal=variant===1?0xf98d39:[0x6fffff,0xff62c4,0xffcc64,0x8ba1ff][seedIndex%4];
    const y=-17;
    box(p,wall,x,(h+y)/2,z,w,h-y,w*.83);
    box(p,0x192043,x,h+.9,z,w*.72,1.84,w*.6);
    if(seedIndex%3===0){
      cyl(p,0x263150,x,h+3,z,.17,5,.17,6);
      rock(p,flat(0xff5057),x,h+5.63,z,.18,.35,.18);
    }
    const side=Math.sign(x)||1,edge=x-side*(w*.5+.04);
    box(p,flat(signal),edge,h*.5,z-w*.32,.13,h,.13);
    if(variant!==1)box(p,flat(signal),x,h-.42,z,w+.14,.21,w*.84);
    const floors=Math.min(touch?8:10,[4,6,8,10][fxQuality57()]);
    for(let i=0;i<floors;i++){
      const y=h-(i+1)*(h+7)/(floors+1);
      if((i+seedIndex)%5===0||variant===1&&i%4)continue;
      box(p,flat(i%3?signal:0xffcc87),x,y,z+w*.418,w*(i%4?.63:.26),.29,.086);
      if(i%2===0)box(p,flat(signal),edge,y,z+.22,.094,.36,w*.51);
    }
  }
  function neonHorizon(p){
    for(let j=-7;j<=7;j++){
      if(abs(j)<2)continue;
      tower(p,j*8.4,-noise(j)*9,7+noise(j+5)*3,10+25*noise(j+3),j+7);
    }
    box(p,0x373472,7,9,-8,5,41,6);
    box(p,0x19184a,7,25,-8,3,27,4);
    cyl(p,0x463272,7,40,-8,.67,17,0,6);
    for(let j=0;j<3;j++){
      const r=6-j;
      cyl(p,0x1d2146,7,21+j*4,-8,r,2.7,r*.8,10);
      ring(p,flat(j===1?0xff62d8:cyan),7,21+j*4,-8,r,'y');
    }
    for(let j=0;j<fxQuality57()+1;j++){
      const c=moving(p,0,11+j*2.54,j*8,(o,t)=>{o.position.x=(frac(t*.138+j*.37)-.5)*97*(j%2?-1:1)});
      box(c,0x697ed5,0,0,0,3.61,.62,1.77);
      box(c,0x1b183f,0,.49,0,2.12,.53,1.52);
      box(c,flat(j%2?0x4ffde7:0xf65ed4),j%2?3:-3,-.08,0,4,.13,.59);
    }
  }
  function neonRow(p,i){
    const signal=variant===1?0xff9045:i%2?0x68fdff:0xff67c1;
    for(const s of [-1,1]){
      const j=2*i+(s===1?1:0),h=8+noise(j+8)*16;
      tower(p,s*(part===0?14:24),-1,7.69,h,j);
      if(part===0){
        // 像素招牌面朝来车方向，支架都在护栏以外。
        const g=group(p,s*9.21,4.91+j%3,3.15);
        g.rotation.y=-s*.71;
        box(g,0x182040,0,0,0,3.88,4.63,.54);
        for(const b of [-1,1]){
          box(g,flat(signal),b*1.77,0,.33,.129,4.41,.09);
          box(g,flat(signal),0,b*2.14,.33,3.65,.123,.09);
          for(const y of [-.59,.49])box(g,flat(signal),b*.47,y,.34,.33,1.53,.17).rotation.z=b*.82;
        }
        rod(p,0x28325a,[s*9.21,7.4,3.15],[s*13,7.4,3.15],.17,.17,6);
      }else if(part===1){
        const g=group(p,s*15,2.4+s*3.6,0);
        box(g,0x232541,0,-7.98,0,2.3,16,2.69);
        if(i%3===1&&s===1){
          const flyover=group(p,0,11.38,0);flyover.rotation.y=.51;
          box(flyover,0x363951,0,0,0,73,1.05,5.7);
          box(flyover,flat(0xffac38),0,.29,2.92,73,.32,.13);
          for(const b of [-1,1])box(flyover,0x212744,b*12,-12,0,2.21,24,3.21);
        }
      }else{
        const x=11.28*s;
        cyl(p,0x252341,x,0,0,2.46,32,2.46,10);
        for(let k=-1;k<3;k++)ring(p,flat(signal),x,4*k,0,2.61,'y');
        const rotor=moving(p,x,5,0,(o,t)=>{o.rotation.y=t*.8*s});
        ring(rotor,flat(i%2?cyan:0xffc262),0,0,0,3.6,'y').rotation.z=.61;
        ring(rotor,flat(0xf883ff),0,0,0,3.65,'y',true).rotation.z=-.57;
        gem(p,x,14,0,2,5,0x6574e9,flat(signal));
      }
    }
  }

  // 幽灵海域：半沉的双桅帆船、断桩、巨锚、月光下的灯塔。
  function wreck(p,x,y,z,s,angle){
    const h=group(p,x,y,z);h.scale.setScalar(s);h.rotation.y=angle;h.rotation.z=.23*cos(angle*7);
    rock(h,0x392e43,0,0,0,6.81,2.01,2.45);
    box(h,0x734555,0,1.26,0,10.2,.56,3.33);
    for(let k=0;k<6;k++)box(h,flat(0x5fffd1),k*1.55-4.11,.72,1.98,.61,.45,.17);
    for(const sign of [-1,1]){
      const x=sign*2.15;
      cyl(h,0x483440,x,5.3,0,.144,10,.144,6);
      box(h,0x372e40,x,9.28,0,4.29,.19,.23);
      chain(h,[x,9.63,0],[sign*5,1.63,0],4,1,0x1e2236,.055);
      for(let k=-2;k<=2;k++){
        const l=3.92+.77*sin(k*11);
        box(h,k%2?0x476071:0x536c79,x+k*.727,9-l*.5,.39*cos(k*.83),.75,l,.21).rotation.x=.09;
      }
      for(const a of [-1,1])box(h,flat(0x89ffdb),x+a*.34,7.5,.89,.32,.53,.13).rotation.z=-a*.56;
    }
    rod(h,0x422947,[4,1,0],[8,3.65,0],.17,.17,6);
    return h;
  }
  function ghostTower(p,x,z,h){
    rock(p,0x213047,x,-1.27,z,4.42,2.7,5.68);
    cyl(p,0x34475d,x,h*.5,z,2.32,h,1.16,8);
    for(let j=1;j<=3;j++)box(p,flat(cyan),x,h*.22*j,z+(2.33-j*.24),.43,1.26,.34);
    cyl(p,0x17233b,x,h,z,2.23,.84,2.23,8);
    cyl(p,flat(0xb0ffe6),x,h+1.35,z,1.06,2.16,1.06,8);
    cyl(p,0x433150,x,h+3.44,z,1.74,2.16,0,8);
    const mist=new T.MeshBasicMaterial({color:0x82ffdc,transparent:true,opacity:.106,depthWrite:false});
    const sweep=moving(p,x,h+1.32,z,(o,t)=>{
      o.rotation.y=t*.66+x;
      mist.color.setHex(G.lit>0?0xffedac:variant===1?0xff8387:0x82ffdc);
      mist.opacity=G.lit>0?.166:.106;
    });
    owned.push(mist);
    rod(sweep,mist,[0,0,0],[0,-2,18],.32,3.2,12);
  }
  function ghostHorizon(p){
    wreck(p,-19,-2,-4,2.24,.67);
    ghostTower(p,17,-1,18);
    for(const s of [-1,1])for(let i=0;i<4;i++)peak(p,s*(32+9*i),-4,-6,8,9+noise(i+s)*17,0x293353,0x47646d);
  }
  function ghostRow(p,i){
    for(const s of [-1,1]){
      const j=i*2+(s>0?1:0);
      if(part===0){
        for(let k=0;k<4;k++){
          const g=group(p,s*(8.34+1.1*noise(i+k)),-.5,4*k-6);
          g.rotation.z=.24*s*cos(j+k);
          cyl(g,0x48343f,0,-.62,0,.34,5.66,.34,7);
          cyl(g,0x9c7464,0,1.41,0,.37,.52,.37,7);
          if(k===1||k===3)rock(g,flat(0x9affe4),0,2.37,0,.28,.42,.26);
        }
        if(i%3===1)wreck(p,16*s,-2,0,.94,1.16);
        else for(let k=0;k<3;k++)box(p,0x594251,10*s,-.53,k*2.13,5,.47,1.78).rotation.z=-s*.19;
      }else if(part===1){
        if(j%3)wreck(p,13.9*s,-2.18,0,.9,1.23*s);
        else{
          const g=moving(p,s*10,5,0,(o,t)=>{o.rotation.z=.31*sin(t*1.4+i)});
          chain(g,[0,0,0],[s*4,5,0],5,1,0x878099,.092);
          ring(g,0x9da0c4,0,0,0,.83);
          box(g,0x79779b,0,-2.52,0,.33,3.97,.35);
          box(g,0x79779b,0,-1.46,0,3,.26,.36);
          for(const b of [-1,1])rod(g,0xaba2b8,[0,-4.39,0],[b*1.91,-3.21,0],.24,.24,6);
          batch(g);
        }
      }else if(j%5===0)ghostTower(p,15*s,0,8.83);
      else{
        const x=s*10.94;
        rock(p,0x2c3b54,x,-2,0,3.55,3.23,4.11);
        const wisp=moving(p,x,3,0,(o,t)=>{o.position.y=3+.79*sin(t*1.47+j);o.rotation.y=t});
        ring(wisp,flat(0x62eebf),0,0,0,1.24,'y',true).rotation.z=.36;
        rock(wisp,flat(0xc9fff0),0,0,0,.44,1,.49);
      }
    }
  }

  // 天空之城：空岛下方的倒锥、发光浮环和水晶在凤凰飞行阶段仍能辨认高度。
  function skyIsland(p,x,y,z,r,kind){
    const g=group(p,x,y,z);
    cyl(g,0x54668a,0,-r*.79,0,r,r*1.6,0,8).rotation.x=PI;
    cyl(g,0x9b8e91,0,-r*.22,0,r*.83,r*.41,r,8);
    cyl(g,kind===2?0xffdfa8:0x6cc485,0,0,0,r*1.03,.54,r*1.03,8);
    ring(g,flat(look.trim),0,-r*.46,0,r*.93,'y',true);
    ring(g,flat(0x86f9ff),0,-r*.98,0,r*.6,'y');
    gem(g,0,-r*1.97,0,.29*r,.91*r,flat(0x3fb9ff),foam);
    for(let j=0;j<5;j++){
      const a=j*TAU/5;
      rock(g,kind===2?0xfbe7bf:0x438371,.79*r*cos(a),.17,.79*r*sin(a),.23*r,.15*r,.23*r);
    }
    if(kind===0){
      cyl(g,dayWhite,0,r*.49,0,r*.37,r,.185*r,7);
      cyl(g,0xdb6248,0,r*1.13,0,.35*r,r*.45,0,7);
      windRotor(p,x,y+r*.85,z+r*.39,r*.71,dayWhite,.84);
    }else if(kind===1){
      gem(g,0,0,0,r*.43,r*1.28,0x4867cf,flat(0xa0feff));
      ring(g,flat(0xb4edff),0,r*.42,0,r*.66,'y',true).rotation.z=.42;
    }else{
      for(const b of [-1,1])column(g,b*r*.45,.24,0,r*1.34,r*.113,dayWhite,brass);
      box(g,0xffe2b2,0,r*1.44,0,r*1.49,.56,r*.48);
      cyl(g,0xfab443,0,r*1.66,0,r*.88,r*.39,0,4).rotation.y=.78;
      ring(g,luminous,0,r*.83,0,r*.32);
    }
  }
  function skyHorizon(p){
    for(let j=-3;j<=3;j++){
      if(!j)continue;
      const y=3+sin(j*5)*10;
      skyIsland(p,17*j,y,-abs(j)*6,5+noise(j+4)*5,part);
    }
    if(part===2){
      const high=group(p,0,12,-21);
      for(let i=0;i<3;i++)cyl(high,i===1?brass:dayWhite,0,i*.84,0,14-2*i,1,14-2*i,12);
      cyl(high,0x8885ad,0,-9,0,14,18,0,12).rotation.x=PI;
      for(let i=0;i<12;i++){
        const a=i*TAU/12;
        column(high,9*cos(a),2,9*sin(a),13,.81,dayWhite,brass);
      }
      cyl(high,dayWhite,0,15,0,11,.91,11,12);
      egg(high,0xe4b449,0,15.26,0,10,7,10,16);
      gem(high,0,21,0,1.52,6,brass,luminous);
      ring(high,luminous,0,11,-9,21,'z',true);
      ring(high,flat(0x91fffd),0,11,-9,18,'z',true);
    }
  }
  function skyRow(p,i){
    for(const s of [-1,1]){
      const j=i*2+(s===1?1:0);
      const x=s*(13.9+noise(j+16)*6.68),y=3+sin(j*4.6)*6;
      if(j%3!==2){
        skyIsland(p,x,y,0,3.94+noise(i+4)*1.76,part);
        if(part===0&&i%2===0){
          for(const b of [-1,1])box(p,b===1?0x68cfee:foam,x+1.17*b,y-5.85,2.6,.86,11.38,.29);
        }
      }else if(part===1){
        for(let k=0;k<4;k++)rock(p,k%2?0x545b92:0x414d75,x+k,12+sin(k),k*2-3,6,3.4,5.1);
        bolt(p,x,10,0,11,1.83);
      }else if(part===2){
        column(p,s*9.93,-9,0,17,.79,dayWhite,brass);
        gem(p,s*9.93,8,0,1.02,2.5,0x529cdb,luminous);
      }
      for(let k=0;k<3;k++)rock(p,part===1?0x6b7daa:0xf1f4ff,x+k*3*s,-11+2.41*sin(i+k),k*4-6,7.41,4.68,8.3);
    }
  }

  // 试飞时公路隐藏。两列标尺保留地平线和相对高度参照，随弯道移动，空战另用首领布景。
  function flightGuide54(){
    const p=skyGuide54=group(root);
    for(const side of [-1,1]){
      for(let i=0;i<4;i++){
        const d=9+i*9,x=side*5.65;
        box(p,foam,x,0,-d,.11,.1,6.72);
        for(let y=1;y<=6;y++)box(p,y%2?foam:luminous,x,y,-d,y%2?.26:.54,.08,.14);
      }
    }
    batch(p);p.visible=false;
  }

  // 隐藏航线独立搭建，不叠画来源地图。
  function treasure(p,x,y,z){
    const c=group(p,x,y,z);c.rotation.y=-Math.sign(x)*.9;
    box(c,0xac4326,0,.85,0,3.36,1.69,2.39);
    const lid=group(c,0,1.69,-1.16);lid.rotation.x=-1.16;
    box(lid,0x9c462b,0,.22,1.08,3.46,.6,2.38);
    for(let k=-1;k<=1;k++){
      box(c,brass,k*1.37,.87,0,.19,1.81,2.53);
      box(lid,brass,k*1.37,.22,1.08,.21,.69,2.48);
      rock(c,k?gold:0xffed9c,k*.86,1.79,.12,.86,.61,.94);
    }
    rock(c,luminous,0,1,1.31,.45,.54,.17);
  }
  function secretHorizon(p){
    if(style==='gold'){
      rock(p,0xe59b31,0,-2,0,20,7.44,18);
      temple(p,0,4,0,1.81,0xe69722,0xffef88,0x893121);
      ring(p,luminous,0,17,-4,17,'z',true);
    }else if(style==='dragon'){
      temple(p,-16,-4,0,1.47,0x226575,0x73a893,0x162e46).rotation.z=.23;
      for(let j=-2;j<=2;j++)rock(p,0x103452,j*21,0,-12,14,16+noise(j+1)*11,11);
      for(let i=0;i<6;i++){
        const x=14+i*3;
        box(p,flat(0x1b8791),x,21,0,.57,48,.52).rotation.z=-.35;
      }
    }else if(style==='shadow'){
      for(const s of [-1,1]){
        const g=group(p,17*s,0,0);
        for(let i=-2;i<=2;i++){
          const h=13+noise(i+3)*11;
          for(const f of [-1,1])gem(g,3.69*i,f===1?0:-h,0,2.44,h,0x423468,flat(0xd66cff));
        }
      }
      ring(p,flat(0xfa92d4),0,9,-5,14,'z',true);
    }else{
      const dial=moving(p,0,11,-3,(o,t)=>{o.rotation.z=-t*.12});
      for(const r of [13,17,19])ring(dial,r===17?luminous:foam,0,0,0,r,'z',true);
      for(let j=0;j<48;j++){
        const a=TAU*j/48;
        box(dial,j%4?0x7988dc:brass,15*sin(a),15*cos(a),0,j%4?.27:.81,j%4?1.52:3.36,.57).rotation.z=-a;
      }
      batch(dial);
      const hands=moving(p,0,11,-2,(o,t)=>{o.rotation.z=-t*.68});
      rod(hands,foam,[0,0,0],[0,12,0],.27,.27,6);rod(hands,luminous,[0,0,0],[9,-4,0],.46,.46,6);
    }
  }
  function secretRow(p,i){
    for(const s of [-1,1]){
      const x=s*11.5;
      if(style==='gold'){
        rock(p,0xffce66,x,-2,0,4.83,3.07,7.45);
        if(i%2===0)treasure(p,x,1,0);
        else for(let j=0;j<4;j++){
          const u=x+1.2*sin(j*3.89),y=.68+noise(i+j)*2;
          cyl(p,0xe79a19,u,y,j*1.69-2.6,1.13,2*y,1.13,10);
          for(let k=0;k<4;k++)ring(p,luminous,u,2*y-.28*k,j*1.69-2.6,1.1,'y',true);
        }
      }else if(style==='dragon'){
        column(p,x,-4,0,7.71+4*sin(i*4),.85,0x23526a,0x63bcac);
        for(let j=0;j<2;j++)coral(p,x,-2.68,1+j*3,1.82,j?0xe34e72:0x526bdd,foam);
      }else if(style==='shadow'){
        for(const b of [-1,1]){
          const g=group(p,x,b*5.3,0);g.rotation.y=-s*.88;g.rotation.z=b*.22;
          box(g,0x251639,0,0,0,5,8,.81);
          for(const k of [-1,1]){
            box(g,flat(0xe576fd),k*2.5,0,.47,.17,8,.14);
            box(g,flat(0x84f2ff),0,k*4,.47,5,.19,.15);
            box(g,flat(0xb36bfd),k*.82,k*.73,.46,.23,3.31,.15).rotation.z=-.43;
          }
        }
      }else{
        const g=moving(p,x,1+i%3*3,0,(o,t)=>{o.rotation.z=t*s;o.rotation.y=t*.4+i});
        ring(g,flat(0x92e7ff),0,0,0,3.2,'z',true);
        ring(g,luminous,0,0,0,2.49,'x',true);
        rock(g,0x7f49cb,0,0,0,1.64,1.64,1.64);
      }
    }
  }

  function bolt(p,x,y,z,height,wide){
    const g=moving(p,x,y,z,(o,t)=>{
      const flash=frac(t*.31+noise(x));
      o.visible=reduced||flash<.14||flash>.18&&flash<.26;
    });
    const pts=[[0,0,0],[-wide,-height*.42,0],[wide*.47,-height*.38,0],[-wide*.3,-height*.67,0],[wide,-height*.64,0],[0,-height,0]];
    for(let j=0;j<5;j++)rod(g,foam,pts[j],pts[j+1],.15,.15,6);
    batch(g);
  }
  function funnel(p,x,y,z,r,c){
    const g=moving(p,x,y,z,(o,t)=>{o.rotation.y=t*1.41});
    for(let j=0;j<9;j++){
      const h=j*r*.38,w=r*(.17+j*.108),a=j*.78;
      ring(g,c,cos(a)*w*.26,h,sin(a)*w*.33,w,'y').rotation.z=.18*cos(a);
      rock(g,c,w*cos(a),h+.41,w*sin(a),.38,.28,.41);
    }
    batch(g);
  }
  function celestial(){
    if(['neon','lava','dragon','time','shadow'].includes(style))return;
    const blood=style==='ghost'&&variant===1;
    const eclipse=variant===2&&(style==='sky'||style==='sand');
    const moon=style==='ghost'||(style==='ice'&&look.stars);
    if((style==='jungle'||style==='sky')&&variant===1)return;
    const bay=style==='bay';
    const c=blood?0xff6153:eclipse?0xffbb60:moon?0xcaf9ff:bay?[0xffcf88,0xfffddb,0xff9152][look.hour]:0xfff0ae;
    const x=bay?[-22,-9,16][look.hour]:style==='ghost'?-16:style==='jungle'?12:-13;
    const r=eclipse||blood?8.6:moon?6:5.18;
    // 日月放在远山之后。关闭雾化以免血月在浓雾中失去轮廓。
    const p=strip(112,0).parent;
    const light=new T.MeshBasicMaterial({color:c,fog:false});
    const dark=new T.MeshBasicMaterial({color:eclipse?0x1d1730:blood?0xd83646:0x86c7d2,fog:false});
    owned.push(light,dark);
    const y=bay?[10,28,8][look.hour]:style==='ice'&&variant===1?18:26;
    egg(p,light,x,y,0,r,r,.45,32);
    if(eclipse)egg(p,dark,x-.34,y+.25,.91,r*.956,r*.956,.39,32);
    if(moon)for(let j=0;j<4;j++){
      const a=1.9+j*1.79,s=r*(.06+.07*noise(j+2));
      egg(p,dark,x+.6*r*cos(a),y+.6*r*sin(a),.51,s,s,.12,8);
    }
    if(eclipse||style==='ice'&&variant===1){
      ring(p,light,x,y,.24,r*1.22,'z',true);
      for(let j=0;j<12;j++){
        const a=j*TAU/12,b=r*(j%2?1.41:1.63);
        rod(p,light,[x+cos(a)*r*1.27,y+sin(a)*r*1.27,0],[x+cos(a)*b,y+sin(a)*b,0],.15,.15,6);
      }
      batch(p);
    }
    const glow=texture(128,128,g=>{
      const grad=g.createRadialGradient(64,64,19,64,64,64);
      grad.addColorStop(0,css(c)+'b5');grad.addColorStop(.33,css(c)+'4a');grad.addColorStop(1,css(c)+'00');
      g.fillStyle=grad;g.fillRect(0,0,128,128);
    });
    cloudGlow=new T.MeshBasicMaterial({map:glow,transparent:true,fog:false,depthWrite:false});
    owned.push(glow,cloudGlow);
    mesh(p,geom('plane',()=>new T.PlaneGeometry()),cloudGlow,x,y,-.6).scale.set(6*r,6*r,1);
  }

  // 各主题的两个高周目变体。地标放在道路之外，和实际判定的攻击、门、补给分开。
  function variantHorizon(p){
    if(style==='bay'&&variant===1){
      funnel(p,-25,-3,15,6.2,0x74a1bf);
      bolt(p,13,24,7,21,4.21);
    }
    if(style==='bay'&&look.hour===1&&variant!==1){
        for(let i=0;i<3;i++){
          const k=moving(p,0,10+i*2,17,(o,t)=>{o.position.x=14+i*7+3*sin(t*.41+i);o.rotation.z=.18*cos(t*.81+i)});
          rock(k,flat([0xff7566,0xffed86,0x54f0dc][i]),0,0,0,1.72,1.15,.27);
          rod(k,dayWhite,[0,0,0],[.36,-2.86,0],.04,.04,5);
        }
    }
    if(!variant)return;
    if(variant===1){
      if(style==='jungle'){
        falls(p,24,-4,13,26,5.18);
      }else if(style==='ice'){
        for(const s of [-1,1]){
          ring(p,foam,12*s,15,4,3.34,'z',true);
          ring(p,luminous,12*s,15,4,2.76,'z',true);
        }
      }else if(style==='lava'){
        for(let j=0;j<6;j++){
          const x=(j-2.5)*9.5;
          const rockfall=moving(p,x,25,10+j*3,(o,t)=>{
            const age=frac(t*.32+j*.29);o.position.y=36-37*age;o.position.x=x+8*age;
          });
          rock(rockfall,0x662533,0,0,0,1.26,1.56,1.08);
          rod(rockfall,flat(0xff7047),[0,0,0],[-2.44,11,0],1.08,0,7);
        }
      }else if(style==='sand'){
        for(const s of [-1,1])funnel(p,s*22,-2,16*s,7.1,0xd69747);
      }else if(style==='neon'){
        for(const s of [-1,1]){
          const g=moving(p,s*19,5,17,(o,t)=>{o.rotation.z=s*(.31+.28*sin(t*.93))});
          const beam=new T.MeshBasicMaterial({color:0xffdf8c,transparent:true,depthWrite:false,opacity:.19});
          owned.push(beam);rod(g,beam,[0,0,0],[0,39,-11],.34,4.72,8);
        }
      }else if(style==='ghost'){
        for(let j=0;j<3;j++)wreck(p,20-j*17,-1,16-j*3,.93,.36-j*.63);
      }else if(style==='sky'){
        funnel(p,25,-8,12,9.1,0x79a6dd);bolt(p,-16,27,15,21,3.4);
      }
    }else{
      if(style==='bay'){
        for(let j=-3;j<=3;j++)if(j)coral(p,j*9,-3,16,5.2,0x94294f,flat(0xff9291));
      }else if(style==='jungle'){
        temple(p,-17,0,18,1.39,0xcf862c,0xffeba0,0x2f483e).rotation.y=.67;
      }else if(style==='ice'){
        bolt(p,-18,24,27,15,3.12);bolt(p,14,19,31,12,3.56);
      }else if(style==='lava'){
        for(let j=-4;j<=4;j++)if(j)gem(p,10*j,-5,14,5.7,13+noise(j)*17,0x191931,0xa06793);
      }else if(style==='sand'){
        for(const s of [-1,1])obelisk(p,s*11,-3,8,24,0x34264a,flat(0xffb45f));
      }else if(style==='neon'){
        for(let j=0;j<4;j++)ring(p,flat(j%2?0x75ebff:0xe681ff),0,14,-j*7,17+j*2,'z',true);
      }else if(style==='ghost'){
        for(const s of [-1,1])ghostTower(p,25*s,21,10.46);
      }else if(style==='sky'){
        for(let j=0;j<3;j++)ring(p,luminous,0,17-j*5,8,29-j*3,'y',true).rotation.x+=.16;
      }
    }
  }
  function variantRow(p,i){
    if(!variant)return;
    const s=i%2?1:-1,x=s*9.22;
    if(style==='bay'){
      if(variant===1){
        for(let j=0;j<4;j++)rock(p,j%2?foam:0x54a1bc,-13-j,-1.4+j*.68,3*sin(j*2),1.5,.95,4.3);
      }else coral(p,-9.31,-2.1,6,2.37,0xe0325f,flat(0xff9679));
    }else if(style==='jungle'){
      if(variant===1){
        for(let j=-1;j<=1;j++){
          const a=x+s*j*.81;
          chain(p,[a,10,5],[a,9,11],7,5.5+j*.89,0x1f664b,.107);
          rock(p,0x85bd47,a,4.25-j*.91,8,.52,.64,.29);
        }
      }else{
        column(p,x,-2,5,7,.77,0xb37528,0xffda6a);
        ring(p,luminous,x,6.5,5,1.41);rock(p,flat(cyan),x,6.5,5,.64,1.19,.61);
      }
    }else if(style==='ice'){
      if(variant===1)gem(p,s*10,-2,5,1.54,6.21,0x94d5ef,0xffefb2);
      else for(let j=0;j<3;j++)gem(p,x+.23*j,-1,5-j,1.26,4+j,0x5954bb,flat(j%2?cyan:0xa995ff));
    }else if(style==='lava'){
      if(variant===1){
        for(let k=0;k<3;k++)rod(p,flat(0xff6027),[x,5+k,4+k],[x+s*(3+k),18+k,4+k],.16,0,6);
      }else gem(p,x,-3,4,1.85,8+noise(i)*4,0x201832,0x7d519a);
    }else if(style==='sand'){
      if(variant===1)rock(p,0xd88745,13*s,-1,3,5.66,4.34,7.12);
      else ring(p,luminous,x,4,5,2.09,'z',true).rotation.y=-s*.84;
    }else if(style==='neon'){
      if(variant===1){
        box(p,ink,x,-1,6,.29,13,.29);
        for(let j=0;j<3;j++)box(p,flat(0xff9534),x,3+j*.59,6,.94,.29,.94);
      }else{
        const t=group(p,x,4.5,5);t.rotation.y=-s*.64;
        for(let j=0;j<3;j++)ring(t,flat(j%2?0x77edff:0xfa7cff),0,j*2.1,0,1.44,'y');
        rod(t,flat(0x65e8fe),[0,-6,0],[0,8,0],.14,.14,6);
      }
    }else if(style==='ghost'){
      if(variant===1){
        const mast=cyl(p,0x362d44,x,2,5,.17,10,.17,6);
        mast.rotation.z=-s*.16;
        box(p,0xb32e46,x,5.36,5,1.94,2.89,.19);
        ring(p,flat(0xff866a),x,5.58,5.16,.66);
      }else{
        for(const b of [-1,1]){
          cyl(p,0x233549,b*8.28,.48,5,.32,4.71,.32,6);
          rock(p,flat(cyan),b*8.28,3.19,5,.42,.68,.42);
        }
      }
    }else if(style==='sky'){
      if(variant===1){
        for(let j=0;j<3;j++)ring(p,flat(0x9ceaff),x+s*4,2+j*2.2,4,2+j*.42,'y',true).rotation.z=.046*j;
      }else obelisk(p,x,-5,6,14,0x584572,flat(0xffbf62));
    }
  }

  // 近景风雪、火星、尘砂、气泡与飞行气流共用一个实例池。保留准星附近的清晰视野。
  const grainBudget57=[0,26,64,112],rowBudget57=[5,6,8,9],particleLimit59=[24,72,136,224];
  let decorTime59=0,decorLevel59=-1;
  const grainSeeds57=Array.from({length:grainBudget57[3]},(_,i)=>[noise(9+i*7),noise(4+i*11),noise(18+i*23),noise(i+34)]);
  function makeDust(){
    const colors={bay:variant===2?0xffaf91:0xd9fbff,jungle:variant===2?0xffde53:variant===1?0xb7f3ea:0xb0fe73,ice:0xe9fbff,
      lava:variant===2?0xac96be:0xffaf27,sand:0xffda98,neon:look.trim,ghost:0x79ffe2,sky:0xe6ffff,
      gold:0xffea79,dragon:0x71dbff,shadow:0xff99ec,time:0xb5cfff};
    const n=grainBudget57[3];
    const m=new T.InstancedMesh(geom('box',()=>new T.BoxGeometry(1,1,1)),flat(colors[style]),n);
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;
    root.add(m);airDust={m,points:grainSeeds57};
  }
  function drift(){
    const q=graphics57.sceneryQuality();
    // 水花和炮线享有优先权。环境粒子只用剩余额度，战斗信息不参与裁剪。
    const limit=reduced?0:Math.min(grainBudget57[q],Math.max(0,particleLimit59[q]-particles.length-rays.length));
    if(!limit){if(airDust)airDust.m.visible=false;return}
    if(!airDust)makeDust();
    const {m,points}=airDust;
    m.visible=true;
    const wind=clamp(G.stormPulse||0,0,1);
    const snowing=style==='ice',sandstorm=style==='sand',spark=style==='lava';
    const flight=!!G.flying,trail=flight||style==='time'||style==='neon';
    const ash=spark&&variant===2;
    const shower=variant===1&&(style==='bay'||style==='jungle'||style==='sky')&&Math.max(wind,look.rain)<.47;
    const rise=(spark&&!ash)||style==='ghost'||style==='dragon'||style==='gold'||style==='sky';
    const dense=flight||snowing||spark||shower||(sandstorm&&variant===1);
    const density=dense?1:(style==='bay'&&!variant ? .11 : .45);
    m.count=Math.floor(limit*Math.min(1,density+wind*.72));
    const aMatrix=m.instanceMatrix.array;
    for(let i=0;i<m.count;i++){
      const [u,v,w,a]=points[i],side=i%2?1:-1;
      const d=frac(w-scroll*(trail?.023:.014))*63-6;
      const y=frac(v+clock*(shower?-.84:rise?.164:-.119)*(.44+a))*(flight?19:15)-2;
      const x=side*(6.6+u*16)+sin(clock*(1+wind)+a*19)*(1.5+wind*2.6);
      const r=.034+a*(snowing?.078:.089);
      let angle=trail?0:clock+TAU*a,sx=r,sy=r*(spark?2.6:1.21),sz=r;
      if(shower){angle=.17;sx=sz=.019;sy=.32+a*.39}
      else if(ash){sx=r*1.36;sy=r*.5}
      else if(trail){sx=r*.53;sy=r*.49;sz=.47+a*(flight?2.7:1.53)}
      else if(sandstorm){angle=-.22;sx=.36+a*.31;sy=r*.46}
      // 粒子只有 Z 轴旋转，直接改写实例池中非零的矩阵项。
      const k=i*16,c=cos(angle),s=sin(angle);
      aMatrix[k]=c*sx;aMatrix[k+1]=s*sx;aMatrix[k+4]=-s*sy;aMatrix[k+5]=c*sy;
      aMatrix[k+10]=sz;aMatrix[k+12]=x;aMatrix[k+13]=y;aMatrix[k+14]=-d;aMatrix[k+15]=1;
    }
    m.instanceMatrix.needsUpdate=true;
  }

  const scenes={
    bay:[bayHorizon,bayRow],jungle:[jungleHorizon,jungleRow],ice:[iceHorizon,iceRow],
    lava:[lavaHorizon,lavaRow],sand:[sandHorizon,sandRow],neon:[neonHorizon,neonRow],
    ghost:[ghostHorizon,ghostRow],sky:[skyHorizon,skyRow]
  };
  function backdrop(bay){
    bayBackdrop.visible=bay;islands.visible=bay;
    for(const gull of gulls)gull.visible=bay;
  }
  function reset(){
    cancelWarm59();
    release();
    trimProjectiles59();
    active=endless&&G.state!=='home';
    root.visible=active;clock=scroll=decorTime59=0;decorLevel59=-1;
    racingRoad.visible=!(active&&G.flying);
    if(!active){
      style='';look=null;backdrop(true);
      trackFinish53();setSea53();
      water.position.y=-.75;islands.position.y=0;
      sky.material=originalSky;domeMat.map=null;cachedSky58.trim(1);clouds.visible=true;
      cloudWhite.color.setHex(0xfffefa);cloudSoft.color.setHex(0xddf6ff);
      sun.color.setHex(0xfff0d6);sun.intensity=2.18;
      scene.fog.color.copy(sunColor);scene.fog.density=.0092;
      return;
    }
    style=G.secret||region53().slug;rule58=G.secret?0:G.variant;
    part=G.secret?0:Math.min(G.stage,2);boss=G.stage===3;
    // 直接入岛或快速确认时，复用已完成的部分，余下贴图由正常绘制按需上传。
    look=climate58(G.map,G.cycle||1,part,boss,rule58,G.secret);variant=look.phase;
    backdrop(style==='bay');skyPaint();
    // 晴天海湾仍用原来的柏油、码头和木桥，不改变冒险和快速挑战。
    trackFinish53(style==='bay'&&!variant?'':style,part,look.path,look.rail,look.trim);
    const [horizon,row]=G.secret?[secretHorizon,secretRow]:scenes[style];
    const far=strip(74,.24);
    horizon(far);variantHorizon(far);celestial();
    const n=rowBudget57[fxQuality57()];
    for(let i=0;i<n;i++){
      const p=strip(6+i*18,1,n*18);
      row(p,i);variantRow(p,i);
    }
    islandMotion57.reset(style,far.parent.position,part,variant,boss,look.cover);
    pack();place();
    if(style==='sky'&&part===1&&!boss)flightGuide54();
    G.weather=look.rain;
    applyWeather(0);
  }
  function sync(){
    if(!endless||G.state==='home')return;
    if(!active||style!==(G.secret||region53().slug)||rule58!==(G.secret?0:G.variant)||
       part!==(G.secret?0:Math.min(G.stage,2))||boss!==(G.stage===3))reset();
  }
  function applyWeather(dt){
    const fog=clamp(G.fogPulse||0,0,1),stormLevel=clamp(G.stormPulse||0,0,1);
    const lit=style==='ghost'&&G.lit>0;
    const wet=style==='bay'||style==='jungle'||style==='sky';
    const strength=Math.max(look.rain,stormLevel);
    G.weather=approach(G.weather||0,wet?strength:0,3.1,dt);
    // 非降雨地图使用各自的风沙、灰烬和冰雪，不让全屏雨线盖住操作提示。
    const pulse=reduced?0:Math.pow(Math.max(0,cos(clock*1.49+2.1)),44)*strength;
    const shade=lit?.4:0;
    scene.fog.color.copy(haze).lerp(overcast,.29*stormLevel).lerp(white,.13*fog+.12*shade);
    const cloud=look.cover*.055*(1+.18*sin(clock*.34));
    scene.fog.density=lit?.008:Math.min(.023,look.density+.009*fog+.0047*strength+.009*cloud);
    domeMat.color.copy(white).lerp(stormTint,.47*stormLevel+cloud).lerp(haze,.17*fog);
    if(!boss&&!G.secret){
      const storm=routeHazards53.storm();
      if(storm)scene.fog.color.lerp(stormTint,storm*.17);
      if(style==='lava'){
        const heat=clamp((routeHazards53.heat()-75)/25,0,1);
        domeMat.color.lerp(lavaGlare54,.29*heat);
        scene.fog.color.lerp(lavaGlare54,.44*heat);
      }else if(style==='neon'&&!reduced){
        const spark=routeHazards53.emp();
        domeMat.color.lerp(pulseGlow54,.64*spark);
        scene.fog.color.lerp(pulseGlow54,spark);
      }
    }
    cloudWhite.color.copy(skyLit).lerp(stormTint,.57*strength);
    cloudSoft.color.copy(skyShade).lerp(overcast,.53*strength);
    if(cloudGlow)cloudGlow.opacity=1-.67*fog-.27*stormLevel;
    sun.intensity=Math.max(.93,look.light-.68*strength+.56*pulse+shade);
  }
  function weather(dt){
    sync();if(active)applyWeather(dt);
  }
  function step(dt,dz,draw){
    if(!endless||G.state==='home')return;
    sync();
    // 练习和凤凰战共享飞行开关，撤去整条道路及车影。
    racingRoad.visible=!G.flying;
    groundShadow.visible=G.chase&&!G.flying;
    if(skyGuide54){
      skyGuide54.visible=!!G.flying;
      if(G.flying&&draw){
        skyGuide54.position.set(deltaX(9),levelY(9),0);
        skyGuide54.rotation.y=yawAt(9);
      }
    }
    scroll+=dz;
    if(!reduced)clock+=dt;
    decorTime59+=dt;
    if(draw){
      // 风沙等装饰在低档最多约 30 Hz，赛道、落点和攻击预警仍逐帧更新。
      const level=reduced?-1:graphics57.sceneryQuality();
      const refresh=level!==decorLevel59||level>=2||decorTime59>=1/30-.0005;
      if(refresh){decorTime59=0;decorLevel59=level}
      place(refresh);
    }
  }
  // 路段中每隔 18 m 放一对主塔。赛道切片据此悬挂缆索，弯道两端都落在塔顶。
  function spanAt(d){return frac((d+scroll-6)/18)}
  return {reset,step,weather,spanAt,warm};
})();
