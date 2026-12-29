import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import './styles.css';

const fabrics=[
 {name:'Oat linen',color:'#c9b99a',bg:'#e8d9c3',info:'A soft, natural woven finish.'},
 {name:'Olive weave',color:'#717a58',bg:'#d9dfca',info:'A quiet green with earthy depth.'},
 {name:'Rust velvet',color:'#a45237',bg:'#efdbcc',info:'A rich, warm terracotta tone.'},
 {name:'Ink blue',color:'#3e5665',bg:'#d6e0e3',info:'A deep blue with understated character.'}
];
const woods=[{name:'Natural oak',color:'#ad7d4d'},{name:'Smoked walnut',color:'#593a26'},{name:'Black ash',color:'#33332d'}];
let fabricIndex=0,woodIndex=0;
const app=document.querySelector('#app')!;
app.innerHTML=`
<header><a class="logo" href="#top">nestra<span>.</span><small>STUDIO</small></a><nav aria-label="Main navigation"><a href="#craft">Craftsmanship</a><a href="#customize">Customize</a></nav><a class="header-cta" href="#customize">Design yours <span>↗</span></a></header>
<main id="top">
<section class="scene hero" aria-label="Miro lounge chair introduction">
 <div class="hero-arch"></div>
 <div class="heading"><p class="meta">THE MIRO LOUNGE CHAIR</p><h1>A softer way<br class="mobile-break"> to <em>sit.</em></h1><p>Considered form. Honest materials. Everyday comfort.</p></div>
 <div class="slot" data-view="0" role="img" aria-label="Miro lounge chair in 3D. Drag to rotate." tabindex="0"></div>
 <div class="hero-bottom"><a href="#craft" class="down"><span>↓</span> Explore the craft</a><p class="drag"><i></i> DRAG TO ROTATE</p><button class="reset" data-reset="0" aria-label="Reset chair view">↻</button></div>
</section>
<section id="craft" class="scene craft" aria-label="Chair construction">
 <div class="heading"><p class="meta">DESIGNED FROM THE INSIDE OUT</p><h2>Made to <em>last.</em></h2><p>Watch the upholstery lift away to reveal the solid timber structure.</p></div>
 <div class="craft-grid" aria-hidden="true"></div>
 <div class="slot" data-view="1" role="img" aria-label="Exploded chair construction animation. Drag to rotate." tabindex="0"></div>
 <div class="craft-labels"><span>01 / Woven upholstery</span><span>02 / Solid timber frame</span><span>03 / Tapered legs</span></div>
 <div class="hero-bottom"><a href="#customize" class="down"><span>↓</span> Make it yours</a><button class="reset" data-reset="1" aria-label="Reset construction view">↻</button></div>
</section>
<section id="customize" class="scene customize" aria-label="Customize your lounge chair">
 <div class="heading"><p class="meta">YOUR SPACE. YOUR CHAIR.</p><h2>Find your <em>finish.</em></h2><p>Choose the fabric and timber to make Miro your own.</p></div>
 <div class="custom-arch"></div>
 <div class="slot" data-view="2" role="img" aria-label="Customizable Miro lounge chair. Drag to rotate." tabindex="0"></div>
 <div class="config">
  <div class="config-title"><h3>Miro Lounge</h3><p id="finish-description" aria-live="polite"></p></div>
  <div class="controls"><div><h4>Upholstery</h4><div id="fabric-options" class="options"></div></div><div><h4>Timber</h4><div id="wood-options" class="options"></div></div></div>
  <div class="selection" id="selection" aria-live="polite"></div>
 </div>
 <button class="reset config-reset" data-reset="2" aria-label="Reset customized chair view">↻</button>
</section></main>
<footer><a class="logo" href="#top">nestra<span>.</span><small>STUDIO</small></a><p>Independent furniture concept · Designed & developed by Fatma ElZahraa Ahmed.</p><a href="#top">Back to top ↑</a></footer>`;
const slots=Array.from(document.querySelectorAll<HTMLElement>('.slot'));
function optionMarkup(items:{name:string,color:string}[],type:string){return items.map((item,i)=>`<button type="button" class="swatch" data-${type}="${i}" aria-label="${item.name}" title="${item.name}" aria-pressed="${i===0}"><span style="--swatch:${item.color}"></span><b>${item.name}</b></button>`).join('')}
document.querySelector('#fabric-options')!.innerHTML=optionMarkup(fabrics,'fabric');
document.querySelector('#wood-options')!.innerHTML=optionMarkup(woods,'wood');
function updateOptions(){
 const f=fabrics[fabricIndex],w=woods[woodIndex];
 document.querySelector('#finish-description')!.textContent=f.info;
 document.querySelector('#selection')!.textContent=f.name+' / '+w.name;
 document.querySelector<HTMLElement>('.customize')!.style.setProperty('--finish',f.bg);
 document.querySelectorAll<HTMLButtonElement>('[data-fabric]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===fabricIndex)));
 document.querySelectorAll<HTMLButtonElement>('[data-wood]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===woodIndex)));
}
document.querySelector('#fabric-options')!.addEventListener('click',e=>{const b=(e.target as HTMLElement).closest<HTMLButtonElement>('[data-fabric]');if(b){fabricIndex=Number(b.dataset.fabric);updateOptions()}});
document.querySelector('#wood-options')!.addEventListener('click',e=>{const b=(e.target as HTMLElement).closest<HTMLButtonElement>('[data-wood]');if(b){woodIndex=Number(b.dataset.wood);updateOptions()}});
updateOptions();

let renderer:THREE.WebGLRenderer;
try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})}
catch{slots.forEach(s=>s.textContent='3D preview is not supported in this browser.');throw new Error('WebGL unavailable')}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setClearColor(0,0);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.06;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.autoClear=false;
renderer.domElement.className='shared-renderer';renderer.domElement.setAttribute('aria-hidden','true');document.body.append(renderer.domElement);
const scene=new THREE.Scene();
const views=slots.map((slot,index)=>{
 const camera=new THREE.PerspectiveCamera(34,1,.1,60);camera.position.set(5.1,index===1?3.9:3.6,6.6);
 const controls=new OrbitControls(camera,slot);controls.target.set(0,index===1?1.62:1.33,0);controls.enablePan=false;controls.enableZoom=false;controls.enableDamping=true;controls.dampingFactor=.09;controls.minPolarAngle=.48;controls.maxPolarAngle=1.65;controls.rotateSpeed=.65;controls.update();controls.saveState();
 return {slot,camera,controls};
});
const envGen=new THREE.PMREMGenerator(renderer);const room=new RoomEnvironment();scene.environment=envGen.fromScene(room,.05).texture;room.dispose();envGen.dispose();
scene.add(new THREE.AmbientLight(0xfff4e2,.46));
const key=new THREE.DirectionalLight(0xffedd6,3.3);key.position.set(-4,7,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-4;key.shadow.camera.right=4;key.shadow.camera.top=4;key.shadow.camera.bottom=-4;key.shadow.normalBias=.025;scene.add(key);
const fill=new THREE.DirectionalLight(0xcfe4ff,1.2);fill.position.set(4,3,1);scene.add(fill);
const rim=new THREE.DirectionalLight(0xffffff,1.6);rim.position.set(-1,4,-5);scene.add(rim);
const chair=new THREE.Group();scene.add(chair);
const frame=new THREE.Group(),seat=new THREE.Group(),back=new THREE.Group();chair.add(frame,seat,back);
function texture(kind:'fabric'|'wood'){
 const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d')!;
 const img=ctx.createImageData(128,128);let seed=17;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
 const i=(y*128+x)*4;const v=kind==='fabric'?170+28*Math.sin(x*Math.PI*.5)*Math.cos(y*Math.PI*.5)+rnd()*32:175+22*Math.sin(x*.36+Math.sin(y*.028)*1.7)+rnd()*21;img.data[i]=img.data[i+1]=img.data[i+2]=v;img.data[i+3]=255}
 ctx.putImageData(img,0,0);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(kind==='fabric'?5:2,kind==='fabric'?5:1);return tex;
}
const fabricTex=texture('fabric'),woodTex=texture('wood');
const fabricMat=new THREE.MeshStandardMaterial({color:fabrics[0].color,map:fabricTex,bumpMap:fabricTex,bumpScale:.018,roughness:.91});
const seamMat=new THREE.MeshStandardMaterial({color:fabrics[0].color,roughness:1});
const woodMat=new THREE.MeshStandardMaterial({color:woods[0].color,map:woodTex,roughness:.49,bumpMap:woodTex,bumpScale:.007});
function mesh(geom:THREE.BufferGeometry,mat:THREE.Material,parent:THREE.Object3D,pos:THREE.Vector3Tuple=[0,0,0]){
 const m=new THREE.Mesh(geom,mat);m.position.set(...pos);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function rounded(w:number,h:number,d:number,r:number,mat:THREE.Material,parent:THREE.Object3D,p:THREE.Vector3Tuple,rot=0){const m=mesh(new RoundedBoxGeometry(w,h,d,5,r),mat,parent,p);m.rotation.x=rot;return m;}
function beam(a:THREE.Vector3Tuple,b:THREE.Vector3Tuple,r1:number,r2:number,parent:THREE.Object3D=frame){
 const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),delta=B.clone().sub(A);const mid=A.clone().add(B).multiplyScalar(.5);
 const m=mesh(new THREE.CylinderGeometry(r2,r1,delta.length(),18),woodMat,parent,[mid.x,mid.y,mid.z]);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return m;
}
// Solid wood sled-like frame, gently splayed legs, rounded arms and plush seat.
for(const sign of [-1,1]){
 const x=sign*1.01;
 beam([x*1.13,.06,.94],[x,.88,.74],.055,.105);
 beam([x*1.13,.06,-1.02],[x,.87,-.78],.055,.105);
 rounded(.15,.19,1.83,.048,woodMat,frame,[x,.87,0]);
 beam([x,.84,.70],[x,1.47,.55],.09,.08);
 beam([x,.86,-.80],[x,1.51,-.70],.10,.075);
 rounded(.24,.13,1.58,.06,woodMat,frame,[x,1.52,-.05],-.04);
 beam([x,.88,-.72],[x,2.28,-1.02],.085,.078);
}
rounded(2.02,.16,.16,.05,woodMat,frame,[0,.85,.78]);
rounded(2.02,.16,.16,.05,woodMat,frame,[0,.85,-.79]);
rounded(1.95,.13,.12,.04,woodMat,frame,[0,2.12,-1.03],-.18);
rounded(1.83,.44,1.82,.18,fabricMat,seat,[0,1.11,.02],-.055);
// Rounded piping accent on the cushion perimeter.
function piping(parent:THREE.Object3D,w:number,d:number,y:number,z:number){
 const pts:THREE.Vector3[]=[];const r=.16;for(let k=0;k<4;k++){const a0=k*Math.PI/2;const cx=Math.cos(a0+Math.PI/4)>0?w/2-r:-w/2+r;const cz=Math.sin(a0+Math.PI/4)>0?d/2-r:-d/2+r;for(let j=0;j<=12;j++){const a=a0+j/12*Math.PI/2;pts.push(new THREE.Vector3(cx+Math.cos(a)*r,y,cz+Math.sin(a)*r+z))}}
 const curve=new THREE.CatmullRomCurve3(pts,true);mesh(new THREE.TubeGeometry(curve,60,.014,6,true),seamMat,parent);
}
piping(seat,1.76,1.76,1.23,.02);
back.position.set(0,1.94,-.83);back.rotation.x=-.22;
rounded(1.85,1.12,.44,.18,fabricMat,back,[0,0,0]);
// Back cushion seam at the front of the upholstery.
const backSeam=new THREE.Group();backSeam.rotation.x=Math.PI/2;backSeam.position.z=.17;back.add(backSeam);piping(backSeam,1.77,1.04,0,0);
const shadow=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.ShadowMaterial({opacity:.25}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.015;shadow.receiveShadow=true;scene.add(shadow);
const ctx=document.createElement('canvas');ctx.width=ctx.height=128;const sx=ctx.getContext('2d')!;const grad=sx.createRadialGradient(64,64,8,64,64,64);grad.addColorStop(0,'rgba(42,30,20,.30)');grad.addColorStop(1,'rgba(42,30,20,0)');sx.fillStyle=grad;sx.fillRect(0,0,128,128);const contact=new THREE.Mesh(new THREE.PlaneGeometry(4.1,3.6),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(ctx),transparent:true,depthWrite:false}));contact.rotation.x=-Math.PI/2;contact.position.y=.022;scene.add(contact);
document.querySelectorAll<HTMLButtonElement>('.reset').forEach(b=>b.addEventListener('click',()=>views[Number(b.dataset.reset)].controls.reset()));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const start=performance.now();let last=start,explode=0;
const colorA=new THREE.Color(fabrics[0].color),colorB=new THREE.Color(woods[0].color),temp=new THREE.Color();
const craft=document.querySelector<HTMLElement>('#craft')!;
function resize(){renderer.setSize(innerWidth,innerHeight,false)}resize();addEventListener('resize',resize);
renderer.setAnimationLoop(()=>{
 const now=performance.now(),dt=Math.min((now-last)/1000,.05);last=now;
 const enter=1-Math.pow(1-Math.min((now-start)/1000,1),3);
 const reach=(innerHeight-craft.getBoundingClientRect().top)/innerHeight;
 const target=reduced?0:THREE.MathUtils.smoothstep(reach,.12,.82);explode=THREE.MathUtils.lerp(explode,target,1-Math.exp(-dt*7));
 colorA.lerp(temp.set(fabrics[fabricIndex].color),1-Math.exp(-dt*6));colorB.lerp(temp.set(woods[woodIndex].color),1-Math.exp(-dt*6));
 renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight);renderer.clear();renderer.setScissorTest(true);
 views.forEach(({slot,camera,controls},i)=>{
 const r=slot.getBoundingClientRect();if(r.bottom<=0||r.top>=innerHeight||r.width<=0||r.height<=0)return;
 const t=i===1?explode:0;
 seat.position.set(0,t*.67,t*.20);back.position.set(0,1.94+t*.75,-.83-t*.28);back.rotation.x=-.22-t*.07;
 chair.rotation.y=i===0?(reduced?0:-.55*(1-enter)):i===1?t*.28:0;chair.position.y=i===0&&!reduced?.15*(1-enter):0;
 fabricMat.color.copy(i===2?colorA:temp.set(fabrics[0].color));seamMat.color.copy(fabricMat.color).multiplyScalar(.82);woodMat.color.copy(i===2?colorB:temp.set(woods[0].color));
 camera.aspect=r.width/r.height;camera.fov=r.width/r.height<.85?47:34;camera.updateProjectionMatrix();controls.update();
 const x=r.left,y=innerHeight-r.bottom,sx=Math.max(0,x),sy=Math.max(0,y),sw=Math.min(innerWidth,r.right)-sx,sh=Math.min(innerHeight,innerHeight-r.top)-sy;
 if(sw<=0||sh<=0)return;renderer.setViewport(x,y,r.width,r.height);renderer.setScissor(sx,sy,sw,sh);renderer.clearDepth();renderer.render(scene,camera);
 });
 renderer.setScissorTest(false);
});
