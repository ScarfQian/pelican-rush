const roadTex=texture(768,768,(g,w,h)=>{
  g.fillStyle='#65768a';g.fillRect(0,0,w,h);
  for(let j=0;j<36000;j++){
    g.fillStyle=j%2?'rgba(9,24,56,.095)':'rgba(218,245,247,.14)';
    g.fillRect(fxRandom58()*w,fxRandom58()*h,fxRange58(.5,2.2),fxRange58(1,4.5));
  }
});
roadTex.wrapS=roadTex.wrapT=T.RepeatWrapping;roadTex.repeat.set(1,20);roadTex.anisotropy=4;
const road=mesh(scene,new T.PlaneGeometry(11.2,224),new T.MeshStandardMaterial({map:roadTex,roughness:1}),0,0,-78);
road.rotation.x=-PI/2;road.receiveShadow=true;
const verges=group(scene);
box(verges,0xd1c4a4,0,-.594,-78,13.6,1.09,224);
for(const s of [-1,1]){
  box(verges,0xffeac4,6.15*s,-.117,-78,1.154,.27,224).receiveShadow=true;
  box(verges,0xfffcde,s*5.178,.004,-78,.125,.008,224).receiveShadow=true;
  box(verges,0xffd961,s*5.41,.006,-78,.037,.008,224);
  box(verges,0xffeeda,s*5.615,.054,-78,.19,.121,224);
}
box(verges,0xeaf6e8,-6.278,.588,-78,.132,.106,224);
box(verges,0x4b9c9a,-6.278,.478,-78,.097,.116,224);
box(verges,0x499799,-6.278,.243,-78,.064,.062,224);
const stripes=group(scene), rails=group(scene);
for(let i=-48;i<9;i++){
  const z=i*4;
  for(const x of [-1.76,1.76])box(stripes,0xffedbb,x,.006,z,.097,.007,1.77).receiveShadow=true;
  box(rails,0xf9f1df,-6.28,.344,z,.183,.68,.199);
  box(rails,0xee6233,-6.173,.49,z,.035,.106,.145);
  box(rails,0x25868c,-6.28,.712,z,.219,.081,.214);
  for(const s of [-1,1]){
    box(rails,0xe95743,s*5.615,.06,z,.203,.126,1.99);
    box(rails,0xd7c2a0,s*6.15,.021,z,.985,.013,.043);
  }
}
batch(stripes);batch(rails);batch(verges);
const menuStripe=group(menuCoast);
for(let j=-20;j<7;j++)box(menuStripe,0xffd35a,.948,.007,j*4,.137,.008,2.56).receiveShadow=true;
batch(menuStripe);
const shore=group(bayBackdrop);
box(shore,0xfce6ad,19,-.513,-74,25,1.01,220);
box(shore,0x8acd5e,22,-.235,-74,24,.54,220);

