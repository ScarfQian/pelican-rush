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

function paintGarage(look){
  const shop=CONFIG.bay.shop;
  const {hero=0,skin=0,bike:frame=0,gun:weapon=0}=look;
  const rider=shop.hero[hero],suit=skin?shop.skin[skin]:rider;
  const cycle=shop.bike[frame],cannon=shop.gun[weapon];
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
  bike.rotation.y=groundShadow.rotation.y=angle;
  bike.visible=groundShadow.visible=!first;
  if(first)centerGarageCockpit();
  const tall=garageHero===1||garageHero===2||garageHero===6||garageHero===7;
  garageCamera(first,tall);
}

function garageRestore(){
  bike.position.set(0,0,0);bike.rotation.set(0,0,0);
  groundShadow.position.set(0,0,0);groundShadow.rotation.y=0;
  bike.visible=groundShadow.visible=G.state==='home'||G.chase;
  restoreGarageCamera();
}
