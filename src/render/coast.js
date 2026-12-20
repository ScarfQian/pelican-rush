// 海天背景。使用球面天空和程序化的水面波光，所有纹理在本地生成。
const skyMap=texture(8,1024,(g,w,h)=>{
  const grad=g.createLinearGradient(0,0,0,h);
  [[0,'#0457b4'],[.31,'#0078df'],[.402,'#21acf3'],[.449,'#5bd8fa'],[.478,'#85e5ff'],[.505,'#fffadd'],[1,'#d2faff']].forEach(([s,c])=>grad.addColorStop(s,c));
  g.fillStyle=grad;g.fillRect(0,0,w,h);
});
const sky=mesh(scene,new T.SphereGeometry(293,52,48),new T.MeshBasicMaterial({map:skyMap,side:T.BackSide,depthWrite:false,fog:false}));
sky.renderOrder=-3;
const seaMaterial=new T.ShaderMaterial({
  uniforms:{clock:{value:0},progress:{value:0},bed:{value:0},spark:{value:new V(.96,1,1)},
    waterLight58:{value:new T.Vector4(0,0,0,0)},
    reef:{value:new V(.035,.89,.845)},deep:{value:new V(.015,.54,.841)},horizon:{value:new V(.68,.91,1)}},
  vertexShader:'varying vec3 surfacePos;void main(){vec4 p=modelMatrix*vec4(position,1.);surfacePos=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:[
    'varying vec3 surfacePos;uniform float clock;uniform float progress;',
    'uniform vec3 reef,deep,horizon,spark;uniform float bed;uniform vec4 waterLight58;',
    'float hash(vec2 p){return fract(sin(dot(p,vec2(18.17,83.13)))*4731.24);}',
    'void main(){',
    'vec3 line=surfacePos-cameraPosition;float dist=length(line);vec2 p=surfacePos.xz;',
    'p.y-=progress;float t=clock;float f=sin(p.x*.59+p.y*.81+t*.7)+sin(p.x*1.11-p.y*.41-t*.55);',
    'vec3 col=mix(reef,deep,smoothstep(5.,60.,dist+f*3.5));',
    // 赛道下方的整片地面只绘制一次。bed 从 0 到 5 依次为海水、岩浆、沙丘、城市、云海和镜面。
    'if(bed<.5){',
    '  col+=.035*f;vec2 q=vec2(dot(p,vec2(.59,.81)),dist+.14*f);',
    '  q*=vec2(.55,3.3);q.x+=.32*sin(f+t);',
    '  vec2 h=fract(q)-.5;float seed=hash(floor(q));float ray=1.-smoothstep(.04,.22,abs(h.y)+h.x*h.x*1.35);',
    '  float shine=ray*smoothstep(.67,.79,seed)*(.57+.43*sin(t*2.+seed*73.));',
    '  col=mix(col,spark,(1.-smoothstep(35.,90.,dist))*shine);',
    // 按太阳和月亮的方位投下断续反光。细碎泡沫只在更高档位计算。
    '  if(waterLight58.x==1. || waterLight58.x==7.){',
    '    float sunSlope=waterLight58.x==7.?-.143:(waterLight58.z<.5?-.196:(waterLight58.z<1.5?-.08:.143));',
    '    float spread=abs(line.x+sunSlope*line.z+.72*f)/(.8+dist*.075);',
    '    float glint=(1.-smoothstep(.01,1.25,spread))*smoothstep(.18,.91,seed+.21*f);',
    '    col=mix(col,spark,.62*glint);',
    '    if(waterLight58.y>1.5){',
    '      float wave=sin(.91*p.x+.31*p.y+t*1.36+.97*f);',
    '      float foam=smoothstep(.89,1.,wave)*smoothstep(.3,.81,seed)*(1.-smoothstep(42.,91.,dist));',
    '      col=mix(col,vec3(.93,1.,.96),foam*(.43+waterLight58.w*.22));',
    '    }',
    '  }else if(waterLight58.x==2. && waterLight58.y>1.5 && waterLight58.w>.03){',
    // 雨林河面按世界坐标展开水圈，沿用同一张海面，桥下和远处逐渐淡出。
    '    vec2 cell=p*.72;float phase=fract(hash(floor(cell))+t*.92);',
    '    float rim=abs(length(fract(cell)-.5)-.43*phase);',
    '    col=mix(col,spark,(1.-smoothstep(.012,.055,rim))*(1.-phase)*waterLight58.w*(1.-smoothstep(12.,36.,dist)));',
    '  }else if(waterLight58.x==3.){',
    '    float mirror=cos(7.*line.x/dist+.15*p.y+.09*f+t*.18);',
    '    col=mix(col,mix(horizon,vec3(.4,1.,.9),.5+.5*mirror),.29+.11*mirror);',
    '    if(waterLight58.y>1.5){',
    '      vec2 cut=abs(fract(p*.126+vec2(.08*f,.04*f))-.5);',
    '      col+=.3*smoothstep(.478,.498,max(cut.x,cut.y))*vec3(.5,.87,1.);',
    '    }',
    '  }',
    '}else if(bed<1.5){',
    '  float fissure=abs(sin(p.x*.42+.73*f)+cos(p.y*.48-t*.6));',
    '  col=mix(deep,reef,smoothstep(.1,.35,fissure));',
    '  col=mix(spark,col,smoothstep(.025,.13,fissure));',
    '  if(waterLight58.y>1.5)col+=vec3(.21,.067,.006)*(1.-smoothstep(.13,.39,fissure))*(.62+.38*sin(.48*p.y+2.*t+f));',
    '}else if(bed<2.5){',
    '  float dune=sin(p.x*.42+sin(p.y*.31)*1.8+p.y*.39);',
    '  col=mix(reef,deep,.48+.34*dune+.075*sin(23.*dune-t*.48));',
    '  if(waterLight58.y>1.5)col+=.102*smoothstep(.69,.98,dune)*(.67+.33*f)*vec3(1.,.83,.5);',
    '}else if(bed<3.5){',
    '  vec2 cityGrid=abs(fract(p*.087)-.5);',
    '  col=mix(deep,reef,hash(floor(p*.087)));',
    '  col=mix(col,spark,(1.-smoothstep(.003,.025,min(cityGrid.x,cityGrid.y)))*.54);',
    // 高架下的积水拉长窗灯倒影。直接复用地面网格和波纹，无需额外反射相机。
    '  if(waterLight58.y>1.5){',
    '    float strip=abs(cityGrid.x-.21+.046*f);',
    '    vec3 pane=mix(vec3(.96,.26,.74),vec3(.19,.84,.97),step(0.,line.x));',
    '    col=mix(col,pane,(1.-smoothstep(.0,.12,strip))*(.29+.09*f)*smoothstep(.04,.4,cityGrid.y));',
    '  }',
    '}else if(bed<4.5){',
    '  float c=sin(p.x*.096+sin(p.y*.047)+t*.1)+cos(p.y*.078+.22*f);',
    '  col=mix(deep,reef,smoothstep(-1.45,1.1,c));',
    '  col=mix(col,spark,smoothstep(1.12,1.89,c)*.57);',
    '  if(waterLight58.y>1.5){',
    '    float layer=cos(p.x*.219+t*.26+f*.32)+sin(p.y*.118-t*.19);',
    '    col=mix(col,horizon,.38*smoothstep(.21,1.97,layer));',
    '  }',
    '}else{',
    '  float arc=abs(fract(length(p*vec2(.3,.09))-.4*t)-.5);',
    '  col=mix(deep,reef,.24+.12*f)+spark*.48*(1.-smoothstep(.0,.025,arc));',
    '}',
    'gl_FragColor=vec4(mix(col,horizon,smoothstep(65.,220.,dist)),1.);}'
  ].join('\n')
});
const water=mesh(scene,new T.PlaneGeometry(510,510),seaMaterial,0,-.75,0);water.rotation.x=-PI/2;
// 自定义海面着色器直接输出屏幕颜色，调色板也按屏幕 RGB 传入。
function setSea53(bed,reef,deep,horizon,spark){
  const u=seaMaterial.uniforms;
  if(bed===undefined){
    u.waterLight58.value.set(0,0,0,0);
    u.bed.value=0;
    u.reef.value.set(.035,.89,.845);u.deep.value.set(.015,.54,.841);
    u.horizon.value.set(.68,.91,1);u.spark.value.set(.96,1,1);return;
  }
  const rgb=(entry,c)=>entry.value.set((c>>16)/255,((c>>8)&255)/255,(c&255)/255);
  u.bed.value=bed;
  rgb(u.reef,reef);rgb(u.deep,deep);rgb(u.horizon,horizon);rgb(u.spark,spark);
}
function seaLight58(clock,look,q){
  const u=seaMaterial.uniforms;
  u.clock.value=clock;
  const quality=reduced?0:q;
  const moisture=look.style==='jungle'?Math.max(look.rain,G.weather||0):look.cover*.5;
  u.waterLight58.value.set(G.secret?0:G.map+1,quality,look.hour,moisture);
}
const clouds=group(scene);
const cloudWhite=new T.MeshBasicMaterial({color:0xfffefa,fog:false}),cloudSoft=new T.MeshBasicMaterial({color:0xddf6ff,fog:false});
function cloud(x,y,z,s,turn){
  const g=group(clouds,x,y,z);g.rotation.y=turn;g.scale.setScalar(s);
  egg(g,cloudSoft,0,0,0,9,1.08,3,16);
  for(let j=-3;j<=3;j++){
    const h=(3.35-.66*abs(j))*fxRange58(.68,1.33);
    egg(g,cloudWhite,j*2.12,h*.5,0,fxRange58(2.1,3.25),h,2.56,16);
  }
  egg(g,cloudWhite,10.6,-.4,0,2.4,.33,.89,16);
}
for(let j=0;j<26;j++){
  const a=j*TAU/26,d=fxRange58(86,139);
  cloud(sin(a)*d,fxRange58(3.2,14),cos(a)*d,fxRange58(.57,1.42),a);
}
cloud(-86,21,18,1.22,-1.35);cloud(-64,19,85,1.36,-.6);
batch(clouds);
const islands=group(scene), gameCoast=group(scene), menuCoast=group(scene);
// 赛道仍由 gameCoast 管理。换岛时只隐藏沿岸布景，保留同一套道路切片。
const bayBackdrop=group(gameCoast);
function island(p,x,z,r,h){
  const g=group(p,x,-.72,z);
  rock(g,0xffdc95,0,0,0,r,.83,r*.84,1);
  rock(g,0x66ba67,0,.26,0,r*.85,h*.35,r*.72,1);
  for(let j=0;j<5;j++){
    const xx=(j-2)*r*.254,yy=h*fxRange58(.38,.88)*(1-.19*abs(j-2));
    rock(g,fxPick58([0x438e90,0x4e9d86,0x3e8d8d]),xx,.26,0,r*.31,yy,r*.38,1);
    rock(g,0x6dc958,xx,yy*.68+.15,0,r*.289,yy*.46,r*.35,1);
  }
}
for(let j=0;j<11;j++){
  const a=j*TAU/11+.22;
  island(islands,94*cos(a),103*sin(a),fxRange58(10,24),fxRange58(5,14));
}
island(islands,-53,51,11,4.85);island(islands,-48,-41,9,5.3);
batch(islands);
function lighthouse(p){
  const g=group(p);
  rock(g,0xf9da8e,0,-.64,0,5.4,1.16,4.34,1);
  rock(g,0x7ccc50,0,-.13,0,4.44,1.35,3.57,1);
  for(let j=0;j<15;j++){
    const a=j*TAU/15,r=fxRange58(.38,.83);
    rock(g,fxPick58([0x498886,0x507686,0x507d79]),4.45*cos(a),-.27,3.23*sin(a),r,r*1.08,r,0);
  }
  for(let j=0;j<5;j++){
    cyl(g,j%2?tomato:0xfff7de,0,1.15+j*1.02,0,1.07-j*.095,1.03,.975-j*.095,20);
    if(j%2===0)for(let k=0;k<4;k++){
      const a=k*PI/2,r=.997-j*.095;
      egg(g,ink,r*cos(a),1.23+j*1.02,r*sin(a),.144,.259,.145,10);
    }
  }
  cyl(g,ink,0,5.81,0,.95,.18,.992,24);
  cyl(g,0x1c6583,0,6.264,0,.531,.811,.531,16);
  cyl(g,flat(0xffef91),0,6.263,0,.537,.53,.537,16);
  torus(g,ink,0,6.21,0,.884,.033,'y',24,5);
  for(let j=0;j<10;j++){
    const a=j*TAU/10;
    rod(g,ink,[.877*cos(a),5.9,.877*sin(a)],[.877*cos(a),6.21,.877*sin(a)],.029,.029,5);
    cyl(g,ink,.539*cos(a),6.275,.539*sin(a),.032,.72,.032,6);
  }
  cyl(g,tomato,0,6.986,0,.85,.78,.073,16);
  egg(g,gold,0,7.43,0,.132,.154,.132);
  box(g,0xffefd5,1.66,1.15,-.31,1.631,1.542,1.49);
  cyl(g,tomato,1.66,2.235,-.31,1.381,.77,.23,4).rotation.y=PI/4;
  batch(g);return g;
}
const beacon=lighthouse(menuCoast),seaBeacon=lighthouse(bayBackdrop);
seaBeacon.position.set(-25,0,-45);seaBeacon.scale.setScalar(1.5);
const sailcloth=new Map();
function sailBoat(p,x,z,s,c){
  const g=group(p,x,-.702,z);g.scale.setScalar(s);g.rotation.y=fxRange58(-1.25,1.25);
  const boom=group(g);
  g.userData.sail59=boom;g.userData.mooring59=x;g.userData.heading59=g.rotation.y;
  egg(g,0xfef2c4,0,.047,0,1.51,.302,.496,14);
  egg(g,0xbc4136,0,-.05,0,1.419,.212,.498,14);
  cyl(g,0x3c5064,0,1.61,0,.035,3.23,.029,8);
  for(const [side,cc] of [[-1,snow],[1,c]]){
    if(!sailcloth.has(cc))sailcloth.set(cc,new T.MeshBasicMaterial({color:cc,side:T.DoubleSide}));
    surface(boom,sailcloth.get(cc),[side*.07,.47,0,side*1.29,.47,0,side*.08,side<0?3.15:2.68,0],[0,1,2]);
  }
  return g;
}
const yacht=sailBoat(menuCoast,-24,14,1.03,tomato);
yacht.rotation.y=-1.24;
sailBoat(menuCoast,-38,46,1.12,0xffb51a).rotation.y=-1;
sailBoat(menuCoast,-39,-4,.89,0x0bbfce).rotation.y=-1;
const boats=[];
for(let j=0;j<6;j++)boats.push(sailBoat(bayBackdrop,-fxRange58(14,42),-j*28,fxRange58(.7,1.42),fxPick58([tomato,gold,sea])));
