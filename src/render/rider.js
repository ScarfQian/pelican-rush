// 自行车以负 Z 轴为前方，轮胎半径 0.55 米。
const bike=group(scene), chassis=group(bike), wheelsets=[], cranks=[], legs=[];
const axleZ=.055, axleY=.515, crankLen=.222;
const red=slick(0xff3e29), aqua=slick(0x00a6ae);
// paint() 的缓存也供赛道、敌人使用。换装只改这几组副本，两个视角共用。
const cyclePaint={
  frame:red.clone(),fork:slick(0xe72120).clone(),rim:paint(0xfff3dc).clone(),
  bar:alloy.clone(),cap:paint(gold).clone(),saddle:paint(0xa1472b).clone()
};
const cannonPaint={
  shell:aqua.clone(),tank:slick(0x24d7f5).clone(),nozzle:slick(0xff8820).clone(),
  ring:paint(0x57c5dc).clone(),light:flat(0x7bfffa).clone()
};
const riderPaint={
  down:paint(snow).clone(),shade:paint(pearl).clone(),tip:paint(0x233347).clone(),
  shell:slick(0x008aa8).clone(),visor:aqua.clone(),edge:paint(0x24e2d7).clone(),
  scarf:paint(0xf6282f).clone(),fold:paint(0xcd1d31).clone(),
  badge:slick(gold).clone(),band:slick(ink).clone()
};
const groundShadow=group(scene);
shadow(groundShadow,0,0,1.25,3.85,.46);
for(const z of [-.98,.98]){
  shadow(groundShadow,0,z,.42,1.05,.72);
  const wh=group(bike,0,.551,z);
  wheelsets.push(wh);
  torus(wh,tyre,0,0,0,.484,.066,'x',64,14);
  torus(wh,0x32475a,0,0,0,.453,.038,'x',64);
  torus(wh,alloy,0,0,0,.420,.019,'x',64);
  for(const s of [-1,1]){
    torus(wh,cyclePaint.rim,s*.046,0,0,.455,.019,'x',64);
    torus(wh,cyclePaint.frame,s*.034,0,0,.431,.009,'x',64);
    torus(wh,0x27374a,s*.050,0,0,.517,.007,'x',56,6);
  }
  for(let j=0;j<24;j++){
    const a=TAU*j/24,b=a+(j%2?1:-1)*.98;
    rod(wh,0x99b5c3,[j%2?.057:-.057,.061*cos(b),.061*sin(b)],[0,.419*cos(a),.419*sin(a)],.005,.005,6);
    if(j%12===0)egg(wh,0xffae17,0,.329*cos(a),.329*sin(a),.017,.051,.022,10);
  }
  rod(wh,alloy,[-.104,0,0],[.104,0,0],.062);
  for(const s of [-1,1]){
    rod(wh,cyclePaint.fork,[s*.045,0,0],[s*.077,0,0],.076);
    rod(wh,ink,[s*.093,0,0],[s*.135,0,0],.046,.046,8);
    rod(wh,alloy,[s*.135,0,0],[s*.144,0,0],.028,.028,6);
  }
}
const hub=[0,axleY,axleZ], seat=[0,1.129,.338], headTube=[0,1.18,-.771];
// 前叉依前轴压缩，车把依立管转动。各自合批后再接上活动部件。
const forkPivot58=group(bike,0,.55,-.98),forkParts58=group(forkPivot58,0,-.55,.98);
const stemPivot58=group(bike,0,1.457,-.694),barParts58=group(stemPivot58,0,-1.457,.694);
rod(chassis,cyclePaint.frame,hub,seat,.055,.057);
rod(chassis,cyclePaint.frame,hub,[0,.965,-.824],.073,.062);
rod(chassis,cyclePaint.frame,seat,headTube,.056);
rod(chassis,cyclePaint.fork,[0,.905,-.84],[0,1.272,-.744],.081,.075);
rod(chassis,alloy,[0,1.25,-.747],[0,1.46,-.694],.044);
rod(chassis,alloy,seat,[0,1.296,.404],.043);
rod(chassis,ink,[0,1.136,.338],[0,1.19,.363],.065);
rod(chassis,alloy,[0,1.274,-.745],[0,1.301,-.74],.087);
rod(chassis,ink,[-.16,axleY,axleZ],[.16,axleY,axleZ],.092);
rod(chassis,0xffefc3,[0,.706,-.313],[0,.776,-.45],.072,.071);
rod(chassis,cyclePaint.cap,[0,.686,-.274],[0,.703,-.307],.074);
for(const s of [-1,1]){
  curve(chassis,cyclePaint.frame,[[0,1.08,.32],[s*.103,.946,.49],[s*.105,.55,.98]],.033);
  rod(chassis,cyclePaint.frame,[s*.10,.55,.98],[s*.082,axleY,axleZ],.034);
  curve(forkParts58,cyclePaint.fork,[[s*.044,.94,-.819],[s*.099,.823,-.857],[s*.103,.637,-.906],[s*.10,.55,-.98]],.038);
  rod(forkParts58,alloy,[s*.099,.636,-.907],[s*.099,.756,-.876],.042);
  curve(barParts58,cyclePaint.bar,[[0,1.457,-.694],[s*.088,1.458,-.72],[s*.31,1.65,-.84],[s*.513,1.645,-.818]],.028);
  rod(barParts58,ink,[s*.316,1.647,-.839],[s*.535,1.645,-.811],.047);
  rod(barParts58,cyclePaint.cap,[s*.503,1.645,-.816],[s*.545,1.645,-.81],.048);
  curve(barParts58,tyre,[[s*.291,1.642,-.848],[s*.305,1.50,-1.038],[s*.13,1.256,-1.084],[s*.058,.94,-.834]],.009);
  const crank=group(bike,s*.184,axleY,axleZ);
  rod(crank,alloy,[0,0,0],[0,crankLen,0],.031,.024);
  rod(crank,alloy,[0,crankLen,0],[s*.16,crankLen,0],.022);
  rod(crank,alloy,[-.02,0,0],[.02,0,0],.055);
  cranks.push(crank);
  const foot=group(bike);
  box(foot,rubber,0,0,0,.20,.056,.165);
  box(foot,gold,s*.102,0,0,.012,.032,.105);
  egg(foot,0xfa771b,0,.073,.009,.102,.066,.149);
  for(let i=-1;i<=1;i++){
    const toe=egg(foot,slick(0xff881e),i*.069,.066,-.112,.055,.047,.138-abs(i)*.016);toe.rotation.y=-i*.26;
  }
  const thigh=rod(bike,0xf58222,[0,0,0],[0,1,0],.067,.051);
  const shin=rod(bike,0xffa321,[0,0,0],[0,1,0],.053,.043);
  const knee=egg(bike,0xf99517,0,0,0,.066,.067,.067);
  legs.push({s,thigh,shin,foot,knee,crank});
}
torus(cranks[1],0x25384a,-.039,0,0,.174,.02,'x');
torus(cranks[1],alloy,-.015,0,0,.156,.013,'x');
for(let i=0;i<5;i++)rod(cranks[1],alloy,[-.023,0,0],[-.023,.16*cos(i*TAU/5),.16*sin(i*TAU/5)],.016);
torus(chassis,0x44556b,.144,.551,.98,.084,.015,'x');
rod(chassis,0x314256,[.144,.69,.055],[.144,.635,.98],.011);
rod(chassis,0x314256,[.144,.341,.055],[.144,.467,.98],.011);
egg(chassis,tyre,0,1.291,.407,.207,.082,.31);
egg(chassis,cyclePaint.saddle,0,1.32,.415,.211,.064,.30);
egg(chassis,red,0,1.228,.657,.107,.058,.049);
rod(chassis,ink,[0,1.445,-.778],[0,1.445,-.963],.111,.118,28);
egg(chassis,flat(0xfff5c5),0,1.445,-.966,.092,.092,.036);
torus(chassis,alloy,0,1.445,-.974,.099,.015);

