// 图鉴与赛道共用同一套造型。批处理仅合并静态部件，活动关节以局部轴心旋转。
function regalia53(o,y,r){
  const c=group(o,0,y,0),light=flat(0xffea52);
  torus(c,gold,0,0,0,r,.075,'y',20,5);
  for(let n=0;n<6;n++){
    const x=r*cos(n*PI/3),z=r*sin(n*PI/3);
    cyl(c,gold,x,.12,z,.15,.32,.012,5);
    egg(c,n%2?light:flat(0x5affff),x,.3,z,.064,.073,.064,8);
  }
  batch(c);return c;
}
function seaRegalia53(o,g,kind){
  const crab=kind==='crab',c=regalia53(o,crab?1.24:1.36,crab?.48:.57);
  if(crab){
    egg(g,metal(gold),0,.58,-.09,.79,.37,.5,14);
    for(const s of [-1,1]){
      torus(g,gold,s*.9,.8,.4,.22,.065,'y',12,5);
      rock(g,flat(0xffeb66),s*.38,.59,.39,.17,.14,.09);
    }
  }else{
    torus(g,metal(gold),0,.64,0,.91,.095,'y',20,6);
    for(const s of [-1,1])rod(g,gold,[s*.68,-.34,.4],[s*1.3,.4,.3],.22,.025,6);
  }
  o.userData.pose53=t=>{c.rotation.y=t*2};
}

function sculptBolt53(g,k){
  const hot=flat(0xff6627),cold=flat(0x75f5ff),lime=flat(0xbdff3a);
  if(k==='banana'){
    for(let i=0;i<4;i++){
      const p=group(g);p.rotation.y=i*PI/2;
      rod(p,gold,[0,.36,0],[.33,-.22,0],.13,.18,7);
      rod(p,gold,[.33,-.22,0],[.69,-.1,0],.18,.035,7);
    }
    cyl(g,0x663b24,0,.46,0,.09,.26);
  }else if(k==='snow'){
    rock(g,pearl,0,0,0,.73,.73,.73,1);
    for(let i=0;i<3;i++)box(g,0x35a6ce,0,0,.706,.082,.72,.05).rotation.z=i*PI/3;
  }else if(k==='fire'||k==='magma'){
    rock(g,k==='fire'?hot:0x693b3a,0,0,0,.54,.54,.54);
    for(let i=0;i<5;i++){
      const x=.39*cos(i*TAU/5),y=.39*sin(i*TAU/5);
      rod(g,i%2?hot:flat(0xffc537),[x,y,.24],[x*.57,y*.57,-1.02],.21,.005,6);
    }
    torus(g,hot,0,0,.34,.36,.06,'z',12,5);
  }else if(k==='rocket'){
    rod(g,alloy,[0,0,-.68],[0,0,.38],.3,.34);
    rod(g,tomato,[0,0,.38],[0,0,.92],.34,.035);
    for(const s of [-1,1])box(g,tomato,s*.37,0,-.45,.52,.12,.44).rotation.y=s*.5;
    rod(g,hot,[0,0,-.67],[0,0,-1.5],.22,.02,7);
    torus(g,hot,0,0,.28,.348,.049);
  }else if(k==='ghost'||k==='skull'){
    egg(g,k==='ghost'?flat(0x4cffa6):snow,0,.1,0,.51,.51,.45,12);
    box(g,pearl,0,-.29,0,.58,.42,.5);
    for(const s of [-1,1])egg(g,ink,s*.19,.09,.41,.133,.17,.055,8);
    for(let i=-1;i<=1;i++)rod(g,flat(0x4cffa6),[i*.25,.15,0],[i*.45,.56,-1.11],.19,.015,6);
  }else if(k==='gust'){
    for(let i=0;i<4;i++)torus(g,i%2?cold:snow,0,.35-i*.22,0,.64-i*.13,.084,'y',14,5).rotation.x=.25;
  }else{
    const c=({ice:cold,sting:lime,spine:flat(0xffdf63),pulse:flat(0xff3474),shock:flat(0xc384ff),spear:flat(0xffed78)})[k];
    const laser=k==='pulse'||k==='shock';
    rod(g,c,[0,0,-.87],[0,0,.89],laser?.2:.3,laser?.19:.025,6);
    for(const s of [-1,1])rod(g,c,[0,0,0],[s*.42,.1,-.72],.14,.01,5);
    torus(g,c,0,0,-.28,.45,.058,'z',laser?14:4,5);
    egg(g,snow,0,0,.45,.12,.12,.45,8);
  }
}

