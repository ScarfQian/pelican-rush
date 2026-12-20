// 此时两个视角的水炮及升级组件都已装好。只替换炮身内的引用，保留技能光环的动态材质。
for(const root of [gun,fpGun]){
  root.traverse(o=>{
    if(o.material===aqua)o.material=cannonPaint.shell;
    else if(o.material===paint(0xff9231))o.material=cannonPaint.nozzle;
    else if(o.material===slick(0x16d9df))o.material=cannonPaint.tank;
  });
}
const garageKits=[[]];
const garageColors=[riderPaint,cyclePaint,cannonPaint].flatMap(set=>
  Object.values(set).map(m=>[m,m.color.clone()]));
let garageHero=0;

// 这段和 paintGarage 一起用于官网领奖台，只依赖骑手模型、色板和几何封装。
// 背章、翼章和近景腕章共用同一份几何和材质。
const garageInsignia=new Map();
let garageSuit=0;
function garageMakeInsignia(id,suit){
  const pieces=[],pin=new T.Group();
  const rim=metal(0xffc456),base=slick(suit.color),thread=slick(suit.trim),light=flat(0xe5ffff);
  const line=(c,x,y,u,v,r=.075,t=r)=>rod(pin,c,[x,y,.12],[u,v,.12],r,t,8);
  const gem=(c,x,y,w,h)=>egg(pin,c,x,y,.16,w,h,.085,12);
  cyl(pin,ink,0,0,0,1,.2,.94,28).rotation.x=PI/2;
  cyl(pin,base,0,0,.095,.92,.045,.92,28).rotation.x=PI/2;
  torus(pin,rim,0,0,.11,.91,.068,'z',28,6);
  if(id===10){
    torus(pin,thread,0,0,.137,.566,.102,'z',24,6);
    for(let j=0;j<6;j++)gem(rim,.728*sin(j*PI/3),.728*cos(j*PI/3),.064,.064);
    gem(light,0,0,.34,.34);
  }else if(id===11){
    line(rim,-.24,-.62,.13,.45,.067);
    for(const s of [-1,1])gem(s===1?thread:0xccff68,s*.275,s*.16,.22,.49).rotation.z=-s*.77;
  }else if(id===12){
    for(let i=0;i<6;i++){
      const a=i*PI/3,x=sin(a),y=cos(a);
      line(thread,0,0,.77*x,.77*y);
      for(const side of [-1,1])line(thread,.36*x,.36*y,.55*x+side*.19*y,.55*y-side*.19*x,.058);
    }
    gem(light,0,0,.145,.145);
  }else if(id===13){
    gem(thread,0,-.225,.555,.425);
    for(const s of [-1,0,1])line(thread,.355*s,-.225,.594*s+.07,.734-.383*abs(s),.245,.018);
    gem(rim,0,-.239,.24,.339);
  }else if(id===14){
    for(const s of [-1,1])for(const t of [-1,1])line(thread,.758*s,0,0,.488*t,.083);
    gem(thread,0,0,.308,.342);gem(light,-.065,.053,.098,.127);
  }else if(id===15){
    for(let j=-1;j<=1;j++){
      line(thread,-.464,j*.351,.464,j*.351,.076);
      gem(flat(0x42faff),j===0?-.464:.464,j*.351,.142,.14);
    }
  }else if(id===16){
    const anchor=mesh(pin,riderEmblem(6),thread,0,-.08,.132);
    anchor.scale.set(.736,.62,.6);
    torus(pin,thread,0,.541,.181,.17,.068,'z',16,6);
  }else if(id===17){
    for(const s of [-1,1])for(let j=0;j<3;j++){
      line(light,s*.097,-.146*j-.123,s*(.666-.086*j),.345-.258*j,.118,.027);
    }
    gem(thread,0,.285,.26,.26);
  }else{
    for(let i=0;i<8;i++)line(rim,0,0,.815*sin(i*PI/4),.815*cos(i*PI/4),.218,.016);
    gem(thread,0,0,.31,.373);gem(light,-.071,.132,.078,.11);
  }
  pin.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
  // 每件徽章只合批一次，切换骑手时不替换头饰、腕章或水炮。
  batch(pin);
  // 背章贴在尾羽下方，翼章转向外侧，避免被身体和翼根的羽毛覆盖。
  pin.position.set(0,1.711,1.154);pin.rotation.x=.23;pin.scale.setScalar(.189);
  body.add(pin);pieces.push(pin);
  for(const {s,flipper} of flippers){
    const small=pin.clone();
    small.position.set(s*.201,-.038,-.024);small.rotation.set(0,s*1.32,0);
    small.scale.setScalar(.138);flipper.add(small);pieces.push(small);
  }
  // 骑手的两处腕饰挂点排在最前。仅游戏会在其后追加近景挂点，领奖台不需要近景。
  const left=riderWrists.slice(flippers.length).find(w=>w.position.x<0);
  if(left){
    const clasp=pin.clone();
    clasp.position.set(.118,.056,-.018);clasp.rotation.set(-1.45,1.1,0);
    clasp.scale.setScalar(.064);left.add(clasp);pieces.push(clasp);
  }
  return pieces;
}
function garageDressSkin(id,suit){
  if(garageSuit===id)return;
  for(const part of garageInsignia.get(garageSuit)||[])part.visible=false;
  if(suit.unlock){
    if(!garageInsignia.has(id))garageInsignia.set(id,garageMakeInsignia(id,suit));
    for(const part of garageInsignia.get(id))part.visible=true;
  }
  garageSuit=id;
}