function waterGun(p){
  const g=group(p);
  rod(g,ink,[0,0,.1],[0,0,-.55],.126,.134,28);
  rod(g,cannonPaint.shell,[0,0,.079],[0,0,-.365],.141,.152,28);
  egg(g,cannonPaint.shell,0,0,.084,.14,.137,.11);
  torus(g,cannonPaint.ring,0,0,.077,.137,.012);
  rod(g,snow,[0,0,-.33],[0,0,-.487],.161,.155,28);
  for(const z of [-.397,-.457])torus(g,cannonPaint.ring,0,0,z,.155,.01);
  for(const s of [-1,1]){
    box(g,ink,s*.139,.014,-.121,.014,.092,.261);
    for(let j=0;j<4;j++)box(g,cannonPaint.light,s*.149,.014,-.032-j*.059,.013,.057,.035);
  }
  rod(g,cannonPaint.nozzle,[0,0,-.5],[0,0,-.625],.148,.149,28);
  torus(g,cannonPaint.nozzle,0,0,-.626,.121,.025);
  rod(g,ink,[0,0,-.625],[0,0,-.633],.1,.1,24);
  torus(g,cannonPaint.light,0,0,-.637,.063,.014);
  egg(g,0x036299,0,0,-.626,.052,.052,.022);
  rod(g,ink,[0,.113,-.138],[0,.165,-.138],.085);
  egg(g,cannonPaint.tank,0,.224,-.138,.106,.105,.178);
  egg(g,flat(0xbdfaff),.062,.282,-.155,.02,.017,.088);
  torus(g,cannonPaint.ring,0,.224,-.162,.106,.016);
  box(g,ink,0,.14,-.48,.032,.059,.051);
  box(g,flat(0xffea52),0,.18,-.48,.023,.016,.04);
  return g;
}
const gun=waterGun(bike);
gun.position.set(.25,1.532,-.955);gun.scale.setScalar(.81);
rod(barParts58,ink,[.245,1.596,-.797],[.245,1.531,-1.05],.039);


