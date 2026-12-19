// 海天背景。使用球面天空和程序化的水面波光，所有纹理在本地生成。
const skyMap=texture(8,1024,(g,w,h)=>{
  const grad=g.createLinearGradient(0,0,0,h);
  [[0,'#0457b4'],[.31,'#0078df'],[.402,'#21acf3'],[.449,'#5bd8fa'],[.478,'#85e5ff'],[.505,'#fffadd'],[1,'#d2faff']].forEach(([s,c])=>grad.addColorStop(s,c));
  g.fillStyle=grad;g.fillRect(0,0,w,h);
});
const sky=mesh(scene,new T.SphereGeometry(293,52,48),new T.MeshBasicMaterial({map:skyMap,side:T.BackSide,depthWrite:false,fog:false}));
sky.renderOrder=-3;
const seaMaterial=new T.ShaderMaterial({
  uniforms:{clock:{value:0},progress:{value:0}},
  vertexShader:'varying vec3 surfacePos;void main(){vec4 p=modelMatrix*vec4(position,1.);surfacePos=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:[
    'varying vec3 surfacePos;uniform float clock;uniform float progress;',
    'float hash(vec2 p){return fract(sin(dot(p,vec2(18.17,83.13)))*4731.24);}',
    'void main(){',
    'vec3 line=surfacePos-cameraPosition;float dist=length(line);vec2 p=surfacePos.xz;',
    'p.y-=progress;float t=clock;float f=sin(p.x*.59+p.y*.81+t*.7)+sin(p.x*1.11-p.y*.41-t*.55);',
    'vec3 col=mix(vec3(.035,.89,.845),vec3(.015,.54,.841),smoothstep(5.,60.,dist+f*3.5));',
    'col+=.035*f;vec2 d=normalize(line.xz);vec2 q=vec2(dot(p,vec2(-d.y,d.x)),dist+.14*f);',
    'q.x=dot(p,vec2(.59,.81));q*=vec2(.55,3.3);q.x+=.32*sin(f+t);',
    'vec2 h=fract(q)-.5;float seed=hash(floor(q));float ray=1.-smoothstep(.04,.22,abs(h.y)+h.x*h.x*1.35);',
    'float shine=ray*smoothstep(.67,.79,seed)*(.57+.43*sin(t*2.+seed*73.));',
    'col=mix(col,vec3(.96,1.,1.),(1.-smoothstep(35.,90.,dist))*shine);',
    'gl_FragColor=vec4(mix(col,vec3(.68,.91,1.),smoothstep(65.,220.,dist)),1.);}'
  ].join('\n')
});
const water=mesh(scene,new T.PlaneGeometry(510,510),seaMaterial,0,-.75,0);water.rotation.x=-PI/2;
const clouds=group(scene);
const cloudWhite=new T.MeshBasicMaterial({color:0xfffefa,fog:false}),cloudSoft=new T.MeshBasicMaterial({color:0xddf6ff,fog:false});
function cloud(x,y,z,s,turn){
  const g=group(clouds,x,y,z);g.rotation.y=turn;g.scale.setScalar(s);
  egg(g,cloudSoft,0,0,0,9,1.08,3,16);
  for(let j=-3;j<=3;j++){
    const h=(3.35-.66*abs(j))*range(.68,1.33);
    egg(g,cloudWhite,j*2.12,h*.5,0,range(2.1,3.25),h,2.56,16);
  }
  egg(g,cloudWhite,10.6,-.4,0,2.4,.33,.89,16);
}
for(let j=0;j<26;j++){
  const a=j*TAU/26,d=range(86,139);
  cloud(sin(a)*d,range(3.2,14),cos(a)*d,range(.57,1.42),a);
}
cloud(-86,21,18,1.22,-1.35);cloud(-64,19,85,1.36,-.6);
batch(clouds);
const islands=group(scene), gameCoast=group(scene), menuCoast=group(scene);
function island(p,x,z,r,h){
  const g=group(p,x,-.72,z);
  rock(g,0xffdc95,0,0,0,r,.83,r*.84,1);
  rock(g,0x66ba67,0,.26,0,r*.85,h*.35,r*.72,1);
  for(let j=0;j<5;j++){
    const xx=(j-2)*r*.254,yy=h*range(.38,.88)*(1-.19*abs(j-2));
    rock(g,pick([0x438e90,0x4e9d86,0x3e8d8d]),xx,.26,0,r*.31,yy,r*.38,1);
    rock(g,0x6dc958,xx,yy*.68+.15,0,r*.289,yy*.46,r*.35,1);
  }
}
for(let j=0;j<11;j++){
  const a=j*TAU/11+.22;
  island(islands,94*cos(a),103*sin(a),range(10,24),range(5,14));
}
island(islands,-53,51,11,4.85);island(islands,-48,-41,9,5.3);
batch(islands);
function lighthouse(p){
  const g=group(p);
  rock(g,0xf9da8e,0,-.64,0,5.4,1.16,4.34,1);
  rock(g,0x7ccc50,0,-.13,0,4.44,1.35,3.57,1);
  for(let j=0;j<15;j++){
    const a=j*TAU/15,r=range(.38,.83);
    rock(g,pick([0x498886,0x507686,0x507d79]),4.45*cos(a),-.27,3.23*sin(a),r,r*1.08,r,0);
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
const beacon=lighthouse(menuCoast),seaBeacon=lighthouse(gameCoast);
seaBeacon.position.set(-25,0,-45);seaBeacon.scale.setScalar(1.5);
const sailcloth=new Map();
function sailBoat(p,x,z,s,c){
  const g=group(p,x,-.702,z);g.scale.setScalar(s);g.rotation.y=range(-1.25,1.25);
  egg(g,0xfef2c4,0,.047,0,1.51,.302,.496,14);
  egg(g,0xbc4136,0,-.05,0,1.419,.212,.498,14);
  cyl(g,0x3c5064,0,1.61,0,.035,3.23,.029,8);
  for(const [side,cc] of [[-1,snow],[1,c]]){
    if(!sailcloth.has(cc))sailcloth.set(cc,new T.MeshBasicMaterial({color:cc,side:T.DoubleSide}));
    surface(g,sailcloth.get(cc),[side*.07,.47,0,side*1.29,.47,0,side*.08,side<0?3.15:2.68,0],[0,1,2]);
  }
  return g;
}
const yacht=sailBoat(menuCoast,-24,14,1.03,tomato);
yacht.rotation.y=-1.24;
sailBoat(menuCoast,-38,46,1.12,0xffb51a).rotation.y=-1;
sailBoat(menuCoast,-39,-4,.89,0x0bbfce).rotation.y=-1;
const boats=[];
for(let j=0;j<6;j++)boats.push(sailBoat(gameCoast,-range(14,42),-j*28,range(.7,1.42),pick([tomato,gold,sea])));
