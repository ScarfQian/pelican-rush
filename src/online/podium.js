// V5.1 单人领奖照。所有卡片轮流给同一辆车换装，DOM 中只保留透明的 2D 画布。
;(function(){
'use strict';
if(window.PRPodium)return;
const cards=new Map();
const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
const calm=()=>!!motion?.matches||document.body.classList.contains('calm');
const colors={
  hero:{color:'#008998',trim:'#ed3846'},skin:{color:'#008998',trim:'#ed3846'},
  bike:{color:'#ed3620',trim:'#fff6dd'},gun:{color:'#03bbcb',trim:'#ff9e12'}
};
function outfit(row){
  const catalog=window.PRCloud?.catalog,shop={},look={};
  for(const key of Object.keys(colors)){
    const items=catalog?.[key],i=Number(row.look?.[key]);
    shop[key]=items?.[0]?items:[colors[key]];
    look[key]=Number.isInteger(i)&&i>=0&&shop[key][i]&&(key!=='hero'||i<8)?i:0;
  }
  return {shop,look,rank:row.rank};
}

function model(T,scene,CONFIG){
  const V=T.Vector3,PI=Math.PI,TAU=2*PI,{sin,cos,abs}=Math;
  const vec=a=>new V(...a),up=new V(0,1,0);
  // 构建时依次插入 render/ 下的源码，区间左闭右开。
  // scene.js 从 function group( 到 function illuminate(，再从 const ink= 到末尾。
  // rider.js 全文，garage.js 从 const garageKits= 到 function garagePreview(。
  /*__PR_PODIUM_MODEL__*/
  if(!scene.children.length)return null; // 单独载入未拼接的源码时使用平面插画。

  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,24);
  const sun=new T.DirectionalLight(0xfff0d6,2.18),rim=new T.DirectionalLight(0xbdecff,1.08);
  sun.position.set(5,8,-4);rim.position.set(-4,3,3);
  scene.add(new T.HemisphereLight(0xfffbfa,0xb5d3ff,1.88),sun,rim);

  // 浮冠留出原头饰的轮廓。黄金鹈鹕已有宝石王冠，直接保留原冠。
  const crown=group(face),gilt=slick(0xffb514),shine=flat(0xffed80);
  const points=[],indices=[];
  for(let i=0;i<=14;i++){
    const a=i*TAU/14,r=i%2 ? .456 : .558,h=i%2 ? .197 : .5;
    points.push(.4*sin(a),0,.4*cos(a),r*sin(a),h,r*cos(a));
    if(i===14)break;
    const j=2*i;indices.push(j,j+2,j+1,j+1,j+2,j+3);
    if(i%2===0)egg(crown,shine,r*sin(a),h,r*cos(a),.059,.059,.059,10);
  }
  surface(crown,new T.MeshStandardMaterial({color:0xffbf19,side:T.DoubleSide,roughness:.32}),points,indices);
  cyl(crown,gilt,0,.065,0,.412,.13,.44,28);
  for(const y of [0,.128])torus(crown,shine,0,y,0,.41+y*.24,.026,'y',28);
  egg(crown,slick(0xf83345),0,.193,.47,.101,.139,.066);
  egg(crown,flat(0xfff3de),.028,.245,.528,.026,.034,.012,10);
  batch(crown);

  // 奖牌挂在靠近镜头的一侧翼根，不遮住车把、水炮和腕章。
  const medal=group(bird,.687,1.898,.067),enamel=slick(0xe0f6ff).clone();
  const border=paint(0x7794b1).clone();
  for(const s of [-1,1]){
    rod(medal,0x2050ad,[s*.18,.412,-.24],[s*.041,.17,-.045],.069);
    rod(medal,0x42cfff,[s*.18,.412,-.183],[s*.041,.17,.012],.025);
  }
  cyl(medal,border,0,0,0,.274,.079,.274,32).rotation.x=PI/2;
  cyl(medal,enamel,0,0,.048,.239,.028,.239,32).rotation.x=PI/2;
  torus(medal,border,0,0,.066,.197,.011,'z',32);
  const star=new T.Shape();
  for(let j=0;j<10;j++){
    const a=j*PI/5,r=j%2 ? .078 : .172;
    if(!j)star.moveTo(0,r);else star.lineTo(r*sin(a),r*cos(a));
  }
  star.closePath();
  mesh(medal,new T.ExtrudeGeometry(star,{depth:.022,bevelEnabled:false}),border,0,0,.064);

  // 各头饰的最高点（车轮接地为零）。窄卡片把镜头向车头移，仍给长喙和飘带留边。
  const heights=[3.72,4.34,4.34,4.08,3.83,4.03,4.35,4.27];
  let worn=null;
  return function pose({look,shop,rank},aspect,t){
    if(worn!==look){
      CONFIG.bay.shop=shop;
      paintGarage(look);
      worn=look;
    }
    const first=rank===1,hero=look.hero,top=heights[hero];
    const yaw=2.1+Math.min(.36,Math.max(0,1-aspect)*.88);
    crown.visible=first&&hero!==7;
    medal.visible=rank===2||rank===3;
    const span=Math.max(top+(crown.visible?1.18:.46),(4.28-1.85*(yaw-2.1))/aspect);
    const mid=span/2-.232;
    camera.position.set(8*sin(yaw),mid+.78,8*cos(yaw)-.08);
    camera.lookAt(0,mid,-.08);
    camera.left=-span*aspect/2;camera.right=-camera.left;
    camera.top=span/2;camera.bottom=-camera.top;
    camera.updateProjectionMatrix();

    // 直接按时间设置相位。绘制其他人或从后台恢复时，不沿用上一辆车的增量。
    pedalPhase=.68+1.76*t;wheelPhase=-4.46*t;
    pedal(0,first?2.45:0,t,0);
    face.rotation.y=-.13+.062*sin(t*1.33);
    if(crown.visible){
      crown.position.set(0,top-2.997+.132+.054*sin(2.8*t),.018);
      crown.rotation.set(.024,yaw-face.rotation.y+.13*sin(t*1.7),-.065);
    }
    if(medal.visible){
      medal.rotation.set(-.09,yaw,0,'YXZ');
      enamel.color.set(rank===2?0xe6f6ff:0xffaf6b);
      border.color.set(rank===2?0x617c9e:0xa14c24);
    }
    return camera;
  };
}

function studio(T){
  const scene=new T.Scene();
  const pose=model(T,scene,{bay:{}});
  if(!pose)return null;
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  const surface=renderer.domElement;
  surface.addEventListener('webglcontextlost',lost);
  return {
    draw(card,t){
      const {width:w,height:h}=card.canvas;
      // 保留最大画幅，避免不同尺寸卡片轮流调整 WebGL 绘图缓冲区。
      if(surface.width<w||surface.height<h)renderer.setSize(Math.max(surface.width,w),Math.max(surface.height,h),false);
      renderer.setViewport(0,0,w,h);
      renderer.render(scene,pose(card,w/h,t));
      card.ctx.drawImage(surface,0,surface.height-h,w,h,0,0,w,h);
    },
    dispose(){
      surface.removeEventListener('webglcontextlost',lost);
      const resources=new Set();
      scene.traverse(o=>{
        if(!o.isMesh)return;
        if(o.isInstancedMesh)resources.add(o);
        resources.add(o.geometry);resources.add(o.material);
        if(o.material.map)resources.add(o.material.map);
      });
      for(const resource of resources)resource.dispose();
      renderer.dispose();
      if(!renderer.getContext().isContextLost())renderer.forceContextLoss();
    }
  };
}

// 没有 WebGL 时仍按同一套索引画出骑手、头饰、围巾、车漆和水炮。
function illustration({ctx:g,canvas,rank,look,shop}){
  const hero=look.hero,r=shop.hero[hero],s=look.skin?shop.skin[look.skin]:r;
  const b=shop.bike[look.bike],gun=shop.gun[look.gun];
  const ink='#152c49',white='#fffef5',gold='#ffbf18',crown=rank===1&&hero!==7;
  const scale=Math.min(canvas.width/148,canvas.height/(crown?174:153));
  g.save();
  g.translate(canvas.width/2,canvas.height-146*scale);
  g.scale(scale,scale);g.lineCap='round';g.lineJoin='round';
  function path(d,fill,stroke=ink,w=2){
    const p=new Path2D(d);
    if(fill){g.fillStyle=fill;g.fill(p)}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}
  }
  function oval(x,y,a,h,fill,stroke=ink,w=2){
    g.beginPath();g.ellipse(x,y,a,h,0,0,Math.PI*2);
    g.fillStyle=fill;g.fill();
    if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke()}
  }
  function feathers(d){
    path(d,white);
    if(!look.skin&&!hero)return;
    g.globalAlpha=look.skin ? .89 : (hero===5||hero===6 ? .96 : .74);
    path(d,s.color,null);
    g.globalAlpha=1;
  }
  function diadem(y){
    g.save();g.translate(-5,y);
    path('M-15 0L-20 -16L-8 -10L0 -22L8 -10L20 -16L15 0Z',gold,'#aa5715');
    path('M-13 -3H13',null,'#fff6a0',3);
    oval(0,-7,3,4,'#fc3854','#aa5715',1);
    g.restore();
  }
  for(const x of [-37,33]){
    oval(x,120,19,19,b.trim,ink,5);
    oval(x,120,15,15,'#d2f0ff66',b.color);
    g.save();g.translate(x,120);
    for(let i=0;i<5;i++){
      g.rotate(Math.PI/5);path('M0 -14V14',null,'#85a2b5',1);
    }
    g.restore();
  }
  const frame='M-37 120L-15 98L-4 121L-37 120M-15 98L18 95L-4 121M33 120L14 84';
  path(frame,null,ink,7);path(frame,null,b.color,4);
  oval(-4,121,5,5,b.trim);
  path('M-19 91L-9 110L3 112M-4 121L3 112',null,'#ff9022',6);
  feathers('M-4 59Q-25 57 -37 81L-51 75Q-42 102 -13 96Q12 94 5 64Z');
  feathers('M-28 76Q-11 61 14 82Q-11 86 -28 76Z');
  path('M-19 61L-60 59L-51 65L-61 70L-13 68Z',s.trim);
  oval(-8,63,16,5,s.trim);
  path('M12 80H43V92H12Z',gun.color);
  oval(27,78,8,5,gun.color);
  path('M40 79H48V93H40Z',gun.trim);
  path('M17 85H26',null,gun.trim,3);
  feathers('M-28 40A23 22 0 1 1 18 40A23 22 0 1 1 -28 40Z');
  path('M5 42Q29 35 66 48Q42 55 21 52Q9 51 5 42Z','#ffca36');
  path('M8 47Q21 78 64 50Q27 54 8 47Z','#ff9524');
  oval(2,37,7,8,white);oval(4,38,4,5,ink,null);oval(5,36,1.7,1.7,white,null);
  path('M-30 30C-31 1 16 0 19 26L25 29Z',hero===5||hero===6?r.color:s.color);
  path('M-29 28L20 26',null,s.trim,4);
  oval(-21,31,4,4,r.trim);
  if(hero===1)path('M-23 16L-37 0L-17 8L-23 -4L-1 5L-4 13Z',r.color,r.trim);
  if(hero===2)path('M-21 15L-30 0L-15 5L-9 -5L-3 5L9 0L5 13Z',r.color,r.trim);
  if(hero===3)path('M-13 22L-35 7L-30 18L-42 15L-22 32Z',r.trim);
  if(hero===4)path('M-27 19L-17 13L-13 35L-26 40Z',r.color,r.trim);
  if(hero===5)path('M-28 26L-49 13L-42 25L-53 32Z',r.trim);
  if(hero===6){
    path('M-33 25L-42 9L-20 16L-4 1L13 15L26 9L17 26Z',ink,r.trim);
    oval(-5,15,5,5,white);oval(2,37,8,8,ink);
  }
  if(hero===7)diadem(19);
  if(crown)diadem(-3);
  if(rank===2||rank===3){
    path('M-22 66L-14 79L-6 66',null,'#2164d2',5);
    oval(-14,81,9,9,rank===2?'#e4f3ff':'#ffb169',rank===2?'#607e9d':'#9d4e2d',3);
    path('M-14 76L-10 81L-14 86L-18 81Z',white,null);
  }
  g.restore();
}