const greens=[0x198b59,0x43bd5c,0x81d345,0x34ac50];
const leaves=greens.map(c=>new T.MeshStandardMaterial({color:c,side:T.DoubleSide,flatShading:true}));
const blades=[];
for(let j=0;j<3;j++){
  const pts=[],indices=[];
  for(let i=0;i<=9;i++){
    const u=i/9,w=(.04+.363*sin(u*PI)**.6)*(i%2?.94:1),h=sin(PI*u)*(.63+.13*j)-u*u*(.61-.3*j);
    pts.push(-w,h-.105,u*2.58,0,h,u*2.58,w,h-.105,u*2.58);
    const a=i*3;if(i<9)indices.push(a,a+3,a+1,a+1,a+3,a+4,a+1,a+4,a+2,a+2,a+4,a+5);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(indices);geo.computeVertexNormals();blades.push(geo);
}
function palm(p,x,z,f,angle=0){
  const g=group(p,x,0,z);g.scale.setScalar(f);g.rotation.y=angle;
  for(let i=0;i<9;i++){
    rod(g,i%2?0xbb7438:0xd69044,[.61*(i/9)**2,i*.535,0],[.61*((i+1)/9)**2,(i+1)*.535+.01,0],.21-.009*i,.187-.009*i,9);
  }
  for(let i=0;i<12;i++){
    const o=mesh(g,blades[i%3],leaves[(i*7)%4],.61,4.76+.034*(i%3),0);
    o.rotation.order='YXZ';o.rotation.y=i*2.395;
    o.rotation.x=(i%3===0?.233:i%3===2?-.488:-.108);
    o.scale.setScalar(fxRange58(.82,1.115));
  }
  for(let i=0;i<4;i++)egg(g,0x845022,.61+.223*cos(i*1.57),4.57,.223*sin(i*1.57),.189,.23,.186,9);
  return g;
}
const menuPalmL=palm(menuCoast,0,0,1.16,PI*.89);
const menuPalmR=palm(menuCoast,0,0,1.26,0);
batch(menuPalmL);batch(menuPalmR);
const chunks=[];
function cottage(p,x,z,c,h){
  const g=group(p,x,0,z);
  box(g,c,0,h*.5,0,5,h,6.55);
  box(g,0xfff1cc,0,.315,0,5.11,.63,6.65);
  box(g,0xfff7dc,0,h+.023,0,5.53,.203,7);
  for(let k=0;k<3;k++)box(g,tomato,0,h+.193+k*.295,0,5.388-k*1.33,.32,6.75-.91*k);
  for(const z of [-1.91,1.91]){
    for(let k=0;k<(h>4?2:1);k++){
      box(g,0xfffdf1,-2.511,1.765+2.2*k,z,.13,1.644,1.628);
      box(g,0x297da1,-2.594,1.765+2.2*k,z,.074,1.411,1.409);
      box(g,0xfffcdf,-2.652,1.765+2.2*k,z,.063,1.398,.085);
      box(g,0xfffcdf,-2.66,1.842+2.2*k,z,.065,.09,1.414);
    }
  }
  box(g,0x277b88,-2.524,1.216,0,.162,2.419,1.149);
  for(let j=-6;j<=6;j++)box(g,j%2?snow:tomato,-3.077,2.81,j*.518,1.41,.10,.52).rotation.z=.248;
}
for(let i=0;i<14;i++){
  const village=new T.Group(),z=0;chunks.push(village);
  if(i%3!==1)cottage(village,fxRange58(12.3,16),z,fxPick58([0xffb67e,0x54d4cf,0xffe491,0x96dfeb,0xff9180]),i%4===0?5.39:3.455);
  else for(let j=0;j<3;j++)rock(village,0x318f78,fxRange58(15,21),1,z-j*3,fxRange58(2,5),fxRange58(2.6,6),3.85,1);
  palm(village,7.35,z+1.01,fxRange58(.73,1.352),fxRange58(0,PI));
  for(let j=0;j<7;j++)rock(village,fxPick58(greens),fxRange58(7.73,9.08),.318,z+j*1.74,fxRange58(.57,1.16),fxRange58(.51,1.395),fxRange58(.8,1.453));
  if(i%3===1){
    const g=group(village,-5.952,0,z);
    cyl(g,0x1d738c,0,1.848,0,.063,3.696,.061,8);
    box(g,snow,.448,2.94,0,.808,1.31,.077);
    box(g,sea,.448,3.166,.052,.814,.627,.039);
    box(g,0xf35332,.448,2.825,.052,.814,.091,.036);
    egg(g,0xffba24,.46,3.174,.096,.21,.21,.018,12);
  }
  for(let j=0;j<3;j++){
    rock(village,fxPick58([0x658989,0x437785,0x77a6a0]),-6.94,-.331,z-2.5*j,.645,.6,1.54);
  }
}
// 海岸上的房屋和树木只随路段平移。跨路段合批，同一几何和材质只提交一次。
const shoreBatches=(()=>{
  const batches=new Map();
  for(const village of chunks){
    village.updateMatrixWorld(true);
    village.traverse(o=>{
      if(!o.isMesh)return;
      const key=o.geometry.id+'/'+o.material.id;
      if(!batches.has(key))batches.set(key,{geometry:o.geometry,material:o.material,parts:[]});
      batches.get(key).parts.push({matrix:o.matrixWorld,village});
    });
    village.clear();
  }
  return Array.from(batches.values(),({geometry,material,parts})=>{
    const model=new T.InstancedMesh(geometry,material,parts.length);
    model.frustumCulled=false;
    model.instanceMatrix.setUsage(T.DynamicDrawUsage);
    parts.forEach(({matrix},i)=>model.setMatrixAt(i,matrix));
    shore.add(model);
    return {model,parts};
  });
})();
const decorReach59=[66,88,121,156];
function moveShore(reach){
  let remap=false;
  for(let j=0;j<chunks.length;j++){
    const d=((j*12-travel+19)%168+168)%168-19,chunk=chunks[j];
    if(chunk.visible!==(d<reach)){chunk.visible=d<reach;remap=true}
    if(chunk.visible)chunk.position.set(deltaX(d)+1,levelY(d)-shore.position.y,-d);
  }
  for(const {model,parts} of shoreBatches){
    const a=model.instanceMatrix.array;
    let count=0;
    for(let i=0;i<parts.length;i++){
      const {matrix,village}=parts[i];
      if(!village.visible)continue;
      if(remap)model.setMatrixAt(count,matrix);
      const offset=village.position,m=matrix.elements,k=count++*16+12;
      a[k]=m[12]+offset.x;a[k+1]=m[13]+offset.y;a[k+2]=m[14]+offset.z;
    }
    model.count=count;model.visible=count>0;
    if(count)model.instanceMatrix.needsUpdate=true;
  }
}
const arch=group(bayBackdrop);
for(const x of [-5.267,5.267]){
  cyl(arch,0x038899,x,3.426,0,.173,6.848,.166,12);
  for(const y of [.3,1.29,5.45])cyl(arch,snow,x,y,0,.189,.488,.185,12);
}
curve(arch,aqua,[[-5.26,6.71,0],[-4.882,7.133,0],[0,7.222,0],[4.882,7.133,0],[5.26,6.71,0]],.16);
const flags=[0xffd338,0xff5948,0x1acccc,snow].map(c=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));
for(let i=-6;i<=6;i++){
  const x=i*.756,y=7.135-.011*x*x;
  surface(arch,flags[(i+6)%4],[x-.359,y,.026,x+.359,y,.026,x,y-.822,.052],[0,1,2]);
}
batch(arch);
const gulls=[];
for(let j=0;j<8;j++){
  const g=group(scene);
  for(const s of [-1,1]){
    const piece=group(g);
    curve(piece,flat(j%3?0xffffff:0x32547a),[[0,0,0],[s*.48,.243,0],[s*1.06,.118,.131]],.052,8,5);
  }
  g.scale.setScalar(fxRange58(.44,.888));gulls.push(g);
}

