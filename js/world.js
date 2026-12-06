import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {buildNPC} from './cars.js';
export const LANES=[-5.4,-1.8,1.8,5.4];
const CL=150,N=7;
const hf=(x,z)=>{const k=Math.min(1,Math.max(0,(Math.abs(x)-11)/25));return k*(Math.sin(x*.045+z*.021)*4+Math.sin(x*.1-z*.05)*1.8+Math.sin(z*.013+x*.02)*3+3)};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const M=(c,r=.9)=>new THREE.MeshStandardMaterial({color:c,roughness:r,flatShading:true});
function roadTex(){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#3a3a3e';x.fillRect(0,0,512,512);
for(let i=0;i<4000;i++){x.fillStyle=`rgba(${Math.random()*60|0},${Math.random()*60|0},${Math.random()*60|0},.25)`;x.fillRect(Math.random()*512,Math.random()*512,2,2)}
x.fillStyle='#e8e8e8';x.fillRect(27,0,5,512);x.fillRect(480,0,5,512);x.fillStyle='#e8c040';x.fillRect(254,0,4,512);
x.fillStyle='#ddd';for(const px of[128,384])for(let i=0;i<10;i++)x.fillRect(px-2,i*51.2,4,25);
const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
const mg=(...a)=>mergeGeometries(a.map(([g,x,y,z,rz])=>{g.translate(x,y,z);if(rz)g.rotateZ(rz);return g}));
export class World{
constructor(scene){this.chunks=[];
const gm=M(0xd9b273,1),road=new THREE.MeshStandardMaterial({map:roadTex(),roughness:.85});
const cactus=mg([new THREE.CylinderGeometry(.3,.35,3.2,7),0,1.6,0],[new THREE.CylinderGeometry(.18,.18,1.2,6),.8,2,0],[new THREE.CylinderGeometry(.18,.18,.8,6),-.7,1.6,0]);
const pole=mg([new THREE.CylinderGeometry(.12,.15,8,6),0,4,0],[new THREE.BoxGeometry(2.2,.15,.15),0,7.8,0],[new THREE.BoxGeometry(.5,.25,.25),-1,7.6,0]);
const sign=mg([new THREE.BoxGeometry(.2,4,.2),-1.6,2,0],[new THREE.BoxGeometry(.2,4,.2),1.6,2,0],[new THREE.BoxGeometry(4.2,1.8,.15),0,4.2,0]);
const rock=new THREE.DodecahedronGeometry(1,0),bush=new THREE.IcosahedronGeometry(.7,0),mount=new THREE.ConeGeometry(1,1,5),fence=mg(...[...Array(8)].map((_,i)=>[new THREE.BoxGeometry(.15,1.2,.15),0,.6,i*4-14]),[new THREE.BoxGeometry(.08,.08,30),0,1,0]);
const D={cactus:[cactus,M(0x4f8a3a)],pole:[pole,M(0x6b5a48)],sign:[sign,M(0x2a7a4a,.5)],rock:[rock,M(0x9a7a5a)],bush:[bush,M(0x8a8a4a)],mount:[mount,M(0x8a6a50)],fence:[fence,M(0x7a6a58)]};
const spec=[['cactus',3],['rock',3],['bush',2],['pole',2],['sign',1],['mount',2],['fence',1]];
for(let i=0;i<N;i++){const g=new THREE.Group(),geo=new THREE.PlaneGeometry(500,CL,20,6);geo.rotateX(-Math.PI/2);
const ground=new THREE.Mesh(geo,gm);ground.receiveShadow=true;ground.position.y=-.05;g.add(ground);
const r=new THREE.Mesh(new THREE.PlaneGeometry(16,CL).rotateX(-Math.PI/2),road);r.position.y=.02;r.receiveShadow=true;g.add(r);
const props=[];for(const[k,n]of spec)for(let j=0;j<n;j++){const m=new THREE.Mesh(D[k][0],D[k][1]);m.userData.k=k;m.castShadow=k!=='mount';m.frustumCulled=true;g.add(m);props.push(m)}
scene.add(g);this.chunks.push({g,geo,props,idx:-99})}
this.place=(c,idx)=>{c.idx=idx;const z0=-(idx+.5)*CL;c.g.position.z=z0;const p=c.geo.attributes.position;
for(let i=0;i<p.count;i++)p.setY(i,hf(p.getX(i),z0+p.getZ(i)));p.needsUpdate=true;c.geo.computeVertexNormals();c.geo.computeBoundingSphere();
const R=rng(idx*7919+13);let pi=0;for(const m of c.props){const k=m.userData.k,s=R()<.5?-1:1,lz=(R()-.5)*CL;let x=s*(14+R()*70);m.rotation.set(0,R()*6,0);m.scale.setScalar(1);
if(k==='pole'){x=s*8.6;m.rotation.y=s>0?Math.PI/2:-Math.PI/2}
if(k==='sign'){x=s*9.5;m.rotation.y=0}if(k==='fence'){x=s*12;m.rotation.y=0}
if(k==='rock')m.scale.set(1+R()*2,.6+R()*1.2,1+R()*2);if(k==='mount'){x=s*(170+R()*120);const h=50+R()*70;m.scale.set(h*1.2,h,h*1.2)}
m.position.set(x,hf(x,z0+lz)+(k==='mount'?m.scale.y/2-8:0),lz)}};
this.setDetail=p=>{this.detail=p;this.chunks.forEach(c=>c.props.forEach((m,i)=>m.visible=m.userData.k==='mount'||i/c.props.length<p))};
this.detail=1;this.reset()}
reset(){this.chunks.forEach((c,i)=>this.place(c,i-1));this.setDetail(this.detail)}
update(pz){const cur=Math.floor(-pz/CL);for(const c of this.chunks)if(c.idx<cur-1){c.idx=Math.max(...this.chunks.map(k=>k.idx))+1;this.place(c,c.idx);this.setDetail(this.detail)}}}
const TYPES=['car','car','car','car','car','pickup','pickup','truck','bus','cargo','cargo'],SP={car:[25,42],pickup:[22,35],truck:[16,24],bus:[20,27],cargo:[15,22]};
export class Traffic{
constructor(scene){this.scene=scene;this.list=[];this.max=16}
clear(){this.list.forEach(n=>this.scene.remove(n.g));this.list=[]}
spawn(pz){for(let t=0;t<12;t++){const lane=Math.random()*4|0,z=pz-250-Math.random()*350;if(this.list.some(n=>n.lane===lane&&Math.abs(n.g.position.z-z)<45))continue;
const type=TYPES[Math.random()*TYPES.length|0],g=buildNPC(type,Math.random()*8|0),[a,b]=SP[type],v=a+Math.random()*(b-a);g.position.set(LANES[lane],0,z);g.traverse(o=>o.isMesh&&(o.castShadow=true));
this.scene.add(g);this.list.push({g,lane,v,base:v,cd:0,L:g.userData.L,W:g.userData.W});return}}
update(dt,pz){while(this.list.length<this.max){const n=this.list.length;this.spawn(pz);if(this.list.length===n)break}
for(const n of this.list){const p=n.g.position;p.z-=n.v*dt;n.cd-=dt;
const ahead=this.list.find(m=>m!==n&&Math.abs(m.g.position.x-p.x)<2&&m.g.position.z<p.z&&p.z-m.g.position.z<n.L+28&&m.v<n.v);
if(ahead){let done=false;if(n.cd<=0)for(const d of[-1,1]){const l=n.lane+d;if(l<0||l>3)continue;if(!this.list.some(m=>m!==n&&Math.abs(m.g.position.x-LANES[l])<2.5&&Math.abs(m.g.position.z-p.z)<(m.L+n.L)/2+14)){n.lane=l;n.cd=4;done=true;break}}
if(!done)n.v+=(ahead.v-n.v)*Math.min(1,dt*2)}else n.v+=(n.base-n.v)*Math.min(1,dt*.5);
const dx=LANES[n.lane]-p.x;p.x+=dx*Math.min(1,dt*2.2);n.g.rotation.y=-dx*.04}
this.list=this.list.filter(n=>{const z=n.g.position.z,ok=z<pz+130&&z>pz-700;if(!ok)this.scene.remove(n.g);return ok})}
hit(x,z,L,W){return this.list.find(n=>Math.abs(n.g.position.z-z)<(n.L+L)/2&&Math.abs(n.g.position.x-x)<(n.W+W)/2)}}
