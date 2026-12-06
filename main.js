import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {SPECS,COLORS,WHEELS,buildCar} from './js/cars.js';
import {World,Traffic,LANES} from './js/world.js';
import {Net} from './js/net.js';
import {Sfx} from './js/audio.js';
const $=id=>document.getElementById(id),sv=JSON.parse(localStorage.getItem('dh')||'{}');
const S={nick:sv.nick||'',car:sv.car|0,color:sv.color??SPECS[sv.car|0].c,wheel:sv.wheel|0,q:sv.q||'med',srv:sv.srv||''};
const store=()=>localStorage.setItem('dh',JSON.stringify(S));
const Q={low:{pr:1,tr:10,pp:.4,fog:380},med:{pr:1.5,tr:16,pp:.7,fog:600},high:{pr:2,tr:24,pp:1,fog:900}};
const R=new THREE.WebGLRenderer({canvas:$('c'),antialias:true});R.shadowMap.enabled=true;R.toneMapping=THREE.ACESFilmicToneMapping;
const env=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;
const sfx=new Sfx(),touch=matchMedia('(pointer:coarse)').matches;if(touch)document.body.classList.add('touch');
// ---- cena do jogo
const scene=new THREE.Scene();scene.fog=new THREE.Fog(0xcfe3f5,50,600);scene.environment=env;scene.environmentIntensity=.5;
const hemi=new THREE.HemisphereLight(0xbfd8ff,0xc8a064,.9),sun=new THREE.DirectionalLight(0xfff0d0,2.4);scene.add(hemi,sun,sun.target);
sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-30,right:30,top:45,bottom:-45,far:300});
const disc=new THREE.Mesh(new THREE.SphereGeometry(20,12,8),new THREE.MeshBasicMaterial({color:0xfff2c0,fog:false}));scene.add(disc);
const cam=new THREE.PerspectiveCamera(60,1,.5,2500),world=new World(scene),traffic=new Traffic(scene);
const sand=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(900).map(()=>Math.random()*60-30),3)),new THREE.PointsMaterial({color:0xe8cf9a,size:.12,transparent:true,opacity:.6}));sand.frustumCulled=false;scene.add(sand);
// ---- garagem
const gs=new THREE.Scene();gs.background=new THREE.Color(0x0b0d12);gs.fog=new THREE.Fog(0x0b0d12,12,30);gs.environment=env;gs.environmentIntensity=.9;
const floor=new THREE.Mesh(new THREE.CircleGeometry(7,48).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x15171d,metalness:.9,roughness:.22}));floor.receiveShadow=true;gs.add(floor);
const ring=new THREE.Mesh(new THREE.TorusGeometry(3.2,.03,8,64).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:0xff9a2e}));ring.position.y=.02;gs.add(ring);
const gl=new THREE.DirectionalLight(0xffffff,2.5);gl.position.set(4,7,5);gl.castShadow=true;gs.add(gl,new THREE.DirectionalLight(0x88aaff,1.2).translateX(-6).translateY(3));
const gcam=new THREE.PerspectiveCamera(40,1,.1,100);let gcar,gAng=.7,gDist=7,gSel=S.car;
function showGarageCar(){gcar&&gs.remove(gcar.g);gcar=buildCar(SPECS[gSel],gSel===S.car?S.color:SPECS[gSel].c,gSel===S.car?S.wheel:0);gcar.g.traverse(o=>o.isMesh&&(o.castShadow=true));gs.add(gcar.g);gcar.col=gSel===S.car?S.color:SPECS[gSel].c;gcar.wh=gSel===S.car?S.wheel:0;
const s=SPECS[gSel];$('gn').textContent=s.name;const b=(n,v)=>`<div style="font-size:12px;margin-top:6px">${n}</div><div class="bar"><i style="width:${v}%"></i></div>`;
$('gs').innerHTML=b('Velocidade máx. '+s.vmax+' km/h',s.vmax/4.2)+b('Aceleração',s.acc*10)+b('Frenagem',s.brk*10)+b('Estabilidade',s.stab*10)+b('Controle em curvas',s.hnd*10)+b('Peso '+s.w+' kg',s.w/20);
[...$('gl').children].forEach((e,i)=>e.classList.toggle('s',i===gSel))}
SPECS.forEach((s,i)=>{const b=document.createElement('button');b.textContent=s.name;b.onclick=()=>{gSel=i;showGarageCar();sfx.blip()};$('gl').append(b)});
COLORS.forEach(c=>{const b=document.createElement('b');b.style.background='#'+c.toString(16).padStart(6,'0');b.onclick=()=>{gcar.setColor(c);gcar.col=c;sfx.blip(520)};$('gc').append(b)});
WHEELS.forEach((w,i)=>{const b=document.createElement('b');b.style.background='#'+w.c.toString(16).padStart(6,'0');b.onclick=()=>{gcar.setWheel(i);gcar.wh=i;sfx.blip(520)};$('gw').append(b)});
$('gsel').onclick=()=>{S.car=gSel;S.color=gcar.col;S.wheel=gcar.wh;store();sfx.blip(880);ui('menu')};
const ptr=new Map();let pd=0;const cv=$('c');
cv.addEventListener('pointerdown',e=>ptr.set(e.pointerId,e));cv.addEventListener('pointerup',e=>ptr.delete(e.pointerId));cv.addEventListener('pointercancel',e=>ptr.delete(e.pointerId));
cv.addEventListener('pointermove',e=>{if(mode!=='garage'||!ptr.has(e.pointerId))return;const o=ptr.get(e.pointerId);
if(ptr.size===1)gAng-=(e.clientX-o.clientX)*.008;ptr.set(e.pointerId,e);if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(pd)gDist=Math.min(12,Math.max(3.5,gDist-(d-pd)*.02));pd=d}else pd=0});
cv.addEventListener('wheel',e=>{if(mode==='garage')gDist=Math.min(12,Math.max(3.5,gDist+e.deltaY*.005))});
// ---- multiplayer
const rem=new Map();let myId=0,netState='offline';
function label(n){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.font='bold 30px sans-serif';x.textAlign='center';x.fillStyle='#0008';x.fillRect(0,8,256,48);x.fillStyle='#fff';x.fillText(n,128,44);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false}));s.scale.set(6,1.5,1);s.position.y=2.6;return s}
const net=new Net({status:s=>{netState=s},msg:m=>{
if(m.t==='welcome')myId=m.id;
else if(m.t==='players'){const ids=new Set(m.list.map(p=>p.id));for(const[id,r]of rem)if(!ids.has(id)){scene.remove(r.c.g);rem.delete(id)}
for(const p of m.list){if(p.id===myId)continue;let r=rem.get(p.id);if(!r||r.car!==p.car){r&&scene.remove(r.c.g);const c=buildCar(SPECS[p.car]||SPECS[0],p.color,p.wheel);c.g.add(label(p.nick));scene.add(c.g);r={c,car:p.car,x:0,z:0,v:0,ry:0,seen:false};rem.set(p.id,r)}r.nick=p.nick}}
else if(m.t==='pos')for(const[id,x,z,v,ry]of m.p){const r=rem.get(id);if(!r)continue;if(!r.seen){r.c.g.position.set(x,0,z);r.seen=true}Object.assign(r,{x,z,v,ry})}}});
// ---- estado
let mode='menu',t=0,pz=0,shake=0,sendT=0,day=0;const P={x:0,z:0,v:0,sx:0,cool:0,car:null},K=new Set(),T={};
function ui(m){mode=m;for(const id of['menu','settings','garage','hud','load'])$(id).classList.toggle('on',id===m||(m==='play'&&id==='hud'));$('spd').style.display=m==='play'?'block':'none';
if(m==='garage'){gSel=S.car;showGarageCar()}if(m==='menu')$('cur').textContent='Carro: '+SPECS[S.car].name;
if(m!=='play'){net.close();for(const r of rem.values())scene.remove(r.c.g);rem.clear();if(P.car){scene.remove(P.car.g);P.car=null}traffic.clear();P.z=pz=0}}
$('nick').value=S.nick;$('q').value=S.q;$('srv').value=S.srv;
$('play').onclick=()=>{sfx.init();S.nick=$('nick').value.trim()||'Piloto'+(Math.random()*900+100|0);store();
const spec=SPECS[S.car];P.car=buildCar(spec,S.color,S.wheel);P.car.g.traverse(o=>o.isMesh&&(o.castShadow=true));scene.add(P.car.g);
Object.assign(P,{x:LANES[Math.random()*4|0],z:0,v:0,sx:0,cool:0});world.reset();ui('play');
const url=S.srv||(location.protocol.startsWith('http')?location.origin:'http://localhost:8080');
net.connect(url,{nick:S.nick,car:S.car,color:S.color,wheel:S.wheel})};
$('gbtn').onclick=()=>{sfx.init();ui('garage')};$('gback').onclick=()=>ui('menu');$('sbtn').onclick=()=>ui('settings');$('qx').onclick=()=>ui('menu');
$('sok').onclick=()=>{S.q=$('q').value;S.srv=$('srv').value.trim();S.snd=$('mus').checked;store();applyQ();ui('menu')};
addEventListener('keydown',e=>{K.add(e.code);if(e.code==='Escape'&&mode==='play')ui('menu')});addEventListener('keyup',e=>K.delete(e.code));
for(const[id,k]of[['bl','l'],['br','r'],['bb','b'],['bg','g']]){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();T[k]=1;b.setPointerCapture(e.pointerId)});for(const ev of['pointerup','pointercancel'])b.addEventListener(ev,()=>T[k]=0)}
function applyQ(){const q=Q[S.q];R.setPixelRatio(Math.min(devicePixelRatio,q.pr));sun.castShadow=S.q!=='low';scene.fog.far=q.fog;world.setDetail(q.pp);traffic.max=q.tr;sand.visible=S.q!=='low';resize()}
function resize(){R.setSize(innerWidth,innerHeight,false);for(const c of[cam,gcam]){c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix()}}addEventListener('resize',resize);
function skyUpd(px,pz){const a=Math.sin(day)*.5+.5,c=new THREE.Color(0x9fd2ff).lerp(new THREE.Color(0xff9355),a*a);scene.background=c;scene.fog.color.copy(c);
const el=1.1-a*.8,d=new THREE.Vector3(-.4,Math.sin(el),-.9).normalize();sun.position.set(px,0,pz).addScaledVector(d,120);sun.target.position.set(px,0,pz);disc.position.set(px,0,pz).addScaledVector(d,1500);sun.intensity=2.6-a*1.3;hemi.intensity=.9-a*.35}
function drive(dt){const s=SPECS[S.car],vm=s.vmax/3.6,f=P.v/vm,gp=navigator.getGamepads?.()[0],ga=gp?gp.axes[0]:0;
const gas=K.has('KeyW')||K.has('ArrowUp')||T.g||(gp&&gp.buttons[7]?.pressed),br=K.has('KeyS')||K.has('ArrowDown')||T.b||(gp&&gp.buttons[6]?.pressed);
const st=Math.abs(ga)>.15?ga:(K.has('KeyD')||K.has('ArrowRight')||T.r?1:0)-(K.has('KeyA')||K.has('ArrowLeft')||T.l?1:0);
if(gas)P.v+=(3+s.acc*.9)*Math.sqrt(1700/s.w)*Math.pow(Math.max(0,1-f),.6)*dt*(P.v<5?1.6:1);
if(br)P.v-=(14+s.brk*3)*dt;P.v-=P.v*.012*dt+(gas?0:1.5*dt);P.v=Math.max(0,P.v);
P.sx+=(st*(4+s.hnd*.9)*(1-.45*f)-P.sx)*Math.min(1,dt*6);const wob=Math.sin(t*5.5)*(10-s.stab)*.05*f*(st?0:1);
P.x+=(P.sx+wob)*dt*Math.min(1,P.v/6);if(Math.abs(P.x)>7.6){P.v-=P.v*.7*dt}P.x=Math.max(-14,Math.min(14,P.x));P.z-=P.v*dt;pz=P.z;P.cool-=dt;
const n=traffic.hit(P.x,P.z,s.L,s.W);if(n&&P.cool<=0){P.cool=1;P.v*=.45;P.x+=(P.x>n.g.position.x?1:-1)*1.3;n.v=Math.max(n.v*1.1,P.v);shake=.5;sfx.crash()}
for(const n of traffic.list){const dz=Math.abs(n.g.position.z-P.z),dx=Math.abs(n.g.position.x-P.x);if(dz<3&&dx<7&&dx>2.5&&P.v>30&&!n.ps){n.ps=1;sfx.pass()}}
const c=P.car;c.g.position.set(P.x,0,P.z);c.g.rotation.y=-P.sx*.03;c.spin(P.v*dt);
const tz=P.z+8.5+f*2.5,tx=P.x*.85;cam.position.lerp(new THREE.Vector3(tx,3.1,tz),Math.min(1,dt*8));cam.position.x+=(Math.random()-.5)*shake*.4;cam.position.y+=(Math.random()-.5)*shake*.4;shake=Math.max(0,shake-dt);
cam.lookAt(P.x,1.1,P.z-14);cam.fov+=(58+f*28-cam.fov)*Math.min(1,dt*3);cam.updateProjectionMatrix();
$('spd').firstChild.textContent=Math.round(P.v*3.6)+' ';
$('net').textContent=({online:'🟢 Online · '+(rem.size+1)+' jogador(es)',connecting:'🟡 Conectando…',offline:'🔴 Reconectando…'})[netState];
if((sendT+=dt)>.066){sendT=0;net.send({t:'s',x:P.x,z:P.z,v:P.v,ry:c.g.rotation.y})}sfx.update(P.v,vm,true)}
const clk=new THREE.Clock();let menuCam=0;
function loop(){requestAnimationFrame(loop);const dt=Math.min(.05,clk.getDelta());t+=dt;day+=dt/90;
if(mode==='garage'){gcam.position.set(Math.sin(gAng)*gDist,1.6+gDist*.12,Math.cos(gAng)*gDist);gcam.lookAt(0,.5,0);ring.rotation.z+=dt*.3;if(!ptr.size)gAng+=dt*.15;R.render(gs,gcam);return}
if(mode==='play')drive(dt);else{pz-=30*dt;cam.position.set(Math.sin(t*.2)*10,3+Math.sin(t*.3)*1.2,pz+14);cam.lookAt(0,1,pz-30);sfx.update(0,1,false)}
for(const r of rem.values()){const g=r.c.g;g.position.x+=(r.x-g.position.x)*Math.min(1,dt*10);g.position.z+=(r.z-g.position.z)*Math.min(1,dt*10);g.rotation.y=r.ry;r.c.spin(r.v*dt)}
world.update(pz);traffic.update(dt,pz);skyUpd(cam.position.x,pz);
const sp=sand.geometry.attributes.position;for(let i=0;i<sp.count;i++){let x=sp.getX(i)-18*dt,z=sp.getZ(i);if(x<-30)x+=60;sp.setX(i,x)}sp.needsUpdate=true;sand.position.set(cam.position.x,cam.position.y-1,cam.position.z-12);
R.render(scene,cam)}
applyQ();ui('menu');loop();
