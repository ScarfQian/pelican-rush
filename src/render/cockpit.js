// 到这里海湾已准备好。预览直接使用 loop.js 中提升的函数，跳过战斗、读写存档和音频初始化。
if(harborPreview57){if(createRenderer591())previewLoop57();return}
// 第一人称单独使用近景相机，保持喙尖、车把和水炮都在前景内。
const hands=group(cockpit), fpBill=group(cockpit),grips59=[];
loft(fpBill,slick(0xffba21),[
  [-.182,0,-.188,.128,.05],[-.316,0,-.231,.125,.044],[-.532,0,-.307,.093,.043],
  [-.789,0,-.351,.059,.04],[-.84,0,-.373,.031,.024],[-.844,0,-.399,.004,.003]
],'z',5,26);
for(const s of [-1,1]){
  egg(fpBill,0xbe6922,s*.059,-.216,-.356,.011,.009,.038,14).rotation.y=s*.159;
  curve(hands,cyclePaint.bar,[[0,-.53,-.71],[s*.198,-.489,-.793],[s*.391,-.336,-.756],[s*.618,-.32,-.672]],.025);
  rod(hands,ink,[s*.382,-.333,-.744],[s*.621,-.322,-.669],.048);
  rod(hands,cyclePaint.cap,[s*.605,-.322,-.669],[s*.633,-.321,-.661],.049);
  curve(hands,ink,[[s*.364,-.334,-.741],[s*.333,-.401,-.883],[s*.163,-.489,-.893],[0,-.578,-.872]],.008,12);
  // 翼尖固定在握把上，承重和受冲击时只让靠身体的一端绕握点转动。
  const grip=group(hands,s*.482,-.312,-.692),wing=group(grip,-s*.482,.312,.692);
  grips59.push(grip);
  const arm=egg(wing,riderPaint.shade,s*.459,-.418,-.44,.107,.108,.314);
  arm.rotation.x=.32;arm.rotation.y=s*.13;
  egg(wing,riderPaint.tip,s*.487,-.312,-.692,.115,.081,.121);
  for(let k=0;k<3;k++){
    const digit=egg(wing,k===2?riderPaint.tip:0x30445a,s*(.43+k*.055),-.285,-.725,.044,.046,.091);
    digit.rotation.x=-.31;
  }
  for(let k=0;k<3;k++)egg(wing,riderPaint.down,s*(.423+k*.047),-.358,-.531,.048,.065,.127).rotation.x=.44;
  batch(wing);
  riderWrist(wing,s,.45,-.382,-.54,.32);
}
rod(hands,cyclePaint.frame,[0,-.504,-.712],[0,-.625,-.681],.049);
rod(hands,cyclePaint.cap,[-.054,-.523,-.716],[.054,-.523,-.716],.042);
const fpGun=waterGun(hands);fpGun.position.set(.315,-.303,-.805);fpGun.rotation.set(.135,.205,.038);fpGun.scale.setScalar(.656);
const bell=egg(hands,cyclePaint.cap,-.324,-.304,-.763,.081,.072,.08);
torus(hands,ink,-.324,-.315,-.763,.079,.008,'y',24);
egg(hands,alloy,-.324,-.233,-.763,.019,.012,.019,12);
batch(fpGun);batch(fpBill);

// 炮口挂水沿圆环向下滑，脱离后才下落。六滴共用一个实例网格，短促连发只刷新出水时间。
const barrelDrops59=(()=>{
  const bead=new T.Object3D();
  const pool=new T.InstancedMesh(geom('s8',()=>new T.SphereGeometry(1,8,6)),flat(0xffffff),6);
  const colors=[0x65e4ff,0xdeffff,0xffce31,0xfff6bd,0x50fbe5,0xcdfffc].map(c=>new T.Color(c));
  let last=-1;
  pool.frustumCulled=false;pool.visible=false;pool.instanceMatrix.setUsage(T.DynamicDrawUsage);
  fpGun.add(pool);
  return (age,q,tint=0)=>{
    pool.visible=false;
    if(q<1||!(age>=0&&age<=.54))return;
    if(tint!==last){
      for(let i=0;i<6;i++)pool.setColorAt(i,colors[tint*2+(i%3===0?1:0)]);
      pool.instanceColor.needsUpdate=true;last=tint;
    }
    pool.count=0;
    for(let i=0;i<Math.min(6,2*q);i++){
      const f=(age-.022*i)/.42;
      if(f<=0||f>=1)continue;
      const side=i%2?1:-1,roll=ease(f/.43),fall=Math.max(0,f-.43);
      const a=.45+.12*i+1.34*roll,r=(.018-.0013*i)*ease(f*8)*ease((1-f)*4);
      bead.position.set(side*(.155*sin(a)+.18*fall),.155*cos(a)-.96*fall*fall,
        -.602+.029*roll+.36*fall+.019*(i%3));
      bead.scale.set(r,r*(1+fall*2.2),r*1.31);bead.updateMatrix();
      pool.setMatrixAt(pool.count++,bead.matrix);
    }
    pool.visible=pool.count>0;
    if(pool.visible)pool.instanceMatrix.needsUpdate=true;
  };
})();

// 双翼分担转向、刹车和重炮的反作用力。低血量时呼吸只移动翼根和喙，不晃动瞄准线。
function gripPose59(brace,turn,breath,kick,side){
  for(let i=0;i<2;i++){
    const s=i?1:-1;
    grips59[i].rotation.set(brace+.19*breath+s*.15*turn-(i?.14:.057)*kick,
      .24*turn+s*(.046*brace+.053*breath)+.069*side,-.083*turn-s*.041*brace);
  }
}

// 从比赛返回时清掉瞄准、转向和后坐力留下的姿态。
function centerGarageCockpit(){
  hands.position.set(0,0,0);hands.rotation.set(0,0,0);hands.scale.setScalar(1);
  fpBill.position.set(0,-.031,0);fpBill.scale.x=1;fpBill.rotation.set(-.021,0,0);
  fpGun.position.set(.315,-.303,-.805);fpGun.rotation.set(.135,.205,.038);
  gripPose59(0,0,0,0,0);barrelDrops59(-1,0);
}