function paintGarage(look){
  const shop=CONFIG.bay.shop;
  const {hero=0,skin=0,bike:frame=0,gun:weapon=0}=look;
  const rider=shop.hero[hero],suit=skin?shop.skin[skin]:rider;
  const cycle=shop.bike[frame],cannon=shop.gun[weapon];
  garageDressSkin(skin,suit);
  // 从原版颜色出发，避免连续试穿时混入上一件的颜色。
  for(const [m,color] of garageColors)m.color.copy(color);
  if(hero!==garageHero){
    for(const part of garageKits[garageHero])part.visible=false;
    if(!garageKits[hero])garageKits[hero]=makeRiderKit(hero);
    for(const part of garageKits[hero])part.visible=true;
    garageHero=hero;
    helmet.visible=hero!==5&&hero!==6;
    body.scale.set(hero===4?1.22:1,1,hero===4?1.09:1);
  }

  // 腕章、头饰保留角色配色。皮肤覆盖羽毛、盔壳和围巾，0 号按角色原色绘制。
  const r=riderPaint;
  r.band.color.set(rider.color);r.badge.color.set(rider.trim);
  r.shell.color.set(suit.color);r.scarf.color.set(suit.trim);
  if(hero||skin){
    r.visor.color.copy(r.shell.color).multiplyScalar(.78);
    r.edge.color.set(suit.trim);
    const tint=skin ? .89 : (hero===5||hero===6 ? .96 : .74);
    r.down.color.lerp(r.shell.color,tint);
    r.shade.color.copy(r.down.color).multiplyScalar(.79);
    r.tip.color.lerp(r.shell.color,.48);
    r.fold.color.copy(r.scarf.color).multiplyScalar(.64);
    if(suit.unlock){
      r.tip.color.set(suit.trim);
      r.shade.color.copy(r.down.color).lerp(r.fold.color,.29);
    }
  }
  ribbons.forEach((o,i)=>{
    const map=o.material.map;
    const stripe=hero||skin?r.shell.color.getStyle():'#ffcf47';
    ribbonPattern(map.image.getContext('2d'),(i?r.fold:r.scarf).color.getStyle(),stripe);
    map.needsUpdate=true;
  });
  cyclePaint.frame.color.set(cycle.color);
  cyclePaint.rim.color.set(cycle.trim);
  if(frame){
    cyclePaint.fork.color.set(cycle.trim);
    cyclePaint.bar.color.set(cycle.color);
    cyclePaint.cap.color.set(cycle.trim);
    cyclePaint.saddle.color.set(cycle.color).multiplyScalar(.58);
  }
  cannonPaint.shell.color.set(cannon.color);
  cannonPaint.nozzle.color.set(cannon.trim);
  if(weapon){
    cannonPaint.ring.color.set(cannon.trim);
    cannonPaint.tank.color.set(cannon.color).lerp(cannonPaint.ring.color,.32);
    cannonPaint.light.color.set(cannon.trim).lerp(paint(snow).color,.37);
  }
}

