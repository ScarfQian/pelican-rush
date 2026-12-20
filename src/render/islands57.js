// 八岛的运动远景与沿途细节。三组实例跨路段复用，独立于怪物、碰撞、掉落和赛道随机流。
const islandMotion57=(()=>{
  let root,facet,stroke,glow,dummy,route,origin,part=0,variant=0,boss=false;
  let t=0,s=0,q=0,wind=0,cover58=0,detail59=0,rain59=0;
  const fract=a=>a-Math.floor(a);
  const samples59=Array.from({length:128},(_,i)=>fract(sin(73.41*i+51.95)*9139.6));
  const noise=i=>samples59[i];
  const sides=[-1,1];
  const tracks=Array.from({length:20},()=>({x:0,d:0}));
  let used=0,head=0,last=-1;
  const colors=new Map();
  function pool(geometry,material,count){
    const o=new T.InstancedMesh(geometry,material,count);
    o.frustumCulled=false;
    o.instanceMatrix.setUsage(T.DynamicDrawUsage);
    o.setColorAt(0,material.color);o.instanceColor.setUsage(T.DynamicDrawUsage);o.count=0;
    o.userData.tints59=new Int32Array(count).fill(-1);
    root.add(o);return o;
  }
  function prepare(){
    if(root)return;
    root=group(gameCoast);dummy=new T.Object3D();
    const haze=texture(64,64,g=>{
      const fill=g.createRadialGradient(32,32,0,32,32,32);
      fill.addColorStop(0,'#ffffffbf');fill.addColorStop(.46,'#ffffff61');fill.addColorStop(1,'#ffffff00');
      g.fillStyle=fill;g.fillRect(0,0,64,64);
    });
    facet=pool(dropGeo57,flat(0xffffff),96);
    stroke=pool(geom('box',()=>new T.BoxGeometry(1,1,1)),flat(0xffffff),96);
    glow=pool(geom('plane',()=>new T.PlaneGeometry()),new T.MeshBasicMaterial({
      color:0xffffff,map:haze,transparent:true,opacity:.58,depthWrite:false
    }),24);
  }
  function put(o,c,x,y,z,w,h,d,turn=0,bank=0,pitch=0){
    const i=o.count;
    if(i>=o.instanceMatrix.count)return;
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(pitch,turn,bank,'YXZ');
    dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);
    if(o.userData.tints59[i]!==c){
      if(!colors.has(c))colors.set(c,new T.Color(c));
      o.setColorAt(i,colors.get(c));o.userData.tints59[i]=c;o.userData.repaint59=true;
    }
    o.count++;
  }
  function mist(c,x,y,z,w,h,angle=0){
    put(glow,c,x,y,z,w,h,1,0,angle);
  }
  function line(c,x,y,z,ex,ey,r){
    const dx=ex-x,dy=ey-y;
    put(stroke,c,x+dx*.5,y+dy*.5,z,Math.hypot(dx,dy)+r,r,r,0,Math.atan2(dy,dx));
  }
  // 只在高速时拉长路肩外的气流，沿着弯道跑，避免在断桥、分叉与红区上画出假车道。
  function slipstream59(){
    if(!detail59||G.v<=11||G.flying||G.saved||G.lockedLane)return;
    const speed=ease((G.v-11)/7);
    const tint=route===lava||route===sand?0xffe6b8:route===neon?0x91c8fb:0xd9faff;
    for(let i=0;i<detail59*2;i++){
      const u=fract(.17+.38197*i-(s+4*t)/26),d=u*26+1,side=i%2?1:-1;
      const len=sin(PI*u)*speed*(2+noise(i+12)*2.2);
      if(len<.18)continue;
      const x=deltaX(d)+side*(widthAt(d)+1.05+noise(i+63));
      put(stroke,tint,x,levelY(d)+.43+noise(i+28)*1.14,-d,.029,.028,len,yawAt(d));
    }
  }
  // 海风把多段波峰推向桥脚，海面高度跟随原有坡度与水位，远处留下更细的白浪。
  function bay(){
    const surface=water.position.y,foam=variant===2?0xffe3b2:0xeaffff;
    for(let i=0;i<4+q*2;i++){
      const side=i%2&&part===2?1:-1,d=fract(i*.38197-s/81)*81-3;
      const phase=fract(t*.29+i*.42),h=(.49+wind*.45+(variant===1?.31:0))*sin(phase*PI);
      const x=deltaX(d)+side*(8.2+noise(i)*7.4+(1-phase)*3);
      for(let j=-2;j<=2;j++){
        const h1=h*(1-.11*j*j),z=-d+1.12*j;
        put(facet,variant===2?0xff9868:0x37d9e5,x+side*j*j*.21,surface+h1*.34,z,.72,.16+h1,1.23,side*j*.26);
        if(j===0||q>0&&abs(j)===1)
          put(facet,foam,x+side*(.21*j*j-.12),surface+h1*1.28+.12,z,.45,.086+h1*.15,1.08,side*j*.26);
        if(q>0&&phase>.23&&phase<.88){
          const spray=sin((phase-.23)*PI/.65);
          put(stroke,foam,x+side*(j*j*.21-.84*phase),surface+.12+h1*(1+.71*spray),z,
            .064,.073,.83*spray,side*j*.26,.35*sin(j),.29*cos(t*3+j));
        }
      }
    }
    for(let j=0;j<3+q*3;j++){
      const z=-48-29*noise(j+38);
      put(facet,foam,origin.x-23+8*sin(j*2.57),surface+.12,z,1.38+.49*sin(t*1.2+j),.14,.54);
    }
    // V 形尾流跟随当前船尾，按船的实际朝向展开，风浪越大泡沫越长。
    if(detail59)for(let i=0;i<boats.length;i++){
      const b=boats[i],z=b.position.z;
      if(z>2||z< -71)continue;
      const a=b.rotation.y,scale=b.scale.x,dir=b.userData.heading59<0?-1:1;
      const dx=cos(a),dz=sin(a);
      for(const side of sides)for(let j=0;j<=detail59;j++){
        const f=fract(t*.72+i*.29+j/(detail59+1)),l=-(1.03+f*4)*scale*dir;
        const w=side*(.17+f*1.69)*scale;
        put(stroke,foam,b.position.x+l*dx+w*dz,surface+.064,z-l*dz+w*dx,
          (.88+.62*wind)*scale,.048,.21*(1-.83*f),a+dir*side*.39);
      }
    }
  }
  // 雨林的树叶在冠层与桥边之间翻转。斜光落在路肩外，暴雨时收窄。
  function jungle(){
    // 树冠向内垂下的复叶只占上方两角。叶尖的小光点随枝条一起摆动。
    for(let i=0;i<3+q;i++){
      const side=i%2?1:-1,d=fract(.17+i*.38-s/58)*58+2,a=t*.83+i;
      const x=deltaX(d)+side*(7.6+.35*cos(a)),y=levelY(d)+8.64+sin(i*2.31);
      for(let j=0;j<=q+1;j++){
        const b=j*.39,x1=x-side*b*1.4,y1=y-b*b*.77+.18*sin(1.6*a+b);
        put(facet,j%2?0x29763b:0x5ba73a,x1,y1,-d+.4*j,.94,.21,.48,side*b,side*(.23+b*.32));
        if(q>1)put(facet,variant===2?0xffdc6c:0xc4e76d,x1,y1-.14,-d+.4*j+.16,.38,.044,.11,side*b,side*(.23+b*.32));
      }
    }
    for(let i=0;i<4+q*4;i++){
      const side=i%2?-1:1,d=fract(noise(i+3)-s/43)*43-2,a=t*1.63+i*2.81;
      const x=deltaX(d)+side*(6.72+2.27*noise(i+18))+.65*sin(a);
      const y=levelY(d)+.25+fract(i*.612-t*(.104+.022*wind))*8.6;
      const hue=i%4===0?0xffc04b:i%3?0x86dc41:0x3bb875;
      put(facet,hue,x,y,-d,.38,.067,.19,i+.84*cos(a),.77*sin(a),a);
      if(q>0)put(stroke,0xe7ffa4,x,y,-d,.53,.018,.019,i+.84*cos(a),.77*sin(a),a);
    }
    for(let j=0;j<2+q;j++){
      const d=fract(.218+j*.382-s/67)*67+5,side=j%2?1:-1;
      const x=deltaX(d)+side*(8.3+sin(t*.66+j)),z=-d;
      mist(part===2?0xffd777:0xfff6ac,x,levelY(d)+6,z,2.47-wind,19,-side*.39);
      if(q>0)mist(0xfffea8,x-side*1.61,2.7,z+.07,.88,12,-side*.39);
    }
    for(const side of sides){
      mist(variant===2?0xf8c865:0xbfff9e,origin.x+side*13,origin.y+12,origin.z+18,15,23,-side*.6);
    }
    // 从树冠落下的水珠先加速，落到路旁的阔叶后分成两股。潮湿时滴落更频繁。
    for(let i=0;i<q*2;i++){
      const side=i%2?-1:1,d=fract(noise(51+i)-s/39)*39+1;
      const x=deltaX(d)+side*(6.9+noise(i+41)*1.4),y=levelY(d)+1.14+noise(i)*1.2;
      const f=fract(rain59+noise(38+i)),tip=.15*sin(t*2+i);
      put(facet,0x32a364,x+tip,y,-d,.68,.085,.47,side*.35,side*.18);
      if(!detail59)continue;
      if(f<.76){
        const a=f/.76;
        put(stroke,0xcbfbff,x+tip,y+.11+5*(1-a*a),-d,.052,.102+a*.39,.052);
      }else{
        const a=(f-.76)/.24;
        for(const sign of sides)put(stroke,0xb4faff,x+tip+sign*.48*a,y+.09+1.62*a*(1-a),-d,
          .052,.12*(1-a),.056,0,-sign*.75);
      }
    }
  }
  function tyre(){
    // 轮迹记录采样时的道路里程和横向位置。回放时再按当前弯道和坡度还原，不在悬空段连线。
    if(!G.grounded||G.air>.03||G.flying||G.saved||G.trick){last=-1;used=0;return}
    if(last<0||travel-last>.19){
      const p=tracks[head];p.x=G.x;p.d=travel;last=travel;
      head=(head+1)%tracks.length;used=Math.min(used+1,tracks.length);
    }
    if(!G.chase)return;
    const hard=G.brake>0||G.skid>0||G.driftPower54>0;
    for(let j=1;j<used&&j<7+q*4;j++){
      const a=tracks[(head+tracks.length-j)%tracks.length],b=tracks[(head+tracks.length-j-1)%tracks.length];
      const d=(a.d+b.d)*.5-travel-.88,dz=a.d-b.d;
      if(dz<=0||dz>.95||abs(a.x-b.x)>1.5)continue;
      const x=(a.x+b.x)*.5+deltaX(d),y=levelY(d)+.038;
      const dx=a.x-b.x+deltaX(d+dz*.5)-deltaX(d-dz*.5);
      const yaw=-Math.atan2(dx,dz),slope=Math.atan((levelY(d+.25)-levelY(d-.25))*2);
      const len=Math.hypot(dz,dx)+.027;
      put(stroke,hard?0xb6ffff:0x79bcd6,x,y,-d,(hard?.18:.097)*(1-j*.035),.025,len,yaw,0,slope);
      if(hard&&q>0)put(stroke,0xf4ffff,x+.095,y+.007,-d,.03,.019,len,yaw,0,slope);
    }
  }
  function ice(){
    tyre();
    const drift=G.skid>0||G.brake>0||G.driftPower54>0;
    if(drift&&q&&G.grounded&&G.chase)for(let i=0;i<4*q;i++){
      const f=fract(t*2.47+i*.37),side=i%2?1:-1;
      put(facet,i%3?0xf4ffff:0x95fcff,G.x+side*f*.93,.11+2.5*f*(1-f),.93+f*1.22,.054,.088,.12,t*1.7+i,side*3*f);
    }
    for(let i=0;i<8+q*5;i++){
      const side=i%2?1:-1,d=fract(noise(i+91)-s/39)*39;
      const x=deltaX(d)+side*(5.93+noise(i)*1.43),y=levelY(d);
      const a=fract(t*.74+i*.164);
      const height=.17+.47*noise(i+76);
      put(facet,i%3?0xe1ffff:0x74cdea,x,y+.23,-d,.41,height,.92,i);
      if(detail59&&i%3===0){
        const frost=sin(t*2.3+i);
        const light=ease((frost-.23)/.77),tip=y+.23+height*.91;
        if(light>.04){
          put(stroke,0xffffff,x,tip,-d,.072,.71*light,.06,0,.18);
          put(stroke,0xd2faff,x,tip,-d,.93*light,.054,.056,0,.18);
        }
        if(detail59>=2)mist(0xb7eafa,x+side*.79,y+.88+.47*frost,-d,4.1,.87+.52*wind,.11*side);
      }
      if(i%3===0||drift)put(facet,0xffffff,x-side*.51*a,y+.58+a*(drift?1.74:.67),-d,
        .06,.097,.36+a*(drift?1.22:.26),.07*side,0,-.21);
    }
    for(const side of sides){
      const x=origin.x+side*19;
      mist(variant===2?0x84bfff:0x88ffeb,x,origin.y+14+2.4*sin(.57*t+side),origin.z+9,26,7,side*.27);
      for(let i=0;i<2+q;i++){
        const a=t*.44+side*i*.9;
        mist(0xc6ffff,x+5*sin(a)+side*i,8+3.1*cos(a*.86),-48+i,2.46,17,.15);
      }
    }
  }
  // 沿火山模型的三段岩槽插值，亮斑贴着山坡流下。
  const lavaRuns59=Array.from({length:3},(_,i)=>{
    const a=.22+(i+1)*.62,b=a+.29;
    return [[.26*cos(a),1,.26*sin(a)],[.61*cos(b),.55,.61*sin(b)],
      [.85*cos(a),.25,.85*sin(a)],[1.08*cos(b),0,1.08*sin(b)]];
  });
  function lava(){
    const heat=boss?.55:clamp(routeHazards53.heat()/100,0,1);
    // 地热形成的折光带只放在路旁喷口上方，避开瞄准线。
    for(let j=0;j<q*2;j++){
      const side=j%2?-1:1,d=fract(.23+j*.381-s/48)*48+3;
      const x=deltaX(d)+side*7.76,y=levelY(d);
      for(let k=0;k<3;k++){
        const u=fract(t*.61+k*.31+j*.17);
        put(facet,k?0xffb354:0xff7441,x+.45*sin(t*4+k*1.7),y+.35+u*(1.92+heat),-d,
          .87*(1-u)+.11,.035,.22,.23*k,.16*sin(t*2.8+k));
      }
      mist(0xff8a40,x,y+1.17,-d,1.45,3.7+heat,.17*sin(t*3+j));
    }
    for(let i=0;i<6+q*4;i++){
      const d=fract(i*.271-s/57)*57,side=i%2?1:-1;
      const x=deltaX(d)+side*(6.88+noise(i+5)*1.36),y=levelY(d)-.56;
      const a=fract(t*.57+noise(53+i)),h=a*(1-a)*(6+heat*8);
      put(facet,0xfe4918,x,y,-d,.94,.63,1.84);
      put(facet,0xffd644,x-.16*side,y+.42,-d,.67,.26,1.75);
      put(facet,i%2?0xffb427:0xff6427,x+side*a*.78,y+.61+h,-d,.12,.16+.23*abs(1-2*a),.17,t+i);
      if(detail59&&i%2===0){
        const f=fract(a+.51),r=.077*(1-f);
        put(stroke,0xffe58b,x+side*(.38+f*sin(t*2.2+i)*.44),y+.69+f*(2.7+heat*1.8),-d+f,
          r,r*3.5,r,0,.49*sin(t*2.2+i));
      }
      if(i%3===0)mist(0xff7b14,x,y+1.02,-d,3.1,3.67+heat);
    }
    const x=origin.x+(part===2?5:-18),y=origin.y+(part===2?21:15),z=origin.z-3;
    const eruption=Math.pow(Math.max(0,sin(t*.93+.3)),4);
    mist(0xff7938,x,y+1,z+3,18,10+heat*8+eruption*5);
    const radius=part===2?26:22,height=part===2?25:19;
    for(let i=0;i<detail59;i++){
      const stream=lavaRuns59[i];
      for(let j=0;j<4;j++){
        const u=fract(t*.23+i*.31+j*.25)*3,index=Math.floor(u);
        const a=stream[index],b=stream[index+1],f=u-index;
        const xx=x+radius*mix(a[0],b[0],f),yy=y-height*(1-mix(a[1],b[1],f));
        if(abs(xx)<9&&yy<8)continue;
        const zz=origin.z-4+radius*mix(a[2],b[2],f)+radius*.055;
        put(stroke,j%2?0xffce4b:0xff8d25,xx,yy,zz,.69,1.75,.46,0,
          Math.atan2(radius*(b[0]-a[0]),height*(a[1]-b[1])));
      }
    }
    for(let j=0;j<q*2;j++){
      const f=fract(.18*t+j*.37);
      mist(variant===2?0x9996ad:0x72394a,x+f*9+sin(j*2),y+3+f*11,z+2,4+f*8,3+f*4);
    }
    for(let j=0;j<6+q*4;j++){
      const a=fract(t*.46+noise(68+j)),r=.12+.4*(1-a);
      put(facet,j%3?0xffaf30:0xff5828,x+sin(j*3.51)*a*12,y+4*a*(1-a)*(6+heat*5+eruption*5),z+a*6,
        r,r*1.92,r,j,-.66*sin(j));
    }
  }
  // 沙丘迎风面飘出层叠的沙纹，尘卷在金字塔前绕轴上升。
  function sand(){
    for(let i=0;i<5+q*3;i++){
      const d=fract(i*.34-s/53)*53,side=i%2?1:-1,r=1.73+noise(i)*1.39;
      const x=deltaX(d)+side*(7.96+r*.56),y=levelY(d)-.57;
      put(facet,variant===2?0xd77268:0xe69a4a,x,y,-d,r,.75*r,4.67,.06,side*.43);
      put(facet,0xffce78,x-side*.48,y+.39*r,-d,r*.88,.31,3.95,.06,side*.43);
      const f=fract(t*(.51+.14*wind)+i*.381);
      put(facet,variant===2?0xffc58b:0xffedb6,x-side*(1.1-f*.92),y+.67*r+.42*sin(PI*f),-d+f,
        .64+f*.71,.051,.19,.36,.19*side);
      for(let k=0;k<q;k++){
        const u=fract(f*.77+k*.29);
        put(facet,variant===2?0xef9e94:0xffdb84,x-side*(.87+u),y+.68*r+.27*k+.26*sin(u*PI),-d+u*2,
          1.52-u,.044,.2,.47-.13*k,.18*side);
      }
      // 热气从沙脊升起，横风将细沙沿丘顶卷走。折光留在路肩外，保持敌人轮廓稳定。
      if(detail59&&i%3===0){
        for(let k=0;k<=detail59;k++){
          const p=fract(f*.93+k*.25),height=.83*r+1.03*p;
          const dx=.34*sin(t*3.4+k+i)+p*(.64+wind*.47);
          put(stroke,variant===2?0xe9aa98:0xffd992,x+dx,y+height,-d+p*.57,
            .58+sin(PI*p)*1.24,.047*(1-p),.09,side*.24,.037*sin(p*TAU+i));
        }
      }
    }
    for(let j=0;j<1+(q>1?1:0);j++){
      const x=origin.x+(j?-19:14)+sin(t*.41+j)*3,z=origin.z+30-j*11;
      for(let i=0;i<5+q*2;i++){
        const a=fract(t*.3+i*.184),r=.81+a*3.7,rot=a*16-t*4;
        const xx=x+sin(rot)*r*.61-a*a*3;
        mist(variant===2?0xe7a4ba:0xffda8a,xx,a*12,z+cos(rot)*r*.64,r*2.75,2.93,.18*sin(rot));
      }
    }
  }
  // 对齐地平线塔楼的种子，求出临街立面的位置。楼体没有额外的反射渲染。
  const landmarkNoise59=n=>fract(sin(n*31.781+17.193)*17532.076);
  const towers59=Array.from({length:6},(_,i)=>{
    const j=(i%2?1:-1)*(2+Math.floor(i/2));
    const width=7+landmarkNoise59(j+5)*3;
    return {x:j*8.4,y:10+25*landmarkNoise59(j+3),z:-landmarkNoise59(j)*9+width*.42+.15,w:width*.78};
  });
  // 充电灯沿护栏依次点亮，远端广播天线在 EMP 时向两侧送出脉冲。
  function neon(){
    const emp=boss?0:clamp(routeHazards53.emp(),0,1);
    const hue=emp>.01?0xe6ffff:variant===1?0xffb52e:0x58fcff;
    for(let i=0;i<5+q*3;i++){
      const d=fract(i/(5+q*3)-(s+t*(variant===2?6.4:3.1))/58)*58,angle=yawAt(d);
      const x=deltaX(d),y=levelY(d),w=widthAt(d);
      for(const side of sides){
        if(variant===1&&!emp&&(i+side)%3)continue;
        const color=side===1||emp>0?hue:0xff59cd;
        put(stroke,color,x+side*(w+.12),y+.68,-d,.146,.111,1.57+emp*1.41,angle);
        put(stroke,color,x+side*(w+.75),y+.91,-d,.15,.19,1.11,angle);
        if(i%3===0)mist(color,x+side*(w+.45),y+.85,-d,1.38+emp,1.68+emp);
      }
    }
    for(const side of sides){
      const d=fract(t*.32+side*.35)*48+9;
      const x=deltaX(d)+side*(part===1?15:8),y=levelY(d)+(part===1?3.87+side*3.6:7.94);
      put(facet,hue,x,y,-d,.47,.26,2.74,yawAt(d));
      put(stroke,0xff74ee,x,y,-d+1.94,.23,.17,4.89,yawAt(d));
    }
    for(let i=0;i<4+q*2;i++){
      const f=fract(i*.241-t*.37);
      const x=origin.x+7+sin(i*2.4)*10*f,y=origin.y+16-f*13;
      put(stroke,i%3?hue:0xff60ba,x,y,origin.z+4,.21,.58+1.52*f,.32);
    }
    for(let i=0;i<detail59*2;i++){
      const pane=towers59[i],f=fract(t*.34+i*.371);
      const x=origin.x+pane.x,y=origin.y+pane.y*f,z=origin.z+pane.z;
      const light=i%2||emp>0?hue:0xfc71ed,width=pane.w*sin(PI*f);
      if(width<.05)continue;
      put(stroke,light,x,y,z,width,.25+emp*.33,.09);
      put(stroke,i%2?0x4885e4:0x9b52ae,x,y-.71,z,width*.77,.19,.09);
      if(q>1)mist(light,x,y,z+.12,width*1.64,1.79);
    }
  }
  function ghost(){
    const lit=G.lit>0,lamp=lit?0xffedac:variant===1?0xff8387:0x7affe8;
    // 灯船在水面上独立摇荡，灯塔点亮后船灯转暖，船舷的低雾随之退散。
    const boatX=origin.x-17+3.65*sin(t*.23),boatY=water.position.y+.93+.32*sin(t*1.32);
    const boatZ=origin.z+32+3.2*cos(t*.31),tilt=.055*cos(t*1.32);
    put(facet,0x342841,boatX,boatY,boatZ,6.7,1.52,1.91,0,tilt);
    put(stroke,0x654859,boatX,boatY+1,boatZ,10.84,.41,2.06,0,tilt);
    for(const side of sides){
      const x=boatX+side*2.11,y=boatY+1+side*2.11*tilt,h=side>0?9.4:7.31;
      put(stroke,0x493649,x,y+h*.5,boatZ,.24,h,.28,0,tilt);
      put(stroke,0x745564,x,y+h-.58,boatZ,4.6,.18,.22,0,tilt);
      for(let k=-1;k<=1;k++){
        const len=h*(.48+.071*cos(k*4+side));
        put(stroke,side>0?0x426574:0x345065,x+1.22*k,y+h-.71-len*.5,boatZ+.4+.31*cos(k+t),
          1.24,len,.14,.24*sin(k+t*.74),tilt);
      }
      put(facet,lamp,x,y+h+.35,boatZ,.28,.48,.28);
      mist(lamp,x,y+h+.35,boatZ+.27,2.73,2.4);
    }
    for(let j=-3;j<=3;j++){
      const x=boatX+1.18*j;
      put(stroke,lamp,x,boatY+.31+j*tilt,boatZ+1.65,.48,.41,.32);
      // 舷窗在雾下的水中投出断续倒影。点亮灯塔后，冷色灯影与鬼火一起转暖。
      for(let k=0;k<detail59;k++){
        const f=fract(t*.57+j*.26+k*.34);
        put(stroke,lit?0xfec769:variant===1?0xce6579:0x3eaaad,
          x+.25*sin(t*3+j+f*4),water.position.y+.053,boatZ+2.07+f*3.41,
          .31+.44*f,.034,.42*(1-f),.17*sin(j+f*3));
      }
    }
    for(let i=0;i<5+q*2;i++){
      const side=i%2?1:-1,d=fract(noise(i+22)-s*.009)*70+3;
      const x=deltaX(d)+side*(9.6+1.52*sin(.67*t+i)),y=levelY(d)+.3+sin(i+t*.32);
      if(!lit||i%3===0)mist(variant===1?0x995c7b:0x96bbc9,x,y,-d,9,1.66+wind+i%3+(variant===2?1.41:0));
      const a=t*1.22+i,h=y+1.72+.37*cos(1.3*a);
      put(facet,lamp,x+.32*sin(a),h,-d,.119,.36,.163,0,.23*cos(a));
      for(let k=1;k<=detail59;k++){
        const tail=a-.46*k,size=.094-.018*k;
        put(facet,lamp,x+.32*sin(tail),h+k*.29,-d+.11*k,size,2*size,size,0,.45*cos(tail));
      }
      if(q>0&&i%2)mist(lamp,x,h,-d+.15,1.35,1.79);
    }
    const x=origin.x+17,y=origin.y+19.32,z=origin.z-1;
    const angle=t*.66+17;
    mist(lamp,x,y,z+1.2,lit?10:6,lit?8:4);
    for(let i=1;i<=2+q;i++){
      const f=i/(2+q);
      mist(lamp,x+sin(angle)*f*18,y-2*f,z+cos(angle)*f*18,2+f*6,1+f*3);
    }
  }
  const boltX=[0,-1.72,.48,-1.42,.68,-1.94],boltY=[0,-5.91,-5.22,-10.9,-10.15,-16];
  function skyWind(){
    const flying=G.flying,cloud=variant===2?0xffd9cc:0xd7fbff;
    // 浮岛边缘的悬瀑加速坠入云层，远端云雾接住水丝。避开凤凰战的升降与弹道提示。
    if(q){
      const x=origin.x-17,y=origin.y+3+sin(-5)*10;
      const radius=5+landmarkNoise59(3)*5;
      const z=origin.z-6+radius*1.04;
      for(let i=0;i<=q;i++){
        const a=x+.57*i,b=a+sin(t*.61+i)*.31;
        put(stroke,i%2?0x74caec:0x96e1ff,a,y-5.16,z,.61,10.49,.47);
        if(!detail59)continue;
        for(let j=0;j<3;j++){
          const f=fract(t*.55+i*.19+j/3);
          put(stroke,cloud,mix(a,b,f),y-f*f*12,z+.29,.21,.36+1.84*f,.09,0,.11*f);
        }
      }
      mist(cloud,x+1,y-10.63,z+.74,7.2+sin(t*1.4),3.33);
      mist(cloud,x+2.5,y-11.97,z+1.92,11.7,4.32);
    }
    for(let i=0;i<3+q*2;i++){
      const side=i%2?1:-1,d=fract(.41*i-(s*.57+t*1.9)/81)*81+1;
      const x=deltaX(d)+side*(12.5+3*sin(i+t*.37)),y=-5.96+2.1*sin(i*2.31+t*.4);
      put(facet,variant===1?0x7c8eba:0xb8c8eb,x,y,-d,7.4,2.48,5.5);
      for(let j=-1;j<=1;j++)put(facet,cloud,x+j*2.63,y+1+.93*cos(j*2.8),-d+.4*j,3.6,1.95,4.8);
    }
    for(let i=0;i<4+q*2;i++){
      const side=i%2?1:-1,d=fract(noise(i+27)-(s+t*4)/57)*57;
      const a=t*.91+i*3.5;
      const x=deltaX(d)+side*(7.42+1.2*sin(a)),y=(flying?G.air:levelY(d))+2.18+1.62*cos(a);
      for(let j=-1;j<=1;j++){
        const z=-d+j*1.36;
        put(facet,cloud,x+side*.19*j*j,y+.25*j*sin(a),z,.13,.053,1.15,-side*.27*j,0,-.15*sin(a));
      }
      if(i%2)mist(cloud,x+side*2,y-3,-d,6.28,1.67,.063*sin(a));
    }
    // 闪电限制在远端积云间，单次柔和亮起，不在瞄准区做全屏闪白。
    for(const side of sides){
      const x=origin.x+side*19,z=origin.z+18,y=origin.y+18.1+side*1.9;
      const cycle=fract(.5+.23*side+t*(variant===1?.23:.17));
      const flash=detail59?Math.max(0,1-abs(cycle-.5)*7.5):0;
      const thunder=part===1||variant===1||wind>.42||boss;
      for(let j=-1;j<=1;j++)put(facet,thunder?0x7782b7:cloud,x+j*3,y+1.54*(1-j*j),z,5,3.22,4);
      if(!flash)continue;
      mist(0xd7ffff,x,y,z+4,14*flash,9*flash);
      if(thunder)for(let j=1;j<boltX.length;j++)
        line(0xebffff,x+side*boltX[j-1],y+boltY[j-1],z+3,x+side*boltX[j],y+boltY[j],.22*flash);
      if(thunder&&q>1){
        line(0xacdcff,x+side*boltX[2],y+boltY[2],z+3,x+side*4,y-8,.12*flash);
        line(0xacdcff,x+side*4,y-8,z+3,x+side*3.1,y-10.7,.084*flash);
      }
    }
  }
  const routes={bay,jungle,ice,lava,sand,neon,ghost,sky:skyWind};
  function reset(key='',anchor=null,leg=0,weather=0,battle=false,cover=0){
    route=routes[key];origin=anchor;part=leg;variant=weather;boss=battle;
    cover58=cover;rain59=t=0;
    last=-1;used=head=0;
    if(route)prepare();
    if(root)root.visible=!!route;
  }
  function update(clock,scroll){
    if(!route)return;
    if(route===jungle)rain59+=(clock-t)*(.56+.48*G.weather);
    q=reduced?0:graphics57.sceneryQuality();t=clock;s=scroll;
    const focus=boss||G.notice>0||G.damage>0||G.slomo>0||G.inked>0||G.saved>0;
    detail59=focus?0:q;
    glow.material.opacity=focus?.32:.58;
    wind=clamp((G.stormPulse||0)+cover58*.104,0,1);
    facet.count=stroke.count=glow.count=0;
    route();slipstream59();
    for(let i=0;i<root.children.length;i++){
      const o=root.children[i];
      o.visible=o.count>0;
      if(!o.visible)continue;
      o.instanceMatrix.needsUpdate=true;
      if(o.userData.repaint59){o.instanceColor.needsUpdate=true;o.userData.repaint59=false}
    }
  }
  return {reset,update};
})();