function sculptMonster53(o,g,spec){
  const {id,elite,map,cy}=spec;
  const sides=[-1,1],motions=[],ice=0x73dffe,ember=0xfe502c,jade=0x1ed584,
    glow=flat(0x66ffff),coral=flat(0xff6668),sunny=flat(0xffdc45),spirit=flat(0x77ffca);
  const oval=(p,c,x,y,z,w,h,d)=>egg(p,c,x,y,z,w,h,d,12);
  const orb=(p,c,x,y,z,r)=>egg(p,c,x,y,z,r,r,r,10);
  const bar=(p,c,a,b,r,u=r)=>rod(p,c,a,b,r,u,7);
  const ring=(p,c,x,y,z,r,t=.052,axis='z')=>torus(p,c,x,y,z,r,t,axis,16,5);
  function eyes(p,y,z,x=.24,size=.145,angry=true){
    for(const s of sides){
      oval(p,snow,s*x,y,z,size,size*1.1,size*.67);
      oval(p,tyre,s*(x-.015),y,z+size*.55,size*.57,size*.75,size*.41);
      orb(p,snow,s*(x-.02),y+.041,z+size*.92,size*.18);
      if(angry)box(p,ink,s*x,y+size*.8,z+size*.58,size*2.2,.07,.07).rotation.z=s*.34;
    }
  }
  function crest(p,y,z,c,r=.25){
    ring(p,gold,0,y,z,r);
    rock(p,c,0,y,z+.02,r*.8,r*.94,r*.76);
  }
  function wings(y,z,len,c,tip,mode){
    for(const s of sides){
      const wing=group(o,s*.37,y,z);
      if(mode==='insect'){
        for(const q of sides)oval(wing,c,s*len*.52,.12,q*.28,len*.67,.076,.29).rotation.y=q*s*.34;
      }else if(mode==='bat'){
        bar(wing,tip,[0,0,0],[s*len*.55,.46,0],.115,.077);
        bar(wing,tip,[s*len*.55,.46,0],[s*len,.18,0],.077,.017);
        for(let k=0;k<3;k++){
          const x=s*len*(.21+.27*k);
          rock(wing,c,x,.02*k,-.03,.34*len,.46-.04*k,.106).rotation.z=s*(.61-k*.36);
          bar(wing,tip,[s*len*.5,.38,0],[x,-.42+k*.065,.01],.052,.012);
        }
      }else{
        oval(wing,c,s*len*.41,0,0,len*.53,.21,.45);
        for(let i=0;i<4;i++){
          const l=len*(.49-.06*i);
          oval(wing,i%2?tip:c,s*(.6*len-.084*i),-.025*i,.28-i*.225,l,.118,.16).rotation.y=s*.16*i;
        }
      }
      batch(wing);
      const flutter=mode==='insect'?29:mode==='bat'?11:7.5;
      motions.push((t,wind,dive)=>{wing.rotation.z=s*(.22+sin(t*flutter)*(mode==='insect'?.68:.41)-dive*.83+wind*.14)});
    }
  }
  function legs(c,span,y,z,boot=ink){
    for(const s of sides)for(const n of sides){
      const limb=group(o,s*span,y,n*z);
      bar(limb,c,[0,0,0],[s*.09,.16-y,n*.08],.175,.112);
      oval(limb,boot,s*.09,.135-y,n*.08+.06,.17,.125,.24);
      motions.push((t,wind,dive)=>{limb.rotation.x=s*n*.46*sin(14*t)*(1-wind*.7+dive*.38)});
    }
  }
  function plumes(y,z,c){
    for(let j=-1;j<=1;j++)bar(g,c,[j*.13,y,z],[j*.35,y+.45-abs(j)*.12,z-.23],.133,.012);
  }
  if(spec.y===0&&id!=='sandLarva'&&id!=='flytrap')shadow(g,0,0,spec.w*2.75,2,.38);
  if(id==='boar'||id==='boarKing'||id==='hound'){
    const dog=id==='hound',skin=dog?0x364e83:elite?0xb34a17:0x844128,cap=dog?metal(0x8caac2):elite?metal(gold):0x394553;
    legs(skin,.39,.85,.46,dog?glow:charcoal);
    oval(g,skin,0,.84,-.21,.72,.57,1.08);
    for(let n=0;n<3;n++)rock(g,cap,0,1.13,-.9+n*.426,.79,.42,.39);
    oval(g,skin,0,.91,.65,.65,.57,.63);
    for(const s of sides){
      bar(g,skin,[s*.42,1.18,.45],[s*.7,1.63,.13],.207,.018);
      if(!dog){
        bar(g,snow,[s*.35,.61,1.05],[s*.69,.79,1.26],.123,.09);
        bar(g,snow,[s*.69,.79,1.26],[s*.71,elite?1.42:1.1,1.23],.09,.007);
      }else{
        bar(g,coral,[s*.37,.74,1],[s*.34,.4,1.16],.109,.018);
        ring(g,glow,s*.68,.9,.35,.22,.056,'x');
      }
    }
    const visor=group(o,0,1.38,.61);
    rock(visor,cap,0,-.19,.31,.62,.26,.37);
    box(visor,dog?coral:gold,0,-.15,.65,.79,.087,.091);
    motions.push((t,w,a)=>{visor.rotation.x=-.96*a+.24*w});
    oval(g,dog?ink:0xf99779,0,.76,1.19,.378,.24,.235);
    for(const s of sides)oval(g,dog?glow:ink,s*.14,.77,1.41,.055,.084,.035);
    eyes(g,1.02,1.148,.31,.126);
    if(elite)plumes(1.44,-.56,gold);
  }else if(id==='monkey'){
    const fur=0x95421a,face=0xffca81;
    oval(g,fur,0,.77,0,.53,.69,.46);
    orb(g,fur,0,1.51,.02,.62);
    oval(g,face,0,1.405,.46,.53,.47,.23);
    eyes(g,1.5,.648,.2,.13,false);
    oval(g,ink,0,1.21,.66,.177,.076,.056);
    for(const s of sides){
      orb(g,fur,s*.58,1.55,0,.274);orb(g,face,s*.61,1.55,.133,.164);
      oval(g,face,s*.32,.16,.19,.26,.153,.3);
      const arm=group(o,s*.422,1.01,.04);
      bar(arm,fur,[0,0,0],[s*.39,.53,.31],.15);orb(arm,face,s*.39,.53,.31,.2);
      if(s>0){
        const fruit=group(arm,.39,.66,.3);fruit.scale.setScalar(.66);sculptBolt53(fruit,'banana');
        motions.push((t,w,a)=>{fruit.visible=a<.5});
      }
      motions.push((t,w,a)=>{arm.rotation.x=.27*sin(4*t)-.64*w+1.62*a});
    }
    curve(g,fur,[[0,.45,-.38],[-.58,.32,-.73],[-1,.88,-.8],[-.82,1.19,-.73],[-.67,1,-.68]],.092,12,6);
  }else if(id==='flytrap'){
    // 花头跟随命中盒，根留在路肩。两段花茎经弯折点接到下颚。
    const root=group(o),lower=cyl(o,0x288452,0,0,0,.18,1),upper=cyl(o,jade,0,0,0,.15,1);
    shadow(root,0,0,1.8,1.4,.38);
    for(const s of sides){
      oval(root,0x207754,s*.43,.25,0,.65,.16,.38).rotation.z=s*.33;
      oval(root,jade,s*.31,.4,-.28,.16,.53,.17).rotation.z=-s*.54;
    }
    function stem(segment,x,y,dx,dy){
      segment.position.set(x+dx*.5,y+dy*.5,0);
      segment.scale.y=Math.hypot(dx,dy)+.05;
      segment.rotation.z=-Math.atan2(dx,dy);
    }
    motions.push((t,w,a,offset)=>{
      root.position.x=offset;
      const x=.55*offset,y=.76+.59*a+.25*w;
      stem(lower,offset,.12,x-offset,y-.12);
      stem(upper,x,y,-x,1.28-y);
    });
    for(let n=0;n<8;n++){
      const a=n*PI/4;
      oval(g,n%2?gold:0xff9d22,.71*sin(a),1.36+.71*cos(a),-.17,.26,.46,.16).rotation.z=-a;
    }
    for(const s of sides){
      const jaw=group(o,0,1.29,-.16);
      oval(jaw,tomato,0,s*.21,.53,.665,.31,.49);
      oval(jaw,0x631530,0,s*.056,.619,.62,.101,.458);
      for(let i=-2;i<=2;i++)bar(jaw,snow,[.2*i,s*.13,.99-.03*i*i],[.2*i,-s*.128,.99-.03*i*i],.081,.003);
      if(s>0)eyes(jaw,.38,.8,.25,.154);
      batch(jaw);
      motions.push((t,w,a)=>{jaw.rotation.x=-s*(.19+.08*sin(8*t)+w*.56+a*.25)});
    }
  }else if(id==='hornet'||id==='queenBee'){
    function bee(p){
      oval(p,gold,0,0,0,.55,.49,.82);
      for(const z of [-.42,-.1,.2])ring(p,ink,0,0,z,.47-.35*z*z,.091);
      orb(p,ink,0,.037,.55,.49);eyes(p,.14,.97,.217,.148);
      bar(p,flat(0xcaff3c),[0,-.089,.89],[0,-.29,1.46],.14,.009);
      for(const s of sides)bar(p,ink,[s*.17,.36,.5],[s*.39,.72,.33],.052,.021);
    }
    bee(g);wings(.19,-.14,elite?1.42:1.04,elite?0xf9ecab:pearl,snow,'insect');
    for(const s of sides){
      const b=group(o,s,0,-.22),v=elite?.55:.4;b.scale.setScalar(v);bee(b);
      for(const q of sides)oval(b,pearl,q*.77,.32,0,.56,.08,.305).rotation.z=q*.36;
      batch(b);
      motions.push(t=>{b.position.set(s*(1.12+.25*sin(t*4)),s*.49*cos(t*4),-.57+s*.48*sin(t*4));b.rotation.z=s*.24*cos(t*14)});
    }
  }else if(id==='penguin'||id==='penguinChief'){
    const coat=elite?0x2468b2:0x1c3252,scarf=elite?gold:0xfe493c;
    oval(g,coat,0,.79,0,.53,.72,.47);oval(g,snow,0,.72,.29,.42,.55,.24);
    orb(g,coat,0,1.31,.1,.446);eyes(g,1.354,.493,.168,.121,false);
    bar(g,gold,[0,1.21,.49],[0,1.15,.917],.156,.026);ring(g,scarf,0,1.064,0,.46,.099,'y');
    if(elite){oval(g,ice,0,1.61,.09,.48,.25,.48);box(g,gold,0,1.54,.51,1.01,.1,.29)}
    for(const s of sides){
      oval(g,coat,s*.59,.84,.08,.169,.52,.23).rotation.z=s*.88;
      box(g,scarf,s*.32,.084,0,.224,.119,1.81);
      box(g,scarf,s*.32,.196,.97,.224,.12,.44).rotation.x=-.62;
      bar(g,alloy,[s*.7,1.16,.49],[s*1.02,.01,-.6],.043);
      ring(g,scarf,s*.98,.14,-.47,.102,.045,'y');
    }
  }else if(id==='seal'){
    oval(g,0x5eabd3,0,.51,-.18,.62,.51,1.09);
    orb(g,ice,0,.99,.38,.605);
    for(const s of sides){
      oval(g,0x337faa,s*.58,.25,.19,.43,.16,.34).rotation.z=s*.32;
      oval(g,snow,s*.198,.877,.9,.235,.164,.14);
      for(let j=0;j<3;j++)bar(g,ink,[s*.24,.9,.96],[s*.75,.74+.135*j,1.01],.013);
    }
    orb(g,ink,0,.95,1.04,.103);eyes(g,1.18,.893,.23,.108,false);
    const shard=group(o,0,1.64,.41);
    bar(shard,glow,[0,0,0],[0,.71,0],.193,.008);
    motions.push((t,w,a)=>{shard.visible=!a;shard.rotation.x=w*.64});
  }else if(id==='polarBear'||id==='iceBear'||id==='stoneGiant'||id==='blastGolem'){
    const bear=map===2,skin=bear?snow:0x625369,plate=bear?ice:0x39314d,power=bear?glow:flat(0xff922c);
    const solid=bear?oval:rock;
    solid(g,skin,0,1,0,.82,.92,.65);solid(g,skin,0,1.88,0,.73,.61,.61);
    for(const s of sides){
      solid(g,plate,s*.44,.34,0,.34,.33,.54);
      if(bear){
        orb(g,snow,s*.508,2.3,0,.242);orb(g,ice,s*.508,2.32,.115,.133);
      }else bar(g,ember,[s*.37,2.02,0],[s*.73,2.59,-.14],.22,.017);
      const fist=group(o,s*.74,1.46,0);
      solid(fist,elite?plate:skin,s*.13,0,.07,.427,.44,.435);
      bar(fist,skin,[0,0,0],[-s*.26,-.53,.72],.292);
      solid(fist,elite?plate:skin,-s*.34,-.53,.79,.395,.418,.398);
      if(elite)for(let j=0;j<3;j++)bar(fist,power,[s*.14,.18,j*.2],[s*.45,.7-.19*j,j*.23],.146,.01);
      motions.push((t,w,a)=>{
        const lift=id==='polarBear'?w*1.62:id==='blastGolem'?w*1.58*(1-a):a*1.34;
        fist.rotation.x=-.09*sin(4*t+s)-lift;
        fist.rotation.y=s*(a*.61-.054);
      });
    }
    if(id==='polarBear'){
      const ball=group(o,0,1.09,.96);sculptBolt53(ball,'snow');
      motions.push((t,w,a)=>{ball.visible=!a;ball.position.set(0,1.09+w*1.66,.94-.54*w)});
    }else crest(g,1.04,.62,power,.315);
    eyes(g,1.997,.54,.28,.135);
    if(bear){
      oval(g,pearl,0,1.77,.55,.344,.24,.213);oval(g,ink,0,1.85,.742,.142,.095,.065);
    }else box(g,power,0,1.69,.548,.58,.073,.081);
  }else if(id==='iceBat'||id==='fireDrake'||id==='lavaLizard'){
    const bat=map===2,lizard=id==='lavaLizard',skin=bat?0x5a52ba:lizard?0x772437:0xc93c22,spike=bat?glow:sunny,y=lizard?.55:0;
    if(lizard)legs(skin,.37,.48,.44,0xfe7525);
    else wings(.28,-.12,bat?1.21:1.46,bat?ice:ember,skin,'bat');
    oval(g,skin,0,y,-.1,.547,.48,bat?.65:1.058);
    const f=bat?.44:.818;
    oval(g,skin,0,y+.135,f,.562,.473,.493);
    for(const s of sides){
      bar(g,spike,[s*.31,y+.35,f],[s*.55,y+(bat?.99:.76),f-.32],.202,.006);
      bar(g,snow,[s*.214,y+.01,f+.435],[s*.197,y-.25,f+.423],.073,.004);
    }
    eyes(g,y+.237,f+.41,.23,.131);
    if(!bat){
      for(let i=0;i<4;i++)bar(g,ember,[0,y+.31,-1+i*.362],[0,y+.688+.05*i,-1.29+i*.362],.18,.013);
      const tail=group(o,0,y,-.8);bar(tail,skin,[0,0,0],[0,.19,-1.46],.295,.016);orb(tail,spike,0,.19,-1.4,.181);
      motions.push(t=>{tail.rotation.y=.77*sin(9*t)});
    }else crest(g,y-.19,.456,glow,.177);
  }else if(id==='fireOrb'||id==='bombFish'){
    const fish=id==='bombFish',hot=fish?spirit:sunny;
    orb(g,fish?0x325073:0xd83b24,0,0,0,.73);eyes(g,.103,.675,.27,.16);
    ring(g,hot,0,0,.06,.734,.062);
    for(let j=0;j<8;j++){
      const x=sin(j*PI/4),y=cos(j*PI/4);
      bar(g,hot,[x*.64,y*.64,0],[x*(fish?1.09:.76),y*(fish?1.09:.76),fish?.022:-.88],.151,.01);
    }
    if(fish){
      for(const s of sides)oval(g,0x47c8ad,s*.8,0,-.1,.432,.166,.326).rotation.z=s*.53;
      ring(g,spirit,0,-.249,.703,.16,.037);
    }else bar(g,ember,[0,.45,-.15],[0,1.23,-.72],.409,.018);
  }else if(id==='scorpion'||id==='goldScorpion'){
    const chitin=elite?metal(gold):0x7847a7;
    oval(g,chitin,0,.49,0,.6,.414,.903);
    for(const s of sides){
      for(let j=-1;j<=1;j++){
        bar(g,chitin,[s*.411,.44,j*.37],[s*.87,.366,j*.38],.086);
        bar(g,chitin,[s*.87,.366,j*.38],[s*1.023,.03,j*.46],.087,.026);
      }
      bar(g,chitin,[s*.38,.52,.44],[s*.78,.696,.85],.127);
      for(const q of sides)oval(g,chitin,s*(.827+.103*q),.718,1.002,.144,.177,.352).rotation.y=s*q*.41;
    }
    const tail=group(o,0,.51,-.713);
    for(let j=0;j<=6;j++)orb(tail,chitin,0,.65-.65*cos(j*.66),-.65*sin(j*.66),.193-.009*j);
    bar(tail,flat(0xb3ff43),[0,1.09,.46],[0,.83,1],.14,.007);
    batch(tail);motions.push((t,w,a)=>{tail.rotation.y=.32*sin(5*t)*(1-a);tail.rotation.x=.38*a-.27*w});
    eyes(g,.658,.807,.233,.131);
  }else if(id==='cactus'){
    cyl(g,0x188766,0,.978,0,.494,1.54,.494,10);orb(g,0x188766,0,1.71,0,.494);
    plumes(2.1,0,0xff4588);eyes(g,1.544,.453,.21,.154);
    for(const s of sides){
      bar(g,jade,[s*.3,.75,0],[s*.78,.75,0],.169);
      bar(g,jade,[s*.78,.73,0],[s*.78,1.41+s*.14,0],.169);
      for(let j=0;j<3;j++)bar(g,snow,[s*.769,.8+j*.207,0],[s*1.05,.898+j*.207,.13],.064,.002);
    }
    ring(g,0xff9335,0,.25,0,.554,.075,'y');
    cyl(g,0xb96438,0,.139,0,.47,.27,.563,10);
    bar(g,ink,[0,1,.3],[0,1,.72],.147,.19);
  }else if(id==='sandLarva'){
    const worm=group(o);
    for(let j=0;j<4;j++){
      const r=.551+.054*j;
      oval(worm,j%2?0xdf8934:0xffb745,0,.207+j*.388,-.35+j*.148,r,.377,r*.89);
    }
    oval(worm,0x5c2432,0,1.24,.683,.492,.439,.17);
    for(let j=0;j<10;j++){
      const a=j*PI/5;
      bar(worm,snow,[.47*sin(a),1.24+.4*cos(a),.773],[.33*sin(a),1.24+.26*cos(a),.974],.102,.005);
      rock(g,j%2?gold:0xc67527,.81*sin(a),.1,.81*cos(a),.36,.18,.32);
    }
    ring(g,sunny,0,.082,0,1,.039,'y');eyes(worm,1.516,.661,.312,.128);
    batch(worm);motions.push((t,w,a)=>{worm.position.y=a?0:-.97+.07*sin(14*t)});
  }else if(id==='patrolDrone'||id==='laserTurret'||id==='rocketBot'||id==='heavyMech'||id==='railSniper'){
    const uav=id==='patrolDrone',turret=id==='laserTurret',sniper=id==='railSniper',magenta=flat(0xff429b);
    const frame=elite?metal(0x52459e):metal(0x386698),accent=sniper?magenta:glow;
    const y=uav?0:turret?1.15:1.72;
    if(turret){
      cyl(g,ink,0,.232,0,.81,.467,.69,8);cyl(g,frame,0,.642,0,.375,.42,.375,8);
      ring(g,magenta,0,.404,0,.72,.05,'y');
    }else if(!uav){
      box(g,frame,0,1.058,0,1.09,.84,.946);
      crest(g,1.06,.492,accent);
      for(const s of sides){
        box(g,ink,s*.359,.516,0,.4,.74,.433);box(g,frame,s*.359,.204,.099,.56,.379,.833);
        box(g,accent,s*.359,.2,.525,.41,.075,.043);
      }
    }
    box(g,frame,0,y,0,1.295,.73,.985);
    box(g,ink,0,y,.5,1.111,.42,.142);
    box(g,accent,0,y,.595,.896,.069,.061);
    orb(g,magenta,0,y,.61,.15);
    for(const s of sides){
      if(uav){
        ring(g,frame,s*.982,.16,0,.493,.098,'y');
        const rotor=group(o,s*.982,.16,0);box(rotor,alloy,0,0,0,.856,.056,.11);
        motions.push(t=>{rotor.rotation.y=s*t*26});
        bar(g,alloy,[s*.42,-.022,.1],[s*.99,.137,0],.063);
      }else{
        const gun=group(o,s*.752,y-.21,0);
        if(turret||sniper){
          bar(gun,ink,[0,0,-.22],[0,0,sniper?1.85:1.1],.178);
          for(let j=0;j<3;j++)ring(gun,magenta,0,0,.36+j*(sniper?.594:.282),.179);
          if(sniper)bar(gun,alloy,[0,.23,-.19],[0,.23,.4],.105);
        }else{
          box(gun,frame,0,0,0,.583,.843,1.15);
          for(const q of sides){
            bar(gun,tyre,[0,.186*q,.551],[0,.186*q,.733],.181);
            bar(gun,tomato,[0,.186*q,.73],[0,.186*q,1],.137,.006);
          }
          if(elite)box(gun,alloy,-s*.24,-.571,.575,.78,.766,.327);
        }
        motions.push((t,w,a)=>{gun.rotation.x=-.35*w;gun.rotation.y=elite&& !sniper?s*(a*.56-.46):0;gun.position.z=-a*.22});
      }
    }
  }else if(id==='wispJelly'||id==='cloudSprite'||id==='stormLord'){
    const jelly=id==='wispJelly',hue=jelly?spirit:elite?0x8984fc:snow;
    oval(g,jelly?0x6446b0:hue,0,0,0,.834,.633,.65);
    if(jelly){
      ring(g,hue,0,-.284,0,.754,.08,'y');
      for(let j=-2;j<=2;j++){
        const tail=group(o,j*.29,-.21,0);
        bar(tail,hue,[0,0,0],[.131,-.52,0],.076,.093);bar(tail,hue,[.131,-.52,0],[-.022,-.99,0],.092,.018);
        motions.push(t=>{tail.rotation.z=.34*sin(4*t+j)});
      }
    }else{
      for(let j=-2;j<=2;j++)orb(g,hue,j*.459,.165+.14*cos(j),-.05,.476-.043*abs(j));
      for(const s of sides)bar(g,gold,[s*.39,.382,0],[s*.696,1.17,0],.22,.015);
      for(let j=0;j<3;j++){
        const wind=group(o,0,-.34-j*.185,0);
        ring(wind,j===1?glow:snow,0,0,0,.894-.21*j,.067,'y');orb(wind,sunny,.894-.21*j,0,0,.092);
        motions.push(t=>{wind.rotation.set(.172*sin(3*t+j),5*t+j,.11*cos(t))});
      }
      if(elite)for(const s of sides)ring(g,sunny,s*1.19,-.05,0,.522,.071);
    }
    eyes(g,.076,.61,.315,.183,!jelly);
  }else if(id==='thunderBird'||id==='stormFalcon'||id==='thunderEagle'){
    const hawk=id==='stormFalcon',plume=hawk?0x2e5094:elite?0x563e9b:0x197bbe;
    oval(g,plume,0,0,-.171,.544,.576,.98);
    oval(g,snow,0,-.203,.14,.422,.413,.586);
    orb(g,plume,0,.245,.54,.509);
    wings(.14,-.08,elite?1.67:1.33,plume,hawk?pearl:gold,'feather');
    bar(g,gold,[0,.148,.853],[0,-.016,1.43],.23,.025);
    eyes(g,.328,.975,.201,.141);
    plumes(.578,.448,hawk?ice:gold);
    for(const s of sides){
      bar(g,gold,[s*.208,-.419,.16],[s*.263,-.711,.41],.092);
      for(const q of sides)bar(g,ink,[s*.263,-.711,.41],[s*.263+q*.095,-.79,.67],.066,.012);
    }
    if(elite)ring(g,sunny,0,.27,-.33,1.06,.044);
  }else{
    // 双足守卫共享步态，各自佩戴所属岛屿的面具、武器和甲胄。
    const mummy=id==='mummy',anubis=id==='ruinGuard',pirate=id==='skeletonPirate',
      sailor=id==='spectralSailor',captain=id==='ghostCaptain',knight=id==='cursedKnight',
      angel=id==='skyGuard',molten=id==='lavaKnight',armored=anubis||molten||knight;
    const coat=mummy?0xe1c997:anubis?0x216987:angel?pearl:molten?0x69334c:captain?0x8a235b:0x372953;
    const trim=map===6?spirit:molten?flat(0xff7021):sunny;
    const face=armored?0x28253f:mummy?0x3d2938:map===6&&!pirate?0x409c97:snow;
    for(const s of sides){
      const leg=group(o,s*.269,.81,0);
      bar(leg,coat,[0,0,0],[0,-.639,0],.186,.13);oval(leg,ink,0,-.632,.087,.211,.184,.312);
      motions.push((t,w,a)=>{leg.rotation.x=s*.41*sin(t*10)*(1-w*.68)});
    }
    cyl(g,coat,0,1.083,0,.58,1.01,.472,9);
    ring(g,gold,0,.903,0,.525,.062,'y');oval(g,face,0,1.788,0,.521,.521,.491);
    if(armored||mummy){
      crest(g,1.18,.491,trim,.222);
      for(const s of sides)box(g,trim,s*.199,1.788,.467,.305,.075,.094).rotation.z=s*.279;
      if(mummy){
        for(let j=0;j<8;j++)ring(g,pearl,0,.637+j*.148,0,.549-j*.011,.068,'y').rotation.z=.12*sin(j*3);
        for(const y of [1.575,1.99,2.125])ring(g,coat,0,y,0,y>2?.371:.491,.103,'y');
        box(g,coat,0,2.017,-.467,.167,.139,1.83).rotation.y=.596;
      }else{
        for(const s of sides){
          box(g,coat,s*.467,1.793,0,.214,.764,.725);
          bar(g,anubis?ink:gold,[s*.342,2,0],[s*(anubis?.511:.795),2.592,-.11],.203,.007);
        }
        if(anubis){
          oval(g,ink,0,1.626,.539,.243,.178,.38);ring(g,gold,0,1.61,.758,.181);
          for(let i=0;i<4;i++)box(g,gold,0,1.979-i*.136,.347,1.209,.042,.12);
        }else plumes(2.087,0,molten?ember:spirit);
      }
    }else{
      eyes(g,1.823,.416,.199,.129);
      if(angel){
        wings(1.438,-.322,1.241,pearl,gold,'feather');
        ring(g,sunny,0,2.518,0,.432,.073,'y');crest(g,1.27,.46,glow);
      }else if(sailor){
        cyl(g,snow,0,2.197,0,.478,.252,.558,12);ring(g,ink,0,2.117,0,.5,.057,'y');
        orb(g,tomato,0,2.342,0,.092);ring(g,spirit,0,1.474,0,.503,.062,'y');
      }else{
        box(g,snow,0,1.545,.179,.616,.263,.427);
        for(let i=-1;i<=1;i++)box(g,ink,i*.15,1.546,.399,.041,.183,.045);
        oval(g,ink,0,2.107,0,.88,.16,.559);rock(g,coat,0,2.249,.044,.697,.483,.488);
        orb(g,trim,0,2.282,.478,.128);orb(g,ink,-.216,1.848,.51,.16);
        if(captain)plumes(2.427,0,spirit);
      }
    }
    for(const s of sides){
      const arm=group(o,.536*s,1.397,0);
      bar(arm,coat,[0,0,0],[s*.256,-.252,.557],.17);
      orb(arm,face,s*.256,-.253,.568,.193);
      if(armored)rock(arm,gold,.105*s,.031,0,.339,.321,.327);
      if(armored&&s<0){
        const r=anubis?.678:.528;
        if(anubis)box(arm,coat,.25,-.23,.75,1.197,1.223,.274);
        else oval(arm,coat,.25,-.23,.752,r,r,.171);
        ring(arm,gold,.25,-.23,.872,r);orb(arm,trim,.25,-.23,.905,.17);
      }else if((armored||angel)&&s>0){
        bar(arm,gold,[.256,-1.187,.57],[.256,.635,.57],.057);
        rock(arm,trim,.256,.831,.567,.179,.447,.158);
      }else if(captain||pirate&&s===1){
        bar(arm,ink,[s*.257,-.175,.495],[s*.257,-.175,1.256],.126,.187);
        ring(arm,spirit,s*.257,-.175,1.256,.171);
      }else if(sailor&&s===1){
        ring(arm,alloy,.266,.143,.629,.13);bar(arm,alloy,[.266,.143,.629],[.266,-.858,.629],.054);
        for(const q of sides)bar(arm,alloy,[.266,-.878,.629],[.266+.355*q,-.621,.629],.078);
      }
      batch(arm);
      motions.push((t,w,a)=>{
        arm.rotation.x=mummy?-.49:w*.32-a*.43+.061*sin(6*t+s);
        arm.rotation.y=armored&&s<0?-.75*a:mummy?.31*s:0;
      });
    }
  }
  const crown=elite?regalia53(o,spec.y?1.51:id==='ghostCaptain'||id==='ruinGuard'||id==='cursedKnight'||id==='lavaKnight'?2.93:id==='goldScorpion'||id==='boarKing'?1.92:2.7,.451):null;
  // 隐身时仍保留可射击的双眼和波纹，普通水枪可以使其显形。
  const solidParts=map===6?o.children.slice():null,veil=map===6?group(o,0,cy,0):null;
  if(veil){
    for(const s of sides)oval(veil,spirit,s*.172,.075,.224,.107,.153,.108);
    ring(veil,spirit,0,0,0,.582,.04);ring(veil,0x85bfff,0,0,0,.719,.028);
  }
  const pose=o.userData.pose53=(age,wind,attack,hidden,offset=0)=>{
    if(veil){
      for(const part of solidParts)part.visible=!hidden;
      veil.visible=hidden;veil.scale.setScalar(1+.073*sin(age*8));
    }
    if(crown)crown.rotation.y=age*2;
    for(const move of motions)move(age,wind,attack,offset);
  };
  pose(0,0,id==='sandLarva'?1:0,false);
}