// 交互层已累计相对首页的弧度增量，同一角度可重复用于换装、逐帧预览和窗口缩放。
function garagePreview(first,angle=0){
  if(G.state!=='home')return;
  if(garageExhibit){
    bike.visible=groundShadow.visible=false;
    const {pivot,model,monsterId}=garageExhibit;
    pivot.rotation.y=Math.atan2(view.position.x,view.position.z)-.39+angle;
    // 使用展品自己的关节动画。沙虫保持出土，幽魂始终显形。
    if(monsterId&&!reduced)model.userData.pose53?.(homeT,0,monsterId==='sandLarva'?1:0,false);
    garageCamera(false,false);
    return;
  }
  bike.rotation.y=groundShadow.rotation.y=angle;
  bike.visible=groundShadow.visible=!first;
  if(first)centerGarageCockpit();
  const tall=visualForm54()>=4||garageHero===1||garageHero===2||garageHero===6||garageHero===7;
  garageCamera(first,tall);
}

function garageRestore(){
  garageClearExhibit();
  bike.position.set(0,0,0);bike.rotation.set(0,0,0);
  groundShadow.position.set(0,0,0);groundShadow.rotation.y=0;
  bike.visible=groundShadow.visible=G.state==='home'||G.chase;
  restoreGarageCamera();
}

// 图鉴借用展厅相机和主场景。每次仅挂一件独立展品，战斗对象不会移入展厅。
let garageExhibit=null;
function garageClearExhibit(){
  if(!garageExhibit)return;
  const {root,model}=garageExhibit;
  garageExhibit=null;
  root.removeFromParent();
  // 只回收本次造型的独立资源，保留场景封装缓存和共享阴影贴图。
  const shared=new Set([...shapes.values(),...materials.values(),...shadeM.values(),...garageColors.map(([m])=>m)]);
  const dispose=new Set();
  model.traverse(o=>{
    if(o.isInstancedMesh)dispose.add(o);
    if(o.geometry&&!shared.has(o.geometry))dispose.add(o.geometry);
    if(o.material)for(const mat of [].concat(o.material))if(!shared.has(mat))dispose.add(mat);
  });
  for(const item of dispose)item.dispose();
}
function garageShowExhibit(entry){
  if(!entry){garageClearExhibit();return}
  const key=entry.kind+':'+entry.id;
  if(garageExhibit?.key===key)return;
  garageClearExhibit();
  const model=entry.kind==='boss'?bossModel(entry.id):monsterModel(entry.id);
  // 展台自带接触阴影，去掉赛道上的阴影面片，避免小型怪物按阴影宽度缩放。
  const roadShadows=[];
  model.traverse(o=>{if(o.material?.map===shadeTex)roadShadows.push(o)});
  for(const o of roadShadows)o.removeFromParent();
  const root=new T.Group(),pivot=group(root,0,1.9,0);
  // 先在独立空间测量。旋转轴穿过外包盒中心，大翼展的首领转到侧面仍在画幅内。
  const bounds=new T.Box3().setFromObject(model),center=bounds.getCenter(new V()),size=bounds.getSize(new V());
  const span=Math.max(.01,Math.hypot(size.x,size.z),size.y);
  const scale=3.25/span;
  model.position.sub(center);pivot.add(model);pivot.scale.setScalar(scale);
  const stand=group(root,0,Math.max(.1,1.9-.5*size.y*scale-.22),0);
  const accent=entry.kind==='boss'?0xffce4d:entry.elite?0xff9344:0x4bffea;
  cyl(stand,ink,0,0,0,1.45,.135,1.54,48);
  cyl(stand,0x215071,0,.079,0,1.45,.025,1.45,48);
  torus(stand,flat(accent),0,.091,0,1.468,.028,'y',48);
  torus(stand,0x4992a5,0,.099,0,1.123,.012,'y',48);
  for(let i=0;i<12;i++){
    const a=i*PI/6;
    box(stand,i%3?0x7dbdc8:flat(accent),1.31*sin(a),.1,1.31*cos(a),.045,.012,i%3?.087:.165).rotation.y=a;
  }
  shadow(stand,0,0,2.45,2.45,.46,.107);
  garageExhibit={key,root,pivot,model,monsterId:entry.kind==='monster'?entry.id:null};
  scene.add(root);
}