// 在模型外侧点缀金色星芒，固定相位让静态模式和重绘时都保留庆祝效果。
function sparkles({ctx:g,canvas},t){
  const w=canvas.width,h=canvas.height,u=Math.min(w,h);
  g.save();
  g.translate(w/2,h);g.scale(u,u);
  for(let i=0;i<14;i++){
    const phase=(i*.618+t*.29)%1,glint=Math.sin(Math.PI*phase);
    const x=(i%2?1:-1)*(.27+.146*(.5+.5*Math.cos(2.3*i+phase*3)));
    const y=-.17-phase*.79;
    const a=(i%3 ? .021 : .044)*glint;
    g.save();g.translate(x,y);g.rotate(.27*Math.sin(phase*6+i));
    g.globalAlpha=glint;
    g.fillStyle=i%3?'#ffb917':'#ffdf4a';
    g.strokeStyle='#fff7c2';g.lineWidth=.008;
    g.beginPath();g.moveTo(0,-a);g.lineTo(.23*a,-.25*a);
    g.lineTo(.8*a,0);g.lineTo(.23*a,.25*a);g.lineTo(0,a);
    g.lineTo(-.23*a,.25*a);g.lineTo(-.8*a,0);g.lineTo(-.23*a,-.25*a);
    g.closePath();g.stroke();g.fill();
    g.restore();
  }
  g.restore();
}