// 将赛道按纵向距离切片。地形、碰撞和道具采用同一条中心线。
const racingRoad=group(gameCoast);
const harbor=group(bayBackdrop);
for(let j=0;j<5;j++){
  const c=group(harbor,8.7,0,-35*j);
  box(c,0x314862,0,4,0,.74,8,.74);box(c,gold,-2,8.12,0,7.6,.54,.58);
  box(c,sea,.4,7,0,2.2,1.66,1.77);
  rod(c,ink,[-5.4,8,0],[-5.4,6.6,0],.021);
  box(c,j%2?tomato:sea,-5.4,6.23,0,1.89,.87,.94);
  for(let k=0;k<5;k++){
    const x=2.53+k%2*2.71,y=1.04+Math.floor(k/2)*2.18;
    box(c,[0x168cb1,0xe7462d,0xffbf45][k%3],x,y,3.51,2.55,2.11,6);
    for(let p=0;p<11;p++)box(c,ink,x-1.26,y,1+p*.5,.075,1.89,.031);
  }batch(c);
}
function deckMaterial(style){
  const map=texture(512,128,(g,w,h)=>{
    if(style==='bridge'){
      g.fillStyle='#432d2a';g.fillRect(0,0,w,h);
      for(let k=0;k<5;k++){
        g.fillStyle=['#aa6540','#c2814f','#d29356'][k%3];g.fillRect(0,k*25.6,512,24.4);
        g.fillStyle='#71442d';for(const x of [17,487])g.fillRect(x,k*25.6+11,4,4);
      }
    }else if(style==='rainbow'){
      for(let k=0;k<7;k++){
        g.fillStyle=['#ff5269','#ff9840','#ffdc39','#6be287','#39caff','#797afb','#f263e0'][k];g.fillRect(k*w/7,0,w/7+1,h);
      }
      g.fillStyle='#ffffff5c';g.fillRect(0,0,512,5);
    }else{
      g.fillStyle=style==='dock'?'#586579':'#637489';g.fillRect(0,0,w,h);
      for(let i=0;i<4200;i++){
        g.fillStyle=i%2?'#ffffff12':'#122d451c';g.fillRect(fxRandom58()*w,fxRandom58()*h,1,2);
      }
    }
    for(const x of [0,w-10]){
      g.fillStyle='#fffbd8';g.fillRect(x,0,10,h);
      g.fillStyle=style==='rainbow'?'#fcfa85':'#ec5837';g.fillRect(x,0,10,h*.5);
    }
    g.fillStyle='#fff5cf';for(let x of [17,490,167,340])g.fillRect(x,0,4,x===17||x===490?h:h*.51);
  });
  map.anisotropy=4;
  return new T.MeshStandardMaterial({map,roughness:.82,side:T.DoubleSide});
}
const decks=['road','dock','bridge','rainbow'].map(deckMaterial);
const deckBox58=new T.BoxGeometry(1,.29,1);
const roadPool=decks.map(m=>{
  const o=new T.InstancedMesh(deckBox58,m,171);racingRoad.add(o);
  o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.frustumCulled=false;o.receiveShadow=true;return o;
});
const postPool=[0xfdf0ce,0x248d9e,0x674432,0xffd328].map(c=>{
  const o=new T.InstancedMesh(geom('box',()=>new T.BoxGeometry(1,1,1)),paint(c),480);
  o.instanceMatrix.setUsage(T.DynamicDrawUsage);racingRoad.add(o);o.frustumCulled=false;return o;
});
const railAndDeck58=[...roadPool,...postPool],roadGaps58=[];
const coastPosts53=postPool.map(p=>p.material);
let routeDeck53=null;
const cachedDeck58=islandCache58(m=>m===routeDeck53,m=>{m.map.dispose();m.dispose()});
const deckClock58={value:new T.Vector4()};
// 用连续视距和里程给路面添加树影、极光倒影与灯带。沿用原有道路的几何和深度，缺口处不会铺反光面。
function deckLight58(shader){
  shader.uniforms.uRoad58=deckClock58;
  shader.fragmentShader='uniform vec4 uRoad58;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    #ifdef USE_MAP
      if(uRoad58.z>0. && vViewPosition.z<60.){
        float x58=vMapUv.x*2.-1.,z58=vViewPosition.z+uRoad58.y,t58=uRoad58.x;
        float edge58=smoothstep(.18,.91,abs(x58))*(1.-smoothstep(34.,60.,vViewPosition.z));
        float ripple58=sin(z58*4.3+x58*9.+t58*.7);
        if(uRoad58.w<1.5){
          float shadow58=sin(z58*.93+x58*5.7)+cos(x58*12.6-t58*.42+z58*.51)+.43*ripple58;
          float sun58=smoothstep(.95,1.91,shadow58);
          diffuseColor.rgb*=mix(vec3(1.),vec3(.69,.83,.72),edge58);
          diffuseColor.rgb+=vec3(.38,.27,.084)*sun58*edge58;
        }else if(uRoad58.w<2.5){
          float bend58=sin(z58*.31+x58*4.+t58*.25);
          float ice58=.45+.55*cos(7.2*x58+1.9*bend58+.087*ripple58);
          vec3 sheen58=mix(vec3(.24,.21,.71),vec3(.15,.92,.91),ice58);
          diffuseColor.rgb+=sheen58*edge58*(.13+.31*ice58+.028*ripple58);
        }else{
          float streak58=abs(abs(x58)-.72+.025*ripple58+.086*sin(.83*z58+x58*7.));
          float light58=1.-smoothstep(.018,.24,streak58);
          float rain58=.76+.13*ripple58+.11*sin(z58*28.+t58*1.3);
          vec3 lamp58=mix(vec3(1.,.056,.48),vec3(.027,.92,1.),step(0.,x58));
          totalEmissiveRadiance+=lamp58*edge58*rain58*(light58*.42+.053);
        }
      }
    #endif`);
}
function islandDeck58(style,stage,base,trim,light){
  if(!style)return decks[stage];
  const key=[style,stage,base,trim,light].join('/');
  return cachedDeck58(key,()=>makeDeck58(style,stage,base,trim,light));
}
let primedDeck58=new WeakSet();
function resetDeckWarm58(){primedDeck58=new WeakSet()}
// 纹理上传与着色器准备分两帧执行，取消时不会留下临时路块。
function* warmDeck58(material){
  if(primedDeck58.has(material))return;
  renderer.initTexture(material.map);
  yield;
  const tile=new T.InstancedMesh(deckBox58,material,1);
  tile.receiveShadow=true;
  try{renderer.compile(tile,view,scene);primedDeck58.add(material)}
  finally{tile.dispose()}
}
function makeDeck58(style,stage,base,trim,light){
  const hex=n=>'#'+n.toString(16).padStart(6,'0');
  const plank=style==='ghost'||(style==='jungle'&&stage===1)||(style==='bay'&&stage===2)||style==='gold';
  const map=texture(768,144,(g,w,h)=>{
    function path(c,width,...pts){
      g.beginPath();g.strokeStyle=c;g.lineWidth=width;g.moveTo(pts[0],pts[1]);
      for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
      g.stroke();
    }
    g.fillStyle=hex(base);g.fillRect(0,0,w,h);
    if(plank){
      for(let i=0;i<4;i++){
        const y=i*36;
        g.fillStyle=i%2?'#ffedb21a':'#25101f1a';g.fillRect(0,y,w,36);
        g.fillStyle='#170e22a3';g.fillRect(0,y,w,3);
        for(let j=0;j<6;j++){
          const x=(j*132+i*81)%w;
          path('#381c2538',2,x,y+8,x+45,y+10+i,x+91,y+7);
        }
        for(const x of [42,726]){
          g.beginPath();g.arc(x,y+17,3,0,TAU);g.fill();
        }
      }
    }else if(style==='ice'){
      for(let i=0;i<7;i++){
        const x=i*120+4;
        path('#214f9961',6,x,0,x+44,39,x+21,56,x+120,h);
        path('#d4ffff70',2,x,0,x+44,39,x+21,56,x+120,h);
        path('#ddfff945',1,x+43,39,x+80,25,x+90,35);
        path('#baf5ff91',1.2,x+55,87,x+38,107,x+41,124,x+14,138);
        g.fillStyle=i%2?'#448ac313':'#baffff22';g.fillRect(x+2,0,33,h);
      }
    }else if(style==='lava'){
      for(let i=0;i<8;i++){
        const x=i*96;
        path('#1c1929',5,x,0,x+38,41,x+28,93,x+96,h);
        path('#fc7c3e66',2,x,0,x+38,41,x+20,63);
        path('#191423a0',3,x+27,93,x-19,87,x-66,93);
      }
    }else if(['neon','time','shadow'].includes(style)){
      g.fillStyle='#acb5ff26';g.fillRect(0,0,w,2);
      for(let i=0;i<12;i++){
        const x=i*64;
        path('#7dacfd40',2,x,0,x,h);
        path(hex(trim),2,x+43,0,x+43,45,x+18,67,x+18,93);
        g.fillStyle=hex(trim);g.fillRect(x+15,91,6,6);
      }
    }else{
      // 按赛段区分泥地、风蚀石板、神殿铺砖和浮空瓷砖。
      const trail=stage===0&&(style==='sand'||style==='jungle');
      if(!trail){
        for(let i=0;i<2;i++){
          const y=72*i;
          path('#191f4055',3,0,y+2,w,y+2);
          for(let x=i*64;x<w;x+=128)path('#14234852',3,x,y,x,y+72);
        }
      }
      for(let i=0;i<560;i++){
        g.fillStyle=i%2?'#fff8c31e':'#1d1c4b1d';
        g.fillRect(i*137%w,(i*41+i*i*13)%h,trail?8:3,2);
      }
      if(trail)for(const x of [84,342,596]){
        g.fillStyle='#58331f25';g.fillRect(x,0,13,h);g.fillRect(x+60,0,13,h);
      }
    }
    // 固定倒影和林间光斑烘进共用底图，省电和流畅档不需要逐像素计算动态光。
    if(style==='jungle'){
      for(let k=0;k<22;k++){
        const x=47+(k*47)%168;
        g.fillStyle=k%3?'#ffeaa331':'#1935213d';g.beginPath();
        g.ellipse(k%2?x:w-x,18+k*23%(h-36),15+k%5*4,7,-.31,0,TAU);g.fill();
      }
    }else if(style==='neon'){
      for(const side of [-1,1]){
        const x=w*.5+side*w*.36,c=side<0?'#ff2583':'#44ffff';
        const band=g.createLinearGradient(x-76,0,x+76,0);
        band.addColorStop(0,c+'00');band.addColorStop(.5,c+'54');band.addColorStop(1,c+'00');
        g.fillStyle=band;g.fillRect(x-76,0,152,h);
        g.fillStyle=c+'62';
        for(let j=0;j<10;j++)g.fillRect(x-21+j*23%31,j*37%h,13+j*7%20,1.5);
      }
    }
    // 保持三条车道可辨，发光嵌条只放在护栏一侧，留出瞄准和障碍预警空间。
    for(const sign of [-1,1]){
      const x=sign===1?0:w;
      g.fillStyle=hex(trim);g.fillRect(x,0,sign*25,h);
      g.fillStyle=hex(light);g.fillRect(x+sign*18,0,sign*5,h);
      for(let y=0;y<h;y+=48)path(hex(light),5,x+sign*3,y+24,x+sign*13,y+13);
      g.fillStyle='#fffce3ce';g.fillRect(w/2+sign*122-2,8,4,67);
    }
  });
  map.anisotropy=touch?2:4;
  const m=new T.MeshStandardMaterial({map,roughness:style==='ice'?.24:style==='neon'?.33:.76,side:T.DoubleSide});
  if(style==='jungle'||style==='ice'||style==='neon'){
    m.onBeforeCompile=deckLight58;
    m.customProgramCacheKey=()=> 'island-deck-58';
  }
  return m;
}
function updateDeck58(clock){
  const v=deckClock58.value;
  v.x=clock;v.y=travel;v.z=!reduced&&graphics57.sceneryQuality()>=2?1:0;
}
function trackFinish53(style,stage,base,trim,light){
  if(!style){
    if(routeDeck53){
      for(let i=0;i<3;i++)roadPool[i].material=decks[i];
      postPool.forEach((p,i)=>p.material=coastPosts53[i]);
    }
    routeDeck53=null;cachedDeck58.trim(1);return;
  }
  routeDeck53=islandDeck58(style,stage,base,trim,light);
  deckClock58.value.w=style==='jungle'?1:style==='ice'?2:3;
  for(let i=0;i<3;i++)roadPool[i].material=routeDeck53;
  postPool[0].material=flat(light);postPool[1].material=paint(trim);
  postPool[2].material=paint(trim);postPool[3].material=flat(light);
}
const mark=new T.Object3D();
function placeTile(pool,x,y,z,xs,ys,zs,angle,pitch=0){
  mark.position.set(x,y,z);mark.rotation.set(pitch,angle,0,'YXZ');mark.scale.set(xs,ys,zs);mark.updateMatrix();
  pool.setMatrixAt(pool.count++,mark.matrix);
}
const ease=t=>{const v=clamp(t,0,1);return v*v*(3-2*v)};
function bend(d){return 3.6*sin(d*.032)+1.58*sin(d*.075)+.88*cos(d*.104)}
function hill(d){return .82*sin(.051*d)+.42*sin(.094*d)}
function deltaX(d){return bend(travel+d)-bend(travel)}
function deltaY(d){return hill(travel+d)-hill(travel)}
function widthAt(d){return 5.58-1.16*game.narrow}
function yawAt(d){return -Math.atan((bend(travel+d+1)-bend(travel+d-1))*.5)}
function rainbowH(d){
  const x=travel+d-game.skyStart;
  return x<0||x>65?0:3.23*ease(x/10)*ease((65-x)/13);
}
function levelY(d){return deltaY(d)+rainbowH(d)-rainbowH(0)}
function split(d){
  const x=travel+d-game.fork;
  return x<0||x>36?0:1.64*ease(x/10)*ease((36-x)/10);
}
function cableHeight53(d,steel){
  const f=archipelago53.spanAt(d);
  return deltaY(d)-rainbowH(0)+(steel?8.52:2.77)-(steel?17:7.76)*f*(1-f);
}
// 纵向结构也按 2 m 切片。两侧悬索和多层立交随同一条中心线弯曲，不跨过可通行车道。
function roadside53(d,x,w,angle){
  const base=deltaY(d)-rainbowH(0);
  if(G.map===5){
    const pitch=Math.atan((deltaY(d+1)-deltaY(d-1))*.5);
    for(const s of [-1,1]){
      const a=x+s*15,h=base+2.4+s*3.6;
      placeTile(postPool[2],a,h,-d,7.88,1.31,2.08/cos(pitch),0,pitch);
      const length=2.09/(cos(angle)*cos(pitch));
      placeTile(postPool[0],a-s*3.96,h+.56,-d,.14,.21,length,angle,pitch);
      placeTile(postPool[3],a+s*3.96,h+.56,-d,.14,.21,length,angle,pitch);
    }
    return;
  }
  const steel=G.map===0,u=steel?7.87:7.8;
  const left=cableHeight53(d-1,steel),right=cableHeight53(d+1,steel);
  const top=(left+right)*.5,pitch=Math.atan((right-left)*.5);
  for(const s of [-1,1]){
    placeTile(postPool[2],x+s*u,top,-d,.186,.186,2.14/(cos(angle)*cos(pitch)),angle,pitch);
    if(steel){
      placeTile(postPool[1],x+s*u,(base+top)*.5,-d,.078,top-base,.078,0);
      placeTile(postPool[1],x+s*(u+w)*.5,base-.23,-d,u-w+.39,.52,.26,0);
    }
  }
}
function roadFrame(){
  racingRoad.visible=!(endless&&G.flying);
  if(!racingRoad.visible)return;
  const bridge=game.stage===2;
  const spans=endless&&!G.secret&&((G.map===0&&bridge)||((G.map===1||G.map===5)&&G.stage===1));
  for(const p of railAndDeck58)p.count=0;
  const gaps=roadGaps58;gaps.length=0;
  for(const h of hazards)if(h.kind==='gap'&&h.live)gaps.push(h);
  // 相邻路块共用边界。视距只限制路边装饰，地形、缺口和车道保持原来的 2 米切片。
  const reach=decorReach59[fxQuality57()],shift=travel%2,originX=bend(travel),originY=hill(travel),rise=rainbowH(0);
  let previousX=bend(travel-13-shift),previousY=levelY(-13-shift);
  tiles:
  for(let j=-6;j<67;j++){
    const d=j*2-shift,s=split(d),x=bend(travel+d)-originX,h=rainbowH(d),z=-d,w=widthAt(d);
    const y=hill(travel+d)-originY+h-rise;
    const nextX=bend(travel+d+1),nextY=hill(travel+d+1)-originY+rainbowH(d+1)-rise;
    const a=-Math.atan((nextX-previousX)*.5),pitch=Math.atan((nextY-previousY)*.5);
    previousX=nextX;previousY=nextY;
    const section=h>.001?3:bridge?2:game.stage===1?1:0;
    const len=2.046/(cos(a)*cos(pitch));
    if(spans&&d<reach)roadside53(d,x,w,a);
    if(section!==3)for(let i=0;i<gaps.length;i++)if(abs(gaps[i].d-d)<1.98)continue tiles;
    // 平路截面保持横向水平，相邻切片随坡度拼接。
    if(s>0){
      for(const side of [-1,1]){
        placeTile(roadPool[section],x+side*(w+s)*.5,y-.145,z,w-s,1,2.07/cos(pitch),0,pitch);
        placeTile(postPool[3],x+side*s,y+.053,z,.12,.13,2.13,0,pitch);
      }
    }else placeTile(roadPool[section],x,y-.145,z,2*w,1,2.062/cos(pitch),0,pitch);
    for(const side of [-1,1]){
      const u=x+side*(w+.11);
      placeTile(postPool[bridge?2:1],u,y+.493,z,.118,.109,len,a,pitch);
      placeTile(postPool[section===3?3:0],u,y+.586,z,.162,.085,len,a,pitch);
      if(d<reach&&j%2===0)placeTile(postPool[bridge?2:0],u,y+.197,z,.186,.996,.206,0);
      if(d<reach&&bridge&&j%3===0)placeTile(postPool[2],u,y-2.32,z,.425,4.83,.408,0);
    }
  }
  for(const p of railAndDeck58)if(p.count)p.instanceMatrix.needsUpdate=true;
  if(!bayBackdrop.visible)return;
  water.position.y=-2.21-originY-rise;
  shore.visible=endless?game.stage===0:!bridge&&game.stage!==3;
  harbor.visible=game.stage===1;
  shore.position.y=-1.56-originY-rise;
  if(shore.visible)moveShore(reach);
  if(harbor.visible)harbor.children.forEach((o,j)=>{
    const d=((35*j-travel+23)%175+175)%175-23;
    o.visible=d<reach;
    if(o.visible)o.position.set(deltaX(d)+9.15,levelY(d),-d);
  });
  const d=-arch.position.z;
  arch.position.x=deltaX(d);arch.position.y=levelY(d);arch.rotation.y=yawAt(d);
  arch.visible=game.stage<(endless?1:2)&&rainbowH(d)===0;
  for(const o of boats)o.position.y=water.position.y+.09+.057*sin(sim*1.804+o.position.x);
  seaBeacon.position.y=islands.position.y=water.position.y+.75;
}