// 一组弹幕只取一次瞄点。0 为玩家当时的位置，1 为邻道，±2 为道路两翼。
// 复合招式先射击再近身，射击和突进各有独立的预警时间。
const monsterMoves53={
  crab:{action:'follow',hint:'停步后跳过'},
  squid:{shot:'water',hint:'射碎水弹'},
  shark:{action:'breach',hint:'按住氮气甩开'},
  bird:{action:'steal',hint:'击落追回小鱼'},
  goldCrab:{action:'pounce',dash:CONFIG.encounters.elite.dashSpeed,hint:'锁定后横闪'},
  crownSquid:{shot:'water',lanes:[0,0],gap:CONFIG.encounters.elite.doubleDelay,hint:'同道双发'},

  boar:{action:'rush',dash:4.6,guard:.68,expose:1.55,hint:'低头时反击'},
  monkey:{shot:'banana',wind:.82,flight:1.55,hint:'跳过蕉皮'},
  flytrap:{action:'snap',expose:1.75,hint:'花开时射击'},
  hornet:{shot:'sting',lanes:[0,0],gap:.39,flight:1.31,hint:'双针 · 换道'},
  queenBee:{shot:'sting',lanes:[0,1,0],gap:.43,flight:1.44,hint:'三针 · 避开两圈'},
  boarKing:{action:'feint',dash:6,guard:.58,expose:1.75,hint:'佯冲后再闪'},

  penguin:{action:'slalom',dash:2.4,hint:'跳过雪板'},
  seal:{shot:'ice',wind:.77,flight:1.33,hint:'低冰刺 · 跳跃'},
  polarBear:{shot:'snow',wind:1.24,flight:1.59,expose:1.72,hint:'举球时打腹部'},
  iceBat:{action:'dive',dash:3.4,hint:'俯冲 · 跳跃'},
  iceBear:{action:'hug',dash:2.1,guard:.49,expose:1.87,hint:'开臂时打胸口'},
  penguinChief:{action:'flank',shot:'snow',wind:.69,flight:1.25,dash:3.5,hint:'拦雪球再跳'},

  lavaLizard:{action:'dart',dash:4.4,hint:'跳过背鳍'},
  fireOrb:{action:'explode',blast:1.66,hint:'离开爆心'},
  stoneGiant:{action:'smash',guard:.61,expose:1.68,hint:'举拳时打熔核'},
  fireDrake:{shot:'fire',lanes:[0,1],gap:.53,flight:1.42,hint:'双火 · 向外闪'},
  lavaKnight:{action:'lance',guard:.44,expose:1.76,dash:6.1,hint:'收盾时反击'},
  blastGolem:{shot:'magma',lanes:[-2,2],gap:.26,wind:1.27,flight:1.68,guard:.65,expose:1.78,hint:'双岩 · 走中间'},

  scorpion:{action:'scuttle',dash:2.85,expose:1.42,hint:'扬尾时射击'},
  cactus:{shot:'spine',lanes:[0,0],gap:.56,flight:1.37,hint:'双刺 · 保持换道'},
  sandLarva:{action:'burrow',guard:.56,expose:1.96,hint:'破土时集火'},
  mummy:{action:'cross',hint:'跳跃可解缠'},
  goldScorpion:{action:'tail',shot:'sting',wind:.75,flight:1.27,guard:.57,expose:1.72,dash:3.41,hint:'拦毒针再跳'},
  ruinGuard:{action:'staff',guard:.4,expose:1.94,dash:1.7,hint:'移盾时打胸印'},

  hound:{action:'zigzag',dash:5.45,hint:'折返后飞扑'},
  patrolDrone:{shot:'rocket',wind:.76,flight:1.42,track:.37,hint:'导弹停追再闪'},
  laserTurret:{shot:'pulse',beam:true,wind:1.19,flight:.81,hint:'红线 · 换道'},
  rocketBot:{shot:'rocket',lanes:[0,0],gap:.57,flight:1.72,track:.54,hint:'拦截双导弹'},
  heavyMech:{action:'ram',shot:'rocket',wind:.8,flight:1.41,track:.34,guard:.46,expose:1.72,dash:4.38,hint:'发射后打胸口'},
  railSniper:{shot:'shock',beam:true,lanes:[0,0],gap:.51,wind:1.29,flight:.87,hint:'红线 · 电磁双射'},

  spectralSailor:{action:'anchor',dash:2.84,hint:'射击幽光显形'},
  skeletonPirate:{shot:'skull',wind:1.06,flight:1.39,hint:'拦截墨弹'},
  wispJelly:{shot:'ghost',lanes:[0,0],gap:.64,flight:1.62,hint:'幽火 · 跳跃解缠'},
  bombFish:{action:'explode',blast:1.81,hint:'幽光膨胀 · 远离'},
  ghostCaptain:{shot:'skull',lanes:[0,1],gap:.44,flight:1.46,hint:'双枪 · 走空道'},
  cursedKnight:{action:'lance',dash:5.63,guard:.65,expose:1.62,hint:'显形后横闪'},

  thunderBird:{action:'dive',dash:3.92,hint:'雷翼 · 跳跃'},
  cloudSprite:{shot:'gust',wind:.87,flight:1.48,hint:'射散风球'},
  stormFalcon:{action:'swoop',dash:6.22,hint:'斜冲 · 换道'},
  skyGuard:{shot:'spear',lanes:[0,1],gap:.17,wind:1.17,flight:1.31,hint:'双矛 · 走空道'},
  thunderEagle:{action:'dive',shot:'shock',wind:.74,flight:1.24,dash:4.82,hint:'拦雷羽再横闪'},
  stormLord:{shot:'gust',lanes:[0,1,0],gap:.47,wind:1.18,flight:1.51,hint:'三旋风 · 走空道'}
};