let shared,raf=0,release=0,still=false;
let resizing,intersection,changes;
function wake(){
  if(!raf&&cards.size&&!document.hidden)raf=requestAnimationFrame(frame);
}
function redraw(){
  for(const card of cards.values())card.dirty=true;
  wake();
}
function lost(){
  const old=shared;
  shared=null;
  old?.dispose();
  redraw();
}
function idle(){
  // 翻页或弹窗重建时留一个很短的复用窗口，避免连续创建和销毁上下文。
  if(shared&&!release)release=setTimeout(()=>{
    release=0;
    shared?.dispose();
    shared=undefined;
  },1800);
}
function paintCard(card,t){
  const {ctx,canvas}=card;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  if(card.rank===1)sparkles(card,t);
  if(shared===undefined&&window.THREE){
    try{shared=studio(window.THREE)}catch{shared=null}
  }
  if(shared){
    try{shared.draw(card,t);return}catch{lost()}
  }
  illustration(card);
}
function frame(now){
  raf=0;
  if(document.hidden)return;
  let running=false;
  for(const card of cards.values()){
    const {el,canvas}=card;
    if(!el.isConnected||canvas.parentNode!==el){remove(card);continue}
    if(!card.visible)continue;
    if(card.dirty){
      const ratio=Math.min(window.devicePixelRatio||1,2,640/el.clientWidth,400/el.clientHeight);
      const w=Math.round(el.clientWidth*ratio),h=Math.round(el.clientHeight*ratio);
      if(canvas.width!==w)canvas.width=w;
      if(canvas.height!==h)canvas.height=h;
    }
    if(!canvas.width||!canvas.height)continue;
    const animate=card.rank===1&&!still;
    if(animate)running=true;
    if(!card.dirty&&(!animate||now-card.last<49))continue;
    if(release){clearTimeout(release);release=0}
    card.dirty=false;
    card.last=now;
    paintCard(card,animate?now/1000:0);
  }
  if(running)wake();else idle();
}
function motionChanged(){
  const next=calm();
  if(still!==next){still=next;redraw()}
}
function visibility(){
  if(document.hidden){
    cancelAnimationFrame(raf);raf=0;idle();
  }else redraw();
}
function watch(){
  still=calm();
  if(window.ResizeObserver)resizing=new ResizeObserver(entries=>{
    for(const entry of entries){
      const card=cards.get(entry.target);
      if(card)card.dirty=true;
    }
    wake();
  });
  if(window.IntersectionObserver)intersection=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const card=cards.get(entry.target);
      if(card&&card.visible!==entry.isIntersecting){card.visible=entry.isIntersecting;card.dirty=true}
    }
    wake();
  });
  // 排行榜可能直接替换整页节点。即使只剩静态卡片，也要及时解除观察。
  changes=new MutationObserver(()=>{
    for(const card of cards.values()){
      if(!card.el.isConnected||card.canvas.parentNode!==card.el)remove(card);
    }
    motionChanged();
  });
  changes.observe(document.body,{childList:true,subtree:true,attributeFilter:['class']});
  motion?.addEventListener?.('change',motionChanged);
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('resize',redraw);
}
function remove(card){
  if(cards.get(card.el)!==card)return;
  cards.delete(card.el);
  resizing?.unobserve(card.el);intersection?.unobserve(card.el);
  card.canvas.remove();
  if(cards.size){wake();return}
  changes.disconnect();resizing?.disconnect();intersection?.disconnect();
  motion?.removeEventListener?.('change',motionChanged);
  document.removeEventListener('visibilitychange',visibility);
  window.removeEventListener('resize',redraw);
  cancelAnimationFrame(raf);raf=0;
  idle();
}

// 返回值是可选的卸载函数。重复挂载只替换本模块的画布，旧回调不会误删新卡片。
window.PRPodium=function PRPodium(el,row){
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  if(!ctx)return ()=>{};
  const card={...outfit(row),el,canvas,ctx,visible:true,dirty:true,last:0};
  const names=Object.keys(card.look).map(k=>card.shop[k][card.look[k]].name);
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label',names.filter(Boolean).join('，')||'鹈鹕骑手');
  canvas.style.cssText='display:block;width:100%;height:100%;pointer-events:none';
  if(!cards.size)watch();
  cards.get(el)?.canvas.remove();
  cards.set(el,card);
  el.appendChild(canvas);
  resizing?.observe(el);intersection?.observe(el);
  wake();
  return ()=>remove(card);
};
})();
