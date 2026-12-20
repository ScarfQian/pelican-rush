// 群岛远征 · 图鉴只建独立骨架。战场上的准星、弹口和破坏件随各自关节运动。
const titans53=(()=>{
  const signs=[-1,1],bone=0xffedbf,night=0x172240,brass=metal(0xe5a13c);
  const sunlit=flat(0xffef8a),aether=flat(0x53f9ed),plasma=flat(0xff5844);
  const ring=(p,c,x,y,z,r,t=.07,n=28)=>torus(p,c,x,y,z,r,t,'z',n,6);
  const spike=(p,c,a,b,r,n=7)=>rod(p,c,a,b,r,.015,n);
  function bead(p,c,x,y,z,r){return egg(p,c,x,y,z,r,r,r,12)}
  function gemstone(p,c,x,y,z,r,h){
    const n=group(p,x,y,z);
    rod(n,c,[0,-h*.46,0],[0,h*.15,0],r*.56,r,6);
    spike(n,c,[0,h*.15,0],[0,h*.54,0],r,6);
    return n;
  }
  function gaze(p,s,x,y,z,r,c,tilt=.29){
    const g=group(p,x*s,y,z);g.rotation.z=s*tilt;
    egg(g,night,0,0,0,r*1.19,r*.96,r*.58);
    egg(g,c,0,0,.3*r,r,r*.7,r*.54);
    egg(g,ink,-s*.14*r,0,r*.79,r*.2,r*.56,r*.135);
    bead(g,snow,-s*.24*r,r*.29,r*.93,r*.095);
  }
  // 展翼用独立的正反面，转到背面时仍有正确的光照。
  function membrane(parent,color,edge){
    const vertices=[],indices=[];
    for(const sign of signs){
      const k=vertices.length/3;
      for(const v of edge)vertices.push(...v);
      for(let j=1;j<edge.length-1;j++)
        indices.push(k,k+j+(sign<0?1:0),k+j+(sign<0?0:1));
    }
    return surface(parent,color,vertices,indices);
  }
  function rig(){
    const root=new T.Group(),body=group(root),ports={},parts=[],motions=[];
    const socket=(name,p,x,y,z)=>ports[name]=group(p,x,y,z);
    // 灯环只包住可命中的体积。受击闪烁换用缓存材质，不改变别的模型。
    function target(key,p,x,y,z,r,c,hp=0){
      const node=socket(key,p,x,y,z),lamp=flat(c);
      const rim=ring(node,lamp,0,0,0,r*.87,Math.max(.047,.076*r));
      const ticks=group(node);
      for(let i=0;i<4;i++){
        const a=i*PI/2+PI/4;
        box(ticks,lamp,r*.98*cos(a),r*.98*sin(a),0,r*.25,r*.094,.08).rotation.z=a;
      }
      batch(ticks);
      const hit={key,node,r,rim,lamp,hp,life:hp||Infinity,flash:0,object:p};
      if(hp)parts.push(hit);else ports.focus=hit;
      motions.push((t,m)=>{
        ticks.rotation.z=t*(m.open?1.87:.45);
        rim.material=hit.flash>t?flat(0xffffff):m.open&&!hp?aether:hp&&hit.life<hit.max*.34?plasma:lamp;
        rim.scale.setScalar(1+.036*sin(t*6.8));
      });
      return hit;
    }
    return {root,body,ports,parts,motions,socket,target,
      pose(t,m){for(const f of motions)f(t,m)}};
  }
  function crocodile(a){
    const {body:g,root,target,motions}=a;
    const hide=0x26794e,moss=0x76be56,belly=0xf3d17a,scale=0x12533e;
    // 肩甲、尾鳍和四趾蹼分层。上下颚绕同一耳后铰链张开，咽喉留在转轴上。
    loft(g,hide,[[-5,0,2,.34,.32],[-2.2,0,2,2.5,1.87],[.3,0,2.73,2.73,1.87],[2,0,3.1,1.83,1.48],[2.4,0,3.23,.1,.1]]);
    egg(g,belly,0,1.62,.63,2.16,1.07,1.73);
    for(const s of signs){
      for(let j=0;j<2;j++){
        const z=.75-3.6*j,leg=group(g,s*(2.19-j*.51),1.85,z);
        rod(leg,hide,[0,0,0],[1.33*s,-.45,-.28],.86,.64);
        rod(leg,moss,[1.33*s,-.45,-.28],[1.44*s,-1.48,.61],.57,.44);
        egg(leg,hide,1.44*s,-1.5,.72,.78,.34,.91);
        for(let k=-1;k<=1;k++)spike(leg,bone,[1.44*s+k*.42,-1.47,1.13],[1.44*s+k*.58,-1.61,1.97],.195);
      }
      for(let j=0;j<5;j++){
        rock(g,j%2?moss:scale,s*(1.36+j*.21),4.36-j*.39,.64-j*.82,.54,.57,.83);
        spike(g,brass,[s*1.96,3.56,1-j*.6],[s*(2.89+j*.1),4.12-j*.2,.72-j*.6],.32);
      }
    }
    const tail=group(root,0,2.11,-3.21);
    loft(tail,hide,[[-7,4.9,2.4,.01,.01],[-6,4.42,1.31,.45,.61],[-4,3,.48,.84,.9],[-2,1.34,.05,1.19,1.25],[0,0,0,1.57,1.39]]);
    for(let i=0;i<6;i++)spike(tail,scale,[i*.77,1,-i-1],[i*.85,2.15,-i-1.42],.38);
    const upper=group(root,0,3.36,1.53),lower=group(root,0,3.36,1.53);
    egg(upper,hide,0,.89,.11,2.73,1.42,1.47);
    loft(upper,moss,[[-.6,0,.63,1.87,.72],[.78,0,.68,2.32,.84],[2.58,0,.36,1.87,.45],[3.61,0,.54,1.91,.68],[4.26,0,.48,.12,.13]]);
    egg(lower,belly,0,-.44,1.78,2.13,.6,2.33);
    egg(lower,0x942744,0,-.15,1.96,1.95,.36,2.03);
    egg(lower,0xf06364,0,.03,1.92,1.16,.28,1.53);
    for(const s of signs){
      egg(upper,scale,1.53*s,1.73,.95,1.02,.87,.95);
      gaze(upper,s,1.45,1.68,1.7,.62,sunlit,.47);
      egg(upper,scale,s*.99,.93,3.85,.42,.29,.2);
      egg(upper,night,s*.99,.98,4,.26,.14,.11);
      for(let j=0;j<8;j++){
        const x=s*(j<5?1.92-.04*j:1.7-.49*(j-4)),z=.65+Math.min(j,5)*.59+(j>5?.23:0);
        spike(upper,bone,[x,.19,z],[x,-(j===4?.91:.51),z+.07],.214);
        spike(lower,bone,[x*.95,-.24,z-.22],[x*.93,.28,z-.15],.184);
      }
    }
    egg(g,0x571e3d,0,3.36,2.12,1.7,1.12,.6);
    egg(g,plasma,0,3.35,2.71,.74,.72,.28);
    const throat=target('core',root,0,3.35,3.08,1.02,0xffdb43);
    // 合口时瞄准鼻梁的金印，张口后金印收起，命中点切到咽喉。
    const seal=group(upper,0,.87,3.82);
    rock(seal,brass,0,0,.2,.83,.83,.29);
    rock(seal,plasma,0,0,.4,.45,.45,.17);
    const brow=a.socket('brow',upper,0,.87,4.37);
    batch(g);batch(tail);batch(upper);batch(lower);
    motions.push((t,m)=>{
      const f=m.jaw;
      upper.rotation.x=-.075-f*.59;
      lower.rotation.x=.07+f*.62;
      tail.rotation.y=.27*sin(2.7*t)+m.sweep*1.22;
      seal.visible=f<.49;
      const pivot=seal.visible?brow:root;
      if(throat.node.parent!==pivot)pivot.add(throat.node);
      throat.node.position.set(0,seal.visible?0:3.35,seal.visible?0:3.08);
    });
  }

  function whale(a){
    const {body:g,root,target,motions}=a;
    const cobalt=0x225ca9,shale=0x163878,frost=0xabeff9,ice=slick(0x26b6ef);
    loft(g,cobalt,[[-6,0,3,.21,.18],[-4,0,3.15,1.22,.92],[-1,0,3.17,3.05,2.03],[1.2,0,3.32,3.57,2.5],[3.3,0,3.31,3.14,2.11],[4.23,0,3.26,.06,.09]]);
    egg(g,frost,0,2.21,1.7,3.24,1.41,2.62);
    for(let i=-4;i<=4;i++){
      const x=.64*i,z=4.31-.11*x*x;
      curve(g,0x62becf,[[x*.65,1,2.51],[x*.91,1.47,z-.47],[x,2.37,z]],.055,8,5);
    }
    curve(g,shale,[[-3,2.83,3.14],[-1.62,2.55,4.02],[0,2.45,4.33],[1.62,2.55,4.02],[3,2.83,3.14]],.113);
    const fluke=group(root,0,3.1,-4.63);
    for(const s of signs){
      gaze(g,s,2.62,3.22,3.16,.41,aether);
      curve(g,frost,[[s*2.78,3.94,2.93],[s*3.5,3.68,1.64],[s*3.07,3.57,-.71],[s*1.7,3.77,-3]],.17);
      for(let i=0;i<5;i++)bead(g,aether,s*(3.43-i*.14),2.99+.21*sin(i*1.42),1.31-i*.62,.15-i*.016);
      const fin=group(root,s*2.82,2.95,.55);
      egg(fin,shale,1.95*s,0,-.72,2.79,.52,1.22).rotation.y=.47*s;
      egg(fin,frost,2.45*s,-.05,-.7,2.17,.36,.72).rotation.y=.48*s;
      for(let k=0;k<3;k++)rock(fin,ice,s*(1.4+k*.77),.22,-.78-k*.42,.52,.61,.44);
      batch(fin);
      motions.push(t=>fin.rotation.z=s*(-.21+.27*sin(t*2.15)));
      egg(fluke,cobalt,s*1.39,.97,-.46,2.23,.47,1.15).rotation.z=s*.51;
      egg(fluke,ice,s*1.5,.88,-.16,1.82,.28,.94).rotation.z=s*.51;
    }
    batch(fluke);motions.push(t=>fluke.rotation.x=.25+.55*sin(t*1.9));
    for(let i=-1;i<=1;i++){
      const c=group(root,i*2.37,i?5.63:6.42,1.44);
      const crystals=group(c);crystals.rotation.z=-i*.31;
      rock(crystals,shale,0,-.85,0,1.07,.67,1.2);
      gemstone(crystals,ice,0,0,0,.9,3.45);
      for(const s of signs)gemstone(crystals,frost,s*.68,-.32,.1,.41,1.98).rotation.z=-s*.47;
      gemstone(crystals,aether,0,.17,.69,.38,1.61);
      batch(crystals);
      target('ice'+(i+1),c,0,.1,1.07,1.09,0xe6ffff,8);
    }
    rock(g,shale,0,4.04,3.76,1.29,1.2,.59);
    gemstone(g,sunlit,0,4.07,4.33,.5,1.49);
    target('core',root,0,4.03,4.71,1.07,0xffcb36);
    batch(g);
  }
  function wyvern(a){
    const {body:g,root,target,motions}=a;
    const basalt=0x3e283e,scale=0x942838,flame=0xff6325;
    loft(g,basalt,[[.4,0,-1.72,.28,.33],[1.92,0,-1.3,1.25,1.33],[3.39,0,-.17,2.12,1.96],[4.8,0,.25,1.13,1.14],[6,0,1.13,.91,.99]],'y');
    for(let i=0;i<5;i++)rock(g,i%2?flame:scale,0,1.28+i*.71,.44+i*.22,1.17,.66,.61);
    egg(g,scale,0,5.89,1.45,1.82,1.25,1.44);
    rock(g,basalt,0,5.67,2.72,1.27,.72,.89,1);
    const jaw=group(root,0,5.61,1.96);
    egg(jaw,scale,0,-.45,.69,1.18,.36,.92);
    egg(jaw,plasma,0,-.2,.89,.85,.18,.79);
    a.socket('snout',jaw,0,-.12,1.67);
    for(const s of signs){
      gaze(g,s,1.08,6.1,2.52,.61,sunlit,.46);
      spike(g,bone,[s*1.07,6.69,1.49],[s*2.62,8.58,.02],.59);
      spike(g,flame,[s*1.32,6.68,1.1],[s*3.61,7.43,-.02],.36);
      for(let k=0;k<3;k++){
        spike(g,scale,[s*1.38,6.23-k*.55,1.24],[s*(2.93-.36*k),6.66-k*.66,.92],.44);
        spike(g,bone,[s*(.91-k*.32),5.41,3.04+k*.08],[s*(.89-k*.31),4.97,3.15+k*.08],.141);
        spike(g,bone,[s*(1.21+.29*k),1.41,.71],[s*(1.05+.45*k),.64,1.24],.19);
      }
      rod(g,scale,[1.33*s,3.15,-.57],[1.82*s,1.42,.18],.79,.57);
      rock(g,basalt,1.55*s,1.39,.44,.75,.57,.7);
      const wing=group(root,s*1.44,4.16,-.62);
      const elbow=[s*3.16,3.07,-1.23],ribs=[[0,0,0],[s*1.77,-2.15,-1.92],[s*3.48,-1.58,-1.58],[s*5.45,-.46,-1.19],[s*7.28,1.33,-.33]];
      for(let j=0;j<ribs.length-1;j++){
        const u=ribs[j],v=ribs[j+1],seam=[(u[0]+v[0])*.5,(u[1]+v[1])*.5+.78,(u[2]+v[2])*.5-.21];
        membrane(wing,j%2?0xd44829:0xb52c2a,[elbow,u,seam,v]);
        rod(wing,plasma,u,seam,.077,.042);rod(wing,plasma,seam,v,.042,.077);
      }
      for(const v of ribs)rod(wing,basalt,elbow,v,.24,.09);
      spike(wing,bone,elbow,[s*3.81,4.05,-1.6],.29);
      rod(wing,flame,elbow,ribs[0],.36,.43);batch(wing);
      motions.push((t,m)=>wing.rotation.z=s*(.27*sin(t*(m.rage?4.1:2.9))-.52*m.lunge));
    }
    ring(g,night,0,3.42,1.95,1.18,.24,9);
    ring(g,plasma,0,3.42,2,1.21,.1,9);
    const coal=rock(root,sunlit,0,3.42,2.01,.79,.82,.73);
    target('core',root,0,3.42,2.69,1.11,0xff8525);
    motions.push((t,m)=>{
      coal.rotation.set(t*.47,t*1.31,0);
      coal.scale.setScalar((m.open?1:.75)+.07*sin(t*8));
      jaw.rotation.x=.14+.62*m.jaw;
    });
    batch(g);
  }
  function worm(a){
    const {root,body:g,target,motions}=a;
    const ochre=0xc07528,sienna=0x773736;
    // 一节节升起的甲壳勾出 S 形。齿瓣分两圈反向扭转，中央留出可击中的口腔。
    for(let j=0;j<6;j++){
      const segment=group(root,0,.67+j*.63,-2.54+j*.62),r=1.86+j*.16;
      rock(segment,sienna,0,0,0,r,.92,r*.83,1);
      torus(segment,j%2?brass:ochre,0,.12,0,r*.93,.22,'y',14,6);
      for(const s of signs)spike(segment,bone,[s*r*.85,.23,0],[s*(r+.74),1.15,-.36],.32);
      batch(segment);
      motions.push((t,m)=>{
        segment.position.x=(1-j/5)*2.56*sin(t*1.7-j*.73);
        segment.rotation.z=.29*cos(t*1.7-j*.73)+.15*m.sweep;
      });
    }
    const maw=group(root,0,4.28,1.38);
    egg(maw,0x3a1b3b,0,0,0,2.97,2.93,1.62);
    ring(maw,ochre,0,0,.96,2.47,.59,16);
    ring(maw,plasma,0,0,1.4,1.67,.082,20);
    egg(maw,plasma,0,0,1.45,.8,.83,.35);
    for(let j=0;j<14;j++){
      const u=j*TAU/14;
      spike(maw,0xffbc62,[1.74*cos(u),1.74*sin(u),1.32],[1.21*cos(u+.17),1.21*sin(u+.17),1.97],.18);
    }
    batch(maw);
    const rim=group(root,0,4.28,1.38);
    for(let j=0;j<10;j++){
      const petal=group(rim);petal.rotation.z=j*TAU/10;
      const fang=group(petal,0,2.43,.81);
      rock(fang,j%2?ochre:brass,0,.18,.2,.95,.89,1.04);
      spike(fang,sienna,[0,.44,.09],[0,1.67,-.74],.53);
      spike(fang,bone,[0,.14,.66],[0,-1.24,1.88],.45);
      bead(fang,aether,0,.42,1.12,.152);
      batch(fang);
      motions.push((t,m)=>fang.rotation.x=-m.jaw*.69+.077*sin(4*t+j));
    }
    target('core',root,0,4.28,3.58,1.04,0xffdd59);
    motions.push(t=>{rim.rotation.z=.26*t;maw.rotation.z=-.38*t});
    batch(g);
  }

  function tank(a){
    const {root,body:g,target,motions}=a;
    const steel=metal(0x515478),carbon=metal(0x23243f),pink=flat(0xff35b8);
    box(g,carbon,0,1.75,-.39,6.3,1.65,5.97);
    box(g,steel,0,2.91,-.11,6.81,1.24,5.37);
    box(g,0x464475,0,3.77,-1.41,3.31,1.31,2.51);
    box(g,0x192254,0,3.79,-.16,3.17,.74,.62).rotation.x=-.27;
    box(g,pink,0,3.76,.25,2.75,.16,.12);
    for(const s of signs){
      const rim=group(root,3.43*s,1.44,1.64);
      for(let i=0;i<2;i++){
        const wheel=i?group(g,s*3.37,1.42,-2.07):group(rim);
        rod(wheel,tyre,[-.87,0,0],[.87,0,0],1.34,1.34,20);
        rod(wheel,steel,[.86*s,0,0],[.95*s,0,0],1.04,1.04);
        torus(wheel,pink,1*s,0,0,.76,.09,'x',12,5);
        for(let j=0;j<14;j++){
          const u=j*TAU/14;
          box(wheel,0x34385a,0,1.31*cos(u),1.31*sin(u),1.85,.21,.33).rotation.x=u;
        }
        batch(wheel);
        if(!i)motions.push(t=>wheel.rotation.x=t*4);
      }
      box(rim,carbon,0,.12,1.44,1.82,1.72,.52);
      ring(rim,brass,0,.15,1.74,.72,.14,8);
      egg(rim,pink,0,.15,1.75,.51,.51,.18);
      target('wheel'+s,rim,0,.15,1.98,.88,0xffcd37,6);
      box(g,steel,3.2*s,3.09,1.5,2.62,.58,3.36).rotation.z=-.15*s;
      for(let i=0;i<3;i++){
        box(g,aether,s*(2.06+i*.58),3.12,3.19,.44,.21,.14).rotation.z=s*.22;
        box(g,night,s*1.74,1.83+i*.29,2.71,.63,.16,.12);
      }
    }
    // 左侧蜂巢弹仓与右侧转炮是不同的武器，各有独立火控灯。
    const pod=group(root,-2.51,4.58,.57),gun=group(root,2.51,4.58,.79);
    box(pod,carbon,0,0,0,2.65,2.05,2.76);
    for(const s of signs)for(let i=-1;i<=1;i++){
      const x=i*.77,y=.42*s;
      rod(pod,steel,[x,y,1.35],[x,y,1.63],.38,.35,6);
      spike(pod,tomato,[x,y,1.61],[x,y,2.11],.28,8);
    }
    batch(pod);
    target('rack',pod,0,0,2.22,1.23,0xff9b28,9);
    egg(gun,steel,0,0,0,1.31,1.21,1.56);
    const rotor=group(gun,0,0,1.13);
    for(let i=0;i<6;i++){
      const u=i*TAU/6,x=.69*cos(u),y=.69*sin(u);
      rod(rotor,carbon,[x,y,0],[x,y,1.54],.32);
      ring(rotor,pink,x,y,1.52,.24,.056,12);
    }
    batch(rotor);
    target('gun',gun,0,0,2.89,1.04,0xffaf30,10);
    motions.push(t=>rotor.rotation.z=3.93*t);
    ring(g,carbon,0,2.15,2.92,1.29,.36,8);
    ring(g,pink,0,2.15,3.18,1.04,.083,8);
    rock(g,sunlit,0,2.15,3.06,.79,.78,.63);
    target('core',root,0,2.15,3.77,1.07,0xff5a42);
    const shield=group(root,0,2.15,3.89);
    egg(shield,0x174fba,0,0,0,1.68,1.61,.38);
    ring(shield,aether,0,0,.19,1.52,.076,6);
    for(let i=0;i<6;i++){
      const u=i*TAU/6;
      ring(shield,flat(0x2989fa),.82*cos(u),.82*sin(u),.39,.45,.045,6);
    }
    batch(shield);
    target('shield',shield,0,0,.51,1.45,0x67faff,15);
    motions.push(t=>shield.rotation.z=.32*t);
    batch(g);
  }
  function anchor(p,x,y,z,c){
    const o=group(p,x,y,z);
    ring(o,c,0,1.11,0,.33,.116,14);
    cyl(o,c,0,0,0,.147,1.94);
    rod(o,c,[-.62,.55,0],[.62,.55,0],.108);
    for(const s of signs){
      rod(o,c,[0,-.92,0],[s*.89,-.5,0],.163,.126);
      spike(o,c,[s*.85,-.5,0],[s*1.09,.04,0],.292);
    }
    batch(o);return o;
  }
  function flagship(a){
    const {root,body:g,target,motions}=a;
    const hull=0x392b53,timber=0x715576,copper=metal(0x339d92),ghost=flat(0x68ffb9);
    // 船首正对镜头，两列炮眼向外错开。帆脚锯齿与断桅在背光下保留轮廓。
    loft(g,hull,[[-3.95,0,2,.37,1.29],[-2.75,0,1.9,4.77,1.92],[.2,0,1.91,4.58,1.84],[2.91,0,1.91,2.44,1.57],[4.14,0,2.3,.27,1.52]]);
    for(let j=0;j<3;j++){
      const i=j-1,x=i*3.47,h=i?7.42:9.65,w=i?1.66:2.4,z=i?.12:-1.42;
      cyl(g,timber,x,h*.5,z,.18,h,.106);
      rod(g,brass,[x-w,h-.71,z],[x+w,h-.71,z],.089);
      spike(g,copper,[x,h-.31,z],[x+.38,h+.86,z],.33);
      membrane(g,i?0x2c4362:0x235366,[[x-w,h-.78,z],[x+w,h-.78,z],[x+w*.89,h-3.11,z+.61],[x-w*.89,h-3.11,z+.61]]);
      for(let n=0;n<7;n++){
        const left=x+w*(-.89+.254*n);
        membrane(g,i?0x35908d:0x36ae97,[[left,h-3.09,z+.59],[left+.26*w,h-3.09,z+.59],[left+.08*w,h-3.44-n%3*.26,z+.52]]);
      }
      for(const s of signs)rod(g,copper,[x,h-.32,z],[x+s*1.85,3.12,1.36],.043);
    }
    egg(g,bone,0,7.24,-.64,.89,.92,.28);
    box(g,bone,0,6.47,-.56,1.13,.55,.257);
    for(const s of signs){
      egg(g,night,s*.35,7.17,-.35,.26,.28,.11);
      bead(g,ghost,s*.36,7.18,-.24,.116);
      for(let j=0;j<3;j++){
        const y=1.04+j*1.23;
        curve(g,j===1?ghost:brass,[[s*4.71,y,-1.74],[s*4.59,y,.54],[s*2.74,y,2.96],[0,y+.25,4.16]],.094);
        const x=(1.91+j*1.28)*s,z=3.42-j*.87;
        rod(g,metal(0x31465b),[x,2.46,z-1],[x,2.46,z+.65],.53,.43);
        ring(g,copper,x,2.46,z+.7,.42,.074,14);
        bead(g,ghost,x,2.46,z+.67,.252);
        if(j===1)a.socket('gun'+s,root,x,2.46,z+.99);
        bead(g,ghost,x,3.61,z-.22,.145);
      }
      const hook=anchor(root,4.51*s,1.72,1.51,copper);
      motions.push(t=>hook.rotation.z=s*.28*sin(t*1.72));
      curve(g,brass,[[0,3.03,4.16],[s*1.24,3.72,3.47],[s*1.36,4.57,3.2]],.157);
      spike(g,ghost,[s*1.33,4.06,3.2],[s*1.89,4.96,3.44],.26);
    }
    const fire=group(root,0,3.06,4.34);
    egg(fire,ghost,0,0,0,.74,.93,.74);
    spike(fire,ghost,[0,.42,0],[.26,1.77,0],.52);
    egg(fire,flat(0xf3ffe1),0,-.11,.51,.45,.56,.33);
    target('core',root,0,3.05,5.15,1.11,0x5affc5);
    motions.push(t=>fire.scale.y=1+.16*sin(t*6));
    batch(g);
  }

  function phoenix(a){
    const {root,body:g,target,motions}=a;
    const saffron=0xffa21f,redwing=0xd73848,blue=flat(0x60efff),quill=0xffde53;
    // 三层不同长度的飞羽共用肩关节。主羽从腕部放射，尾羽随涅槃向两边展开。
    function plume(p,c,x,y,z,w,h,roll){
      const vane=group(p,x,y,z);vane.rotation.z=roll;
      loft(vane,c,[[0,0,0,.03,.02],[.27*h,0,-.17,w,.19],[h*.81,.09,-.36,w*.55,.13],[h,.21,-.41,.006,.005]],'y',2,8);
      spike(vane,c===sunlit?saffron:sunlit,[0,.11,.04],[.12,h*.8,-.203],.056,5);
    }
    egg(g,redwing,0,4.24,0,1.81,2.01,1.57);
    for(let j=-3;j<=3;j++)plume(g,j%2?saffron:quill,j*.38,4.05,1.32,.41,1.91,-j*.21);
    egg(g,quill,0,6.02,1.06,1.35,1.32,1.17);
    for(let i=-2;i<=2;i++)plume(g,i%2?redwing:saffron,.35*i,6.56,.86,.42,2.76-.41*abs(i),-.31*i);
    spike(g,brass,[0,5.95,2.06],[0,5.48,3.2],.55,6);
    spike(g,brass,[0,5.57,3],[0,5.13,3.02],.21);
    for(const s of signs){
      gaze(g,s,.7,6.21,1.96,.45,blue,.39);
      const wing=group(root,1.24*s,4.39,-.05);
      const bonePoints=[[0,0,0],[s*2.81,1.61,-.38],[s*5.03,1.26,-1.07]];
      curve(wing,redwing,bonePoints,.56,10,7);
      for(let j=0;j<9;j++){
        const f=j/8;
        plume(wing,j%2?redwing:saffron,s*(.8+2.26*f),.99,-.42,.62,3.18+f*2.93,s*(-2.94+f*2.16));
      }
      for(let j=0;j<7;j++)plume(wing,j%2?saffron:quill,s*(.18+.42*j),.81,.03,.43,2.51+j*.35,s*(-2.58+.27*j));
      for(let j=0;j<4;j++)plume(wing,sunlit,s*(.24+.61*j),.84,.35,.39,1.81+j*.33,s*(-2.27+.34*j));
      batch(wing);
      motions.push((t,m)=>wing.rotation.z=s*(.32*sin(t*(m.rage?4.36:2.74))+.13*m.open-.49*m.lunge));
      for(let j=0;j<3;j++)spike(g,brass,[s*.89,3.01,0],[s*(.72+j*.24),2.09,.83-.15*j],.195);
    }
    for(let i=-3;i<=3;i++){
      const tail=group(root,.28*i,3.51,-.58);
      plume(tail,i%2?blue:saffron,0,0,0,.44,4.42-.29*abs(i),PI);
      batch(tail);motions.push((t,m)=>tail.rotation.z=(m.rage?.48:.27)*i+.14*sin(3*t+i*.44));
    }
    const halo=group(root,0,5.39,-1.6);
    const wingRing55=ring(halo,sunlit,0,0,0,3.08,.094);
    for(let i=0;i<20;i++){
      const u=TAU*i/20;
      spike(halo,i%2?blue:sunlit,[3.08*cos(u),3.08*sin(u),0],[(i%2?3.42:3.88)*cos(u),(i%2?3.42:3.88)*sin(u),0],.14,5);
    }
    batch(halo);
    motions.push((t,m)=>{
      // 雷霆审判时蓝色翼环点亮，唯一的金色瞄准环仍位于胸口太阳石。
      wingRing55.material=m.judgement55?blue:sunlit;
      halo.rotation.z=reduced?0:t*.36;
      halo.scale.setScalar(m.judgement55?1.17+(reduced?0:.043*sin(t*8)):1);
    });
    ring(g,brass,0,4.04,1.62,1.04,.23,8);
    rock(g,blue,0,4.04,1.79,.83,.83,.47,1);
    rock(g,sunlit,0,4.04,2.19,.49,.49,.25);
    target('core',root,0,4.04,2.49,1.12,0xffeb35);
    batch(g);
  }
  function dragon(a){
    const {body:g,root,target,motions}=a;
    const azure=0x117b96,jade=0x16bcaa,kelp=0x183f64;
    // 海龙盘身伏在浪后，双角和龙须从颧骨延伸到两颗独立的潮汐宝珠。
    for(let j=0;j<13;j++){
      const f=j/12,segment=group(root),r=.39+f*1.09;
      egg(segment,j%2?azure:jade,0,0,0,r,r,r*1.11,14);
      egg(segment,bone,0,-.21*r,.62*r,.72*r,.79*r,.47*r,12);
      spike(segment,brass,[0,r*.62,0],[0,r*1.92,-.46],.24);
      batch(segment);
      motions.push(t=>{
        const u=f*TAU+.51;
        segment.position.set((1-f*.8)*6.52*sin(u+t*.96*(1-f)),2.1+1.6*cos(u*1.75+t*(1-f))+f,-4.1+4.24*f);
      });
    }
    egg(g,azure,0,5.13,.51,2.46,1.86,1.88);
    egg(g,jade,0,4.99,1.69,2.03,1.23,1.65);
    egg(g,kelp,0,4.82,2.88,1.56,.69,.67);
    egg(g,bone,0,4.12,1.85,1.63,.49,1.16);
    for(const s of signs){
      for(let i=0;i<5;i++){
        const y=6.39-i*.71;
        spike(g,i%2?jade:kelp,[s*1.44,y,.5],[s*(3.1+.91*sin(i*.75)),y+.95-i*.34,-.79],.61);
      }
      const fork=[s*2.13,7.61,.52];
      rod(g,brass,[s*1.49,6.19,.79],fork,.45,.27);
      spike(g,bone,fork,[s*3.51,8.57,-.16],.28);
      spike(g,bone,fork,[s*2.06,8.9,.46],.22);
      spike(g,brass,[s*1.81,7, .5],[s*3.46,7.4,.41],.24);
      gaze(g,s,1.42,5.76,1.97,.59,sunlit,.31);
      egg(g,night,.71*s,4.98,3.48,.21,.17,.12);
      spike(g,bone,[s*1.3,4.65,2.28],[s*1.28,3.57,2.81],.25);
      const whisker=group(root,s*1.05,4.87,3.15);
      curve(whisker,brass,[[0,0,0],[s*1.42,.18,.61],[s*2.66,1.04,.11],[s*4.08,.71,-.39],[s*3.59,-.14,-.6]],.089);
      const orb=group(whisker,3.59*s,-.72,-.6);
      bead(orb,0x215585,0,0,0,.95);
      bead(orb,aether,0,0,.31,.74);
      ring(orb,brass,0,0,0,1.02,.096).rotation.x=.66;
      target('pearl'+s,orb,0,0,1.02,1.04,0x7affff,10);
      motions.push(t=>whisker.rotation.z=s*.164*sin(2.43*t+s));
    }
    ring(g,brass,0,3.38,2.6,.93,.145);
    bead(g,sunlit,0,3.38,2.67,.81);
    target('core',root,0,3.38,3.53,1.08,0xff8132);
    batch(g);
  }
  function shadowRider(a){
    const {root,body:g,motions,target}=a;
    const graphite=0x27203b,indigo=0x443586,lilac=0xaa6df6,violet=flat(0xc082ff);
    const wheels=[];
    // 骑手身体侧倾，车轮沿车架的纵轴排列。镜影骑手也使用这套坐姿。
    const bike=group(root);bike.rotation.y=-.52;
    for(const s of signs){
      const z=2.13*s,w=group(bike,0,1.34,z);
      torus(w,tyre,0,0,0,1.21,.232,'x',24,8);
      torus(w,violet,0,0,0,1.08,.064,'x',24,5);
      for(let i=0;i<9;i++)rod(w,alloy,[0,0,0],[0,1.07*sin(i*TAU/9),1.07*cos(i*TAU/9)],.041);
      rod(w,indigo,[-.28,0,0],[.28,0,0],.22);
      batch(w);wheels.push(w);
      rod(g,brass,[s*.44,3.14,-.55],[s*1.01,2.09,.05],.25);
      egg(g,lilac,s*.98,1.95,.41,.59,.25,.86);
      rod(bike,lilac,[.22*s,1.33,z],[.22*s,3.19,s*1.19],.111);
      rod(bike,indigo,[.22*s,1.33,z],[0,1.5,0],.133);
    }
    rod(bike,violet,[0,3.09,-1.22],[0,3.18,1.19],.145);
    rod(bike,indigo,[0,1.5,0],[0,3.18,1.19],.192);
    rod(bike,graphite,[0,3.18,1.19],[0,3.76,1.61],.143);
    rod(bike,violet,[-1.34,3.76,1.61],[1.34,3.76,1.61],.095);
    egg(g,graphite,0,3.89,0,1.77,1.58,1.37);
    egg(g,indigo,0,6,.22,1.57,1.51,1.43);
    egg(g,graphite,0,6.68,.15,1.66,1.02,1.42);
    for(const s of signs){
      const wing=egg(g,indigo,1.37*s,4.09,.19,.8,.7,1.42);
      wing.rotation.y=-s*.35;
      for(let j=0;j<3;j++)spike(g,j%2?graphite:lilac,[s*1.55,4.34-j*.25,-.03],[s*(2.96-j*.42),4.72-j*.56,-1.52],.34);
      gaze(g,s,.86,6.34,1.43,.55,violet,.35);
      rod(g,graphite,[s*1.58,3.74,.48],[s*2.48,3.74,1.24],.28);
      rod(g,indigo,[s*2.33,3.74,.51],[s*2.33,3.74,2.13],.54,.42);
      ring(g,violet,s*2.33,3.74,2.13,.4,.089,14);
      a.socket('gun'+s,root,2.33*s,3.74,2.16);
    }
    loft(g,0xf27e3e,[[1,0,5.69,.74,.31],[2.1,0,5.47,1.31,.57],[3.45,0,5.44,1.05,.39],[4.19,0,5.56,.02,.04]]);
    loft(g,0xfec355,[[1.19,0,5.73,.77,.14],[2,0,5.8,1.33,.19],[3.64,0,5.64,1.06,.12],[4.31,0,5.53,.02,.02]]);
    curve(g,violet,[[-1.44,7.03,1],[0,7.28,1.32],[1.44,7.03,1]],.12);
    ring(g,brass,0,3.92,1.33,.88,.16,6);
    rock(g,violet,0,3.92,1.42,.71,.76,.41);
    target('core',root,0,3.92,1.91,1.04,0xffde68);
    batch(g);
    motions.push(t=>{for(const w of wheels)w.rotation.x=-6*t;bike.rotation.y=-.56+.17*sin(t*2.4)});
  }

  function timeEater(a){
    const {root,body:g,motions,target}=a;
    const eclipse=metal(0x373354),iris=flat(0xfb68ff),face=0x251951;
    // 钟壳像咬合的上下颚，两枚时标沿偏心轨道反向运行。
    rod(g,eclipse,[0,4.52,-1.22],[0,4.52,.72],3.59,3.36,32);
    rod(g,face,[0,4.52,.72],[0,4.52,.82],3.1,3.1,36);
    ring(g,brass,0,4.52,.89,3.3,.17,36);
    ring(g,iris,0,4.52,.87,2.29,.045);
    for(let i=0;i<48;i++){
      const u=i*TAU/48,x=2.84*sin(u),y=2.84*cos(u);
      box(g,i%4?alloy:sunlit,x,4.52+y,.94,.088,i%4?.22:.54,.15).rotation.z=-u;
      if(i%4===0)spike(g,bone,[3.14*sin(u),4.52+3.14*cos(u),.52],[2.58*sin(u),4.52+2.58*cos(u),1.67],.22);
    }
    const gears=group(root,0,4.52,-.7);
    ring(gears,brass,0,0,0,3.86,.33,24);
    for(let i=0;i<18;i++){
      const u=i*TAU/18;
      box(gears,brass,4.12*sin(u),4.12*cos(u),0,.62,.81,.63).rotation.z=-u;
    }
    batch(gears);
    motions.push((t,m)=>gears.rotation.z=t*(m.rage?-.53:-.17));
    for(const s of signs){
      const hand=group(root,0,4.52,1.31);
      spike(hand,s<0?iris:aether,[0,.52,0],[0,s<0?1.92:2.58,0],.175);
      motions.push(t=>hand.rotation.z=-t*(s<0?.48:1.36));
      const track=ring(g,s<0?iris:aether,0,4.52,0,5.17,.041,48);track.scale.y=.54;track.rotation.z=.22*s;
      const dial=group(root);
      ring(dial,brass,0,0,0,1.06,.122,12);
      rod(dial,face,[0,0,-.37],[0,0,.04],1.06,1.06,12);
      for(const q of signs)spike(dial,s<0?iris:aether,[0,q*.66,.13],[0,0,.13],.49,4);
      target('dial'+s,dial,0,0,.55,1.08,0xffd93e,9);
      motions.push(t=>{
        const angle=.78*sin(.87*t+.42*s);
        dial.position.set(s*5.17*cos(angle),4.52+2.81*sin(angle)+1.06*cos(angle),2.14+.35*cos(t));
        dial.rotation.z=.34*s*sin(t);
      });
    }
    egg(g,night,0,4.52,1.54,1.82,1.34,.62);
    egg(g,iris,0,4.52,1.95,1.39,1.03,.42);
    egg(g,face,0,4.52,2.32,.56,.94,.21);
    rock(g,sunlit,0,4.52,2.54,.27,.63,.18);
    target('core',root,0,4.52,2.75,1.17,0xe9b7ff);
    batch(g);
  }
  const builders={crocodile,whale,wyvern,worm,tank,flagship,phoenix,dragon,shadow:shadowRider,time:timeEater};
  const stance=()=>({jaw:0,sweep:0,lunge:0,open:false,rage:false,veil:false,judgement55:false});
  function sculpt(id){
    const a=rig();
    builders[id](a);
    a.pose(.53,{...stance(),jaw:.67});
    return a;
  }
  function model(id){return sculpt(id).root}
  function discard(root){
    root.removeFromParent();
    const cached=new Set(shapes.values()),unique=new Set();
    root.traverse(o=>{
      if(o.isInstancedMesh)unique.add(o);
      if(o.geometry&&!cached.has(o.geometry))unique.add(o.geometry);
    });
    for(const item of unique)item.dispose();
  }
  // 所有弹道交给现有 ball 更新。世界空间中的枪口先换算为沿弯道路面的相对位置。
  function launchBall(node,x,seconds){
    return emitBall56(node.getWorldPosition(new V()),x,seconds);
  }
  function emitBall56(p,x,seconds){
    const d=Math.max(3,-p.z);
    const y=p.y-levelY(d);
    const h=spawn('ball',p.x-deltaX(d),d,{startY:y,y,toX:clamp(x,-4.36,4.36),
      duration:endless?Math.max(.95,seconds):seconds,titanShot:true,cost54:1,family54:B.family54});
    if(endless)h.max=h.hp=Math.max(1,Math.round(B.armor*.84));
    return h;
  }

  // 招式的预警、移动和判定共用车道中心、半宽和到达时刻。腾空时另有高度区间。
  const danger={
    tail:'巨鳄甩尾',bite:'巨鳄吞咬',breach:'破水突袭',geyser:'冰冻水柱',wall:'冰墙',shard:'冰锥',
    breakIce:'碎冰带',flame:'熔岩吐息',shock:'振翅冲击波',dive:'熔龙俯冲',sand:'沙脊突袭',
    sweep:'沙虫横扫',maw:'沙虫吞噬',ram:'装甲侧撞',anchor:'幽灵船锚',lightning:'落雷',
    wind:'风柱',feather:'雷羽阵',wave:'龙浪',eddy:'深海漩涡',spout:'龙须水柱',echo:'时空回放',
    cross:'交叉触手',ink:'章鱼墨弹',tide:'旋炮怒潮',pounce:'巨鳄扑击',vine:'剧毒藤蔓',roll:'死亡翻滚',
    snowball:'极地雪球',whiteout:'极寒崩裂',lava:'岩浆侵蚀',meteor:'熔岩陨石',meltdown:'熔核爆发',
    sandstorm:'沙暴',orbital:'轨道激光',ghostfire:'幽火炮',judgement:'雷霆审判',abyss:'深海海啸',
    eclipse:'镜影突袭',rift:'时空裂隙',midnight:'终焉时刻',breaker56:'局部海啸',torpedo56:'镜像鱼雷'
  };
  const warningFill54=new T.MeshBasicMaterial({color:0xff1538,transparent:true,opacity:.29,depthWrite:false});
  const frozenKinds54=new Set(['wall','geyser','shard','snowball','whiteout','breakIce']);
  const curseKinds54=new Set(['ghostfire','eclipse','rift','midnight','echo']);
  function sculptStrike(p,kind,r,lo,hi){
    const ocean=0x15b8f6,pale=flat(0xb2fbff),violet=flat(0xcf74ff);
    if(kind==='cross'||kind==='vine'){
      const c=kind==='cross'?0xb64ab4:0x148348;
      for(let j=0;j<8;j++){
        const width=(1-j*.07)*r*.67,x=.46*sin(j*.6);
        egg(p,c,x,.52+j*.63,0,width,.69,width,10);
        if(kind==='cross')ring(p,0xffabbe,x,.57+j*.63,width,.18,.055,10);
        else spike(p,0xd6ff52,[x,.5+j*.63,0],[x+(j%2?1:-1)*width*1.55,.72+j*.63,.42],.27);
      }
    }else if(kind==='snowball'||kind==='meteor'||kind==='ink'){
      const frost=kind==='snowball',acid=kind==='ink';
      const bright=frost?pale:acid?violet:plasma;
      const size=r*.86;
      rock(p,frost?0xceeeff:acid?0x2b1343:0x6f251d,0,0,0,size,size,size,1);
      for(let i=0;i<8;i++){
        const a=i*PI/4;
        bead(p,bright,size*.81*sin(a),size*.82*cos(a),size*.39,.22);
      }
      if(!frost&&!acid)for(const s of signs)spike(p,sunlit,[s*.5,.42,0],[s*.7,4.3,-.43],.55);
    }else if(['orbital','ghostfire','meltdown','judgement','rift','midnight'].includes(kind)){
      const c=kind==='ghostfire'?flat(0x40ffb7):kind==='meltdown'?plasma:
        kind==='judgement'?sunlit:kind==='orbital'?aether:violet;
      const beam=group(p);
      cyl(beam,c,0,5.4,0,.31,10.8,.15,10);
      for(let i=0;i<6;i++){
        const a=i*PI/3,x=r*.83*sin(a),z=.88*cos(a);
        rod(beam,c,[x,0,z],[x*.27,10.8,z*.27],.12,.058,6);
        torus(beam,c,0,.28+i*1.53,0,r*(.95-i*.11),.071,'y',20,5);
      }
    }else if(kind==='lava'){
      box(p,0xba2a10,0,.1,0,r*2,.18,3.8);
      for(let i=-4;i<=4;i++){
        const x=i*r*.216;
        rock(p,i%2?sunlit:plasma,x,.25,cos(i*2),.55,.48,.74);
        spike(p,i%2?plasma:0xff9424,[x,.24,0],[x+.25,1.73+.68*sin(i),-.29],.28);
      }
    }else if(kind==='wall'||kind==='breakIce'||kind==='shard'||kind==='whiteout'){
      const count=kind==='shard'?3:Math.ceil(r*1.85);
      for(let j=0;j<count;j++){
        const x=r*((2*j+1)/count-1),h=kind==='shard'?3:kind==='wall'?4.26+.54*cos(2*j):1.42+.15*sin(3*j);
        gemstone(p,j%2?pale:0x35cafa,x,h*.49,.27*sin(j),r/count*1.16,h).rotation.z=.17*sin(j*1.71);
      }
    }else if(kind==='tail'||kind==='sweep'){
      const c=kind==='tail'?0x38a060:0xb96524;
      for(let j=-5;j<=5;j++){
        const x=j*r*.18;
        rock(p,c,x,.62,.15*cos(j),.95,.67,.74);
        spike(p,bone,[x,.79,0],[x+.32,1.48,-.1],.26);
      }
    }else if(kind==='wave'||kind==='shock'||kind==='tide'||kind==='abyss'){
      const c=kind==='shock'?0xe94223:ocean,top=kind==='shock'?sunlit:pale;
      for(let i=-5;i<=5;i++){
        const x=i*r*.18,y=.67+.16*sin(i*1.7),h=kind==='tide'||kind==='abyss'?3.47:1;
        egg(p,c,x,(y-.27)*h,0,r*.2,.76*h,.56,10);
        egg(p,top,x,(y+.37)*h,.31,r*.17,.32*h,.32,10);
      }
    }else if(kind==='torpedo56'){
      egg(p,0x7530b7,0,.78,0,r*.73,.65,1.46,12);
      for(const s of signs)spike(p,violet,[s*r*.43,.76,-.58],[s*r,.97,-1.38],.25);
      ring(p,sunlit,0,.78,.94,r*.58,.069,16);
      egg(p,pale,0,.82,1.39,.28,.24,.23);
    }else if(kind==='anchor'){
      const hook=anchor(p,0,1.63,0,metal(0x48669c));hook.scale.setScalar(1.24);
      for(let i=0;i<8;i++)ring(p,aether,0,3.26+i*.51,0,.29,.079,10).rotation.y=i%2*.97;
    }else if(kind==='ram'||kind==='dive'||kind==='pounce'||kind==='eclipse'){
      for(const s of signs){
        rod(p,sunlit,[0,.27,0],[s*r,.27,0],.11);
        for(let j=0;j<3;j++)spike(p,plasma,[s*(.25+j*.54),.16,0],[s*(.46+j*.58),1.41,-1.24],.29);
      }
    }else if(kind==='lightning'||kind==='echo'){
      for(const s of signs){
        let u=[0,0,0];
        for(let j=1;j<8;j++){
          const v=[s*r*(.56+.31*sin(2.5*j)),1.68*j,.13*cos(j)];
          rod(p,kind==='echo'?violet:sunlit,u,v,.122);u=v;
        }
      }
      cyl(p,pale,0,5.8,0,.135,11.6,.29);
    }else if(kind==='feather'){
      const span=hi-lo;
      for(let k=-6;k<=6;k++){
        const x=k*r*.152;
        const feather=group(p,x,1.46+lo+span*.5,.34*cos(k*3));feather.rotation.z=.26;
        rock(feather,k%2?0xfa7823:0xfdbe27,0,0,0,.53,span*.63,.34);
        rod(feather,sunlit,[0,-span*.52,.16],[0,span*.52,.16],.069);
      }
    }else if(kind==='flame'){
      for(let i=-3;i<=3;i++){
        const x=i*r*.26,y=2.76+1.35*cos(i*1.76);
        spike(p,i%2?0xe1381e:plasma,[x,0,0],[x+.42,y+1,-.36],r*.334);
        spike(p,sunlit,[x,0,.44],[x-.12,y*.63,0],r*.196);
      }
    }else if(kind==='bite'||kind==='maw'||kind==='roll'){
      const c=kind==='maw'?0xcb7a27:0x318445;
      for(const s of signs){
        box(p,c,0,1.77+s*1.57,0,r*2,.51,1.21);
        for(let i=-3;i<=3;i++){
          const x=i*r*.27;
          spike(p,bone,[x,1.77+s*1.44,0],[x,1.71+s*.33,.37],r*.125);
        }
      }
    }else if(kind==='slow'||kind==='eddy'||kind==='wind'||kind==='sandstorm'){
      const c=kind==='slow'?violet:kind==='sandstorm'?flat(0xffba51):kind==='wind'?sunlit:aether;
      for(let i=0;i<9;i++){
        torus(p,c,0,i*(kind==='wind'?1.17:.37)+.16,0,r*(.41+.061*i),.055,'y',18,5).rotation.z=.245*sin(i*1.42);
      }
    }else{
      const c=kind==='sand'?0xee9c39:kind==='geyser'?pale:aether;
      for(let i=-2;i<=2;i++){
        const x=i*.34*r;
        spike(p,c,[x,0,0],[x*1.25,5.65+.82*cos(i*1.65),-.22],.36*r);
        bead(p,i%2?bone:c,x,6.85+.55*cos(i),0,.27);
      }
    }
    batch(p);
  }
  function zoneGraphic(parent,z){
    const {kind,r,lo,hi}=z,root=group(parent),mark=group(root),impact=group(root);
    const hue=z.refuge58?flat(0x52ff9a):z.sand56?flat(0xffbc58):kind==='slow'?flat(0xd775ff):kind==='light'?sunlit:z.cost54===3?flat(0xff122a):plasma;
    if(z.cost54){
      box(mark,warningFill54,0,.093,-1,r*2,.012,6.4);
      if(z.cost54===3)for(const s of signs){
        box(mark,hue,s*r,.32,-.8,.124,.26,6.21);
        for(let j=0;j<3;j++)box(mark,hue,s*(r-.17),.38+j*.29,-2.4,.46,.125,.148);
      }
    }
    const tag=torus(mark,hue,0,.14,0,1,.06,'y',24,5);
    tag.scale.set(r,1.76,1);
    for(const s of signs){
      box(mark,hue,r*s,.143,0,.096,.092,4.8);
      for(let i=0;i<3;i++){
        const zz=1.42-i*1.59;
        if(z.refuge58)rod(mark,hue,[s*r*.63,.16,zz+.13],[0,.16,zz-.61],.113);
        else rod(mark,hue,[s*r*.72,.15,zz-.63],[0,.15,zz+.11],.075);
      }
    }
    if(kind==='light'){
      for(const s of signs)rod(mark,hue,[s*r,.17,1.34],[s*r*.81,6,-4],.065);
    }
    batch(mark);
    const tell=group(mark);
    if(kind==='breach'||kind==='geyser'||kind==='spout'||kind==='sand'){
      for(let i=0;i<3;i++)torus(tell,kind==='sand'?sunlit:aether,0,.18+i*.044,0,r*(.54+.17*i),.049,'y',24,5);
    }
    if(kind!=='light'&&kind!=='boarding')sculptStrike(impact,z.sand56?'sandstorm':kind==='breaker56'?'abyss':kind,r,lo,hi);
    impact.visible=false;
    return {root,impact,mark,tell};
  }
  const sweepTypes=new Set(['tail','sweep','shock','wave','wall','breakIce','flame','wind','feather','sand',
    'snowball','tide','abyss','breaker56','torpedo56','sandstorm','whiteout']);
  const falling=new Set(['anchor','shard','ink','meteor','cross']);
  function onRoad(o,x,y,d){
    o.position.set(deltaX(d)+x,levelY(d)+y,-d);
    o.rotation.y=yawAt(d);
  }
  function zoneFrame(z,now){
    const {root,impact,mark,tell,kind,x}=z,rem=z.at-now,lead=1-clamp(rem/z.wait,0,1);
    if(now<z.start){root.visible=false;return}
    root.visible=true;
    const flying=G.flying,d=1.12+Math.max(rem,0)*9.6;
    if(flying)root.position.set(x,0,-3.6);else onRoad(root,x,0,3.12);
    mark.visible=(!flying||kind!=='feather')&&(!z.cost54||!z.spent&&!G.families54.has(z.family54));
    if(flying)mark.position.y=G.air+.11;
    mark.scale.z=reduced?1:1+.13*sin(13*now);
    tell.scale.setScalar(.68+.39*lead+.16*sin(now*12));
    if(kind==='light'||kind==='boarding')return;
    // 把行进中的障碍物独立放在弯道上，地面箭头留在受击车道。
    if(sweepTypes.has(kind)){
      impact.visible=true;
      if(flying)impact.position.set(x,0,-d);
      else onRoad(impact,x,0,d);
      if(kind==='wind'||kind==='sandstorm')impact.rotation.y=now*6;
      if(kind==='snowball'){impact.position.y+=z.r*.86;impact.rotation.x=lead*PI*4}
      impact.scale.y=kind==='sand'?.16+.84*ease((lead-.71)/.29):1;
      if(kind==='flame')impact.scale.y*=.93+.07*sin(25*now);
    }else if(falling.has(kind)){
      impact.visible=true;
      impact.position.y=9*(1-lead*lead)+(kind==='ink'||kind==='meteor'?z.r*.76:0);
      if(kind==='cross'){
        // 两根触手在空中交叉，末端回到与判定一致的锁定车道。
        impact.position.x=z.arc*(1-lead);
        impact.rotation.z=z.arc*.14*(1-lead);
      }
      if(kind==='meteor'||kind==='ink')impact.rotation.z=lead*PI*3;
    }else if(kind==='slow'||kind==='eddy'){
      impact.visible=true;impact.rotation.y=now*4;
      impact.scale.y=z.sand56?.13:rem>0?.1+.31*lead:1;
    }else if((flying&&kind==='lightning')||['orbital','ghostfire','meltdown','judgement','rift','midnight'].includes(kind)){
      impact.visible=true;
      impact.scale.x=impact.scale.z=.046+.954*ease((lead-.84)/.16);
      impact.position.y=rem>0?3.4*(1-lead):0;
    }else{
      impact.visible=rem<.31;
      impact.scale.y=.047+.953*ease(1-rem/.31);
    }
  }
  function ghostHull(parent){
    const p=group(parent),sail=0x49537a,fog=flat(0x8cffe6);
    loft(p,sail,[[-2,0,2,.3,.3],[0,0,1.92,4.65,1.67],[2.72,0,1.9,2.43,1.52],[4.15,0,2.3,.28,1.57]]);
    for(let i=-1;i<=1;i++){
      const x=i*3.12,h=i?7.37:9.6;
      cyl(p,0x273b56,x,h/2,0,.098,h);
      membrane(p,sail,[[x-1.63,h-.55,0],[x+1.63,h-.55,0],[x+1.34,h-3,.59],[x-1.34,h-3,.59]]);
      ring(p,fog,x,h-1.85,.52,.52,.07,6);
    }
    for(const s of signs)for(let j=0;j<3;j++)bead(p,fog,s*(1.89+j*1.18),2.62,3.84-j*.82,.26);
    ring(p,fog,0,3.05,5.15,1.04,.073,18);
    bead(p,fog,0,3.05,4.98,.56);
    batch(p);return p;
  }
  function barrel(parent){
    const p=group(parent);
    cyl(p,0xbc3325,0,0,0,.82,2.07,.82,12);
    for(const s of signs){
      torus(p,brass,0,s*.72,0,.81,.12,'y',18,6);
      box(p,bone,0,0,.87,.14,1.24,.1).rotation.z=.83*s;
    }
    rod(p,tyre,[0,.89,0],[.46,1.49,0],.077);
    bead(p,plasma,.47,1.51,0,.19);
    batch(p);return p;
  }

  // 章鱼沿用已有骨架，保证游戏和图鉴的关节、双眼造型一致。
  function octopusRig54(){
    const parts=tentacles.slice(0,4);
    for(const p of parts)Object.assign(p,{key:'joint'+p.j,hp:18,r:1.14,node:p.joint,object:p.joint});
    return {root:octopus53.root,parts,ports:{core:octopus53.muzzle}};
  }
  const hints54={
    octopus:'拆四处关节 · 削弱四种招式',crocodile:'射鼻梁 · 张口蓄力',whale:'击碎背部三晶',
    wyvern:'俯冲落地 · 攻击熔核',worm:'瞄准口腔 · 射爆金环桶',tank:'蓝盾挡住核心 · 拆两侧武装',
    flagship:'追打船首幽火',phoenix:'瞄准胸口太阳石',dragon:'击碎宝珠 · 攻击下颌',
    shadow:'击破分身 · 追打胸徽',time:'击破时标 · 阻断回放'
  };
  function create(spec){
    const id=spec.id,octo=id==='octopus',rule=bossStorm54.rules(spec);
    // 专项只由结算页进入。普通试炼、收藏的构筑、正式赛都走原牌组。
    const drill59=drillMoment59();
    let started59=false,clearedAt59=0;
    const a=octo?octopusRig54():sculpt(id),{root,ports,parts}=a;
    const arena=group(actors),zones=[],queue=[],extras=[],pendingBalls56=[],m=stance();
    // 只读入场档位。先按预设输出确定本体耐久，独立部件、涅槃和终极形态单列。
    const max=Math.round(spec.hp54*B.armor*(rule.ultimate?1.24:1)),rebirth=id==='phoenix'?max*.5:0;
    const power=Math.min(4,B.cycle-1),has=k=>parts.some(p=>p.key===k&&p.life>0);
    const left=key=>parts.filter(p=>p.life>0&&p.key.startsWith(key)).length;
    const vulnerable=()=>B.phase<B.opening;
    const exposed=()=>!(octo&&left('joint')||id==='whale'&&left('ice')||id==='tank'&&has('shield')||m.veil);
    const active=key=>action?.key===key;
    const riderX=()=>clamp(G.x,-3.66,3.66);
    const arenaSide=()=>G.x>=0?1:-1;
    const gearShield=parts.find(p=>p.key==='shield');
    const sealed=()=>octo&&left('joint')||id==='whale'&&left('ice');
    const coreBlocked=()=>gearShield?.life>0||sealed()&&B.eye<=max*.35;
    let stage=1,cursor=0,action=null,revived=false,rebornUntil=0,veilUntil=0,litUntil=0,revealUntil=0;
    let blinkX=0,copyIndex=0,previousLock=0,submerged=false,ended=false;
    let apparition=null,aimMark=null,deck=[],round=0,turn=0,chain=false;
    let sampled56=G.elapsed,riposteUntil56=0,mirrorStep56=0;
    let attemptFamily56='',scoredFamily56='',lastStrike56=null,comboRest56=0;
    // 主岛每战只安排一次三段决战。首领自己的两段组合接原金环大招，隐藏战和涅槃不重复触发。
    const finale57=!drill59&&!G.secret&&pactDepth56(G.tide56)>=4?
      {side:0,family:'',done:false,lethal:false,reverse:G.tide56>=9}:null;
    const plan58=drill59?.weekly?null:rule.plan58;
    let priority58=0,shoreStage58=0,relay58=0,linked58=false,escortUsed58=false;
    // 水幕只在入场时生成一次。用局内时钟计时，冰冻首领不会延长它，暂停和选卡不消耗它。
    let wallUntil58=plan58?.wall?sim+4:0,riposte58=0,directStamp58=G.directUntil58;
    const wall58=wallUntil58?group(arena):null;
    if(wall58){
      for(const side of signs){
        torus(wall58,aether,0,side*1.58,0,4.51,.052,'y',24,4);
        for(let i=-1;i<=1;i++){
          const x=side*(4.1-.7*abs(i));
          rod(wall58,flat(0x75eeff),[x,-1.55,i*2.67],[x,1.55,i*2.67],.045);
        }
      }
      batch(wall58);
    }
    // 章鱼、鲸和战车沿用可拆部件。其余五岛把副靶安装在肩、翼根、颚和舷侧，不挡核心。
    if(plan58?.parts&&plan58.coast.mount){
      const [x,y,z]=plan58.coast.mount;
      for(const side of signs){
        const pod=group(root,x*side,y,z),tint=side<0?0x59efff:0xff986c;
        rock(pod,0x163754,0,0,-.45,.93,.94,.78);
        rock(pod,tint,0,0,.04,.51,.53,.38);
        batch(pod);
        a.target('flank58/'+side,pod,0,0,.51,.88,tint,8);
      }
    }
    function flank58(p){
      if(!plan58?.parts||!p)return 0;
      if(p.key.startsWith('joint'))return p.j%2?1:-1;
      if(p.key==='ice0'||p.key==='rack'||p.key==='flank58/-1')return -1;
      if(p.key==='ice2'||p.key==='gun'||p.key==='flank58/1')return 1;
      return 0;
    }
    const canShift58=()=>!!plan58&&!revived&&!G.flying&&stage<3&&B.eye>0;
    const guarded58=()=>wallUntil58>sim&&canShift58();
    function endCoast58(){
      if(!plan58)return;
      wallUntil58=riposte58=relay58=0;
      if(wall58)wall58.visible=false;
      // 撤离副靶，不记作拆甲或击杀，也不占用末段金环和凤凰第二条命的自动瞄准。
      for(const p of parts)if(p.key.startsWith('flank58/')){p.life=0;p.object.visible=false}
      invalidateTargets57();
    }
    function crackWall58(){
      if(!guarded58())return;
      wallUntil58=0;wall58.visible=false;
      riposte58=sim+1.55;
      pop('水幕破裂 · 反击 +30%','#79ffde',.55);
      note(634,1120,.17,.045,'triangle');
    }
    function cutWall58(q){
      // 武器只在主炮直击弱点时刷新时间戳。一个时间戳最多消耗一次，副弹和连锁不续算。
      const stamp=G.directUntil58;
      if(!guarded58()||!(stamp>=sim)||stamp===directStamp58||!weakPoint54(q))return;
      directStamp58=stamp;
      if(wallUntil58-sim<=.45)crackWall58();
      else wallUntil58-=.45;
    }
    for(const p of parts){
      p.object.visible=true;p.max=p.life=Math.round(p.hp*B.armor);
    }
    if(!octo)boss.add(root);
    B.eyeMax54=B.eye=max;B.next=plan58?.shore ? .88 : 1.94;
    if(drill59){
      // 恢复出手前的必要条件。旧部件和危险区均不复用，重新走本场真实预警、弹道和碰撞。
      const d=drill59;
      stage=d.stage;B.attacks=d.turn-1;B.next=1.35;
      G.bossDrop=Infinity;
      G.x=G.prevX=clamp(d.x,-widthAt(0)+.69,widthAt(0)-.69);
      B.eye=Math.max(1,max*(d.life??(stage===3?.3:1)));
      if(d.parts)for(const p of parts){
        p.life=p.max*(d.parts[p.key]??1);p.object.visible=p.life>0;
      }
      if(d.adventure&&d.key==='tide')for(const p of parts){p.life=0;p.object.visible=false}
      if(stage>=3)endCoast58();
      priority58=d.priority||0;relay58=d.relay||0;escortUsed58=!!d.escorted;
      wallUntil58=d.wall?sim+B.next+d.wall:0;
      previousLock=d.lock||0;lastStrike56=d.echo||null;mirrorStep56=d.mirror||0;
      if(d.airborne){
        revived=G.flying=G.gliding=true;
        G.air=G.prevAir=d.height;G.vy=G.flightLift=0;
      }
    }
    if(id==='flagship'){
      apparition=ghostHull(arena);apparition.visible=false;
      G.lit=0;
    }
    // 统一的弱点蓄力环。每场复用，变色不改场景中共享的材质。
    const corona=group(arena),halo=ring(corona,sunlit,0,0,0,1.36,.067,32);
    const closing58=ring(arena,sunlit,0,0,0,1.36,.042,24);
    closing58.visible=false;
    const secondEye55=octo?ring(arena,sunlit,0,0,0,1.36,.067,32):null;
    if(secondEye55)secondEye55.visible=false;
    for(let i=0;i<6;i++){
      const angle=TAU*i/6;
      box(corona,sunlit,1.53*cos(angle),1.53*sin(angle),0,.28,.11,.12).rotation.z=angle;
    }
    batch(corona);corona.visible=false;
    const rageRing=group(arena);
    for(let j=0;j<12;j++){
      const angle=PI*j/6;
      const rim=rock(rageRing,j%2?plasma:sunlit,4.62*cos(angle),4.62*sin(angle),0,.15,.54,.19);
      rim.rotation.z=angle-PI/2;
    }
    batch(rageRing);rageRing.visible=false;
    // 延时动作只读战斗时钟。选卡、暂停、离开首领战均不会遗留定时回调。
    function later(delay,fn){queue.push({at:B.phase+delay,fn})}
    // 留住弹幕总数，超出两道在场威胁的弹体延后发射。只缓存炮口坐标，分身消失也能安全清理。
    function threats56(){
      let n=0;
      for(const z of zones)if(z.cost54&&!z.spent&&z.start<=B.phase&&z.until>=B.phase)n++;
      for(const h of hazards)if(h.live&&h.titanShot&&!h.passed)n++;
      return n;
    }
    function launchBall(node,x,seconds){
      const p=node.getWorldPosition(new V());
      if(pendingBalls56.length||threats56()>=2)pendingBalls56.push({p,x,seconds});
      else emitBall56(p,x,seconds);
    }
    function releaseBalls56(){
      while(pendingBalls56.length&&threats56()<2){
        const {p,x,seconds}=pendingBalls56.shift();
        emitBall56(p,x,seconds);
      }
    }
    function zone(kind,x,r,wait,options={}){
      const start=B.phase+(options.delay||0);
      let cost54=kind==='light'||kind==='slow'?0:options.cost54??action.cost54;
      if(priority58<0&&canShift58()&&cost54>1)cost54--;
      // 以每段自己的地面标记出现时刻起算。补足一小步余量，不把延迟计入预警。
      if(cost54)wait=Math.max(wait,tide54.warningSeconds[cost54]+.15);
      const z={kind,x,r,start,wait,at:start+wait,until:start+wait+(options.hold??.18),
        lo:0,hi:10,spent:false,family54:action.family54,...options,cost54};
      Object.assign(z,zoneGraphic(arena,z));
      if(sweepTypes.has(kind))arena.add(z.impact);
      zones.push(z);return z;
    }
    function dropZone(z){
      if(z.impact.parent!==z.root)discard(z.impact);
      discard(z.root);
    }
    function temporary(key,object,node,r,hp,duration){
      const p={key,object,node,r,max:hp*B.armor,life:hp*B.armor,until:B.phase+duration};
      // 专属道具击破即打断。只有终结技召出的桶和分身与本招门槛共用一条耐久。
      if(action?.counter55?.guard===key)p.max=p.life=action.stagger;
      extras.push(p);return p;
    }
    function removeExtra(p){
      p.life=0;discard(p.object);
      extras.splice(extras.indexOf(p),1);
    }
    function clearAction(allFamilies=false){
      const family=action?.family54;
      if(action?.pet?.parent)discard(action.pet);
      action=null;queue.length=pendingBalls56.length=0;B.charge=B.stagger=0;corona.visible=false;
      closing58.visible=false;
      if(secondEye55)secondEye55.visible=false;
      for(const z of zones)dropZone(z);
      zones.length=0;
      while(extras.length)removeExtra(extras[extras.length-1]);
      if(aimMark){discard(aimMark);aimMark=null}
      if(apparition)apparition.visible=false;
      for(const h of hazards){
        if(!h.live||!(h.titanShot||h.titanCrew||h.shooter?.titanCrew))continue;
        if(allFamilies||family&&(h.family54===family||h.shooter?.family54===family))h.live=false;
      }
      veilUntil=revealUntil=0;submerged=m.veil=false;root.visible=true;
      B.family54='';
    }
    function opening(duration,label,interrupt=false){
      if(interrupt&&action?.final57&&action.scored55)finale57.done=true;
      if(interrupt){clearAction();chain=false}
      B.opening=B.phase+duration;
      B.next=interrupt?B.opening+.42:Math.max(B.next,B.opening+.33);
      warn(label+(coreBlocked()?' · 停顿 ':' · 易伤 ')+duration.toFixed(1)+' 秒',duration,false,'crosshair');
      sound('gold');
    }
    function reveal(seconds,beam){
      revealUntil=B.phase+seconds;
      if(beam){
        litUntil=revealUntil;
        B.opening=Math.max(B.opening,litUntil);
      }
      if(apparition)apparition.visible=false;
      for(const p of extras)if(p.key==='decoy')p.object.visible=false;
      m.veil=false;root.visible=true;
    }
    // 判定和金环都使用可射击对象的引用。主核心没有 q.part，章鱼双眼是两个独立瞄点。
    const markerPoint55=new V();
    const winding55=()=>!!action?.counter55&&!action.scored55&&B.phase<action.at&&!ended&&B.phase>=rebornUntil;
    function attempt56(){
      // 追击沿用主招的 family54。金环、两段红区与追击合计只给一次机会。
      if(attemptFamily56!==action.family54){
        attemptFamily56=action.family54;
        G.attempts56++;
      }
      action.attempt56=true;
    }
    function recordCounter56(kind){
      if(!action||action.scored55||scoredFamily56===action.family54)return false;
      if(!action.attempt56)attempt56();
      scoredFamily56=action.family54;
      action.scored55=true;
      counter56(kind);
      return true;
    }
    const livePart55=p=>p.life>0&&p.object.visible&&p.node.visible;
    const point55=(p,v)=>p.joint?p.joint.localToWorld(v.set(0,0,.48)):(p.iris||p.node).getWorldPosition(v);
    function counterTarget55(q){
      if(q.type!=='boss'||!winding55())return null;
      const spot=action.spot55;
      if(!spot)return false;
      if(spot.iris)return eyes.includes(q.part)&&!submerged&&!coreBlocked();
      if(spot===ports.focus)return !q.part&&!submerged&&!coreBlocked()&&spot.node.visible&&
        (action.counter55.point!=='throat'||m.jaw>=.49);
      return spot===q.part&&livePart55(spot);
    }
    function markCounter55(t){
      corona.visible=closing58.visible=false;
      if(secondEye55)secondEye55.visible=false;
      if(!winding55())return;
      const c=action.counter55;
      const spare=c.guard==='barrel'||c.guard==='clone';
      // 只在目标被拆除后转移标记，不能在一次穿透扫射中给所有装甲累计进度。
      let spot=action.spot55;
      if(!spot||spot.iris||spot===ports.focus||!livePart55(spot)){
        spot=null;
        if(c.guard){
          let best=Infinity;
          for(const p of spare?extras:parts){
            if(!p.key.startsWith(c.guard)||p.life<=0)continue;
            // 锁住本体的存活装甲必须可选，不能因上一姿态收起瞄点而留下无解的封印。
            if(!spare&&root.visible&&coreBlocked())p.object.visible=p.node.visible=true;
            if(!livePart55(p))continue;
            const distance=abs(point55(p,markerPoint55).x-G.x);
            if(distance<best){spot=p;best=distance}
          }
        }
        if(!spot&&!submerged&&!coreBlocked()&&root.visible){
          if(c.point==='eyes')spot=eyes[0];
          else if(ports.focus.node.visible&&(c.point!=='throat'||m.jaw>=.49))spot=ports.focus;
        }
        action.spot55=spot;
      }
      if(!spot)return;
      if(!action.attempt56)attempt56();
      const guarded=spot!==ports.focus&&!spot.iris;
      action.target55=guarded?c.guardLabel:c.label;
      // 窄屏靠边时把整件模型带回有效射界，不能只挪提示环而让命中点留在屏幕外。
      const anchor=spare&&guarded?spot.object:boss;
      const pos=point55(spot,corona.position);
      const reach=Math.max(1,(-pos.z-.6)*Math.min(aspect,1)*.58-1.1);
      const dx=clamp(pos.x,G.x-reach,G.x+reach)-pos.x;
      const dy=G.flying?0:Math.max(0,levelY(-pos.z)+.84-pos.y);
      anchor.position.x+=dx;anchor.position.y+=dy;
      pos.x+=dx;pos.y+=dy;
      corona.visible=true;
      halo.material=action.flash55>t?flat(0xffffff):sunlit;
      corona.rotation.z=reduced?0:t*2.2;
      corona.scale.setScalar(.93+.29*clamp((action.at-t)/action.wait,0,1));
      if(!reduced){
        closing58.visible=true;closing58.position.copy(pos);
        const progress=clamp(action.hit/action.stagger,0,1);
        closing58.scale.setScalar(corona.scale.x*(1.04+.47*(1-progress)*clamp((action.at-t)/action.wait,0,1)));
      }
      if(spot.iris){
        secondEye55.visible=true;
        point55(eyes[1],secondEye55.position);
        secondEye55.material=halo.material;
        secondEye55.scale.copy(corona.scale);
      }
    }
    // 不传数组时沿用武器选靶条件来计时。幻影诱饵不能独自延长可攻击时间。
    function targets(arr=null){
      if(ended||B.dead||!boss.visible||B.eye<=0||B.phase<rebornUntil||drill59&&!started59)return false;
      for(const p of extras)if(livePart55(p)){
        if(!arr){if(p.key!=='decoy')return true;continue}
        arr.push({type:'boss',part:p,p:point55(p,new V()),r:p.r});
      }
      if(submerged)return false;
      for(const p of parts)if(livePart55(p)&&(root.visible||!p.key.startsWith('flank58/'))){
        if(!arr)return true;
        arr.push({type:'boss',part:p,p:point55(p,new V()),r:p.r});
      }
      if(coreBlocked())return false;
      if(octo){
        if(!arr)return eyes.length>0;
        for(const e of eyes)arr.push({type:'boss',part:e,p:point55(e,new V()),r:1.09*e.eye.scale.x});
        return;
      }
      const core=ports.focus;
      if(!core.node.visible)return false;
      const p=point55(core,arr?new V():markerPoint55);
      if(!G.flying&&p.y<=levelY(-p.z))return false;
      if(!arr)return true;
      arr.push({type:'boss',p,r:core.r});
    }
    const flightHint=()=>touch?'摇杆上下':'W/S';
    function flightDirection(rise){
      if(touch)return rise?'摇杆上推升高':'摇杆下拉降低';
      return rise?'按 W 上升':'按 S 下降';
    }
    function revive(){
      clearAction(true);
      endCoast58();
      if(finale57){finale57.done=true;finale57.lethal=false}
      riposteUntil56=0;
      revived=G.flying=true;G.air=2.83;G.vy=G.flightLift=0;
      G.trick=G.glided=false;G.gliding=true;
      B.eye=rebirth;B.opening=0;B.next=B.phase+2.55;rebornUntil=B.phase+1.26;
      stage=4;cursor=round=0;chain=false;G.ifr=Math.max(G.ifr,1.62);
      burst(boss.position.x,boss.position.y+4,boss.position.z,7.6,0xffc132);
      warn('涅槃 50% · '+flightHint()+' 升降，左右躲雷',2.55,false,'feather');sound('go');
    }
    // 只统计成功打断金环的招式。清场、切阶段、普通易伤不经过这里。
    function finishCounter55(duration,label,at,kind='shot'){
      if(!winding55()||!action.attempt56||B.eye<=0||rule.phase(B.eye/max,revived)!==stage)return false;
      if(!recordCounter56(kind))return false;
      G.breaks55++;
      crackWall58();
      if(action.shore58===1&&plan58.relay&&canShift58()&&!linked58){
        relay58=action.side;linked58=true;
        label+=' · 准备再反制';
      }else if(action.shore58===2){
        duration=Math.max(duration,2.72);
        label='连续反制';
      }
      bossBreak58(at||(action.spot55?point55(action.spot55,new V()):null),action.cost54>=2);
      opening(duration,label+' · 打断成功',true);
      if(at)burst(at.x,at.y,at.z,2.67,0x7cffff);
      return true;
    }
    // 只认横闪起点已在命中体积内的最后 0.22 秒，不追认经过的红区或已免疫的一轮。
    function imminent56(x){
      if(!action||!zones.length||ended||B.dead||B.eye<=0||G.bossWon||G.stun||G.frozen54||guardName()||
          G.families54.has(action.family54))return false;
      const window=.22*(B.ice>0?.55:1)*(G.slomo?.38:1);
      return zones.some(z=>z.cost54>0&&z.family54===action.family54&&!z.spent&&!z.sounded&&
        (!z.crew||z.crew.live)&&B.phase>=z.start&&z.at>B.phase&&z.at-B.phase<=window&&
        abs(x-z.x)<=z.r&&G.air>=z.lo&&G.air<z.hi)&&rule.phase(B.eye/max,revived)===stage;
    }
    function dodge56(){
      if(!G.dodge||G.dodgeTo===G.dodgeFrom)return false;
      mirrorStep56=clamp(G.dodgeTo-G.dodgeFrom,-3.18,3.18);
      if(abs(mirrorStep56)<=1.7||!imminent56(G.dodgeFrom))return false;
      // 奖励会同步触发冲刺伤害，先收回整轮攻击，避免穿透、切相或击杀导致重复结算。
      const family=action.family54;
      if(winding55()){
        if(!finishCounter55(1.2,'极限横闪',null,'dodge'))return false;
      }else{
        if(!recordCounter56('dodge'))return false;
        opening(1.2,'极限横闪',true);
      }
      G.families54.set(family,sim+2.75);
      riposteUntil56=B.phase+1.2;
      perfectReward56();
      return true;
    }
    function breakPiece(p,at,marked){
      // 拆最后一块装甲仍会露出本体。非本招指定的部件不能清掉别的终结技。
      function shatter(duration,label){
        if(!action?.counter55)opening(duration,label,true);
        else if(!marked||!finishCounter55(duration,label,at,p.key==='barrel'?'env':'shot'))say(label,1.48);
      }
      p.object.visible=false;
      burst(at.x,at.y,at.z,2.15,0xffc64e);
      const flank=flank58(p);
      if(!priority58&&flank&&canShift58()){
        priority58=flank;
        // 先破侧决定本战选项，另一侧仍保留其原有的部件效果。已落地的区域不改判。
        if(flank<0){
          for(const z of zones)if(z.cost54>1&&z.at>B.phase&&!z.spent)z.cost54--;
        }else if(winding55()){
          const old=action.stagger;
          action.stagger=Math.max(action.hit+.01,old*.8);
          const keg=extras.find(v=>v.key==='barrel'&&v.life>0);
          if(keg){
            keg.max=action.stagger;
            keg.life=Math.max(.01,keg.max-action.hit);
          }
        }
        pop(flank<0?'左部件先破 · 地面重击减 1 心':'右部件先破 · 金环门槛降低 20%','#9affdb',.6);
      }
      if(p.key==='ally'){
        if(p.escort58){
          disarmEscort58('击破支援');
          return;
        }
        opening(1.64,'击退增援 · 协同中止',true);return;
      }
      if(p.key==='decoy'){
        reveal(1,false);say('击破幻影 · 追打幽火',1.52);return;
      }
      sound('glass');combo();gain(6);
      if(p.key==='barrel'){
        // 非终结技的桶只有在沙虫出土前引爆才是环境反制，事后补枪仅造成伤害。
        if(action&&!action.counter55&&B.phase<action.at&&!G.families54.has(action.family54))recordCounter56('env');
        shatter(2.34,'引爆金环桶');
        damageCore57(max*.175);
        burst(at.x,at.y,at.z,5.1,0xff8d32);
        return;
      }
      if(p.key==='clone'){
        if(active('eclipse'))shatter(2.12,'双影瓦解');
        else say('分身消散 · 追击胸徽',1.48);
        return;
      }
      if(p.key==='turret'){say('拦下自动炮台',1.42);return}
      points(420,true);
      if(p.key.startsWith('joint')){
        points(80,true);gain(2);
        if(!left('joint')){
          G.inked=0;shatter(marked?2.4:1.86,'甲壳破碎 · 集火双眼');
        }else say(['交叉砸击减至一侧','墨汁持续时间缩短','旋炮弹幕减少','第二道巨浪消失'][p.j],1.7);
      }else if(p.key.startsWith('ice')){
        if(!left('ice'))shatter(2.15,'冰甲瓦解 · 集火额头');
        else say('剩余冰晶 × '+left('ice'),1.46);
      }else if(p.key.startsWith('dial')){
        if(!left('dial'))shatter(2.12,'时钟停摆 · 取消回放');
        else say('还剩一枚时标',1.42);
      }else if(p.key.startsWith('pearl')){
        if(!left('pearl'))shatter(2.12,'回流中断 · 攻击龙珠');
        else say('一侧龙须停止连射',1.54);
      }else if(p.key==='shield')shatter(1.89,'蓝盾击破');
      else if(p.key==='rack'){
        if(active('track')){clearAction();chain=false}
        say('导弹仓瘫痪',1.53);
      }else if(p.key==='gun'){
        if(active('deploy')){clearAction();chain=false}
        say('停止部署炮台',1.53);
      }else if(p.key.startsWith('wheel')){
        if(active('ram')){clearAction();chain=false}
        if(active('combo56')){
          const ram=zones.find(z=>z.kind==='ram');
          if(ram&&!left('wheel')){dropZone(ram);zones.splice(zones.indexOf(ram),1)}
          else if(ram&&ram.r>1.97){
            const scale=1.97/ram.r;
            ram.r=1.97;ram.root.scale.x*=scale;
          }
        }
        say(left('wheel')?'轮胎破损 · 侧撞减弱':'传动失效 · 侧撞停止',1.54);
      }
    }
    function addCounter55(amount,at){
      if(!winding55()||B.eye<=0||amount<=0)return;
      action.hit+=amount*breakScale56();B.stagger=action.hit;action.flash55=B.phase+.1;
      if(action.hit>=action.stagger)finishCounter55(octo?2.4:2.14,action.name,at);
    }
    function damageCore57(amount){
      const hp=Math.max(sealed()?max*.35:0,B.eye-amount);
      // 单招以反制或避开伤害为目标。守住本阶段的血线，避免高阶配装抢先切相或触发涅槃。
      if(drill59){
        const floor=max*(rule.cuts[stage-1]||0)/100+.01;
        B.eye=Math.min(B.eye,Math.max(hp,floor));
        return;
      }
      // 只暂存致命一击的最后 1 点。余下伤害照常扣除，打断或躲过整轮后兑现，不要求补射。
      if(!hp&&finale57&&!finale57.done){
        if(!finale57.lethal){
          finale57.lethal=true;
          say('致命一击已命中 · 打断或躲过决战',2.1);
        }
        B.eye=Math.min(1,B.eye);
      }else B.eye=hp;
    }
    function settleFinal57(){
      if(!finale57||!finale57.done||!finale57.lethal||ended||G.state!=='race'||G.hp<=0)return;
      finale57.lethal=false;
      B.eye=0;
      if(id==='phoenix'&&!revived)revive();
      else defeatBoss53();
    }
    function hit(q,amount){
      if(ended||B.phase<rebornUntil||!(amount>0)||drill59&&!started59)return;
      const p=q.part,marked=counterTarget55(q)===true;
      if(p&&!p.iris&&(!p.life||!p.object.visible||!root.visible&&p.key.startsWith('flank58/')))return;
      if((!p||p.iris)&&(submerged||coreBlocked()))return;
      // 仅本体和永久部件受水幕/支援保护，不给破解用的炸药桶或援军自身减伤。两种减伤取强者。
      const protectedPart=!p||p.iris||p.hp;
      const escort=action?.escort58;
      if(escort&&legendKit56.marked(q))disarmEscort58('标记瓦解支援');
      const riposte=sim<riposte58&&canShift58();
      const guard=protectedPart&&guarded58() ? .6 : protectedPart&&!riposte&&action?.escort58 ? .76 : 1;
      if(marked||protectedPart)cutWall58(q);
      if(p&&!p.iris){
        p.flash=B.phase+.104;
        // 金环道具的耐久就是打断量。先按同一倍率扣耐久，避免提前取消炸药桶的爆炸。
        const prop=marked&&(p.key==='barrel'||p.key==='clone');
        const actual=Math.min(amount*guard*(prop?breakScale56():riposte||B.phase<riposteUntil56?1.3:1),p.life);
        p.life-=actual;
        if(!p.life)breakPiece(p,q.p,marked);
        if(prop&&p.life&&winding55()){
          action.hit=p.max-p.life;B.stagger=action.hit;action.flash55=B.phase+.1;
        }else if(marked&&!prop)addCounter55(actual/guard,q.p);
        return;
      }
      if(!octo)ports.focus.flash=B.phase+.11;
      let factor=vulnerable()?1.87:1;
      if(octo)factor=vulnerable()?2.15:exposed()?1.19:.52;
      if(id==='whale'&&left('ice'))factor=.23;
      if(id==='time'&&left('dial'))factor=.73;
      if(id==='dragon'&&left('pearl'))factor=.76;
      if(B.phase<riposteUntil56)factor=Math.max(factor,1.3);
      if(m.veil){
        reveal(1.68,false);factor=.78;
        say('真身显现 · 射击幽火',1.48);
      }
      if(id==='crocodile'&&m.jaw>=.49){
        // chargeEnd 在同步结算整轮射击后才清零 charge，松开时才可打断。
        if((active('bite')||active('roll')&&marked)&&B.phase<action.at&&!G.charging&&G.charge>=.57){
          factor=3.6;
          if(active('roll'))finishCounter55(2.26,'蓄力贯喉',q.p);
          else opening(2.26,'蓄力贯喉',true);
        }else factor=Math.max(factor,1.48);
      }
      damageCore57(factor*amount*guard*(riposte?1.3:1));
      if(marked)addCounter55(amount,q.p);
      if(B.eye===0&&id==='phoenix'&&!revived)revive();
    }
    function checkPhase(){
      if(drill59)return;
      const next=rule.phase(B.eye/max,revived);
      if(next<=stage)return;
      // 连招已经起手时，越过两道血线也保留已给出的标记，不在玩家变向途中换招。
      const carry=(finale57&&active('combo56')||next===2&&active('shore58'))&&!G.families54.has(action.family54)&&
        (zones.length||queue.length||pendingBalls56.length||threats56());
      if(!carry)clearAction(true);
      chain=false;
      stage=next;cursor=round=0;
      if(stage>=3)endCoast58();
      if(stage===2&&gearShield){
        gearShield.life=gearShield.max;gearShield.object.visible=true;
      }
      if(carry){
        action.stage=stage;
        if(action.shore58)shoreStage58=stage;
        if(stage===3)startFinal57();
        return;
      }
      B.next=finale57&&stage===3?Math.max(B.phase+.88,B.opening+.12):Math.max(B.phase+1.45,B.opening+.33);
      bossStorm54.announce(spec,stage,rule.ultimate);
    }
    const sequences={
      octopus:[['cross','ink','cannon','wave'],['doubleWave','cross','cannon','ink'],['tide','cannon','doubleWave','cross']],
      crocodile:[['tail','pounce','spray'],['breach','vine','tail','pounce'],['roll','breach','bite','vine']],
      whale:[['geyser','shard'],['wall','snowball','shard'],['breakIce','whiteout','snowball','wall']],
      wyvern:[['flame','shock'],['lava','dive','flame'],['meteor','meltdown','inferno','dive']],
      worm:[['sand','sweep'],['hatch','sandstorm','sand'],['maw','sandstorm','sweep','sand']],
      tank:[['track','deploy','ram'],['drone','ram','deploy','track'],['orbital','drone','ram','track']],
      flagship:[['broadside','crew'],['ghost','anchor','crew'],['ghostfire','anchor','broadside','crew']],
      phoenix:[['lightning','spray'],['wind','fan','lightning'],['judgement','fan','wind'],['feather','judgement','lightning','feather','wind']],
      dragon:[['spout','return'],['maelstrom','wave','return'],['abyss','spout','eddy','wave','return']],
      shadow:[['copy','clone'],['blink','clone','copy'],['eclipse','blink','copy','clone']],
      time:[['slow','wall','lightning'],['flame','slow','lightning','wall'],['rift','wall','flame','slow'],['midnight','meteor','maelstrom','rift']]
    };
    function chooseAttack(){
      if(chain)return 'pursuit';
      if(plan58?.shore&&canShift58()&&(relay58||!shoreStage58))return 'shore58';
      if(finale57&&!finale57.done&&stage===3&&!finale57.family){
        // 战车两套武装均被预先拆除，直接进入金环反制，不复活已毁部件。
        if(id!=='tank'||left('wheel')||has('rack'))return 'combo56';
        finale57.side=arenaSide();
      }
      // 狂暴阶段先展示一次本体反制，协同、天气和洗牌不能把它挤到这一阶段末尾。
      const debut=!round&&(stage===3||stage===4&&rule.ultimate);
      // 组合独占一次行动，不占用原本的金环首发、支援或连招轮次。
      if(!debut&&rule.combined56()&&!comboRest56&&
          (id!=='time'||lastStrike56&&left('dial'))&&
          (id!=='tank'||has('rack')&&left('wheel'))){
        comboRest56=2;
        return 'combo56';
      }
      const extra=debut?'':rule.support(turn++);
      if(extra)return extra;
      if(comboRest56)comboRest56--;
      const list=sequences[id][stage-1];
      for(let j=0;j<list.length;j++){
        if(!cursor||cursor>=deck.length){
          deck=rule.deck(list,stage,round++);cursor=0;
          if(debut){
            const first=stage===4?'midnight':list.find(key=>spec.counters55[key]);
            if(first&&first!==deck[0])deck=[first,...deck.filter(key=>key!==first)];
          }
        }
        const k=deck[cursor++];
        if(k==='track'&&!has('rack')||k==='deploy'&&!has('gun')||k==='ram'&&!left('wheel'))continue;
        if(k==='return'&&!left('pearl'))continue;
        return k;
      }
      return id==='dragon'?'wave':'vent';
    }
    function salvo(port,x,count,flight,spacing=2.42){
      for(let j=0;j<count;j++){
        const lane=x+(j%2?1:-1)*Math.ceil(j/2)*spacing;
        launchBall(port,lane,flight+.19*j);
      }
    }
    function kegs(x,wait){
      const prop=barrel(arena),node=group(prop,0,0,1.02);
      ring(node,sunlit,0,0,0,1.13,.104,16);
      const p=temporary('barrel',prop,node,1.13,3.15,wait+.48);
      if(!action.counter55)attempt56();
      p.x=clamp(x,-3.68,3.68);
      p.start=B.phase;
      onRoad(prop,p.x,1.48,14);
    }
    function deploy(side){
      const o=group(arena),base=group(o);
      cyl(base,night,0,.44,0,.89,.78,.65,8);
      torus(base,aether,0,.73,0,.72,.071,'y',14,6);
      rock(base,metal(0x665598),0,1.25,0,.95,.83,.83,1);
      rod(base,ink,[0,1.28,.26],[0,1.28,1.44],.34);
      ring(base,plasma,0,1.28,1.49,.32,.089,14);
      batch(base);
      const port=group(o,0,1.28,1.53);
      ring(port,sunlit,0,0,0,1.06,.061,14);
      const p=temporary('turret',o,port,1.06,4.35,2.56);
      p.x=3.44*side;
      onRoad(o,p.x,0,13.62);
      later(1.31,()=>{
        if(p.life>0&&has('gun'))launchBall(port,riderX(),1.59);
      });
      if(power>=2)later(2.06,()=>{
        if(p.life>0&&has('gun'))launchBall(port,riderX(),1.53);
      });
    }
    function ghostFleet(side){
      action.berth=side*((B.attacks+B.cycle)%3-1);
      for(const berth of [-1,0,1]){
        if(berth===action.berth)continue;
        const phantom=ghostHull(arena),node=group(phantom,0,3.05,5.15);
        const decoy=temporary('decoy',phantom,node,.94,1.25,3.4);
        decoy.shift=(berth-action.berth)*6.68;
        phantom.scale.setScalar(.72);
      }
      apparition.scale.setScalar(.72);
      veilUntil=B.phase+3.28;
      // 真船与幻影显示相同的幽火。普通命中即可辨认真身，驶入灯带另有易伤。
      zone('light',-side*2.86,1.36,.11,{hold:3.15});
    }
    function shadowCopy(side,clone){
      const frost=ability('frost')||G.special&&G.fxMode==='ice';
      const spark=ability('spark')||G.special&&G.fxMode==='bolt';
      const companion=ability('duck')||G.pet;
      const count=G.level>=3||ability('split')?3:G.level;
      const gun=ports['gun'+side];
      if(clone){
        const double=sculpt('shadow'),o=double.root;
        arena.add(o);o.scale.setScalar(.69);
        const p=temporary('clone',o,double.ports.core,.87,6,2.66);
        p.rig=double;
        later(1.77,()=>{
          if(p.life<=0)return;
          salvo(double.ports['gun'+(-side)],riderX(),count,1.54);
          say('镜像开火 · 横闪或拦截',1.49);
        });
        return '击破分身 · 阻止镜像射击';
      }
      const skills=[];
      if(frost)skills.push('geyser');
      if(spark)skills.push('lightning');
      if(companion)skills.push('pet');
      const mimic=drill59?.mimic||(skills.length?skills[copyIndex++%skills.length]:'gun');
      action.move59.mimic=mimic;
      if(mimic==='geyser'||mimic==='lightning'){
        zone(mimic,riderX(),1.53,action.wait);
        return mimic==='lightning'?'复制落雷 · 离开锁道':'复制冰冻 · 避开水柱';
      }
      salvo(gun,riderX(),count,1.83);
      if(mimic==='pet'){
        const pet=group(arena),s=-side;
        egg(pet,0x7351c9,0,0,0,.61,.56,.77);
        bead(pet,0x4a3185,0,.58,.36,.46);
        spike(pet,gold,[0,.55,.51],[0,.55,1.36],.28);
        for(const dir of signs)bead(pet,aether,dir*.21,.73,.73,.083);
        batch(pet);
        pet.position.set(s*4,3.2,-12);
        later(.68,()=>{launchBall(pet,riderX(),1.66);discard(pet)});
        action.pet=pet;
        return '复制伙伴 · 留意侧面追射';
      }
      return count===3?'镜像霰射 · 从弹间穿过':'复制水枪 · 侧移或拦截';
    }
    function tracking(sand=false){
      aimMark=group(arena);
      for(const s of signs){
        box(aimMark,plasma,.85*s,0,0,.08,.1,4.3);
        box(aimMark,sunlit,0,0,1.85*s,1.79,.1,.1);
      }
      batch(aimMark);
      later(.78,()=>{
        const lock=riderX();
        if(aimMark){discard(aimMark);aimMark=null}
        if(sand){
          action.x=lock;
          zone('sand',lock,1.71,action.wait);
          warn('沙脊已锁定 · 横移或射爆炸药桶',action.wait,true,'crosshair');
          return;
        }
        if(!has('rack'))return;
        launchBall(ports.rack,lock,1.57);
        if(power>=1)later(.41,()=>{if(has('rack'))launchBall(ports.rack,lock,1.61)});
        warn('导弹已锁定 · 横闪或拦截',1.51,true,'crosshair');
      });
    }

    function callCrew54(key,x){
      const kind=key==='drone'?'patrolDrone':key==='hatch'?'sandLarva':key==='crew'?'spectralSailor':
        ['goldCrab','boarKing','iceBear','lavaKnight','ruinGuard','heavyMech','cursedKnight','thunderEagle'][G.map];
      // 赛道 AI 会在首领登场时撤离。保留真实怪物、图鉴、射击和掉落，攻击改由同一轮红区结算。
      const h=monster(kind,x,19,{titanCrew:true,opener:true});
      Object.assign(h,{raid:false,dv:0,passed:true,fired:true,family54:B.family54,cost54:h.elite?2:1});
      action.crew=h;action.cost54=h.cost54;
      if(key==='drone'){
        later(.94,()=>{
          if(h.live)launchBall(h.o,x,action.wait);
        });
        action.at+=.94;B.next+=.94;
        return '无人机 · 击落或拦截水弹';
      }
      zone('boarding',x,h.w+impactRules.riderRadius,action.wait,{crew:h,hi:h.elite?10:1.48,hold:.12});
      return seaNames[kind]+' · 射击或横移';
    }
    function callAlly54(s,wait,escort=false){
      const partner=CONFIG.bosses.find(v=>v.id===spec.partner54),rig=sculpt(partner.id);
      arena.add(rig.root);rig.root.scale.setScalar(.51);
      const p=temporary('ally',rig.root,rig.ports.core,1.02,5.3,wait+(escort?1.62:.44));
      p.rig=rig;p.side=s;
      const move={whale:'snowball',worm:'sand',wyvern:'flame',phoenix:'lightning',crocodile:'pounce',
        shadow:'eclipse',dragon:'spout',tank:'ram',flagship:'anchor'}[partner.id];
      if(escort){
        p.escort58=true;p.max=p.life=Math.max(p.life,Math.round(action.stagger*.31));
        action.escort58=p;
        action.probe58={type:'boss',part:p};
        zone(move,s*2.42,1.95,wait,{delay:1.12,cost54:1,escort58:true,source56:'支援追击'});
        return;
      }
      zone(move,s*2.1,2.18,wait);
      return '协同 · 击退'+partner.name.split('·').pop()+'或换道';
    }
    function disarmEscort58(label){
      if(!action?.escort58)return;
      action.escort58.until=B.phase;
      action.escort58=null;
      for(let i=zones.length-1;i>=0;i--){
        if(!zones[i].escort58)continue;
        dropZone(zones[i]);zones.splice(i,1);
      }
      pop(label+' · 护卫与追击解除','#95ffde',.42);
    }
    // 先锁安全车道，等车道、弱点与同源追击都结束才交还原牌组。地形反制是可选奖励。
    function shoreAttack58(){
      const {coast,remix}=plan58,second=action.shore58===2;
      const {side:s,wait,safe58}=action;
      const kind=coast.move[second?1:0],middle=second&&remix&&safe58===0;
      const task=second?['贴地','起跳','冲刺','起跳','射金桶','刹车','起跳','贴地'][G.map]:coast.task;
      const path=safe58<0?'左':safe58>0?'右':'中';
      action.name=coast.name+(second?'回击':'突袭');
      action.task58=task;
      action.route58='走'+path+'道 · '+task+'反制';
      const hit={hold:.26,source56:coast.name+' · '+danger[kind]};
      if(kind==='breaker56'||kind==='shock'||kind==='feather')hit.hi=1.16;
      if(middle){
        for(const dir of signs)zone(kind,dir*3.17,1.99,wait,hit);
      }else if(second&&remix){
        zone(kind,0,1.44,wait,hit);
      }else zone(kind,s*1.93,3.04,wait,hit);
      if(id==='worm')kegs(safe58||s*2.47,wait);
      zone('light',safe58,1.03,.12,{hold:wait-.12,refuge58:true});
      if(plan58.escort&&!escortUsed58&&!second){
        escortUsed58=true;
        callAlly54(s,wait,true);
      }
      return action.name+' · '+action.route58;
    }
    function refuge58(z,t){
      // 只在最后约一秒结算主动操作。横移本身就能避伤，来不及做动作也不追加惩罚。
      if(!winding55()||!action.attempt56||action.at-t>1.03||G.frozen54||G.stun||G.saved)return false;
      const brake=keys.has('KeyS')||keys.has('ArrowDown')||G.throttle<-.42;
      let ok=false;
      switch(action.task58){
        case '跃浪':case '起跳':ok=G.air>.55&&!G.super;break;
        case '贴地':ok=G.air<.25;break;
        case '刹车':ok=brake&&!G.boosting&&G.air<.3;break;
        case '冲刺':ok=G.boosting;break;
        case '滑翔':ok=G.gliding&&!G.flying&&!G.super;break;
        case '穿冷泉':case '过绿幕':case '点灯':ok=true;break;
      }
      if(!ok)return false;
      const task=action.task58;
      if(!finishCounter55(1.65,plan58.coast.name+' · '+task,null,'env'))return false;
      if(task==='过绿幕')G.poison54=0;
      if(task==='刹车')G.chill54=0;
      if(task==='穿冷泉')G.wash54=Math.max(G.wash54,1.65);
      if(task==='点灯'){G.curse54=0;litUntil=t+1.65}
      return true;
    }
    function pairedAttack56(s,wait){
      const {name,moves,gap}=spec.combo56;
      // 两段共享 family54。先定安全侧，再定落点；窄道仍可走到该侧 2.8 米处。
      if(id==='time')s=Math.sign(lastStrike56.x)||s;
      const safe=s>0?'左':'右',route='靠'+safe+'侧';
      action.name=name;action.side=s;
      let tip=route;
      const beat=(second,kind,x,r,cost54,tip56,options={})=>
        zone(kind,x,r,wait,{delay:second?gap:0,cost54,tip56,beat56:second?2:1,...options});
      const first=(...args)=>beat(false,...args),second=(...args)=>beat(true,...args);
      switch(id){
        case 'octopus':
          first('cross',s*2.18,has('joint0')?2.23:1.46,2,'触手封道 · '+route,{arc:-s*4.6,hold:1.08});
          second('ink',s*.24,has('joint1')?1.63:1.08,1,'墨弹 · '+route+'或跳',{hi:1.36});
          break;
        case 'crocodile':
          tip='先跳再'+route;
          first('tail',0,5.63,2,'跳过扫尾 · 再'+route,{hi:1.16,hold:.14});
          second('vine',s*2.12,2.61,1,'毒藤 · '+route,{hold:.93});
          break;
        case 'whale':
          first('wall',s*1.94,2.96,2,'冰墙 · 走'+safe+'侧缺口');
          second('shard',-s*.32,1.22,1,'落冰 · 贴'+safe+'边');
          break;
        case 'wyvern':
          first('meteor',s*.58,1.56,2,'陨石 · '+route);
          second('lava',s*2.28,2.36,1,'岩浆 · 留在'+safe+'侧',{hold:1.25});
          break;
        case 'worm':
          action.x=s*.71;
          first('slow',s*2.14,2.64,0,'流沙 · '+route,{sand56:true,hi:.56,hold:gap+.32});
          action.at=second('sand',action.x,1.85,2,'破土 · '+route+'或打桶').at;
          kegs(-s*2.61,wait+gap);
          tip=route+'或打桶';
          break;
        case 'tank':
          action.x=s*1.88;
          if(left('wheel'))first('ram',action.x,left('wheel')===2?3.04:1.97,2,'侧撞 · '+route);
          // 火箭沿用可击落的导弹实体；两段中间拆掉弹仓仍能阻止发射。
          later(wait+.19,()=>{
            if(!has('rack')||G.families54.has(action.family54))return;
            launchBall(ports.rack,s*.38,gap-.19);
            action.label='导弹 · '+route+'或击落';
            warn(action.label,gap-.19,true,'crosshair');
          });
          B.next=Math.max(B.next,B.phase+wait+gap+.63);
          break;
        case 'flagship':
          ghostFleet(s);
          tip='进'+safe+'侧灯带';
          action.anchor56=second('anchor',s*1.97,2.88,2,'船锚 · 靠'+safe+'侧',{hold:1.13});
          action.at=action.anchor56.at;
          break;
        case 'phoenix':{
          const rise=G.air<=3.31;
          const move=revived?flightDirection(rise):'起跳';
          tip=route+'再'+move;
          first('lightning',s*1.62,2.51,1,'雷柱 · '+route);
          second('feather',0,5.63,2,'羽幕 · '+move,revived?
            {lo:rise?0:3.22,hi:rise?3.41:6.71,hold:.16}:{hi:1.16,hold:.14});
          break;
        }
        case 'dragon':
          action.x=s*1.26;
          first('eddy',action.x,1.87,1,'漩涡 · 向'+safe+'骑出',{hold:.79});
          second('breaker56',s*1.84,3.29,2,'海啸 · 留在'+safe+'侧');
          break;
        case 'shadow':{
          const level=drill59?.shadowLevel||gun54(),style=drill59?.shadowStyle||gunStyle54(level);
          action.move59.shadowLevel=level;action.move59.shadowStyle=style;
          const [kind,gun]=({ice:['geyser','冰枪'],bolt:['lightning','电枪'],laser:['orbital','激光'],
            fishgun:['torpedo56','鱼雷'],vortex:['eddy','涡流'],ocean:['wave','巨浪'],water:['spout','水枪']})[style];
          const r=1.11+.14*level;
          const dx=mirrorStep56||-3.18*s;
          action.dash56=dx;action.x=s*1.48;
          const fire=kind==='wave'?{hi:1.14,hold:.14}:kind==='torpedo56'?{hi:1.44}:kind==='eddy'?{hold:.61}:{};
          fire.source56='暗影'+gun;
          first(kind,action.x,r,1,'复制'+gun+' · '+route,fire);
          second(kind,s*clamp(1.48+s*dx,-.32,3.5),r,1,'横闪追射 · '+route,fire);
          tip='复制'+gun+' · '+route;
          break;
        }
        case 'time':{
          // 只保留上一轮真正出手的区域参数，不重建旧对象或递归回放三心终结技。
          const z=lastStrike56;
          first('echo',s*1.28,1.52,1,'时空标记 · '+route);
          second(z.kind,z.x,z.r,z.cost54,'回放'+danger[z.kind]+' · '+route,
            {lo:z.lo,hi:z.hi,hold:z.hold,arc:z.arc});
          tip='回放'+danger[z.kind]+' · '+route;
          break;
        }
      }
      action.route56=tip;
      return name+' · '+moves+' · '+tip;
    }
    function startFinal57(){
      action.final57=1;
      finale57.family=action.family54;
      finale57.side=action.side;
      comboRest56=2;
      // 后续依靠真实区域、飞弹与队列清空来衔接，冰冻和暂停不会提前消耗最后一段的预警。
      B.next=zones.reduce((end,z)=>Math.max(end,z.until+.24),Math.max(B.phase,action.at)+.24);
      say(finale57.reverse?'三段决战 · 末击换边或射金环':'三段决战 · 末击可射金环打断',2.32);
    }
    function begin(){
      const key=drill59?.key||chooseAttack(),now=B.phase,x=drill59?.x??riderX();
      const final=finale57&&!finale57.done&&stage===3;
      const third=final&&key!=='combo56'&&!!spec.counters55[key];
      const reverse=drill59?drill59.reverse:third&&finale57.reverse;
      const s=drill59?.axis??(third?finale57.side*(reverse?-1:1):arenaSide());
      const side=B.attacks++%2?-1:1;
      action=rule.action(key,stage,B.attacks);
      // 一招只存一次轻量快照，不保留模型、回调、区域或任何分数。回放时复用原招式的上下文。
      const move59=action.move59=drill59?{...drill59}:{
        boss:bossNumber53(),key,stage,cycle:G.cycle,map:G.map,variant:G.variant,surge:G.surge54,weekly:weekly56,
        turn:B.attacks,axis:s,x,life:B.eye/max,airborne:revived,height:G.air,reverse:!!reverse,
        parts:Object.fromEntries(parts.map(p=>[p.key,p.life/p.max])),
        priority:priority58,relay:relay58,escorted:escortUsed58,wall:Math.max(0,wallUntil58-sim),
        lock:previousLock,echo:lastStrike56,mirror:mirrorStep56
      };
      if(key==='shore58'){
        // 回击与第一次反制分属两次真实出手；只在首次打断成功时安排，不消耗普通连招的队列。
        const second=!!relay58,sign=second?-relay58:s;
        const center=second&&plan58.remix&&(G.map+B.cycle)%2===1;
        action.shore58=second?2:1;
        action.safe58=center?0:-sign*Math.min(2.63,widthAt(0)-1.1);
        action.wait=Math.max(second?2.31:2.48,rule.travel58(action.safe58)+.43);
        action.stagger=Math.round(action.stagger*(second ? .95 : .81));
        shoreStage58=stage;relay58=0;
        action.shoreSide58=sign;
      }
      if(priority58>0&&canShift58()){
        action.wait+=.35;
        if(action.stagger)action.stagger=Math.ceil(action.stagger*.8);
      }
      if(third){
        action.final57=3;
        if(finale57.family)action.family54=finale57.family;
        if(reverse)action.wait=Math.max(action.wait,2.52);
      }
      if(chain){action.family54=chain;chain=false}
      if(drill59?.wait)action.wait=drill59.wait;
      const {wait}=action;
      move59.wait=wait;
      Object.assign(action,{start:now,at:now+wait,x,side,name:danger[key]||rule.title});
      if(action.shore58)action.side=action.shoreSide58;
      B.family54=action.family54;B.stagger=0;B.charge=action.stagger?wait:0;
      B.next=now+wait+Math.max(1.17,1.93-.11*power-.16*(stage-1)-.16*G.pressure);
      const dodgeSide=s>0?'左':'右';
      let label;
      switch(key){
        case 'shore58':
          label=shoreAttack58();
          break;
        case 'combo56':
          label=pairedAttack56(s,wait);
          break;
        case 'cross':
          label=has('joint0')?'交叉触手 · 去'+dodgeSide+'侧':'单臂砸击 · 离开标记';
          zone('cross',s*2.97,1.47,wait,{arc:-s*5.6});
          if(has('joint0'))zone('cross',0,1.42,wait,{arc:s*5.6});
          break;
        case 'ink':
          label='墨弹 · 跳起或换道';
          zone(key,x,has('joint1')?1.65:1.1,wait,{hi:1.36});break;
        case 'cannon':{
          const shots=has('joint2')?(stage>=3?4:3):1;
          label=shots===1?'水弹 · 跳起或拦截':'旋转水炮 · 跳起或射爆水弹';
          for(let i=0;i<shots;i++){
            const target=shots===1?x:side*(i/(shots-1)-.5)*6.6;
            later(i*.37,()=>launchBall(ports.core,target,wait));
          }
          B.next+=.37*(shots-1);break;
        }
        case 'doubleWave':
          label=has('joint3')?'两道巨浪 · 分两次起跳':'巨浪 · 看准时机起跳';
          zone('wave',0,5.63,wait,{hi:1.16,hold:.14});
          if(has('joint3')){
            zone('wave',0,5.63,wait,{hi:1.16,hold:.14,delay:1.66});
            later(wait+.17,()=>warn('下一道巨浪 · 再次起跳',1.49,true,'waves'));
            B.next+=1.66;
          }
          break;
        case 'tide':
          zone(key,s*1.65,3.12,wait);
          if(has('joint2')){
            later(wait+.39,()=>launchBall(ports.core,s*2.84,1.38));
            later(wait+.81,()=>launchBall(ports.core,0,1.38));
            B.next+=1.5;
          }
          break;
        case 'tail':
        case 'sweep':
        case 'shock':
        case 'wave':
        case 'breakIce':{
          const text={tail:'甩尾',sweep:'横穿',shock:'冲击波',wave:'巨浪',breakIce:'碎冰带'};
          label=text[key]+' · 看准抵达时机起跳';
          zone(key,0,5.63,wait,{hi:1.16,hold:.14});
          if(key==='wave'&&!octo||power>=1&&key==='shock'){
            const gap=power>=3?1.42:1.68;
            zone(key,0,5.63,wait,{delay:gap,hi:1.16,hold:.14});
            later(gap,()=>warn('第二道'+text[key]+' · 再次起跳',wait,true,'waves'));
            B.next+=gap;
          }
          break;
        }
        case 'breach':
        case 'spout':
          label='潜入水下 · 避开涟漪';
          zone(key,x,1.73,wait);
          if(power>=1)zone('spout',x>0?x-3.61:x+3.61,1.14,wait,{delay:.38});
          break;
        case 'bite':
          label='向两侧骑 · 蓄力射咽喉打断';
          zone(key,0,2.09,wait);action.x=0;break;
        case 'pounce':
          label='扑击 · 离开鳄口正前方';
          zone(key,x,1.82,wait);break;
        case 'vine':
          label='毒藤缠绕 · 去'+dodgeSide+'侧';
          zone(key,s*2.96,1.53,wait,{hold:.97});
          zone(key,0,1.23,wait,{delay:.21,hold:.73});break;
        case 'roll':
          action.x=reverse?s*1.84:0;
          zone(key,action.x,reverse?3.08:2.21,wait,{hold:.32});break;
        case 'spray':
          label='拦截水弹 · 或左右横闪';
          salvo(ports.core,x,power?3:2,wait);break;
        case 'geyser':
          label='冰冻水柱 · 横移避开';
          zone(key,x,1.47,wait);
          if(power>0)zone(key,-s*3.14,1.17,wait,{delay:.52});
          break;
        case 'wall':{
          // 明确留出 3.2 米宽的缺口，二连墙在同一警告中交替开门。
          const double=id==='whale'&&(stage>1||power>0);
          label='冰墙 · 走'+dodgeSide+'侧缺口';
          zone('wall',s*1.75,3.36,wait);
          if(double){
            const gap=1.73;
            zone('wall',-s*1.75,3.36,wait,{delay:gap});
            later(wait+.1,()=>warn('第二道冰墙 · 换到'+(s>0?'右':'左')+'侧',gap-.1,true));
            B.next+=gap;
          }
          break;
        }
        case 'shard':
          label='冰锥雨 · '+dodgeSide+'侧留空';
          for(let i=0;i<(power>=2?4:3);i++)zone('shard',i%2?0:s*3.14,1.42,wait,{delay:Math.floor(i/2)*(wait+.65)+i%2*.41});
          B.next+=.83;break;
        case 'snowball':
          label='滚雪球 · 去'+dodgeSide+'侧';
          zone(key,s*2.93,1.62,wait);
          zone(key,0,1.33,wait,{delay:.68});B.next+=.68;break;
        case 'whiteout':
          zone(key,s*1.62,3.29,wait);break;
        case 'flame':
        case 'inferno':
          label=(key==='inferno'?'狂暴连喷':'扇形喷火')+' · 去'+dodgeSide+'侧';
          zone('flame',s*1.74,3.33,wait,{hold:.33});
          if(key==='inferno'){
            zone('flame',-s*1.74,3.33,wait,{delay:1.97,hold:.31});
            later(wait+.25,()=>warn('回扫 · 换到'+(s>0?'右':'左')+'侧',1.7,true));
            B.next+=1.97;
          }
          break;
        case 'dive':
          label='俯冲 · 横闪后瞄准熔核';
          zone('dive',x,1.89,wait);
          later(wait+.15,()=>opening(2.24,'熔核过载'));
          break;
        case 'lava':
          label='岩浆侵蚀 · 留在'+dodgeSide+'侧';
          zone(key,s*1.94,3.41,wait,{hold:1.54});break;
        case 'meteor':
          label='陨石雨 · '+dodgeSide+'侧留空';
          for(let j=0;j<4;j++)zone(key,j%2?0:s*3.11,1.46,wait,{delay:Math.floor(j/2)*(wait+.65)+j%2*.43});
          B.next+=1.29;break;
        case 'meltdown':
          zone(key,s*1.72,3.45,wait,{hold:.48});break;
        case 'sand':
          label='沙脊追踪 · 射爆金环桶';
          action.at+=.78;B.next+=.78;tracking(true);
          kegs(-s*2.61,wait+.78);break;
        case 'sandstorm':
          label='双道沙暴 · 骑向中间';
          for(const dir of signs)zone(key,dir*3.36,1.99,wait,{hold:.65});
          break;
        case 'maw':
          action.x=reverse?s*1.84:0;
          zone('maw',action.x,reverse?3.08:2.23,wait);
          kegs((reverse?-s:side)*3.04,wait);break;
        case 'track':
          label='追踪中 · 锁定后再横闪';
          action.at=now+2.35;tracking();break;
        case 'deploy':
          label='自动炮台 · 开火抢先拆掉';
          deploy(side);break;
        case 'ram':
          label='战车侧撞 · 去'+dodgeSide+'侧';
          action.x=s*1.88;
          zone('ram',action.x,left('wheel')===2?3.24:1.97,wait);break;
        case 'vent':
          label='车头泄压 · 起跳过冲击波';
          zone('shock',0,5.61,wait,{hi:1.09});break;
        case 'orbital':
          zone(key,s*1.56,3.36,wait,{hold:.36});break;
        case 'broadside':
          label='舷炮齐射 · 拦截或横闪';
          for(const dir of signs)launchBall(ports['gun'+dir],x+dir*1.29,wait);
          later(.64,()=>launchBall(ports['gun'+side],x,wait));
          if(power>=1)later(.91,()=>launchBall(ports['gun'+(-side)],-x,wait));
          break;
        case 'hatch':
        case 'drone':
        case 'elite':
        case 'crew':
          label=callCrew54(key,x);break;
        case 'ghost':
          label='追打幽火或驶入金色灯带';
          ghostFleet(side);
          B.next=Math.max(B.next,now+3.65);break;
        case 'ghostfire':
          zone('light',-s*2.89,1.42,.09,{hold:wait-.09});
          zone(key,s*1.59,3.08,wait);break;
        case 'anchor':
          label='抛锚封路 · 向空道转向';
          zone('anchor',x,1.44,wait,{hold:1.61});
          if(stage===3)zone('anchor',-s*3.22,1.14,wait,{delay:.18,hold:1.22});
          B.next+=.61;break;
        case 'lightning':
          label=revived?'带电空域 · 左右移动':'落雷 · 离开标记车道';
          zone('lightning',x,1.45,wait);
          if(power>=1||revived)zone('lightning',-s*2.99,1.21,wait,{delay:.41});
          break;
        case 'wind':
          label='风柱 · 从两柱间穿过';
          for(const dir of signs)zone('wind',s*.64+dir*3.13,1.65,wait);
          break;
        case 'fan':
          label='雷羽扩散 · 拦截或起跳';
          for(const dir of signs)launchBall(ports.core,dir*3.16,wait);
          launchBall(ports.core,0,wait+.29);
          break;
        case 'judgement':
          zone(key,s*1.73,3.31,wait,{hold:.37});break;
        case 'feather':{
          // 上下通路均覆盖骑手可达高度，不要求同时横闪或特定技能。
          const rise=G.air<=3.31;
          label=(rise?'低空雷羽 · ':'高空雷羽 · ')+flightDirection(rise);
          zone(key,0,5.63,wait,{lo:rise?0:3.22,hi:rise?3.41:6.71,hold:.16});
          if(power>=2){
            zone(key,0,5.63,wait,{delay:1.86,lo:rise?3.22:0,hi:rise?6.71:3.41,hold:.16});
            later(wait+.16,()=>warn('第二阵 · '+flightDirection(!rise),1.64,true,'feather'));
            B.next+=1.86;
          }
          break;
        }
        case 'return':
          label='回流连射 · 瞄准潮汐宝珠';
          for(const dir of signs){
            const k='pearl'+dir;
            if(!has(k))continue;
            launchBall(ports[k],-dir*2.64,wait);
            later(.69,()=>{if(has(k))launchBall(ports[k],x+dir*.72,wait-.11)});
          }
          break;
        case 'eddy':
          label='深海漩涡 · 向外骑出涡心';
          zone('eddy',x,1.95,wait,{hold:.81});break;
        case 'maelstrom':
          label='双重涡流 · 从正中穿过';
          for(const dir of signs)zone('eddy',dir*3.47,2.05,wait,{hold:.82});
          break;
        case 'abyss':
          zone(key,s*1.69,3.48,wait);break;
        case 'copy':
        case 'clone':
          label=shadowCopy(side,key==='clone');
          if(key==='clone')B.next+=.78;
          break;
        case 'blink':
          label='暗影闪身 · 横移后打胸徽';
          blinkX=-s*3.63;
          later(.53,()=>{
            salvo(ports['gun'+s],x,power>=1?3:2,wait);
            opening(1.63,'闪身停顿');
          });
          break;
        case 'eclipse':{
          const double=sculpt('shadow');
          arena.add(double.root);double.root.scale.setScalar(.74);
          temporary('clone',double.root,double.ports.core,1.03,5.4,wait+.51).rig=double;
          action.x=s*2.94;
          zone(key,s*2.94,1.67,wait);
          zone(key,0,1.4,wait);break;
        }
        case 'slow':
          label='紫色时域 · 驶出后避开落雷';
          zone('slow',x,1.74,.23,{hold:wait+.47});
          zone('lightning',x,1.27,wait+.54);
          break;
        case 'rift':
          zone(key,s*1.66,3.38,wait);break;
        case 'midnight':
          for(const dir of signs)zone(key,dir*3.37,2.13,wait,{hold:.49});
          break;
        case 'pursuit':
          label='连招追击 · 离开刚才的车道';
          zone('lightning',x,1.54,wait);break;
        case 'partner':
          label=callAlly54(s,wait);break;
        case 'weather':{
          const hazard=G.flying?'lightning':['spout','vine','shard','meteor','sandstorm','orbital','anchor','wind'][G.map];
          label='环境突袭 · '+danger[hazard]+'，留意红区';
          zone(hazard,x,1.85,wait,{hold:.52});break;
        }
      }
      if(id==='time')lastStrike56=null;
      const replay=id==='time'&&!rule.combined56()&&stage>=3&&left('dial')&&B.attacks>1&&
        ['wall','flame','slow','meteor','maelstrom'].includes(key);
      if(replay){
        const replayX=previousLock;
        // 等最后一块区域失效后重新标记旧车道，回放本身也保留完整预警。
        const delay=zones.reduce((end,z)=>Math.max(end,z.until-now),wait)+.19;
        later(delay,()=>{
          if(!left('dial'))return;
          zone('echo',replayX,1.56,1.56,{cost54:2});
          action.label='回放上一处锁定 · 离开紫电';
          warn(action.label,1.56,true);
        });
        B.next=Math.max(B.next,now+delay+2.52);
      }
      previousLock=x;
      if(key==='partner'||B.cycle>=2&&!replay&&['cross','pounce','sand','sweep','broadside','spout',
        'blink','geyser','lightning','track','dive','flame','anchor'].includes(key)){
        chain=action.family54;
      }
      for(const z of zones)B.next=Math.max(B.next,z.until+.52);
      if(final&&key==='combo56')startFinal57();
      const spent57=third&&G.families54.has(action.family54);
      if(action.shore58){
        action.label=action.route58;
        label=action.name+' · 射金环或'+action.route58;
        if(action.escort58)say('标记或击破支援 · 解除护卫和追击',2.21);
      }else if(action.counter55){
        const route=reverse?(key==='ghostfire'?dodgeSide+'侧灯带':'转向'+dodgeSide+'侧'):
          key==='midnight'?'回中央':key==='maw'||key==='roll'?'向两侧骑':
          key==='ghostfire'?dodgeSide+'侧灯带':revived?'向'+dodgeSide+'飞':'靠'+dodgeSide+'侧';
        action.label=action.name+' · '+route;
        const help=action.guide55?'射金环打断':action.counter55.tip||'集火金环';
        label=spent57?'③ 本轮免伤 · '+help:
          (third?'③ ':'')+'−'+action.cost54+' ♥ · '+action.name+' · '+help+'或'+(key==='ghostfire'?'驶入':'')+route;
        note(166,69,.34,.065,'triangle');
        note(111,63,.31,.056,'triangle',.34);
      }else action.label=label;
      move59.name=action.shore58||key==='combo56'?action.name:
        danger[key]||label?.split(' · ')[0]||action.name;
      move59.tip=action.route58||action.route56||(action.counter55?
        (action.counter55.tip||'集火金环打断')+'，也可'+action.label.split(' · ').at(-1):label);
      replay59.attack(move59);
      warn((!spent57&&action.cost54===3?'危险 ':'')+label,Math.min(B.next-now,wait+.27),
        !spent57&&key!=='ghost',spent57?'crosshair':key==='ghost'?'anchor':'seal-warning');
    }

    function positionBoss(t){
      const age=action?t-action.start:0,eta=action?action.at-t:99;
      const rise=ease(age/.45),release=ease((eta+.74)/.74);
      const charge=ease(1-eta/.67)*release;
      const pair=active('combo56'),ram=active('ram')||pair&&id==='tank'&&left('wheel')>0;
      const dive=active('breach')||active('breakIce')||active('spout')||active('sand')||
        pair&&id==='worm'&&eta<spec.combo56.gap+.81;
      const dip=dive?rise*ease((eta-.06)/.74):0;
      submerged=dip>.48;
      const fly=id==='phoenix'||id==='wyvern';
      const rush=ram||active('dive')||active('bite')||active('maw')||active('roll')||active('pounce')||active('eclipse')||dive;
      const windup=active('bite')||active('maw')||active('roll')||active('flame')||active('inferno')||active('meltdown');
      m.jaw=windup?rise*ease((eta+.14)/.38):.12+.068*sin(t*3.69);
      if(id==='crocodile'&&vulnerable())m.jaw=.87;
      if((active('roll')||active('shore58')&&id==='crocodile')&&eta>0)m.jaw=Math.max(.58,m.jaw);
      m.judgement55=active('judgement')&&eta>0;
      m.lunge=rush?charge:0;m.open=vulnerable();m.rage=stage>=3;
      m.sweep=active('tail')||active('sweep')||pair&&id==='crocodile'?action.side*sin(PI*clamp(1-eta/.89,0,1)+PI/2)*charge:0;
      m.veil=t<veilUntil&&t>=revealUntil&&extras.some(p=>p.key==='decoy'&&p.life>0);
      const d=20.69+10*(1-ease(t/1.7))+(aspect<.63?2.7:0)-m.lunge*6.85;
      let x=.36*G.x+(fly?2.37:1.11)*sin(t*(fly?.92:.66));
      let lift=fly?.63+.53*sin(t*2.28):.16*sin(2.06*t);
      if(id==='shadow'){
        x=.64*G.x+.92*sin(t*1.73);
        if(active('clone')||active('eclipse'))x=-action.side*2.87;
        if(active('blink'))x=mix(x,blinkX,ease(age/.47)*ease((2.79-age)/.82));
        if(pair){
          const step=ease((.09-eta)/.275);
          x=mix(x,(step-.5)*action.dash56,ease(age/.38)*ease((eta+spec.combo56.gap+.51)/.51));
        }
      }
      if(m.veil)x=action.berth*6.68;
      if(active('partner'))x-=action.side*2.46;
      if(active('dive'))lift+=rise*ease((eta+.06)/.85)*3.54;
      if(ram)x=mix(x,-action.x,rise*ease((eta-.05)/.63));
      if(rush)x=mix(x,action.x,m.lunge);
      if(active('sweep'))x+=action.side*5.84*sin(PI*clamp(eta/.85,-.5,.5))*rise*release;
      if(revived)lift+=G.air*.49;
      const bob=id==='tank'||id==='shadow'?0:lift;
      boss.position.set(x+(revived?0:deltaX(d)*.61),bob+(revived?0:levelY(d))-dip*10,-d);
      root.visible=!m.veil&&!submerged;
      root.rotation.set((active('dive')?.36:0)*charge-.063*m.open,
        -.072*sin(1.7*t)+m.sweep*.65,fly?-.13*cos(t*.92):.032*sin(1.62*t));
      if(pair&&id==='shadow')root.rotation.z-=.14*action.dash56*sin(PI*clamp((.09-eta)/.275,0,1));
      if(active('roll')){
        const roll=ease(-eta/.72);
        root.rotation.z+=TAU*roll;
        boss.position.y+=2.96*sin(PI*roll);
      }
      root.scale.setScalar(m.veil?.72:revived?.13+.87*ease(1-(rebornUntil-t)/1.26):1);
      ports.core.visible=!coreBlocked()&&t>=rebornUntil;
      if(octo){
        octopusPose53(octopus53,t,true);
        const rotating=active('cannon')||active('tide');
        octopus53.head.rotation.y=rotating?.39*sin(age*4.1):0;
        if(rotating)octopus53.head.rotation.z+=.22*sin(age*5.4);
      }else a.pose(t,m);
      const crew=action?.crew;
      if(crew?.live){
        const drone=active('drone');
        crew.wind=ease(age/.65);crew.attack=ease(1-eta/.82);
        crew.d=drone?12+sin(age*3):2.06+17*clamp(eta/action.wait,0,1);
        crew.y=drone?2.46+.49*sin(age*4):crew.spec.y*(1-crew.attack);
        crew.exposed53=crew.attack>.1;
        crew.visibleUntil=crew.age+.2;
        monsterPose53(crew);
        if(eta<(drone?.22:-.17))crew.live=false;
      }
      if(aimMark)onRoad(aimMark,riderX(),.11,4);
      if(apparition){
        apparition.visible=m.veil;
        apparition.position.copy(boss.position);
        apparition.rotation.copy(root.rotation);
        G.lit=Math.max(0,litUntil-t);
      }
      for(let i=extras.length-1;i>=0;i--){
        const p=extras[i];
        if(p.life<=0||t>=p.until){removeExtra(p);continue}
        if(p.key==='decoy'){
          p.object.visible=m.veil;
          p.object.position.copy(boss.position);
          p.object.position.x+=p.shift;
          p.object.rotation.copy(root.rotation);
        }else if(p.key==='barrel'){
          onRoad(p.object,p.x,1.45+.15*sin(t*4),Math.max(4,14.12-2.73*(t-p.start)));
        }else if(p.key==='turret'){
          onRoad(p.object,p.x,0,13.62);
        }else if(p.key==='clone'){
          p.object.position.set(boss.position.x+action.side*6.23,boss.position.y+1.18,boss.position.z+2);
          if(active('eclipse'))p.object.position.x=mix(p.object.position.x,deltaX(d)*.61,charge);
          p.rig.pose(t,m);
        }else if(p.key==='ally'){
          p.object.position.set(deltaX(d)*.61+p.side*(5.7-3.6*charge),boss.position.y+1.37,boss.position.z+4.2);
          p.object.rotation.y=-p.side*.25;
          p.rig.pose(t,m);
        }
      }
      // 桶、镜像和关节先做姿态更新，再让指示环跟随与武器共用的世界坐标。
      markCounter55(t);
      if(wall58){
        wall58.visible=guarded58()&&root.visible;
        if(wall58.visible){
          wall58.position.copy(boss.position);wall58.position.y+=3.56;
          wall58.rotation.y=reduced?0:t*.67;
          wall58.scale.y=reduced?1:.4+.6*clamp((wallUntil58-sim)/4,0,1);
        }
      }
      rageRing.visible=m.rage&&!m.veil&&!submerged&&t>=rebornUntil;
      if(rageRing.visible){
        rageRing.position.copy(boss.position);
        rageRing.position.y+=3.75;rageRing.position.z-=2.57;
        rageRing.rotation.z=reduced?0:t*(stage===4?.78:.32);
        rageRing.scale.setScalar(rule.ultimate&&stage===4?1.42:1.12);
      }
    }
    function processZones(dt,held){
      const t=B.phase;
      // 吸力小于最低骑速下的横移速度，闪避期间不更改玩家位置。
      if(action&&t<action.at&&!held&&!G.dodge&&!G.inv&&!G.super&&
          (active('maw')||active('bite')||active('roll')||active('eddy')||active('combo56')&&id==='dragon')){
        const pull=active('maw')?2.18:active('eddy')?1.89:active('combo56')?1.16:1.65;
        const limit=widthAt(0)-.69;
        G.x=clamp(G.x+clamp(action.x-G.x,-1,1)*pull*dt,-limit,limit);
      }
      for(let i=zones.length-1;i>=0;i--){
        const z=zones[i];
        if(t>z.until||z.crew&&!z.crew.live){dropZone(z);zones.splice(i,1);continue}
        zoneFrame(z,t);
        if(!z.spent&&!z.sounded&&z.cost54&&t>=z.at){
          z.sounded=true;
          if(id==='time'&&left('dial')&&!action?.counter55&&!active('combo56')&&!z.crew&&z.kind!=='echo'&&z.cost54<3){
            const {kind,x,r,lo,hi,cost54,arc}=z;
            lastStrike56={kind,x,r,lo,hi,cost54,arc,hold:z.until-z.at};
          }
          if(z.cost54===3)sound('boom');
          else if(z.cost54===2)note(118,57,.17,.044,'triangle');
        }
        if(z.spent||t<z.at||abs(G.x-z.x)>z.r||G.air<z.lo||G.air>=z.hi)continue;
        if(z.kind==='slow'){
          if(!held&&!G.inv&&!G.super&&!G.dodge){
            G.slow=Math.max(G.slow,.17);
            if(z.sand56)G.x+=clamp(z.x-G.x,-1,1)*dt;
          }
          continue;
        }
        if(z.refuge58){
          if(!held&&refuge58(z,t))return;
          continue;
        }
        z.spent=true;
        if(z.kind==='light'){
          G.curse54=0;
          if(active('ghostfire')&&winding55()){
            litUntil=t+2.61;finishCounter55(2.61,'灯塔照明',null,'env');return;
          }
          reveal(2.61,true);say('灯塔照明 · 幽火易伤',2.35);sound('gold');
          continue;
        }
        const hint59=z.tip56||(z.kind==='echo'?'回放会锁定先前的车道，避开紫电。':
          z.kind==='wall'&&active('wall')?'从'+(z.x>0?'左':'右')+'侧缺口穿过，连续冰墙会换边。':
          z.kind==='flame'&&active('inferno')?'向'+(z.x>0?'左':'右')+'侧躲开，留意回扫。':
          z.kind==='feather'&&G.flying?flightDirection(z.lo===0):'');
        const wounded=replay59.zone(action?.move59,hint59,()=>
          hurt(z.cost54,z.crew?seaNames[z.crew.kind]:z.source56||danger[z.kind],false,z.family54,z.x));
        if(wounded){
          if(G.state!=='race')return;
          if(z.crew)afterContact54(z.crew);
          else if(frozenKinds54.has(z.kind))ailment54('ice');
          else if(curseKinds54.has(z.kind))ailment54('curse');
          else if(z.kind==='vine')ailment54('poison');
          else if(z.kind==='ink')G.inked=Math.max(G.inked,has('joint1')?2.24:1);
          return;
        }
        // 破盾的镜面齐射也可能直接击穿弱点并清空本轮区域。
        if(!action||ended)return;
      }
    }
    function deferForControl55(t,dt,held){
      // 受控期间整组顺延，普通招式只推迟来不及躲的部分。解控后给足对应心数的预警。
      // 水弹走赛道时钟，沿用已有的冰冻计时，不能用首领时钟调整其位置。
      for(const h of hazards)if(h.live&&!h.passed&&h.titanShot&&!G.families54.has(h.family54)){
        const margin=held+tide54.warningSeconds[h.cost54]+.1-(h.duration-h.age);
        if(margin>0)h.ice=Math.max(h.ice||0,margin);
      }
      if(!action||G.families54.has(action.family54))return;
      const pair=active('combo56')||active('shore58');
      let delay=pair?dt:0;
      for(const z of zones){
        if(!z.cost54||z.spent)continue;
        if(z.sounded||z.at<t-dt){z.spent=true;continue}
        delay=Math.max(delay,t+(pair?dt:held)+tide54.warningSeconds[z.cost54]+.12-z.at);
      }
      if(!delay)return;
      if(action.at>t-dt){action.at+=delay;action.wait+=delay}
      for(const z of zones){
        if(z.spent)continue;
        if(z.at>=t-dt){
          z.at+=delay;
          if(z.start>t-dt)z.start+=delay;
          else z.wait+=delay;
        }
        z.until+=delay;
      }
      if(veilUntil>t)veilUntil+=delay;
      for(const task of queue)task.at+=delay;
      for(const p of extras){
        p.until+=delay;
        if(p.key==='barrel')p.start+=delay;
      }
      B.next+=delay;
    }
    function step(dt){
      if(ended)return;
      if(finale57?.done&&finale57.lethal){settleFinal57();return}
      const t=B.phase,held=Math.max(G.frozen54||0,G.stun||0,G.saved||0);
      checkPhase();
      // 只看本轮的 hurt 记录。掉血、毒发不再清空其他攻击或重置打断条。
      if(action&&G.families54.has(action.family54)){
        G.families54.set(action.family54,sim+2.75);
        if(chain===action.family54)chain=false;
      }
      if(held)deferForControl55(t,dt,held);
      if(drill59&&started59){
        // 先等第二道攻击、追发水球和延迟回放全部结算，再给约半秒反馈。暂停不会推进倒计时。
        const done=!G.poison54&&!queue.length&&!zones.length&&!pendingBalls56.length&&
          !hazards.some(h=>h.live&&h.titanShot&&!h.passed);
        if(done&&!clearedAt59)clearedAt59=t+.48;
        if(done&&t>=clearedAt59){
          const countered=G.counterTypes56.some(n=>n>0);
          // 幻航只设诱饵，单纯等待不会受伤，须开火识破或进入灯带才算成功。
          if(drill59.key==='ghost')endGame(revealUntil?'识破幻影':'未识破幻影');
          else endGame(G.wounds?'本轮受伤':countered?'反制成功':G.blocks?'护盾挡下':'无伤化解');
          return;
        }
      }
      if((!drill59||!started59)&&t>=B.next&&!held&&!raidRecovering()&&t>=rebornUntil&&!queue.length&&!pendingBalls56.length&&!zones.length){
        const flyingShot=hazards.some(h=>h.live&&!h.passed&&h.titanShot);
        if(!flyingShot||action&&t-action.start>9){
          if(drill59)started59=true;
          clearAction();begin();
        }
      }
      B.charge=action?.stagger?Math.max(0,action.at-t):0;
      if(action?.escort58&&legendKit56.marked(action.probe58))disarmEscort58('标记瓦解支援');
      positionBoss(t);
      // 非金环也计入可反制窗口。输入早于本帧更新时由 dodge56 补记同一轮。
      if(action&&!action.attempt56&&!G.dodge&&!G.dodgeCD&&imminent56(G.x))attempt56();
      const elapsed=Math.max(0,G.elapsed-sampled56);
      sampled56=G.elapsed;
      G.bossTime56+=elapsed;
      if(targets())G.exposedTime56+=elapsed;
      // 先从队列取出到期动作。回调可以安全取消同一轮余下的连招。
      for(let i=0;i<queue.length;){
        if(queue[i].at>t){i++;continue}
        const [next]=queue.splice(i,1);
        next.fn();
      }
      if(!held&&pendingBalls56.length)releaseBalls56();
      processZones(dt,held);
      if(action?.final57===3&&!finale57.done&&!zones.some(z=>z.cost54&&!z.spent)){
        // 前两段触发过保护也保留末段的反制机会。三段同源，最多判伤一次。
        finale57.done=true;
      }
      settleFinal57();
    }
    const ballTime55=h=>h.duration-h.age+Math.max(0,h.ice||0);
    function cue54(t){
      if(!action)return null;
      const protected57=G.families54.has(action.family54);
      if(protected57&&action.final57!==3)return null;
      const paired=active('combo56');
      let lead=null;
      for(const z of zones){
        if(z.spent||!z.cost54&&!z.sand56||t<z.start||t>z.until)continue;
        // 持续的第一段仍画在车道上，文字和倒计时优先提示下一次命中。
        if(!lead||lead.at<t&&z.at>=t||lead.at>=t&&z.at>=t&&z.at<lead.at)lead=z;
      }
      const lanes=[];
      let cost=action.cost54,text=action.label,time=action.at-t,beat56=paired?1:action.final57===3?3:0;
      if(lead){
        cost=lead.cost54;time=(lead.at<t?lead.until:lead.at)-t;
        for(const z of zones){
          if(z.cost54&&!z.spent&&z.start<=t&&t<=z.until&&z.r<5.5&&
              (paired||abs(z.at-lead.at)<.24))lanes.push(z);
        }
        if(lead.kind==='feather')text=G.flying?flightDirection(lead.lo===0):'雷羽 · 起跳';
        if(lead.kind==='wall')text='冰墙 · 走'+(lead.x>0?'左':'右')+'侧缺口';
        if(lead.kind==='flame'&&active('inferno'))text='火焰回扫 · 去'+(lead.x>0?'左':'右')+'侧';
        if(lead.kind==='echo')text='时空回放 · 离开紫电';
        if(paired){text=lead.tip56;beat56=lead.beat56}
        if(action.shore58){
          beat56=action.shore58;
          text=lead.escort58?'支援追击 · 保持绿道':
            lead.at<=t?'离开红区':time<=1.03?'现在'+action.task58+'或射金环':action.route58;
        }
      }else{
        // 水弹由赛道时钟驱动，按实际剩余飞行时间显示，不依赖首领减速。
        let first=null;
        for(const h of hazards)if(h.live&&h.titanShot&&!h.passed&&h.family54===action.family54){
          if(!first||ballTime55(h)<ballTime55(first))first=h;
        }
        if(first){
          time=ballTime55(first);cost=first.cost54;
          if(active('tide'))text='旋炮追击 · 跳起或拦截';
          if(paired)beat56=2;
          for(const h of hazards)if(h.live&&!h.passed&&h.titanShot&&h.family54===action.family54&&abs(ballTime55(h)-time)<.25)
            lanes.push({x:h.toX,r:h.w+impactRules.riderRadius});
        }else if(paired&&id==='flagship'&&time>0){
          text='幻航 · '+action.route56;cost=0;time=Math.max(0,action.anchor56.start-t);
        }else if(paired&&id==='tank'&&has('rack')&&queue.length){
          beat56=2;text='导弹 · '+action.route56;cost=1;time=queue[0].at-t+spec.combo56.gap-.19;
        }else if(time<=0||active('ghost')||action.crew&&!action.crew.live)return null;
      }
      const breakable=winding55()&&!!action.spot55;
      if(protected57){
        if(!breakable)return null;
        text='本轮免伤 · 射金环打断';cost=0;
      }
      const ready56=!G.dodge&&!G.dodgeCD&&imminent56(G.x);
      return {text,cost,time,lanes,beat56,ready56,breakable,target55:action.target55,stagger:breakable?action.hit/action.stagger:0,
        safe58:action.safe58,jump58:!!lead&&lead.r>=5.5};
    }
    function status(){
      const t=B.phase,life=ended?0:B.eye/max;
      let plate='',armor=0,goal=hints54[id];
      if(gearShield?.life>0){
        plate='蓝盾';armor=gearShield.life/gearShield.max;
      }else{
        let hp=0,total=0,n=0;
        for(const p of parts)if(p!==gearShield){
          hp+=p.life;total+=p.max;if(p.life>0)n++;
        }
        if(n){
          plate=(plan58?.coast.parts||({octopus:'关节',whale:'冰晶',tank:'武装',dragon:'宝珠',time:'时标'})[id])+' × '+n;
          armor=hp/total;
        }
      }
      if(t<rebornUntil)goal='涅槃 50% · '+flightHint()+' 升降';
      else if(t<riposteUntil56)goal='闪避反击 · '+(riposteUntil56-t).toFixed(1)+' s';
      else if(vulnerable())goal=(coreBlocked()?'继续破甲 · ':'易伤 · ')+(B.opening-t).toFixed(1)+' s';
      else if(submerged)goal=id==='worm'?'射击金环炸药桶':'潜行 · 避开波纹';
      else if(octo&&!left('joint'))goal='甲壳已碎 · 射击双眼';
      else if(id==='whale'&&!left('ice'))goal='冰甲已碎 · 追击额头';
      else if(id==='tank'&&!has('shield'))goal='攻击能源核心';
      else if(id==='crocodile'&&m.jaw>=.49)goal='松开蓄力 · 射咽喉';
      else if(id==='flagship'&&m.veil)goal='射幽火 · 进灯带';
      else if(id==='time'&&!left('dial'))goal='回放已停 · 攻击钟眼';
      else if(id==='dragon'&&!left('pearl'))goal='回流已停 · 攻击龙珠';
      else if(revived)goal=flightHint()+' 升降';
      else if(extras.some(p=>p.life>0&&p.key==='clone'))goal='击破镜像';
      let field58='',mode58='part';
      if(canShift58()){
        if(guarded58()){
          field58='逆潮水幕 −40% · '+(wallUntil58-sim).toFixed(1)+'s · 直击弱点缩时，打断破幕';
          mode58='wall';
        }else if(sim<riposte58){
          field58='破幕反击 +30% · '+(riposte58-sim).toFixed(1)+'s';
          mode58='break';
        }else if(action?.escort58){
          field58='支援减伤 24% · 标记或击破';
          mode58='guard';
        }else if(relay58){
          field58=plan58.remix?'下次反制 · 留意换阵':'下次反制 · 准备换道';
        }else if(plan58.parts){
          field58=priority58<0?'左侧先破 · 地面重击减 1 心':
            priority58>0?'右侧先破 · 蓄力 +0.35s，金环 −20%':'先拆左侧减伤 · 右侧易打断';
        }
      }
      if(drill59)field58='单招练习 · '+drill59.name+' · 打断或无伤避开';
      return {title:rule.title,cuts:rule.cuts,stage,life,reborn:revived,plate,armor,goal,cue:cue54(t),
        field58,mode58,
        lastStand57:!!finale57?.lethal,riposte56:t<riposteUntil56};
    }
    function free(){
      if(ended)return;
      ended=true;clearAction(true);
      if(octo){root.visible=false;octopus53.head.rotation.y=0}
      else discard(root);
      discard(arena);
      if(id==='flagship')G.lit=0;
      if(G.flying){
        G.flying=G.gliding=G.glided=false;
        G.air=G.vy=G.flightLift=0;
      }
    }
    positionBoss(0);
    const intro58=plan58?.parts?'先拆左侧减轻重击 · 右侧降低打断门槛':hints54[id];
    if(drill59)warn(drill59.name+' · '+drill59.tip,1.35,false,'crosshair');
    else warn(intro58,plan58?.shore?1.24:1.76,false,'crosshair');
    return {targets,status,exposed,step,hit,free,counterTarget55,dodge56};
  }
  return {model,create,launchBall};
})();

// 主程序设好本次横闪的起止点后调用，startDash 仍由玩家控制模块统一执行。
function bossDodge56(){
  return !!(endless&&G.state==='race'&&G.stage===3&&boss.visible&&!B.dead&&B.titan?.dodge56());
}