// 两个视角都在羽翼末端留出腕饰的挂点，避开静态部件的合批。
const riderWrists=[],flippers=[],spirals=[];
function riderWrist(parent,s,x,y,z,pitch){
  const wrist=group(parent,s*x,y,z);
  wrist.rotation.set(pitch,s*.13,0);
  riderWrists.push(wrist);
}
const bird=group(bike), body=group(bird), face=group(bird,0,2.997,-.305);
egg(body,riderPaint.down,0,1.78,.327,.482,.542,.724,36).rotation.x=-.13;
egg(body,riderPaint.shade,0,1.675,.489,.436,.394,.672,28).rotation.x=-.24;
loft(body,riderPaint.down,[
 [1.48,0,.219,.27,.24],[1.77,0,.163,.438,.459],[2.05,0,.158,.387,.394],
 [2.32,0,.116,.258,.306],[2.56,0,.044,.272,.313],[2.81,0,-.144,.388,.368],[3.01,0,-.28,.28,.30]
],'y',5,36);
for(let i=-2;i<=2;i++){
  const feather=egg(body,i%2?0x344766:riderPaint.tip,i*.092,1.921,.98,.115,.079,.442-abs(i)*.05);
  feather.rotation.x=-.28;feather.rotation.y=i*.18;
  const cover=egg(body,riderPaint.down,i*.082,1.938,.83,.124,.105,.337);cover.rotation.x=-.30;cover.rotation.y=i*.18;
}
for(const s of [-1,1]){
  const flipper=group(bird,s*.375,1.998,.357),joint=group(flipper,-s*.375,-1.998,-.357);
  flippers.push({s,flipper});
  // 翼根留在身体两侧，深色羽尖向前包住车把。
  egg(joint,riderPaint.shade,s*.324,1.811,.205,.204,.31,.472,24).rotation.x=-.19;
  loft(joint,riderPaint.down,[
    [.599,s*.337,1.988,.018,.019],[.435,s*.392,1.98,.141,.192],[.174,s*.458,1.93,.152,.237],
    [-.112,s*.5,1.81,.13,.185],[-.383,s*.486,1.7,.107,.139],[-.658,s*.45,1.675,.076,.086],[-.79,s*.418,1.674,.021,.03]
  ]);
  for(let k=0;k<3;k++){
    const feather=egg(joint,k===0?riderPaint.tip:0x324459,s*(.456+k*.024),1.671+(1-k)*.054,-.594,.074,.069,.277-k*.021);
    feather.rotation.x=-(.015+k*.099);feather.rotation.y=s*.115;
    const small=egg(joint,k===1?riderPaint.down:riderPaint.shade,s*(.543+.008*k),1.946-k*.089,.008-k*.034,.066,.083,.247);
    small.rotation.x=-.36;
  }
  egg(joint,riderPaint.tip,s*.431,1.692,-.798,.093,.076,.105);
  for(let j=0;j<3;j++)egg(joint,0x364a63,s*(.372+.058*j),1.643,-.865,.033,.062,.039);
  batch(joint);
  riderWrist(joint,s,.481,1.697,-.48,-.08);
}
// 双层飘带各自变形，换色时只重绘原有的小贴图。
const collar=torus(body,riderPaint.scarf,0,2.272,.091,.316,.105,'y',44,16);
collar.scale.y=1.1;collar.rotation.z=.053;
egg(body,riderPaint.fold,0,2.215,.112,.397,.131,.414,26);
egg(body,riderPaint.scarf,.067,2.321,.461,.159,.148,.124);
function ribbonPattern(g,fill,stripe){
  g.fillStyle=fill;g.fillRect(0,0,256,32);
  g.fillStyle=stripe;g.fillRect(202,0,9,32);g.fillRect(216,0,5,32);
}
const ribbons=[];
for(let i=0;i<2;i++){
  const vertices=[],faces=[],uv=[];
  const n=28;
  for(let j=0;j<=n;j++){
    vertices.push(0,0,0,0,0,0);uv.push(j/n,0,j/n,1);
    const k=2*j;if(j<n)faces.push(k,k+2,k+1,k+1,k+2,k+3);
  }
  const map=texture(256,32,g=>ribbonPattern(g,i?'#d51931':'#f72835','#ffcf47'));
  const obj=surface(bird,new T.MeshStandardMaterial({map,side:T.DoubleSide}),vertices,faces,uv);
  obj.geometry.attributes.position.setUsage(T.DynamicDrawUsage);obj.frustumCulled=false;ribbons.push(obj);
}
egg(face,riderPaint.down,0,0,0,.584,.572,.64,44);
egg(face,riderPaint.down,0,-.151,.013,.586,.457,.57,38);
for(const s of [-1,1]){
  egg(face,riderPaint.down,s*.32,-.153,-.10,.279,.26,.363,32);
  egg(face,0xffbc94,s*.57,-.165,-.19,.023,.066,.116).rotation.z=s*.06;
  // 眼睛朝车头外侧，眼白、虹膜和高光随头部一起转动。
  const eye=group(face,s*.409,.04,-.338);eye.rotation.y=-s*1.014;
  egg(eye,0xf5ae45,0,0,0,.211,.24,.089,28);
  egg(eye,0xfffef9,0,.006,-.025,.19,.214,.097,32);
  egg(eye,0x153350,-s*.027,.002,-.092,.126,.158,.061,32);
  egg(eye,slick(0x0a203a),-s*.033,.019,-.103,.112,.128,.061,32);
  egg(eye,flat(0xffffff),-s*.068,.079,-.156,.043,.05,.016,16);
  egg(eye,flat(0xabe8fd),s*.019,-.028,-.158,.021,.018,.007,14);
  const rings=[];
  for(let j=0;j<=41;j++)rings.push([.0039*j*cos(j*.43),.0039*j*sin(j*.43),-.222]);
  const spiral=group(eye);spirals.push(spiral);spiral.visible=false;
  egg(spiral,snow,0,0,-.181,.181,.19,.026);
  curve(spiral,ink,rings,.017,55,5);batch(spiral);
  curve(eye,ink,[[-.14*s,.188,-.031],[-.035*s,.24,-.038],[.103*s,.223,-.026]],.023,12);
}
// 嘴缝、上喙、下喙及囊袋采用不同的曲率，喙尖向下回钩。
const bill=group(face,0,-.105,-.218);
const pouch=loft(bill,slick(0xff9220),[
 [.028,0,-.138,.191,.045],[-.18,0,-.235,.351,.178],[-.395,0,-.331,.393,.288],
 [-.689,0,-.401,.347,.321],[-.984,0,-.404,.28,.263],[-1.318,0,-.335,.205,.171],
 [-1.576,0,-.247,.137,.087],[-1.69,0,-.182,.032,.021]
],'z',6,36);
loft(bill,0x97371c,[
  [.007,0,-.048,.272,.033],[-.224,0,-.053,.389,.051],[-.423,0,-.11,.406,.061],
  [-.753,0,-.142,.335,.041],[-1.33,0,-.163,.215,.023],[-1.66,0,-.16,.12,.022]
],'z',5,28);
loft(bill,slick(0xffc12d),[
 [.04,0,.02,.241,.07],[-.191,0,.005,.386,.099],[-.391,0,-.002,.416,.136],
 [-.72,0,-.026,.353,.127],[-1.121,0,-.048,.271,.1],[-1.515,0,-.077,.19,.083],
 [-1.677,0,-.114,.132,.081],[-1.727,0,-.17,.066,.069],[-1.721,0,-.24,.007,.008]
],'z',6,34);
for(const s of [-1,1]){
  curve(bill,0xffb425,[[s*.472,-.004,-.001],[s*.44,-.059,-.197],[s*.411,-.113,-.405],[s*.341,-.146,-.757],[s*.204,-.163,-1.377],[s*.11,-.16,-1.66]],.019,30);
  egg(bill,0xa75822,s*.232,.086,-.549,.026,.021,.078,18).rotation.y=s*.177;
  egg(bill,0xffcd44,s*.443,.027,-.094,.039,.066,.186,20).rotation.x=-.279;
}
// 流线型半盔，顶面条纹与通风槽贴合球面。
const helmet=group(face,0,.225,.037);helmet.rotation.x=-.065;
mesh(helmet,new T.SphereGeometry(1,56,24,0,TAU,0,PI*.512),riderPaint.shell).scale.set(.657,.432,.72);
const belt=torus(helmet,ink,0,-.018,0,.65,.038,'y',56,10);belt.scale.y=1.10;
const trim=torus(helmet,riderPaint.edge,0,.025,0,.649,.024,'y',56);trim.scale.y=1.1;
egg(helmet,riderPaint.visor,0,.004,-.472,.52,.045,.349,36).rotation.x=.055;
for(const s of [-1,1]){
  const cut=[];
  for(let k=0;k<10;k++){const a=.62+k*.155;cut.push([s*.362,.357*sin(a),.596*cos(a)])}
  curve(helmet,0x07627e,cut,.029);
  for(const k of [0,9])egg(helmet,0x07627e,...cut[k],.029,.029,.029,12);
  curve(helmet,ink,[[s*.584,.001,.294],[s*.551,-.217,.247],[s*.432,-.465,.214]],.039);
  rod(helmet,ink,[s*.612,-.018,.18],[s*.679,-.018,.18],.101,.101,28);
  rod(helmet,gold,[s*.676,-.018,.18],[s*.686,-.018,.18],.071,.071,28);
  egg(helmet,0xffec99,s*.688,-.018,.18,.009,.039,.039);
}
function helmetStripe(left,right,c){
  const points=[],indices=[];
  for(let k=0;k<=40;k++){
    const a=k*PI/40;
    for(const x of [left,right]){
      const f=Math.sqrt(1-x*x/.657**2);
      points.push(x,.439*sin(a)*f,.731*cos(a)*f);
    }
    const u=2*k;if(k<40)indices.push(u,u+2,u+1,u+1,u+2,u+3);
  }
  surface(helmet,new T.MeshStandardMaterial({color:c,side:T.DoubleSide}),points,indices);
}
helmetStripe(-.086,.086,0xfff9de);helmetStripe(-.145,-.115,0xffc339);helmetStripe(.115,.145,0xffc339);
bike.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
batch(body);batch(chassis);batch(helmet);batch(bill);batch(gun);wheelsets.forEach(batch);
batch(forkParts58);batch(barParts58);
barParts58.add(gun);
chassis.add(stemPivot58,bird,...cranks);
for(const leg of legs)chassis.add(leg.thigh,leg.shin,leg.knee,leg.foot);
wheelsets[0].rotation.order='YXZ';
// 此文件也用于独立领奖台，运动接口只读调用者传入的量。
function flexBike58(load,steer,kick,shock){
  const a=load/1.80,c=cos(a),s=sin(a);
  chassis.rotation.x=-a;
  chassis.position.set(0,.55*(1-c)-.98*s,.98*(1-c)+.55*s);
  forkPivot58.scale.set(1,c-1.799*s/.39,1+(.39*s+1.799*(1-c))/.161);
  forkPivot58.rotation.y=-steer*.65;
  wheelsets[0].rotation.y=-steer;
  stemPivot58.rotation.set(-.026*shock,-steer,-.075*steer);
  followRider59(0,0,0,kick);
}
// 胸口的起伏绕坐垫上方展开，保留换装时设定的体宽、头盔和腕章比例。
function followRider59(breath,thrust,side,kick){
  body.scale.y=1+.024*breath;
  body.position.y=-1.48*.024*breath;
  face.position.set(.045*side,2.997-.046*breath-.052*thrust,-.305-.065*thrust+.037*kick);
  gun.position.set(.25,1.532+.016*kick,-.955+.116*kick);
  gun.rotation.set(.101*kick,0,-.022*kick);
}

