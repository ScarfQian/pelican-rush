// 自行车以负 Z 轴为前方，轮胎半径 0.55 米。
const bike=group(scene), chassis=group(bike), wheelsets=[], cranks=[], legs=[];
const axleZ=.055, axleY=.515, crankLen=.222;
const red=slick(0xff3e29), tubeRed=slick(0xe72120), aqua=slick(0x00a6ae);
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
    torus(wh,0xfff3dc,s*.046,0,0,.455,.019,'x',64);
    torus(wh,tomato,s*.034,0,0,.431,.009,'x',64);
    torus(wh,0x27374a,s*.050,0,0,.517,.007,'x',56,6);
  }
  for(let j=0;j<24;j++){
    const a=TAU*j/24,b=a+(j%2?1:-1)*.98;
    rod(wh,0x99b5c3,[j%2?.057:-.057,.061*cos(b),.061*sin(b)],[0,.419*cos(a),.419*sin(a)],.005,.005,6);
    if(j%12===0)egg(wh,0xffae17,0,.329*cos(a),.329*sin(a),.017,.051,.022,10);
  }
  rod(wh,alloy,[-.104,0,0],[.104,0,0],.062);
  for(const s of [-1,1]){
    rod(wh,tubeRed,[s*.045,0,0],[s*.077,0,0],.076);
    rod(wh,ink,[s*.093,0,0],[s*.135,0,0],.046,.046,8);
    rod(wh,alloy,[s*.135,0,0],[s*.144,0,0],.028,.028,6);
  }
}
const hub=[0,axleY,axleZ], seat=[0,1.129,.338], headTube=[0,1.18,-.771];
rod(chassis,red,hub,seat,.055,.057);
rod(chassis,red,hub,[0,.965,-.824],.073,.062);
rod(chassis,red,seat,headTube,.056);
rod(chassis,tubeRed,[0,.905,-.84],[0,1.272,-.744],.081,.075);
rod(chassis,alloy,[0,1.25,-.747],[0,1.46,-.694],.044);
rod(chassis,alloy,seat,[0,1.296,.404],.043);
rod(chassis,ink,[0,1.136,.338],[0,1.19,.363],.065);
rod(chassis,alloy,[0,1.274,-.745],[0,1.301,-.74],.087);
rod(chassis,ink,[-.16,axleY,axleZ],[.16,axleY,axleZ],.092);
rod(chassis,0xffefc3,[0,.706,-.313],[0,.776,-.45],.072,.071);
rod(chassis,gold,[0,.686,-.274],[0,.703,-.307],.074);
for(const s of [-1,1]){
  curve(chassis,red,[[0,1.08,.32],[s*.103,.946,.49],[s*.105,.55,.98]],.033);
  rod(chassis,red,[s*.10,.55,.98],[s*.082,axleY,axleZ],.034);
  curve(chassis,red,[[s*.044,.94,-.819],[s*.099,.823,-.857],[s*.103,.637,-.906],[s*.10,.55,-.98]],.038);
  curve(chassis,alloy,[[0,1.457,-.694],[s*.088,1.458,-.72],[s*.31,1.65,-.84],[s*.513,1.645,-.818]],.028);
  rod(chassis,ink,[s*.316,1.647,-.839],[s*.535,1.645,-.811],.047);
  rod(chassis,gold,[s*.503,1.645,-.816],[s*.545,1.645,-.81],.048);
  curve(chassis,tyre,[[s*.291,1.642,-.848],[s*.305,1.50,-1.038],[s*.13,1.256,-1.084],[s*.058,.94,-.834]],.009);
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
egg(chassis,0xa1472b,0,1.32,.415,.211,.064,.30);
egg(chassis,red,0,1.228,.657,.107,.058,.049);
rod(chassis,ink,[0,1.445,-.778],[0,1.445,-.963],.111,.118,28);
egg(chassis,flat(0xfff5c5),0,1.445,-.966,.092,.092,.036);
torus(chassis,alloy,0,1.445,-.974,.099,.015);

function waterGun(p){
  const g=group(p);
  rod(g,ink,[0,0,.1],[0,0,-.55],.126,.134,28);
  rod(g,aqua,[0,0,.079],[0,0,-.365],.141,.152,28);
  egg(g,aqua,0,0,.084,.14,.137,.11);
  rod(g,snow,[0,0,-.33],[0,0,-.487],.161,.155,28);
  for(const z of [-.397,-.457])torus(g,0x57c5dc,0,0,z,.155,.01);
  for(const s of [-1,1]){
    box(g,ink,s*.139,.014,-.121,.014,.092,.261);
    for(let j=0;j<4;j++)box(g,flat(0x7bfffa),s*.149,.014,-.032-j*.059,.013,.057,.035);
  }
  rod(g,slick(0xff8820),[0,0,-.5],[0,0,-.625],.148,.149,28);
  torus(g,0xffb823,0,0,-.626,.121,.025);
  rod(g,ink,[0,0,-.625],[0,0,-.633],.1,.1,24);
  torus(g,flat(0x72f8ff),0,0,-.637,.063,.014);
  egg(g,0x036299,0,0,-.626,.052,.052,.022);
  rod(g,ink,[0,.113,-.138],[0,.165,-.138],.085);
  egg(g,slick(0x24d7f5),0,.224,-.138,.106,.105,.178);
  egg(g,flat(0xbdfaff),.062,.282,-.155,.02,.017,.088);
  torus(g,snow,0,.224,-.162,.106,.016);
  box(g,ink,0,.14,-.48,.032,.059,.051);
  box(g,flat(0xffea52),0,.18,-.48,.023,.016,.04);
  return g;
}
const gun=waterGun(bike);
gun.position.set(.25,1.532,-.955);gun.scale.setScalar(.81);
rod(chassis,ink,[.245,1.596,-.797],[.245,1.531,-1.05],.039);


const flippers=[],spirals=[];
const bird=group(bike), body=group(bird), face=group(bird,0,2.997,-.305);
egg(body,snow,0,1.78,.327,.482,.542,.724,36).rotation.x=-.13;
egg(body,pearl,0,1.675,.489,.436,.394,.672,28).rotation.x=-.24;
loft(body,snow,[
 [1.48,0,.219,.27,.24],[1.77,0,.163,.438,.459],[2.05,0,.158,.387,.394],
 [2.32,0,.116,.258,.306],[2.56,0,.044,.272,.313],[2.81,0,-.144,.388,.368],[3.01,0,-.28,.28,.30]
],'y',5,36);
for(let i=-2;i<=2;i++){
  const feather=egg(body,i%2?0x344766:ink,i*.092,1.921,.98,.115,.079,.442-abs(i)*.05);
  feather.rotation.x=-.28;feather.rotation.y=i*.18;
  const cover=egg(body,snow,i*.082,1.938,.83,.124,.105,.337);cover.rotation.x=-.30;cover.rotation.y=i*.18;
}
for(const s of [-1,1]){
  const flipper=group(bird,s*.375,1.998,.357),joint=group(flipper,-s*.375,-1.998,-.357);
  flippers.push({s,flipper});
  // 翼根留在身体两侧，深色羽尖向前包住车把。
  egg(joint,pearl,s*.324,1.811,.205,.204,.31,.472,24).rotation.x=-.19;
  const wing=loft(joint,snow,[
    [.599,s*.337,1.988,.018,.019],[.435,s*.392,1.98,.141,.192],[.174,s*.458,1.93,.152,.237],
    [-.112,s*.5,1.81,.13,.185],[-.383,s*.486,1.7,.107,.139],[-.658,s*.45,1.675,.076,.086],[-.79,s*.418,1.674,.021,.03]
  ]);
  for(let k=0;k<3;k++){
    const feather=egg(joint,k===0?0x233347:0x324459,s*(.456+k*.024),1.671+(1-k)*.054,-.594,.074,.069,.277-k*.021);
    feather.rotation.x=-(.015+k*.099);feather.rotation.y=s*.115;
    const small=egg(joint,k===1?0xf4fbff:pearl,s*(.543+.008*k),1.946-k*.089,.008-k*.034,.066,.083,.247);
    small.rotation.x=-.36;
  }
  egg(joint,ink,s*.431,1.692,-.798,.093,.076,.105);
  for(let j=0;j<3;j++)egg(joint,0x364a63,s*(.372+.058*j),1.643,-.865,.033,.062,.039);
  batch(joint);
}
// 珊瑚红领巾，双层飘带由各自的顶点曲线驱动。
const scarfColor=0xf6282f;
const collar=torus(body,scarfColor,0,2.272,.091,.316,.105,'y',44,16);
collar.scale.y=1.1;collar.rotation.z=.053;
egg(body,0xcd1d31,0,2.215,.112,.397,.131,.414,26);
egg(body,scarfColor,.067,2.321,.461,.159,.148,.124);
const ribbons=[];
for(let i=0;i<2;i++){
  const vertices=[],faces=[],uv=[];
  const n=28;
  for(let j=0;j<=n;j++){
    vertices.push(0,0,0,0,0,0);uv.push(j/n,0,j/n,1);
    const k=2*j;if(j<n)faces.push(k,k+2,k+1,k+1,k+2,k+3);
  }
  const map=texture(256,32,g=>{g.fillStyle=i?'#d51931':'#f72835';g.fillRect(0,0,256,32);g.fillStyle='#ffcf47';g.fillRect(202,0,9,32);g.fillRect(216,0,5,32)});
  const obj=surface(bird,new T.MeshStandardMaterial({map,side:T.DoubleSide}),vertices,faces,uv);
  obj.geometry.attributes.position.setUsage(T.DynamicDrawUsage);obj.frustumCulled=false;ribbons.push(obj);
}
egg(face,snow,0,0,0,.584,.572,.64,44);
egg(face,snow,0,-.151,.013,.586,.457,.57,38);
for(const s of [-1,1]){
  egg(face,snow,s*.32,-.153,-.10,.279,.26,.363,32);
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
mesh(helmet,new T.SphereGeometry(1,56,24,0,TAU,0,PI*.512),slick(0x008aa8)).scale.set(.657,.432,.72);
const belt=torus(helmet,ink,0,-.018,0,.65,.038,'y',56,10);belt.scale.y=1.10;
const trim=torus(helmet,0x24e2d7,0,.025,0,.649,.024,'y',56);trim.scale.y=1.1;
egg(helmet,aqua,0,.004,-.472,.52,.045,.349,36).rotation.x=.055;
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
let wheelPhase=0,pedalPhase=.68;
function reposition(o,a,b){
  const d=b.clone().sub(a);
  o.position.copy(a).addScaledVector(d,.5);o.scale.y=d.length();o.quaternion.setFromUnitVectors(up,d.normalize());
}
function pedal(dt,v,t,lean){
  wheelPhase=(wheelPhase-v*dt/.55)%TAU;
  pedalPhase=(pedalPhase+v*dt/1.395)%TAU;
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
    const hip=new V(s*.31,1.564+bob,.25);
    const ankle=foot.position.clone().add(new V(0,.094,.059));
    const delta=ankle.clone().sub(hip),d=delta.length();
    const along=(.627**2-.665**2+d*d)/(2*d);
    const out=Math.sqrt(Math.max(.003,.627**2-along*along));
    const mid=hip.clone().addScaledVector(delta,along/d).addScaledVector(new V(0,-delta.z,delta.y),out/d);
    knee.position.copy(mid);reposition(thigh,hip,mid);reposition(shin,mid,ankle);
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