// 强化招式只覆盖变化项，原动作、模型关节和基础弹型继续共用。弧线和摆幅仅影响锁道前的移动。
// zone 是末发命中半径，slam 是冲撞落点半径。只有一次车头判定，离开热区或跳过即可躲避。
const advancedFoes54={
  crab:{action:'scuttle',sway:1.28,tempo:4.2,dash:3.5,expose:1.37},
  squid:{lanes:[0,0],gap:.49,arc:1.24,orbit:.75},
  shark:{dash:2.76,tilt:.21,expose:1.43},
  bird:{sway:2.25,tempo:3.6,dash:2.09,tilt:.43},
  goldCrab:{action:'feint',slam:1.38,dash:6.24,expose:1.7},
  crownSquid:{lanes:[0,0,1],gap:.48,orbit:1.2,arc:2.35},

  boar:{action:'feint',dash:5.4,slam:1.23},
  monkey:{lanes:[0,1],gap:.66,arc:3.58,orbit:.54},
  flytrap:{sway:.62,tempo:4.65,slam:1.31,tilt:.4},
  hornet:{lanes:[0,0,0],gap:.33,orbit:1.34,arc:.42},
  queenBee:{lanes:[0,1,0],gap:.56,zone:1.08,orbit:1.56},
  boarKing:{sway:1.84,tempo:7.55,dash:7.12,slam:1.66,crusher:true},

  penguin:{sway:1.78,tempo:6.52,dash:3.58,tilt:.28},
  seal:{lanes:[0,1],gap:.63,arc:.11,flight:1.46},
  polarBear:{zone:1.26,arc:3.42,wind:1.42},
  iceBat:{sway:2.54,tempo:4.28,lift:.68,dash:4.97,tilt:.36},
  iceBear:{sway:.82,tempo:3.32,slam:1.73,crusher:true},
  penguinChief:{lanes:[0,0],gap:.47,arc:2.14,dash:4.33},

  lavaLizard:{sway:1.41,tempo:8.1,slam:1.23,tilt:.19},
  fireOrb:{blast:1.94,sway:.65,tempo:3.25,lift:.22},
  stoneGiant:{slam:1.52,dash:2.34,tilt:.33},
  fireDrake:{lanes:[0,1],zone:1.16,orbit:1.76,arc:.74},
  lavaKnight:{slam:1.51,dash:7.15,sway:1.4,tempo:3.8,crusher:true},
  blastGolem:{zone:1.28,both:true,arc:3.78,gap:.48,heavyZone:true},

  scorpion:{sway:1.59,tempo:5.93,slam:1.18,dash:3.88},
  cactus:{lanes:[0,0,1],gap:.34,arc:.37},
  sandLarva:{sway:1.92,tempo:6.23,slam:1.33,dash:3.35},
  mummy:{sway:1.34,tempo:3.76,tilt:.25,slam:1.12},
  goldScorpion:{lanes:[0,0],gap:.48,dash:4.86,slam:1.44},
  ruinGuard:{slam:1.79,dash:3.56,tilt:.29,crusher:true},

  hound:{sway:1.95,tempo:8.8,dash:6.52,lift:.29},
  patrolDrone:{lanes:[0,0],gap:.72,track:.48,orbit:1.63},
  laserTurret:{lanes:[0,1],gap:.52,flight:1.01,wind:1.33},
  rocketBot:{lanes:[0,0,0],gap:.47,track:.46,arc:.94},
  heavyMech:{lanes:[0,0],gap:.61,slam:1.56,dash:5.59,crusher:true},
  railSniper:{lanes:[0,0,0],gap:.39,wind:1.47,flight:.98},

  spectralSailor:{sway:1.26,tempo:3.88,tilt:.34,slam:1.29},
  skeletonPirate:{lanes:[0,0],gap:.61,orbit:.66,arc:1.81},
  wispJelly:{lanes:[0,1],gap:.73,orbit:1.53,arc:1.05},
  bombFish:{blast:1.98,sway:1.48,tempo:4.68,lift:.36},
  ghostCaptain:{lanes:[-2,2,-2],gap:.47,orbit:.94},
  cursedKnight:{slam:1.48,sway:2.38,tempo:6.1,dash:6.74,crusher:true},

  thunderBird:{sway:1.71,tempo:5.65,lift:.87,slam:1.21,tilt:.38},
  cloudSprite:{lanes:[0,0],gap:.7,orbit:1.82,arc:1.62},
  stormFalcon:{sway:2.48,tempo:3.25,dash:7.46,lift:.56,tilt:.6},
  skyGuard:{lanes:[0,1,0],gap:.39,arc:1.11},
  thunderEagle:{lanes:[0,0],gap:.61,slam:1.44,lift:.64,dash:6,crusher:true},
  stormLord:{lanes:[0,1,0],gap:.54,zone:1.33,orbit:1.45,heavyZone:true}
};