// 每位骑手的腕章也用于近景。轮廓依次为火焰、冰晶、闪电、螺母、手里剑、锚、王冠。
function riderEmblem(id){
  const points=[
    null,
    [[0,1],[.8,-.1],[.55,-.8],[0,-1],[-.68,-.75],[-.86,.4],[-.27,0]],
    [[0,1],[.7,0],[0,-1],[-.7,0]],
    [[.08,1],[.82,1],[.2,.21],[.78,.21],[-.62,-1],[-.18,-.14],[-.78,-.14]],
    [[-.5,.87],[.5,.87],[1,0],[.5,-.87],[-.5,-.87],[-1,0]],
    [[0,1],[.34,.25],[1,0],[.25,-.34],[0,-1],[-.34,-.25],[-1,0],[-.25,.34]],
    [[-.17,1],[.17,1],[.17,.65],[.55,.65],[.55,.36],[.17,.36],[.17,-.5],[.94,-.1],[.69,-.71],[0,-1],[-.69,-.71],[-.94,-.1],[-.17,-.5],[-.17,.36],[-.55,.36],[-.55,.65],[-.17,.65]],
    [[-1,.7],[-.41,.08],[0,1],[.41,.08],[1,.7],[.73,-.75],[-.73,-.75]]
  ][id];
  const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
  return new T.ExtrudeGeometry(shape,{depth:.18,bevelEnabled:false});
}
function makeRiderKit(id){
  const hat=group(face),cuff=new T.Group(),mark=riderEmblem(id);
  hat.position.copy(helmet.position);hat.rotation.copy(helmet.rotation);
  const {band,badge}=riderPaint;
  cyl(cuff,band,0,0,0,.127,.14,.127,24).rotation.x=PI/2;
  for(const z of [-.065,.065])torus(cuff,badge,0,0,z,.126,.012,'z',24);
  const dial=group(cuff,0,.119,.029);dial.rotation.x=.33;
  cyl(dial,ink,0,0,0,.084,.03,.084,20);
  torus(dial,alloy,0,.016,0,.078,.008,'y',24);
  const stamp=mesh(dial,mark,badge,0,.017,0);
  stamp.rotation.x=-PI/2;stamp.scale.setScalar(.061);

  if(id===1){ // 赤焰，三簇向后卷起的火舌
    for(const s of [-1,0,1]){
      const flame=group(hat,s*.216,.306,s===0?-.16:.06);
      flame.rotation.z=-s*.36;flame.scale.y=s===0?1:.74;
      loft(flame,s===0?badge:band,[
        [0,0,0,.148,.274],[.208,0,.086,.164,.259],[.418,0,.301,.103,.181],
        [.55,0,.351,.067,.106],[.72,0,.548,.004,.004]
      ],'y',4,16);
      egg(flame,s===0?band:badge,0,.17,.263,.089,.244,.103).rotation.x=.66;
    }
  }else if(id===2){ // 冰川，双锥切面的冰晶
    for(let j=-2;j<=2;j++){
      const a=j*.52,crystal=group(hat,.46*sin(a),.32*cos(a),.056+.12*abs(j));
      crystal.rotation.set(.33,-a*.22,-a);
      const h=.49-.08*abs(j);
      cyl(crystal,j%2?band:badge,0,h/2,0,.116,h,.153,5);
      cyl(crystal,j%2?badge:slick(0xdfffff),0,h+.112,0,.153,.224,.002,5);
    }
  }else if(id===3){ // 雷霆，耳罩两侧的立体闪电
    for(const s of [-1,1]){
      rod(hat,band,[s*.565,0,.14],[s*.731,0,.14],.222,.205,24);
      torus(hat,badge,s*.734,0,.14,.182,.025,'x');
      const bolt=mesh(hat,mark,badge,s*.746,.272,.39);
      bolt.rotation.set(.62,s*PI/2,0);bolt.scale.set(.28,.543,.27);
    }
  }else if(id===4){ // 钢铁胖胖，加宽的分片钢盔与铆钉护颊
    for(const s of [-1,1]){
      egg(hat,band,s*.394,.133,.037,.334,.357,.584,24);
      egg(hat,metal(0x647488),s*.611,-.123,.19,.154,.333,.298);
      rod(hat,alloy,[s*.719,-.067,.15],[s*.801,-.067,.15],.186,.184,8);
      rod(hat,badge,[s*.801,-.067,.15],[s*.833,-.067,.15],.113,.113,6);
      for(let k=-1;k<=1;k++)egg(hat,alloy,s*.394,.196+k*.102,.61-.036*k*k,.042,.042,.042,12);
    }
    box(hat,alloy,0,.429,.039,.293,.166,.56);
    for(let j=-1;j<=1;j++)box(hat,ink,0,.515,.04+j*.149,.226,.018,.076);
  }else if(id===5){ // 幻影忍者，贴头软帽、额当与后扬的双结
    egg(hat,band,0,.029,0,.618,.402,.67,32);
    cyl(hat,riderPaint.scarf,0,.075,0,.628,.18,.59,40).scale.z*=1.1;
    box(hat,alloy,0,.089,-.665,.421,.184,.061);
    mesh(hat,mark,ink,0,.089,-.714).scale.setScalar(.089);
    egg(hat,band,0,.106,.654,.164,.146,.172);
    for(const s of [-1,1]){
      const tie=group(hat,0,.105,.632);tie.rotation.set(-.22-s*.32,s*.43,s*.19);
      loft(tie,s===1?badge:band,[[0,0,0,.068,.052],[.39,0,.077,.126,.047],[.76,0,.018,.106,.028],[1.05,0,.13,.024,.012]]);
    }
  }else if(id===6){ // 海盗船长，卷边三角帽、鸵鸟羽与单眼罩
    egg(hat,ink,0,.183,.03,.701,.458,.722);
    const brim=[[-.989,.378,0],[-.651,.125,-.428],[0,.521,-.738],[.651,.125,-.428],
      [.989,.378,0],[.652,.122,.513],[0,.232,.763],[-.652,.122,.513],[-.989,.378,0]];
    curve(hat,ink,brim,.139,56);curve(hat,metal(gold),brim.map(([x,y,z])=>[x,y+.133,z]),.034,56);
    const plume=egg(hat,badge,-.738,.613,.141,.134,.457,.08);
    plume.rotation.set(.46,0,.59);
    egg(hat,snow,0,.444,-.862,.139,.13,.059);
    box(hat,snow,0,.341,-.875,.129,.086,.038);
    for(const s of [-1,1]){
      egg(hat,ink,s*.053,.455,-.914,.031,.043,.015);
      rod(hat,snow,[-s*.173,.294,-.8],[s*.173,.161,-.8],.021);
    }
    const patch=group(hat,.56,-.165,-.474);patch.rotation.y=-1.014;
    egg(patch,ink,0,0,0,.205,.208,.05);
    curve(hat,ink,[[.58,-.132,-.453],[.654,.017,-.056],[.542,.1,.352]],.024);
  }else if(id===7){ // 黄金，镶宝石的八尖王冠
    const gilt=metal(0xffbf22);
    cyl(hat,gilt,0,.326,0,.527,.174,.546,40);
    torus(hat,metal(0xffe691),0,.246,0,.534,.046,'y');
    for(let j=0;j<8;j++){
      const point=group(hat);point.rotation.y=j*TAU/8;
      const h=j%2?.68:.854;
      rod(point,gilt,[0,.398,.461],[0,h,.59],.182,.019,5);
      egg(point,gilt,0,h,.59,.054,.054,.054,12);
      egg(point,j%2?badge:slick(0xdf2246),0,.394,.616,.068,.099,.044);
    }
  }
  hat.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
  batch(hat);
  const parts=[hat];
  for(const wrist of riderWrists){
    const copy=cuff.clone();wrist.add(copy);parts.push(copy);
  }
  return parts;
}

