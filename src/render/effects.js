// 角色特技、同伴与尾焰。
const aura=group(bike),jets=group(bike),dome=group(bike),petal=group(bird);
const glowMaterial=new T.MeshBasicMaterial({color:0xffd221,transparent:true,opacity:.089,depthWrite:false});
const glassShield=new T.MeshBasicMaterial({color:0x35edff,transparent:true,opacity:.072,depthWrite:false});
egg(dome,glassShield,0,1.875,-.24,1.245,2.041,2.127,28);
for(const z of [-.98,.98])torus(aura,flat(0xffdf3d),0,.551,z,.569,.032,'x',36);
egg(aura,glowMaterial,0,1.984,-.364,.897,1.974,1.849,28);
const engines=[],plumes=[];
// 尾焰与车轮拖影共用独立色板，换装不改动 paint 缓存里的武器或怪物材质。
const trailTint57=new T.MeshBasicMaterial({color:0x18bbff});
const wakeTint57=new T.MeshBasicMaterial({color:0x229dff});
const echoTint57=new T.MeshBasicMaterial({color:0x88ffff});
const echoLimits57=[1,2,4,6],smokeLimits57=[1,3,5,7];
const echoSlots57=Array.from({length:echoLimits57[3]},()=>({o:null,t:0,live:false}));
let lastTrail57='',nextEcho57=0;
function updateTrail57(){
  const color=cosmetic57()?.trail||'';
  if(color===lastTrail57)return;
  lastTrail57=color;
  trailTint57.color.set(color||0x18bbff);wakeTint57.color.set(color||0x229dff);echoTint57.color.set(color||0x88ffff);
}
function addEcho57(){
  const q=fxQuality57();
  if(echoes.length>=echoLimits57[q]||sim<nextEcho57)return;
  const e=echoSlots57.find(slot=>!slot.o);
  if(!e)return;
  const o=grab('ghost');
  if(!o.userData.rim57){
    const rim=flat(0x88ffff);
    o.traverse(m=>{if(m.material===rim)m.material=echoTint57});
    o.userData.rim57=true;
  }
  o.position.copy(bike.position);o.rotation.copy(bike.rotation);
  e.o=o;e.t=0;e.live=true;echoes.push(e);
  nextEcho57=sim+.205/echoLimits57[q];
}
for(const s of [-1,1]){
  const motor=group(jets,s*.368,.798,.945),jetshell=group(motor);
  engines.push(jetshell);
  rod(jetshell,gold,[0,0,-.455],[0,0,.255],.125,.166);
  torus(jetshell,alloy,0,0,.272,.148,.041);
  rod(jetshell,flat(0x25c8ff),[0,0,.163],[0,0,.297],.124);
  const plume=group(motor,0,0,.278);plumes.push(plume);
  rod(plume,trailTint57,[0,0,0],[0,0,1.799],.158,.004);
  rod(plume,flat(0xd5ffff),[0,.022,0],[0,.022,1.232],.149,.001);
  for(let i=0;i<6;i++){
    const feather=egg(petal,flat(i%2?0xffe84d:0xffc424),s*(.541+i*.205),2.06+i*.037,.26,.159,.091,.483-i*.024,12);
    feather.rotation.y=s*.578;
  }
}
const victoryFish=group(face,0,-.246,-1.683);makeFish(victoryFish,goldShell);
victoryFish.scale.setScalar(1.82);victoryFish.visible=false;
const duck=group(actors);
for(const z of [.479,-.479]){
  torus(duck,ink,0,.292,z,.245,.051,'x',24);
  for(let j=0;j<4;j++)rod(duck,alloy,[0,.292,z],[0,.292+.225*cos(j*1.57),z+.225*sin(j*1.57)],.014);
}
for(const [a,b] of [[[0,.292,.479],[0,.292,-.479]],[[0,.292,.479],[0,.643,.132]],[[0,.292,-.479],[0,.643,.132]],[[0,.292,-.479],[0,.962,-.366]]])rod(duck,red,a,b,.036);
egg(duck,gold,0,.868,.12,.316,.343,.386);
egg(duck,0xffd532,0,1.298,-.069,.333,.34,.36);
egg(duck,0xfa6114,0,1.226,-.39,.219,.094,.204);
egg(duck,red,0,1.533,-.061,.343,.156,.366);
for(const s of [-1,1]){
  egg(duck,ink,s*.247,1.32,-.261,.079,.081,.078);
  egg(duck,0xffef87,s*.251,.937,.044,.122,.13,.253);
}
batch(duck);duck.visible=false;
const brakeSmoke=[];
// 轮迹记录在赛道里程上，随路面起伏。刹车、落地和压弯共用一个定长实例池。
const tireWake58=(()=>{
  const tracks=Array.from({length:16},()=>({at:-1e3}));
  const mat=new T.MeshBasicMaterial({color:0x10283d,transparent:true,opacity:.49,depthWrite:false});
  const trail=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat,tracks.length);
  racingRoad.add(trail);trail.frustumCulled=false;trail.visible=false;
  let cursor=0,last=-1e3,x0=0,used=0;
  return (active,feel)=>{
    const q=fxQuality57();
    // 冰岛已由 islandMotion57 绘制冰痕，避免同一路面再叠一层深色胎印。
    if(!active||!q||reduced||G.flying||!G.chase||G.state!=='race'||travel<last||
      (endless&&!G.secret&&region53().slug==='ice')){
      last=-1e3;used=0;trail.visible=false;return;
    }
    const at=travel-.98;
    const marking=G.grounded&&!G.saved&&!G.super&&G.air<=0&&
      (feel.brake>.08||feel.land>.1||abs(feel.bend)>.17||G.slip>0||G.dodge>0);
    if(marking){
      const x=G.x+bend(travel)+.98*sin(bike.rotation.y),step=at-last;
      if(step>=(q===1?.38:.22)){
        const dx=x0-x;
        if(step<1.75&&abs(dx)<1.6){
          const track=tracks[cursor];
          track.at=at-step*.5;track.x=(x+x0)*.5;track.yaw=Math.atan2(dx,step);
          track.len=Math.hypot(dx,step)+.035;track.width=.078+feel.brake*.049;
          cursor=(cursor+1)%tracks.length;used=Math.min(tracks.length,used+1);
        }
        x0=x;last=at;
      }
    }else last=-1e3;
    trail.count=0;
    const count=Math.min(used,q===1?7:tracks.length),offset=bend(travel);
    for(let i=0;i<count;i++){
      const track=tracks[(cursor+tracks.length-1-i)%tracks.length],d=track.at-travel;
      if(d< -5.85||d>0){used=i;break}
      const pitch=Math.atan((levelY(d+.4)-levelY(d-.4))/.8);
      placeTile(trail,track.x-offset,levelY(d)+.022,-d,track.width*clamp((d+5.85)*.54,0,1),
        .009,track.len,track.yaw,pitch);
    }
    trail.visible=trail.count>0;
    if(trail.visible)trail.instanceMatrix.needsUpdate=true;
  };
})();
const dustMat=new T.MeshBasicMaterial({transparent:true,color:0xf6ffff,opacity:.29,depthWrite:false});
for(let i=0;i<7;i++)brakeSmoke.push(egg(bike,dustMat,0,.34,1.25,.14,.148,.19,8));
// 只读命中点和当前模型姿态。甲片共用一次实例绘制，弱点环不缩放碰撞节点。
const strikeScene59=(()=>{
  const caps=[0,6,14,24],limit=caps[3],temp=new T.Object3D(),tint=new T.Color();
  const chips=new T.InstancedMesh(geom('box',()=>new T.BoxGeometry(1,1,1)),flat(0xffffff),limit);
  chips.frustumCulled=false;chips.visible=false;chips.count=0;
  chips.setColorAt(0,tint);chips.instanceMatrix.setUsage(T.DynamicDrawUsage);
  chips.instanceColor.setUsage(T.DynamicDrawUsage);actors.add(chips);
  const parts=Array.from({length:limit},()=>({at:-1,p:new V(),v:new V()}));
  const falls=Array.from({length:3},()=>({ref:null,o:null,p:new V(),s:new V()}));
  const pulse=torus(actors,flat(0xffdc46),0,0,0,1,.057,'z',20,5),offset=new V();
  pulse.visible=false;
  let tick=-1,radius=0,split=false,cursor=0,last=-1;
  function clear(){
    if(last<0)return;
    for(const f of falls){f.ref=null;if(f.o)retire(f)}
    for(const b of parts)b.at=-1;
    pulse.visible=chips.visible=false;chips.count=0;tick=last=-1;
  }
  function strike(q,at,material,kill,heavy,perfect,weak){
    const quality=fxQuality57();
    if(!quality||reduced||G.state!=='race')return;
    const broken=material==='break',h=q.ref;
    if(kill&&h?.monsterId&&h.o&&!h.live&&h.d>1){
      const f=falls.find(v=>!v.o&&!v.ref);
      if(f){
        // 本帧先完成掉落、连锁与结算。下一帧再接管被击败模型，绝不复制敌人或延长判定。
        f.ref=h;f.at=sim;f.origin=travel;f.p.copy(h.o.position);f.s.copy(h.o.scale);
        f.side=h.x<G.x?-1:1;f.z=h.o.rotation.z;f.x=h.o.rotation.x;f.heavy=heavy;
        last=sim;
      }
    }
    if(q.type==='boss'&&!kill&&boss.visible&&(weak||broken)){
      tick=last=sim;radius=clamp(q.r,.45,1.75);split=broken;
      offset.subVectors(q.p,boss.position);offset.z+=.16;
      pulse.material=flat(broken?0xa7ffff:perfect?0xfff8ae:0xffd63a);
      pulse.position.copy(boss.position).add(offset);pulse.scale.setScalar(radius);
      pulse.visible=true;
    }
    if(!(broken||kill||perfect||heavy&&material==='armor'))return;
    const n=Math.min(caps[quality],broken||kill?quality*2+2:quality+1);
    const ice=material==='ice',armor=broken||material==='armor';
    last=sim;
    for(let i=0;i<n;i++){
      const b=parts[cursor];cursor=(cursor+1)%caps[quality];
      const angle=TAU*(i+sprayRand58()*.42)/n,speed=(heavy?6.8:4.6)*(1+sprayRand58());
      b.at=sim;b.life=.15+.07*sprayRand58();b.p.copy(at);b.origin=travel;
      b.v.set(cos(angle)*speed,sin(angle)*speed+1.9,1.8+sprayRand58()*4.5);
      b.size=clamp(q.r*.132,.069,.194)*(heavy?1.29:1);
      b.spin=(i%2?-1:1)*(8+sprayRand58()*12);b.angle=angle;
      b.tint=perfect&&i%2?0xffcb3a:ice?0xacffff:armor?(i%2?0xffffff:0x7998bd):h?.elite?0xffcf44:0x81ecff;
    }
  }
  function step(menu){
    if(last<0)return;
    const quality=fxQuality57();
    if(menu||reduced||!quality||sim<last||sim-last>.24){clear();return}
    if(pulse.visible){
      const t=(sim-tick)/(split?.18:.11);
      if(!boss.visible||t>=1)pulse.visible=false;
      else{
        pulse.position.copy(boss.position).add(offset);
        pulse.scale.setScalar(radius*(split?1+1.07*t:1-.61*ease(t)));
      }
    }
    for(const f of falls){
      if(f.ref){
        if(!f.ref.live&&f.ref.o){f.o=f.ref.o;f.ref.o=null}
        f.ref=null;
      }
      if(!f.o)continue;
      const t=(sim-f.at)/(f.heavy?.208:.166);
      if(t>=1||travel<f.origin||G.state!=='race'){retire(f);continue}
      const o=f.o,rise=(f.heavy?.94:.61)*4*t*(1-t);
      o.position.copy(f.p);o.position.x+=t*f.side*.73;o.position.y+=rise;
      o.position.z+=travel-f.origin-t*(f.heavy?2.5:1.4);
      o.rotation.z=f.z+f.side*1.34*t;o.rotation.x=f.x-.93*t;
      o.scale.copy(f.s).multiplyScalar(1-t*t);
    }
    chips.count=0;
    for(const b of parts){
      if(b.at<0)continue;
      const age=sim-b.at,t=age/b.life;
      if(t>=1||travel<b.origin){b.at=-1;continue}
      if(chips.count>=caps[quality])continue;
      const k=b.size*(1-t*t);
      temp.position.copy(b.p).addScaledVector(b.v,age);
      temp.position.y-=11*age*age;temp.position.z+=travel-b.origin;
      temp.rotation.set(b.spin*age,b.angle,b.angle+b.spin*age);
      temp.scale.set(.92*k,1.77*k,.27*k);temp.updateMatrix();
      chips.setMatrixAt(chips.count,temp.matrix);chips.setColorAt(chips.count++,tint.set(b.tint));
    }
    chips.visible=chips.count>0;
    if(chips.visible){chips.instanceMatrix.needsUpdate=true;chips.instanceColor.needsUpdate=true}
  }
  return {clear,step,strike};
})();
const strikeFx59=strikeScene59.strike;
// 每一层只在首次使用时装配。独立挂点跟随现有关节换装，不覆盖骑手、车架和炮身的色板。
const syncFormRig54=(()=>{
  const tiers=[[]],turrets=[],wings=[];
  const ice=flat(0x96ffff),blue=flat(0x229dff),violet=flat(0xdcb0ff);
  const navy=metal(0x133366),gilt=metal(0xffba27),sunlit=flat(0xffed96);
  let current=0,wake;
  function dress(n){
    const parts=tiers[n]=[];
    function attach(root,x,y,z){
      const o=group(root,x,y,z);parts.push(o);return o;
    }
    const sides=[-1,1];
    if(n===1){
      wake=attach(bike,0,.57,1.08);
      const grips=attach(hands);
      for(const wheel of wheelsets){
        const rim=attach(wheel);
        for(const s of sides){
          torus(rim,blue,s*.071,0,0,.468,.018,'x',24,6);
          for(let j=0;j<4;j++){
            const a=j*PI/2;
            rod(rim,ice,[s*.08,.15*cos(a),.15*sin(a)],[s*.08,.43*cos(a+.48),.43*sin(a+.48)],.03,.008,5);
          }
        }
      }
      for(const s of sides){
        rod(wake,wakeTint57,[s*.15,.06,0],[s*.23,.015,1.85],.061,.004,6);
        rod(wake,ice,[s*.155,.08,0],[s*.205,.07,1.21],.044,.003,6);
        rod(grips,blue,[s*.36,-.293,-.751],[s*.55,-.253,-.699],.031,.016,6);
        rod(grips,ice,[s*.35,-.267,-.75],[s*.505,-.238,-.71],.009,.006,6);
      }
    }else if(n===2){
      const cuffs=attach(hands);
      for(const {s,flipper} of flippers){
        const armor=attach(flipper);
        for(let k=0;k<3;k++){
          const z=-.22-k*.192,y=.035-k*.088;
          const scale=1-k*.13;
          egg(armor,alloy,s*.202,y,z,.088,.143*scale,.217,10).rotation.x=-.36;
          rod(armor,ice,[s*.267,y+.077,z+.078],[s*.25,y-.073,z-.143],.027,.003,5);
          egg(cuffs,alloy,s*(.42+k*.06),-.244,-.675,.038,.031,.105-k*.011,10).rotation.x=.37;
        }
      }
    }else if(n===3){
      // 镜头前的两根副炮靠车把外沿布置，给准星和喙尖留出空间。
      for(const close of [false,true]){
        const pod=close?attach(hands,0,-.217,-.84):attach(bird,0,1.75,.46);
        turrets.push({pod,z:pod.position.z,close});
        if(close)pod.scale.setScalar(.39);
        for(const s of sides){
          const x=s*(close?1.39:.762);
          rod(pod,navy,[x-s*.28,-.23,.05],[x,0,0],.071,.088,8);
          rod(pod,navy,[x,0,.32],[x,0,-.86],.141,.109,10);
          rod(pod,alloy,[x,0,.14],[x,0,-.41],.151,.15,10);
          torus(pod,violet,x,0,-.83,.108,.024,'z',12,5);
          torus(pod,violet,x,0,.32,.121,.021,'z',12,5);
          egg(pod,ice,x,0,.328,.075,.075,.025,8);
        }
      }
    }else if(n===4){
      const crown=attach(face,0,.709,.018);
      torus(crown,gilt,0,0,0,.462,.059,'y',24,6);
      torus(crown,sunlit,0,.063,0,.464,.018,'y',24,6);
      for(let j=0;j<8;j++){
        const a=j*PI/4,x=sin(a),z=cos(a),height=j%2?.201:.324;
        rod(crown,gilt,[.44*x,.03,.44*z],[.497*x,height,.497*z],.135,.014,5);
        rock(crown,j%2?sunlit:ice,.497*x,height,.497*z,.045,.059,.045);
      }
      const crest=attach(hands,-.323,-.213,-.757);
      torus(crest,gilt,0,0,0,.075,.015,'y',16,5);
      for(const j of [-1,0,1]){
        rod(crest,gilt,[.055*j,0,0],[.092*j,j?.076:.107,0],.042,.003,5);
      }
      rock(crest,ice,0,.043,.03,.026,.032,.018);
    }else if(n===5){
      const shell=attach(bird),gauntlets=attach(hands);
      for(const s of sides){
        for(let i=0;i<3;i++){
          const x=s*(.31+.054*i),y=1.67+.154*i,z=.852-i*.077;
          egg(shell,navy,x,y,z,.196,.162,.411,12).rotation.z=s*.32;
          rod(shell,blue,[x-.105*s,y+.045,z+.34],[x+.081*s,y+.083,z+.316],.023,.005,6);
        }
        egg(gauntlets,navy,s*.466,-.306,-.555,.131,.077,.124,12).rotation.x=.36;
        torus(gauntlets,blue,s*.466,-.239,-.575,.056,.009,'y',16,5);
        rock(gauntlets,ice,s*.466,-.231,-.575,.029,.021,.038);
      }
    }else if(n===6){
      const lift=attach(bike),tips=attach(hands);
      for(const z of [-.98,.98]){
        torus(lift,ice,0,-.049,z,.277,.019,'y',24,5);
        torus(lift,sunlit,0,-.024,z,.185,.013,'y',18,5);
      }
      for(const s of sides){
        const wing=attach(bird,s*.367,2.094,.792);
        wings.push({wing,s});
        for(let i=0;i<5;i++){
          const tip=[s*(1.30-i*.129),.684-i*.229,.41+i*.05];
          const base=[s*.062*i,-i*.057,0];
          rod(wing,i%2?sunlit:ice,base,tip,.129-.013*i,.005,5);
          rod(wing,gilt,base,[tip[0]*.64,tip[1]*.71,tip[2]*.81],.065,.005,5);
          rod(tips,i%2?sunlit:ice,[s*.417,-.318,-.641],[s*(.696-i*.036),-.129-i*.031,-.842],.024,.001,5);
        }
      }
    }else if(n===7){
      const fins=attach(bike,0,.74,1.19);
      for(const s of sides){
        rod(fins,navy,[s*.13,.12,-.18],[s*.58,.74,.47],.122,.015,6);
        rod(fins,violet,[s*.21,.26,-.04],[s*.58,.76,.48],.051,.009,6);
        rock(fins,ice,s*.32,.55,.32,.064,.15,.074);
      }
    }else if(n===8){
      const storm=attach(bird,0,2.28,.94);
      for(const s of sides)for(const [i,p] of [[0,.77],[1,1.06]]){
        const y=.48-i*.11;
        rod(storm,violet,[s*p,y-.23,0],[s*(p+.26),y+.15,0],.061,.011,5);
        rod(storm,ice,[s*(p+.21),y+.07,0],[s*(p+.51),y+.14,0],.047,.003,5);
      }
    }else if(n===9){
      const halo=attach(face,0,1.19,.02);
      torus(halo,gilt,0,0,0,.58,.026,'y',28,6);
      torus(halo,ice,0,.048,0,.514,.012,'y',28,5);
      for(let i=0;i<6;i++)rock(halo,sunlit,.58*sin(i*PI/3),.045,.58*cos(i*PI/3),.058,.11,.058);
    }
    for(const layer of parts)batch(layer);
  }
  return (t,menu)=>{
    const stage=visualForm54();
    if(stage!==current){
      for(let i=1;i<=stage;i++)if(!tiers[i])dress(i);
      for(let i=1;i<tiers.length;i++)for(const o of tiers[i])o.visible=i<=stage;
      current=stage;
    }
    if(!stage)return 0;
    const motion=reduced?0:1;
    wake.scale.z=(menu?.63:clamp(G.v/10,.34,1.32))*(1+motion*.084*sin(t*18));
    if(stage>=3){
      const kick=menu?0:motion*powerClock54.flash;
      for(const {pod,z,close} of turrets)pod.position.z=z+kick*(close?.24:.68);
    }
    if(stage<6)return 0;
    for(const {wing,s} of wings){
      wing.rotation.z=s*(.08+motion*.09*sin(4*t));
      wing.scale.x=!menu&&G.chase?(aspect<1?.64:.83):1;
    }
    // 整车同步悬浮，车轮、曲柄和叉架仍共用轴心，碰撞只看原有 G.air。
    return .117+motion*.031*sin(3*t);
  };
})();
function pose(dt,menu=false){
  strikeScene59.step(menu);
  const active=!menu,win=active&&G.faceWin,superOn=active&&G.super>0;
  const flying=active&&endless&&G.flying;
  const ride=sampleRide58(menu);
  const wing=win?1.95:flying?1.32:superOn?1.18:active&&G.gliding?1.31:ride.brake*.52;
  const t=menu?homeT:sim;
  if(menu||!G.dodge)nextEcho57=0;
  if(bike.visible||G.dodge)updateTrail57();
  const float54=syncFormRig54(t,menu);
  duck.visible=active&&(G.pet||ability('duck'));
  secondTurret.visible=G.pet&&ability('duck');
  duck.position.set(G.x+(G.x>2?-1.28:1.28),.043+.048*sin(t*9.4)+G.air*(flying?1:.64),G.chase?.66:-2.69);
  duck.rotation.z=sin(t*7)*.062;
  if(active&&!bike.visible&&!G.dodge&&!echoes.length){tireWake58(false,ride);return}
  flexBike58(ride.load,ride.steer,ride.kick,ride.shock);
  for(const {flipper,s} of flippers){
    const factor=menu?0:reduced?wing:approach(flipper.userData.spread||0,wing,13,dt);
    flipper.userData.spread=factor;
    flipper.rotation.order='YZX';flipper.rotation.y=-s*factor*.964;
    const flap=reduced?0:win?.138*sin(t*10):flying?.111*sin(t*7.5):.077*sin(t*5.78);
    flipper.rotation.z=s*factor*((win?.691:flying?.115:.16)+flap);
    flipper.scale.z=1+(win?.36:aspect<1?.085:.17)*factor;
  }
  for(const o of spirals){o.visible=active&&G.dizzy>0;o.rotation.z=sim*7}
  pouch.scale.y=1+(active?Math.min(.31,G.fish*.019):0);
  bird.rotation.x=menu?0:-clamp((G.v-7)*.012,0,.094)-.088*ride.brake-.042*ride.land+.061*ride.shock+.021*ride.kick;
  bird.position.z=-1.53*bird.rotation.x;
  bird.rotation.z=-ride.bend*.24+ride.side*.041;
  bird.position.x=-1.55*bird.rotation.z;
  if(active){
    const grade=flying?0:Math.atan((levelY(.98)-levelY(-.98))/1.96);
    const bank=reduced?0:-ride.bend+.014*cos(pedalPhase)+.047*ride.side;
    bike.rotation.z=bank;
    bike.rotation.x=G.trick&&!reduced?ease(G.spin/G.spinTotal)*TAU:
      grade*clamp(1-G.air,0,1)+(reduced?0:clamp(G.vy*.022,-.15,.21));
    bike.position.y=G.air+(G.air>0?.28*abs(sin(bike.rotation.x)):0);
    bike.rotation.y=-ride.steer+(flying?0:yawAt(0)*.63)+(G.slip&&!reduced?.181*sin(sim*7):0);
    groundShadow.visible=G.chase&&!flying;
    groundShadow.rotation.set(grade,bike.rotation.y,0,'YXZ');
    bike.position.x=groundShadow.position.x=G.x;
    groundShadow.scale.setScalar(1-.074*Math.min(G.air,4));
    if(G.dodge&&!reduced)addEcho57();
    for(const e of echoes){
      e.t+=dt;e.o.position.z+=dt*G.v;e.o.scale.setScalar(Math.max(.01,1-e.t/.21));if(e.t>.203)e.live=false;
    }
    sweep(echoes);
  }else{
    bike.position.y=0;bike.rotation.x=0;groundShadow.scale.setScalar(1);
    groundShadow.rotation.x=0;
  }
  tireWake58(active,ride);
  bike.position.y+=float54;
  victoryFish.visible=win;
  aura.visible=active&&(superOn||G.inv>0);petal.visible=superOn;
  jets.visible=active&&(superOn||G.boosting||G.wave58>0);
  dome.visible=active&&!!G.shield;
  engines.forEach(o=>o.visible=superOn);
  plumes.forEach((o,i)=>o.scale.z=(superOn?1:.64)*(reduced?.91:.91+.216*sin(t*31+i)));
  brakeSmoke.forEach((o,i)=>{
    o.visible=active&&!reduced&&!flying&&!G.saved&&G.grounded&&G.air===0&&i<smokeLimits57[fxQuality57()]&&
      (ride.brake>.15||(G.land>0&&G.landForce>.65)||abs(ride.bend)>.28);
    if(!o.visible)return;
    const f=(t*2.7+i*.147)%1;
    o.position.set(.135*sin(i*3.22),.149+.51*f,1.16+1.339*f);o.scale.setScalar(.094+f*.274);
  });
  if(menu)for(const update of attachments)update();
}
const originalSky=sky.material;
const stormSky=new T.MeshBasicMaterial({side:T.BackSide,fog:false,depthWrite:false,color:0x435a79});
const rainColor=new T.Color(0x70869d),sunColor=new T.Color(0xb5ebf8);
function stageFx(dt){
  // 天气在镜头与海岸更新前切换，换段无需等新一圈的 setRegion53。
  if(endless&&G.state!=='home'){
    archipelago53.weather(dt);
    return;
  }
  const w=G.state==='home'?0:storm();
  G.weather=G.state==='home'?0:approach(G.weather||0,w,2.06,dt);
  const f=G.weather;
  scene.fog.color.copy(sunColor).lerp(rainColor,f);
  scene.fog.density=.0092+.0178*f;
  sky.material=f>.43?stormSky:originalSky;
  sun.color.setHex(0xfff0d6);
  sun.intensity=2.18-f*1.39+(G.boltFlash?2:0);
  if(f>.51&&!reduced&&fxRandom58()<dt*.18)G.boltFlash=.102;
}
function celebration(dt){
  G.champ+=dt;sim+=dt;travel+=dt*5.4;
  G.lean=0;pedal(dt,4.4,sim,0);pose(dt);roadFrame();coast(0,dt,false);
  view.clearViewOffset();view.aspect=aspect;view.fov=aspect<1?61:39;
  const a=2.34+.41*sin(G.champ*.696),r=aspect<.7?8:6.53;
  view.position.set(r*sin(a),2.72,r*cos(a));view.lookAt(0,1.857,-.29);view.updateProjectionMatrix();
  ctx.clearRect(0,0,W,H);
  for(let j=0;j<6;j++){
    const t=(G.champ+j*.362)%1.49;
    ctx.save();ctx.globalAlpha=Math.max(0,1-t/1.25);ctx.translate(W*(.14+.716*(j%2)+.048*sin(j*2)),H*(.119+.14*Math.floor(j/2)));
    ctx.fillStyle=['#ffe241','#f8fcff','#ff7256'][j%3];
    for(let i=0;i<24;i++)ctx.fillRect(114*t*cos(i*TAU/24),114*t*sin(i*TAU/24)+42*t*t,5,5);
    ctx.restore();
  }
  for(const p of fireworks){
    p.y+=p.v*dt;ctx.save();ctx.translate(W*p.x+24*sin(G.champ*3+p.angle),p.y*H);
    ctx.rotate(p.angle+G.champ*4);ctx.fillStyle=p.color;ctx.fillRect(0,0,p.size,p.size*1.61);ctx.restore();
  }
  ctx.save();ctx.textAlign='center';ctx.lineJoin='round';ctx.font='1000 '+clamp(W*.064,26,63)+'px sans-serif';
  ctx.lineWidth=9;ctx.strokeStyle='#112c49';ctx.fillStyle='#ffdd43';
  ctx.strokeText('珊瑚湾大捷！',W*.5,H*.166);ctx.fillText('珊瑚湾大捷！',W*.5,H*.166);ctx.restore();
  if(G.champ>3.55)endGame('海湾冠军');
}
