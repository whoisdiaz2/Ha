import * as THREE from 'three';
export const SPECS=[
{id:'huracan',name:'Lamborghini Huracán',vmax:325,acc:9,brk:8,stab:7,hnd:8,w:1422,L:4.52,W:1.93,H:1.17,t:'wedge',c:0x76b900},
{id:'aventador',name:'Lamborghini Aventador',vmax:350,acc:9,brk:8,stab:6,hnd:7,w:1575,L:4.84,W:2.03,H:1.14,t:'wedge',c:0xff8c00},
{id:'f488',name:'Ferrari 488 GTB',vmax:330,acc:9,brk:8,stab:8,hnd:9,w:1475,L:4.57,W:1.95,H:1.21,t:'wedge',c:0xd40000},
{id:'sf90',name:'Ferrari SF90',vmax:340,acc:10,brk:9,stab:9,hnd:9,w:1570,L:4.71,W:1.97,H:1.19,t:'wedge',c:0xb80010},
{id:'chiron',name:'Bugatti Chiron',vmax:420,acc:8,brk:8,stab:8,hnd:6,w:1995,L:4.54,W:2.04,H:1.21,t:'hyper',c:0x1a3a8a},
{id:'720s',name:'McLaren 720S',vmax:341,acc:9,brk:9,stab:8,hnd:9,w:1283,L:4.54,W:1.93,H:1.2,t:'wedge',c:0xff6a00},
{id:'911',name:'Porsche 911 Turbo S',vmax:330,acc:9,brk:8,stab:10,hnd:8,w:1640,L:4.54,W:1.9,H:1.3,t:'coupe',c:0xdddddd},
{id:'gtr',name:'Nissan GT-R R35',vmax:315,acc:9,brk:8,stab:9,hnd:7,w:1740,L:4.71,W:1.89,H:1.37,t:'coupe',c:0x888c94},
{id:'m4',name:'BMW M4 Competition',vmax:290,acc:7,brk:7,stab:7,hnd:7,w:1725,L:4.79,W:1.89,H:1.39,t:'coupe',c:0x1f5fbf},
{id:'amggt',name:'Mercedes-AMG GT',vmax:318,acc:8,brk:8,stab:8,hnd:8,w:1645,L:4.55,W:1.94,H:1.29,t:'coupe',c:0x2a2a2e}];
export const COLORS=[0x111111,0xf4f4f4,0xd40000,0x1f5fbf,0x7a2bd1,0xffd400,0xff7a00,0x76b900,0x888c94,0x00b8b0];
export const WHEELS=[{c:0xcfcfd4,n:5},{c:0x15151a,n:6},{c:0xd4af37,n:8},{c:0xe01b1b,n:5}];
const PR={wedge:[[0,.2],[0,.5],[.3,.58],[.72,.48],[1,.3],[1,.2]],coupe:[[0,.22],[0,.55],[.12,.6],[.7,.62],[.96,.5],[1,.3],[1,.2]],hyper:[[0,.22],[0,.62],[.2,.66],[.68,.56],[1,.34],[1,.2]]};
const CB={wedge:[[.3,.58],[.45,1],[.62,1],[.76,.52]],coupe:[[.2,.6],[.36,1],[.62,1],[.8,.6]],hyper:[[.22,.64],[.4,1],[.62,1],[.74,.56]]};
const M=(c,r=.6,m=.2,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
function ext(pts,L,H,d,b){const s=new THREE.Shape();pts.forEach((p,i)=>{const x=(p[0]-.5)*L,y=p[1]*H;i?s.lineTo(x,y):s.moveTo(x,y)});
const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:3});g.translate(0,0,-d/2);return g}
const bx=(p,w,h,d,mat,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);p.add(m);return m};
const cy=(p,r,l,mat,x,y,z,rz)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,l,16),mat);m.position.set(x,y,z);m.rotation.x=rz?0:Math.PI/2;if(rz)m.rotation.z=Math.PI/2;p.add(m);return m};
const tire=M(0x101010,.9,0),dark=M(0x0a0a0c,.4,.5),glass=M(0x0b1a26,.05,.9,{transparent:true,opacity:.7});
function mkWheel(r,w,st){const g=new THREE.Group(),W=WHEELS[st];
g.add(new THREE.Mesh(new THREE.CylinderGeometry(r,r,w,24),tire));
g.add(new THREE.Mesh(new THREE.CylinderGeometry(r*.72,r*.72,w+.02,20),M(W.c,.25,.9)));
for(let i=0;i<W.n;i++){const s=new THREE.Mesh(new THREE.BoxGeometry(r*1.3,w+.04,.04),dark);s.rotation.y=i*Math.PI/W.n;g.add(s)}
g.add(new THREE.Mesh(new THREE.CylinderGeometry(r*.57,r*.57,w+.05,16),dark));return g}
export function buildCar(spec,color,wheel=0){
const {L,W,H,t}=spec,root=new THREE.Group(),car=new THREE.Group();root.add(car);car.rotation.y=Math.PI/2;
const paint=new THREE.MeshPhysicalMaterial({color,metalness:.6,roughness:.22,clearcoat:1,clearcoatRoughness:.05});
const body=new THREE.Mesh(ext(PR[t],L,H,W*.94,.07),paint);body.castShadow=true;car.add(body);
const cab=new THREE.Mesh(ext(CB[t],L,H,W*.78,.05),glass);cab.castShadow=true;car.add(cab);
const roof=new THREE.Mesh(ext([[CB[t][1][0]+.01,.99],[CB[t][2][0]-.01,.99],[CB[t][2][0]-.01,1.01],[CB[t][1][0]+.01,1.01]],L,H,W*.7,.03),paint);car.add(roof);
const lit=M(0xffffff,.2,0,{emissive:0xfff2cc,emissiveIntensity:2}),red=M(0x550000,.3,0,{emissive:0xff1010,emissiveIntensity:1.6});
for(const s of[-1,1]){bx(car,.1,.07,.3,lit,L/2-.02,.36*H+.05,s*W*.32);bx(car,.06,.07,.32,red,-L/2+.02,.52*H,s*W*.3);cy(car,.05,.2,M(0x888888,.3,1),-L/2+.04,.28*H,s*W*.18,0).rotation.z=Math.PI/2;
bx(car,.5,.2,.28,dark,L*.05,.52*H,s*W*.2);}
bx(car,.06,.06,W*.6,red,-L/2+.02,.5*H,0);
if(t!=='coupe')bx(car,.45,.05,W*.92,paint,-L/2+.15,H*.82,0);
for(const s of[-.12,.12])bx(car,.5,.35,.45,M(0x1a1a1a,.8,0),(CB[t][1][0]-.5)*L+.55+s*0,H*.48,s>0?W*.17:-W*.17);
bx(car,.5,.12,W*.55,M(0x222222,.8,0),(CB[t][2][0]-.5)*L+.4,H*.55,0);
bx(car,.05,.35,W*.9,dark,L/2-.08,.27*H,0);
const holders=[],R=Math.min(.36,H*.29);
for(const sx of[-1,1])for(const sz of[-1,1]){const h=new THREE.Group();h.position.set(sx*L*.32,R,sz*(W/2-.14));h.rotation.x=Math.PI/2;car.add(h);holders.push(h)}
const set=i=>holders.forEach(h=>{h.clear();const sp=new THREE.Group();sp.add(mkWheel(R,.3,i));h.add(sp)});set(wheel);
return{g:root,setColor:c=>paint.color.setHex(c),setWheel:set,spin:d=>holders.forEach(h=>h.children[0]&&(h.children[0].rotation.y-=d/R)),L,W}}
const NC=[0xc0c0c0,0x2b4a8c,0x9a2a2a,0xe8e8e8,0x2a6a3a,0x6a6a6a,0xd8b03a,0x333333],cache={};
export function buildNPC(type,ci){const k=type+ci;if(!cache[k])cache[k]=mkNPC(type,NC[ci%NC.length]);const g=cache[k].g.clone();g.userData={L:cache[k].L,W:cache[k].W};return g}
function wheels(g,xs,zs,r){const m=new THREE.CylinderGeometry(r,r,.4,14);for(const x of xs)for(const z of zs){const w=new THREE.Mesh(m,tire);w.rotation.z=Math.PI/2;w.position.set(x,r,z);g.add(w)}}
function mkNPC(type,col){const g=new THREE.Group(),p=M(col,.4,.4),L=type==='car'?4.5:type==='pickup'?5.4:type==='bus'?11.5:type==='truck'?14:15;
if(type==='car'){const c=buildCar({L:4.5,W:1.8,H:1.45,t:'coupe'},col);c.g.userData={};return{g:c.g,L:4.5,W:1.8}}
if(type==='pickup'){bx(g,2,.9,5.4,p,0,.9,0);bx(g,1.9,.8,2,p,0,1.7,-.7);bx(g,1.92,.5,1.9,glass,0,1.75,-.75);bx(g,2,.5,2.4,M(0x222222,.8,0),0,1.25,1.5);wheels(g,[-.95,.95],[-1.7,1.7],.4);return{g,L,W:2}}
if(type==='bus'){bx(g,2.5,3,11.5,p,0,2,0);bx(g,2.52,.9,10.5,glass,0,2.6,0);bx(g,2.52,1,.1,glass,0,2.3,-5.76);bx(g,2.1,.1,9,M(0xeeeeee),0,3.55,0);wheels(g,[-1.15,1.15],[-3.8,3.5],.55);return{g,L,W:2.5}}
bx(g,2.4,.5,L,M(0x222222,.8,0),0,.8,0);bx(g,2.5,2.4,2.4,p,0,2.1,-L/2+1.4);bx(g,2.52,.9,1.6,glass,0,2.6,-L/2+1.5);bx(g,2.3,.3,.1,lit2,0,1.4,-L/2+.1);
if(type==='truck'){const t=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,9.5,18),M(0xcfd4da,.3,.8));t.rotation.x=Math.PI/2;t.position.set(0,2.3,2.4);g.add(t)}
else{bx(g,2.5,2.9,10.5,M([0x2a6aa0,0xb03a2a,0xe0e0e0,0x2a8a4a][Math.floor(col%4)],.6,.2),0,2.4,2)}
wheels(g,[-1.1,1.1],[-L/2+2,L/2-4.5,L/2-3.3,L/2-2.1],.5);return{g,L,W:2.5}}
const lit2=M(0xffffff,.2,0,{emissive:0xffeecc,emissiveIntensity:1.5});
