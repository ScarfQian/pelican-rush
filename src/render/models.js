// 重复出现的模型回收后再次使用，变形部件保留各自的局部坐标。
const bins=new Map();
// 编号也用于图鉴和击杀记录。海湾精英单独入池，避免普通蟹继承金甲。
const fieldGuide53=new Map(CONFIG.monsters.map(m=>[m.id,m]));
function grab(kind){
  let b=bins.get(kind);if(!b)bins.set(kind,b=[]);
  const o=b.pop()||build(kind);o.visible=true;o.rotation.set(0,0,0);o.scale.setScalar(1);o.position.set(0,0,0);
  o.userData.pool=kind;
  if(o.userData.pose53)o.userData.pose53(0,0,0,false);
  return o;
}
function retire(e){
  if(!e.o)return;
  e.o.visible=false;bins.get(e.o.userData.pool).push(e.o);e.o=null;
}
function sweep(arr){
  for(let j=arr.length-1;j>=0;j--){if(!arr[j].live){retire(arr[j]);arr.splice(j,1)}}
}
const hazardTypes={
 cone:[.39,1,0],crate:[.81,1.42,1],rail:[1.68,1.28,0],gap:[7,0,0],peel:[.51,.27,0],tire:[.52,1.52,0],
 squid:[1.08,0,4],crab:[.96,1.15,2],van:[1.27,3.23,0],sign:[1.85,0,0],barrel:[.62,1.55,1],ramp:[1.24,.56,0],portal:[1.31,.56,0],
 wave:[7,1.28,0],slap:[1.63,6.5,0],shark:[1.82,4,6],drop:[.71,1.55,1],ball:[.55,1.34,1],bird:[.74,3,2]
};
for(const m of CONFIG.monsters)if(!hazardTypes[m.id])hazardTypes[m.id]=[m.w,m.height,m.hp];
// 独立弹型与普通水球共用回收池的接口。宽度是碰撞半径，高度从弹心向上算。
// 弹体没有 monsterId，拦截不会冒充击杀发射者。
const boltTypes53={
  water:{name:'水弹',w:.55,r:.53,arc:1.98,y:1.16},
  banana:{name:'香蕉皮',w:.57,r:.32,arc:2.4,y:.28},
  sting:{name:'毒针',w:.38,r:.29,arc:.25,y:1.05},
  ice:{name:'冰刺',w:.46,r:.32,arc:0,y:.46},
  snow:{name:'雪球',w:.71,r:.69,arc:2.85,y:.75,hp:2},
  fire:{name:'火焰',w:.54,r:.48,arc:.52,y:.92},
  magma:{name:'熔岩石',w:.68,r:.6,arc:2.26,y:.67,hp:2},
  spine:{name:'尖刺',w:.38,r:.31,arc:.1,y:.84},
  rocket:{name:'导弹',w:.51,r:.41,arc:.22,y:1.02},
  pulse:{name:'激光',w:.42,r:.25,arc:0,y:.99},
  shock:{name:'电磁弹',w:.45,r:.32,arc:.04,y:1.07},
  skull:{name:'骷髅弹',w:.54,r:.47,arc:1.33,y:.94},
  ghost:{name:'幽火',w:.5,r:.43,arc:.52,y:.75},
  gust:{name:'风球',w:.59,r:.46,arc:.29,y:.85},
  spear:{name:'光矛',w:.42,r:.38,arc:.74,y:.95}
};
for(const [key,b] of Object.entries(boltTypes53))hazardTypes['bolt53:'+key]=[b.w,b.r,b.hp||1];
const coinTex=new Map();
function tokenFace(k,c){
  if(!coinTex.has(k)){
    const name=lootInfo[k][2],el=$('ic-'+name),path=el.querySelector('path');
    const map=texture(128,128,(g,w,h)=>{
      g.fillStyle='#'+c.toString(16).padStart(6,'0');g.fillRect(0,0,w,h);
      if(bayCoinKinds[k]){
        g.fillStyle='#fff9ce';g.font='900 72px sans-serif';g.textAlign='center';g.textBaseline='middle';
        g.fillText(String(bayCoinKinds[k]),64,69);return;
      }
      g.fillStyle='#fff';g.save();g.translate(13,13);g.scale(.397,.397);
      if(path)g.fill(new Path2D(path.getAttribute('d')));g.restore();
    });
    coinTex.set(k,new T.MeshBasicMaterial({map}));
  }
  return coinTex.get(k);
}
const goldShell=metal(0xffa920);
function makeFish(g,c){
  egg(g,c,0,0,0,.451,.246,.18);
  for(const s of [-1,1]){
    egg(g,c,-.428,s*.101,0,.168,.098,.061).rotation.z=-s*.52;
    egg(g,ink,.246,.062,.141*s,.046,.045,.022,12);
    egg(g,snow,.26,.08,.159*s,.016,.016,.012,8);
    egg(g,0xffea76,-.08,-.04,.157*s,.12,.075,.043,14);
  }
  egg(g,c,-.076,.21,0,.108,.095,.038);
}
function makeTruck(g){
  box(g,ink,0,.552,0,2.38,.5,4.55);
  box(g,0x09adae,0,1.73,0,2.368,2.1,4.43);
  box(g,0xffaf27,0,1.52,1.53,2.48,1.996,1.727);
  box(g,ink,0,1.996,2.4,2.26,.78,.059);
  box(g,0x358ab1,0,2.03,2.421,2.136,.63,.051);
  box(g,snow,0,.59,2.43,2.442,.31,.255);
  box(g,snow,0,2.866,-.617,2.417,.169,3.677);
  box(g,ink,0,1.067,2.404,1.142,.375,.094);
  for(const s of [-1,1]){
    box(g,flat(0xfff7a4),s*.891,1.079,2.408,.381,.277,.081);
    box(g,0x254656,s*1.256,2,1.56,.061,.733,1.271);
    for(const z of [-1.33,1.56]){
      rod(g,tyre,[s*1.104,.445,z],[s*1.336,.445,z],.445);
      rod(g,alloy,[s*1.34,.445,z],[s*1.36,.445,z],.232);
    }
  }
}
function makeCrab(g){
  egg(g,red,0,.49,0,.732,.405,.51);
  for(const s of [-1,1]){
    rod(g,tomato,[s*.252,.62,.169],[s*.306,1,.238],.079);
    egg(g,snow,s*.303,.973,.309,.17,.179,.18);
    egg(g,ink,s*.303,1,.441,.097,.104,.08);
    for(let k=-1;k<=1;k++){
      rod(g,0xea481c,[s*.431,.357,k*.195],[s*.777,.296,k*.23],.069);
      rod(g,0xea481c,[s*.777,.296,k*.23],[s*.881,.077,k*.275],.068,.03);
    }
    rod(g,0xcb3527,[s*.4,.427,0],[s*.95,.79,.36],.097);
    for(let a of [-1,1])egg(g,red,s*(.909+.123*a),.913,.419,.134,.288,.186).rotation.z=-s*a*.32;
  }
}
const warningMat=new T.MeshBasicMaterial({color:0xff2b26,transparent:true,opacity:.55,depthWrite:false,side:T.DoubleSide});
function monsterModel(id){
  if(!fieldGuide53.has(id))throw new RangeError('未知怪物 '+id);
  return build(id,null);
}
// 换岛时只释放闲置的异岛怪物。图鉴独立构建，公共几何、材质和在场对象不动。
function trimMonsterPool53(map){
  const shared=new Set(shapes.values());
  for(const [id,spec] of fieldGuide53){
    const pool=bins.get(id);
    if(spec.map===map||!pool)continue;
    while(pool.length){
      const o=pool.pop();
      o.removeFromParent();
      o.traverse(part=>{
        if(part.isInstancedMesh)part.dispose();
        if(part.geometry&&!shared.has(part.geometry))part.geometry.dispose();
      });
    }
  }
}
function build(kind,parent=actors){
  const o=parent?group(parent):new T.Group(),g=group(o),entry=fieldGuide53.get(kind);
  if(kind.startsWith('bolt53:')){
    // 水弹沿用原来的蓝色模型，池键仍与首领的 ball 分开。
    if(kind==='bolt53:water')kind='ball';
    else{sculptBolt53(g,kind.slice(7));batch(g);return o;}
  }
  if(entry&&entry.map!==0){
    sculptMonster53(o,g,entry);
    batch(g);return o;
  }
  if(kind==='goldCrab')kind='crab';
  if(kind==='crownSquid')kind='squid';
  if(kind.startsWith('item:')){
    const k=kind.slice(5),c=lootInfo[k][1];
    if(k==='fish')makeFish(g,slick(0xffc51b));
    else{
      const radius=k==='core'||k==='chest'?.625:.522;
      rod(g,ink,[0,0,-.118],[0,0,.076],radius,radius,32);
      torus(g,flat(k==='core'?0x65ffff:0xffed8c),0,0,.086,radius-.041,.055,'z',32);
      const face=mesh(g,geom('token',()=>new T.CircleGeometry(1,32)),tokenFace(k,c),0,0,.091);face.scale.setScalar(radius-.062);
      if(k==='core'){
        torus(g,flat(0x008fff),0,0,0,.765,.034,'z',36);
        for(let i=0;i<4;i++)rock(g,flat(0xf3ffff),.76*sin(i*PI/2),.76*cos(i*PI/2),0,.092,.091,.093);
      }
      if(k==='feather')for(let j=0;j<7;j++)egg(g,flat([0xff6345,0xffac21,0xffe358,0x24df91,0x18cafa,0x9969dd,0xff6bc1][j]),.605*sin(j*.6-1.8),.605*cos(j*.6-1.8),0,.105,.104,.102,8);
    }
    batch(g);return o;
  }
  if(kind==='cone'){
    box(g,ink,0,.068,0,.93,.13,.93);cyl(g,0xff601e,0,.606,0,.38,1.08,.081);
    for(const y of [.456,.829]){const r=.396-(y-.07)*.278;cyl(g,snow,0,y,0,r+.018,.16,r-.023)}
  }else if(kind==='crate'||kind==='drop'){
    box(g,0xb87332,0,.787,0,1.546,1.528,1.48);
    for(const s of [-1,1]){
      box(g,0xf6b954,s*.689,.802,0,.132,1.62,1.55);
      box(g,0xf6ba66,0,.788+s*.689,0,1.57,.144,1.58);
      box(g,0xf4a741,0,.788,.797,.141,1.85,.105).rotation.z=s*PI/4;
      for(const y of [.092,1.498])egg(g,ink,s*.689,y,.804,.04,.04,.021,8);
    }
  }else if(kind==='rail'||kind==='sign'){
    const high=kind==='sign',y=high?4.186:.914;
    for(const s of [-1,1])box(g,ink,s*1.418,y*.52,0,.119,y*1.07,.147);
    box(g,high?ink:snow,0,y,0,3.47,high?1.17:.658,.256);
    if(high){
      for(const x of [-1,0,1])for(const s of [-1,1])box(g,flat(0xffdc23),x+s*.165,y,.144,.112,.56,.043).rotation.z=-s*.742;
    }else for(let j=-3;j<=3;j++)box(g,red,j*.464,y,.144,.215,.689,.042).rotation.z=-.468;
  }else if(kind==='peel'){
    for(let j=0;j<4;j++){
      const a=j*PI*.5;
      curve(g,gold,[[0,.462,0],[.171*cos(a),.144,.171*sin(a)],[.483*cos(a),.114,.483*sin(a)],[.613*cos(a),.15,.613*sin(a)]],.094,9,6);
    }
    cyl(g,0x633a29,0,.521,0,.066,.138,.044);
  }else if(kind==='tire'){
    torus(g,tyre,0,.76,0,.549,.22,'z',24);torus(g,0xc6c9b3,0,.76,.144,.5,.044,'z',24);
    for(let k=0;k<8;k++)box(g,0x384353,.72*cos(k*.785),.76+.72*sin(k*.785),0,.117,.27,.34).rotation.z=k*.785;
  }else if(kind==='van'||kind==='wreck')makeTruck(g);
  else if(kind==='crab')makeCrab(g);
  else if(kind==='barrel'){
    cyl(g,red,0,.782,0,.594,1.53,.594,20);
    for(const y of [.142,1.458])cyl(g,ink,0,y,0,.621,.119,.621,20);
    cyl(g,gold,0,.8,0,.615,.61,.615,20);
    for(const s of [-1,1])box(g,ink,0,.81,.619,.103,.646,.031).rotation.z=s*.78;
  }else if(kind==='ramp'||kind==='portal'){
    const hidden=kind==='portal';
    box(g,hidden?0xaa5ff4:0x00bcc9,0,.412,0,2.613,.22,3.641).rotation.x=.239;
    for(const s of [-1,1]){
      box(g,snow,s*1.246,.495,0,.114,.151,3.62).rotation.x=.239;
      for(let j=-1;j<=1;j++)box(g,flat(0xffed45),s*.412,.592+j*.225,-j*.93,.22,.05,1.104).rotation.set(.239,-s*.884,0);
    }
    if(hidden)for(let k=0;k<3;k++)torus(g,flat([0xff4892,0xffdf31,0x6dfaff][k]),0,3.24,-2.1,1.63+.146*k,.07);
  }else if(kind==='gap'){
    for(const s of [-1,1])for(let j=-8;j<=8;j++)box(g,j%2?ink:gold,j*.657,.034,s*2.08,.661,.073,.322);
  }else if(kind==='wave'){
    box(g,slick(0x159dea),0,.454,0,13.7,.927,.79);
    for(let i=-10;i<=10;i++){
      egg(g,0x13c9e8,i*.656,.84,0,.684,.538,.69,12);
      egg(g,snow,i*.656,1.27+sin(i)*.089,.336,.491,.266,.463,12);
    }
  }else if(kind==='slap'){
    const arm=group(o);o.userData.arm=arm;
    for(let j=0;j<10;j++){
      const r=.852-.037*j;
      egg(arm,j%2?0xb03998:0xd458ac,0,.496+j*.695,0,r,.6,r,12);
      torus(arm,0xffb8ac,0,.496+j*.695,r,.187,.07,'z',12,6);
    }
    batch(arm);box(g,warningMat,0,.052,0,3.331,.07,4.448);
    for(let s of [-1,1])box(g,flat(0xff6538),s*1.651,.082,0,.098,.064,4.51);
  }else if(kind==='squid'){
    const violet=slick(0x913dcb);
    egg(g,violet,0,.12,0,1.03,1.12,.88);
    cyl(g,0xd756d9,0,.96,0,.68,.88,.04,12);
    for(const s of [-1,1]){
      egg(g,snow,s*.388,.19,.744,.343,.379,.173);
      egg(g,ink,s*.337,.156,.882,.145,.197,.08);
      box(g,ink,s*.425,.462,.875,.628,.122,.128).rotation.z=s*.38;
      for(let i=0;i<3;i++){
        const x=s*(.24+i*.29),end=s*(.48+i*.41);
        rod(g,violet,[x,-.32,0],[end,-1.05+i*.16,.12],.226,.129);
        egg(g,0xff70ac,end,-1.05+i*.16,.13,.172,.165,.17);
      }
    }
    rod(g,ink,[0,-.31,.63],[0,-.31,1.08],.318,.358);
    torus(g,gold,0,-.31,1.09,.336,.076);
    egg(g,flat(0xff4740),0,-.31,1.09,.256,.256,.24);
  }else if(kind==='shark'){
    egg(g,0x457ca4,0,0,0,1.51,1.211,2.233);
    egg(g,snow,0,-.421,.599,1.37,.878,1.856);
    egg(g,ink,0,-.382,2.219,1.174,.55,.34);
    for(let j=-4;j<=4;j++)for(const s of [-1,1])cyl(g,snow,j*.218,-.36+s*.273,2.479-abs(j)*.043,.121,.319,.001,5).rotation.z=s>0?PI:0;
    for(const s of [-1,1]){
      egg(g,ink,s*.857,.46,1.539,.207,.195,.232);
      egg(g,snow,s*.84,.521,1.726,.059,.066,.05);
      egg(g,0x477593,s*1.417,-.022,-.21,1.19,.154,.58).rotation.z=-s*.321;
    }
    cyl(g,0x426b87,0,1.334,-.265,.693,1.413,.014,4);
  }else if(kind==='bird'){
    egg(g,snow,0,0,0,.45,.395,.64);egg(g,snow,0,.237,.418,.352,.342,.369);
    rod(g,gold,[0,.18,.712],[0,.138,1.164],.168,.034);
    for(const s of [-1,1]){
      egg(g,snow,.759*s,.245,0,.831,.125,.359).rotation.z=.295*s;
      egg(g,ink,s*.22,.34,.674,.066,.081,.071);
    }
  }else if(kind==='ball'){
    egg(g,slick(0x0786fe),0,0,0,.673,.674,.673);torus(g,flat(0x84feff),0,0,.057,.654,.045);
    egg(g,snow,-.238,.246,.591,.135,.083,.059);
  }else if(kind==='ring'){
    torus(g,flat(0xffe659),0,0,0,1,.026,'y');
  }else if(kind==='torpedo'){
    makeFish(g,flat(0xffc731));g.rotation.y=PI/2;
  }else if(kind==='heli'){
    egg(g,0xe94b33,0,0,0,1.454,1.129,2.17);
    egg(g,ink,0,.21,1.154,1.296,.815,1.115);rod(g,tomato,[0,0,-1],[0,.637,-5.2],.614,.17);
    const prop=group(o,0,1.357,0);o.userData.prop=prop;
    for(let j=0;j<2;j++)box(prop,ink,0,0,0,8.31,.071,.239).rotation.y=j*PI/2;
    for(const s of [-1,1]){box(g,ink,s*.936,-1.33,0,.123,.134,3.58);rod(g,ink,[s*.5,-.53,0],[s*.93,-1.33,0],.074)}
  }else if(kind==='cyclone'){
    for(let j=0;j<11;j++)torus(g,j%3?0xb7dae8:snow,.47*sin(j*.57),.46+j*.7,0,.35+j*.232,.2+j*.03,'y',20,6).rotation.z=sin(j)*.115;
  }else if(kind==='chute'){
    for(const s of [-1,1])rod(g,ink,[s*.241,0,0],[s*1.291,2.363,0],.026);
    for(let j=-2;j<=2;j++)egg(g,j%2?snow:red,j*.535,2.55-.12*j*j,0,.649,.687,1.337);
  }else if(kind==='ghost'){
    for(const z of [-.98,.98])torus(g,flat(0x88ffff),0,.55,z,.486,.039,'x',20,6);
    curve(g,flat(0xe2fcff),[[0,.56,.983],[0,1.12,.33],[0,1.17,-.773],[0,.56,-.98]],.044,12);
    egg(g,flat(0xbefaff),0,1.84,.17,.41,.476,.656,10);egg(g,flat(0xafffff),0,2.961,-.298,.534,.506,.606,10);
  }
  if(!['gap','wave','slap','ring','squid','shark','ball','bird','heli','cyclone','ghost','torpedo','chute'].includes(kind))shadow(g,0,0,2.77,2.14,.5);
  if(entry?.elite)seaRegalia53(o,g,kind);
  batch(g);return o;
}
