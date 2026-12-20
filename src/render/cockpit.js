// 到这里海湾已准备好。预览直接使用 loop.js 中提升的函数，跳过战斗、读写存档和音频初始化。
if(harborPreview57){previewLoop57();return}
// 第一人称单独使用近景相机，保持喙尖、车把和水炮都在前景内。
const hands=group(cockpit), fpBill=group(cockpit);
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
  const arm=egg(hands,riderPaint.shade,s*.459,-.418,-.44,.107,.108,.314);
  arm.rotation.x=.32;arm.rotation.y=s*.13;
  egg(hands,riderPaint.tip,s*.487,-.312,-.692,.115,.081,.121);
  for(let k=0;k<3;k++){
    const digit=egg(hands,k===2?riderPaint.tip:0x30445a,s*(.43+k*.055),-.285,-.725,.044,.046,.091);
    digit.rotation.x=-.31;
  }
  for(let k=0;k<3;k++)egg(hands,riderPaint.down,s*(.423+k*.047),-.358,-.531,.048,.065,.127).rotation.x=.44;
  riderWrist(hands,s,.45,-.382,-.54,.32);
}
rod(hands,cyclePaint.frame,[0,-.504,-.712],[0,-.625,-.681],.049);
rod(hands,cyclePaint.cap,[-.054,-.523,-.716],[.054,-.523,-.716],.042);
const fpGun=waterGun(hands);fpGun.position.set(.315,-.303,-.805);fpGun.rotation.set(.135,.205,.038);fpGun.scale.setScalar(.656);
const bell=egg(hands,cyclePaint.cap,-.324,-.304,-.763,.081,.072,.08);
torus(hands,ink,-.324,-.315,-.763,.079,.008,'y',24);
egg(hands,alloy,-.324,-.233,-.763,.019,.012,.019,12);
batch(fpGun);batch(fpBill);

// 从比赛返回时清掉瞄准、转向和后坐力留下的姿态。
function centerGarageCockpit(){
  hands.position.set(0,0,0);hands.rotation.set(0,0,0);hands.scale.setScalar(1);
  fpBill.position.set(0,-.031,0);fpBill.scale.x=1;fpBill.rotation.x=-.021;
  fpGun.position.z=-.805;fpGun.rotation.set(.135,.205,.038);
}