let wheelPhase=0,pedalPhase=.68;
// 两条腿依次解算，跨帧复用中间向量。每份领奖台模型各有自己的缓存。
const joints58={hip:new V(),ankle:new V(),delta:new V(),normal:new V(),segment:new V()};
function reposition(o,a,b){
  const d=joints58.segment.copy(b).sub(a);
  o.position.copy(a).addScaledVector(d,.5);o.scale.y=d.length();o.quaternion.setFromUnitVectors(up,d.normalize());
}
function pedal(dt,v,t,lean){
  wheelPhase=(wheelPhase-v*dt/.55)%TAU;
  pedalPhase=(pedalPhase+v*dt/1.395)%TAU;
  // 第一人称镜头只需要踏板相位，切回跟车视角再计算车轮、双腿和飘带。
  if(!bike.visible)return;
  const bob=.026*sin(2*pedalPhase),tilt=.019*cos(pedalPhase);
  for(const wh of wheelsets)wh.rotation.x=wheelPhase;
  bike.rotation.z=lean+tilt;
  bird.position.y=bob;
  face.rotation.set(.021*sin(2*pedalPhase+.7),-.072+.047*sin(t*1.33),.02*sin(t*1.37));
  for(const {s,thigh,shin,foot,knee,crank} of legs){
    const a=pedalPhase+(s===1?0:PI);
    crank.rotation.x=-a;
    foot.position.set(s*.307,axleY+crankLen*cos(a),axleZ-crankLen*sin(a));
    foot.rotation.x=.114*sin(a-.44);
    const hip=joints58.hip.set(s*.31,1.564+bob,.25);
    const ankle=joints58.ankle.set(foot.position.x,foot.position.y+.094,foot.position.z+.059);
    const delta=joints58.delta.copy(ankle).sub(hip),d=delta.length();
    const along=(.627**2-.665**2+d*d)/(2*d);
    const out=Math.sqrt(Math.max(.003,.627**2-along*along));
    const normal=joints58.normal.set(0,-delta.z,delta.y);
    const mid=knee.position.copy(hip).addScaledVector(delta,along/d).addScaledVector(normal,out/d);
    reposition(thigh,hip,mid);reposition(shin,mid,ankle);
  }
  ribbons.forEach((o,i)=>{
    const pos=o.geometry.attributes.position;
    for(let j=0;j<=28;j++){
      const a=j/28,q=7*a-t*(5.3+v*.14)+i*1.72;
      const y=2.32+a*(i?-.02:.198)+sin(q)*a*.116;
      const h=(.077+.055*sin(PI*a))*(i?.8:1);
      const z=.451+a*(i?1.113:1.465);
      const x=.075+(.16*sin(q*.75)+.07)*a;
      pos.setXYZ(j*2,x,y-h,z-.065*a);
      pos.setXYZ(j*2+1,x+.034*cos(q),y+h,z);
    }
    pos.needsUpdate=true;o.geometry.computeVertexNormals();
  });
}