// 仅用原模型的活动部件，虚影和弱点由 HUD 叠画，复用池中不挂额外网格。
function approachFoe54(h,t,step){
  const m=h.move;
  if(!endless||h.locked||h.fired)return;
  const phase=t*(m.tempo||3.7),s=h.side;
  if(m.sway||h.traits54.includes('幻影')){
    const width=(m.sway||0)+(h.traits54.includes('幻影')?1.52:0);
    const offset=s*width*sin(phase);
    const x=m.action==='snap'||m.action==='cross'||m.action==='swoop'?h.x0:G.x;
    h.x=approach(h.x,clamp(x+offset,-3.88,3.88),8.7,step);
  }
  if(m.tilt)h.o.rotation.z=s*m.tilt*cos(phase);
  if(m.lift)h.y=h.spec.y+m.lift*sin(phase);
}
function orbitFoe54(h,t){
  const m=h.move;
  if(!endless||h.volleyEnd!==undefined)return;
  const offset=(m.orbit||0)+(h.traits54.includes('幻影')?1.1:0);
  if(offset){
    h.x=clamp(h.x0-h.side*offset*(1-cos(t*2.81)),-3.82,3.82);
    h.o.rotation.z=-h.side*.19*sin(t*2.81);
  }
  if(m.lift)h.y=h.spec.y+m.lift*cos(t*3.43);
}
