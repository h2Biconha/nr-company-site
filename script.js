import './styles.css';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = matchMedia('(max-width: 800px)').matches;
document.querySelector('#year').textContent = new Date().getFullYear();
const header = document.querySelector('[data-header]');
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.site-nav');
const toggleLabel = toggle.querySelector('.sr-only');
const setMenu = open => { toggle.setAttribute('aria-expanded', String(open)); toggleLabel.textContent = open ? 'Fechar menu' : 'Abrir menu'; nav.classList.toggle('open', open); };
toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
addEventListener('scroll', () => header.classList.toggle('scrolled', scrollY > 30), { passive:true });

function hasWebGL(){try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'))}catch{return false}}
if(!hasWebGL()) document.documentElement.classList.add('no-webgl');
else{
  const state={progress:0,mx:0,my:0};
  const hero=makeScene(document.querySelector('#clarity-canvas'),true);
  const story=hero;
  const targets=[
    {p:[-2.9,1.7,0],s:[3.2,1.65,.14],e:[-2.3,1.2,1.3],c:0,type:'dashboard'},
    {p:[1.1,1.9,.15],s:[2.25,1.25,.14],e:[1.8,2.5,-.8],c:1,type:'site'},
    {p:[3.1,.1,-.1],s:[1.45,2.35,.14],e:[4,.1,1],c:0,type:'mobile'},
    {p:[.7,-1.45,.1],s:[2.8,1.25,.14],e:[1.6,-2,-1],c:2,type:'automation'},
    {p:[-2.7,-1.25,-.1],s:[2.2,1.05,.14],e:[-3.2,-1.8,.7],c:1,type:'system'},
    {p:[-.35,.05,.3],s:[1.45,1.45,.16],e:[-.3,.1,2.2],c:2,type:'hub'}
  ];
  buildDevices(hero);
  if(!reduced){
    addEventListener('pointermove',e=>{state.mx=e.clientX/innerWidth-.5;state.my=e.clientY/innerHeight-.5},{passive:true});
  }
  let raf=0,last=performance.now(),frames=0,acc=0,visible=true;
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible&&!raf) raf=requestAnimationFrame(loop)},{threshold:0}); observer.observe(hero.canvas);
  const onVisibility=()=>{if(document.hidden){visible=false;cancelAnimationFrame(raf);raf=0}else{visible=true;if(!raf)raf=requestAnimationFrame(loop)}}; document.addEventListener('visibilitychange',onVisibility);
  function loop(t){raf=0;if(!visible)return;const dt=Math.min(t-last,50);last=t;acc+=dt;frames++;if(acc>1000){hero.setAdaptiveQuality(frames,acc);frames=0;acc=0}const max=Math.max(document.documentElement.scrollHeight-innerHeight,1);state.progress=Math.min(scrollY/max,1);updateStructure(hero,state.progress,state,t,dt);hero.renderer.render(hero.scene,hero.camera);raf=requestAnimationFrame(loop)}
  raf=requestAnimationFrame(loop); addEventListener('resize',()=>resizeScene(hero));
}

function makeScene(canvas,isStory){
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.2:1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x050f2d,.045);const camera=new THREE.PerspectiveCamera(34,1,.1,100);camera.position.set(isStory?0:1.8,isStory?0:.8,isStory?14:15);
  const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;pmrem.dispose();scene.add(new THREE.HemisphereLight(0x9dc7e3,0x050815,.8));
  const key=new THREE.SpotLight(0xeaf6ff,75,35,.45,.65,1.4);key.position.set(7,10,12);scene.add(key);const rim=new THREE.PointLight(0x246b93,42,22,1.8);rim.position.set(-8,-2,5);scene.add(rim);
  const group=new THREE.Group();scene.add(group);const platform=new THREE.Mesh(new THREE.CylinderGeometry(5.2,5.7,.15,64),new THREE.MeshStandardMaterial({color:0x07142f,roughness:.42,metalness:.5}));platform.position.y=-2.45;platform.scale.z=.72;group.add(platform);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(4.9,.012,6,96),new THREE.MeshBasicMaterial({color:0x3b7695,transparent:true,opacity:.55}));ring.rotation.x=Math.PI/2;ring.position.y=-2.34;group.add(ring);
  const particles=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial({color:0x79a8c1,size:.025,transparent:true,opacity:.5}));const points=[];for(let i=0;i<90;i++)points.push((Math.random()-.5)*16,(Math.random()-.5)*11,(Math.random()-.5)*9);particles.geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));scene.add(particles);
  ring.visible=false;particles.visible=false;const out={canvas,renderer,scene,camera,group,parts:[],platform,ring,particles,isStory,_quality:renderer.getPixelRatio()};out.setAdaptiveQuality=(frames,elapsed)=>{const fps=frames*1000/elapsed;const target=fps<48?Math.max(.85,out._quality-.1):fps>57?Math.min(mobile?1.2:1.5,out._quality+.05):out._quality;if(Math.abs(target-out._quality)>.02){out._quality=target;renderer.setPixelRatio(target);resizeScene(out)}};resizeScene(out);return out;
}
function screenTexture(title,accent=0x1f6687){
  const c=document.createElement('canvas');c.width=1600;c.height=1000;const x=c.getContext('2d');x.scale(1.77,1.78);x.fillStyle='#f5f7f8';x.fillRect(0,0,900,560);x.fillStyle='#07152e';x.fillRect(0,0,180,560);x.fillStyle='#ffffff';x.font='700 28px Lato';x.fillText('NR',42,55);x.fillStyle='#8da1b5';x.font='16px Lato';['Visão geral','Projetos','Automações','Relatórios'].forEach((v,i)=>x.fillText(v,30,125+i*55));x.fillStyle='#10213c';x.font='700 27px Lato';x.fillText(title,225,62);x.fillStyle='#64748b';x.font='16px Lato';x.fillText('Demonstração conceitual',225,92);x.fillStyle='#ffffff';x.shadowColor='rgba(5,15,45,.12)';x.shadowBlur=20;for(let i=0;i<3;i++)x.fillRect(225+i*205,130,175,120);x.shadowBlur=0;x.fillStyle='#0f3b57';x.font='700 36px Lato';x.fillText('24',248,190);x.fillText('08',453,190);x.fillText('96%',658,190);x.fillStyle='#7890a5';x.font='14px Lato';x.fillText('Processos',248,220);x.fillText('Projetos',453,220);x.fillText('Disponível',658,220);x.strokeStyle='#2d7899';x.lineWidth=6;x.beginPath();x.moveTo(235,430);[0,1,2,3,4,5].forEach((_,i)=>x.lineTo(235+i*100,400-Math.sin(i*.9)*70-i*7));x.stroke();x.fillStyle='#dce6eb';x.fillRect(610,305,190,145);x.fillStyle='#16445f';x.fillRect(635,350,140,18);x.fillStyle='#0f3b57';x.font='700 14px Lato';x.fillText('Sincronizado',225,520);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;tex.userData={canvas:c,ctx:x,title};return tex;
}
function buildDevices(s){
  const metal=new THREE.MeshPhysicalMaterial({color:0xbfc5ca,metalness:.8,roughness:.25,clearcoat:.35});const dark=new THREE.MeshPhysicalMaterial({color:0x10151b,metalness:.72,roughness:.2,clearcoat:.5});
  s.screenTextures=[];const addScreen=(parent,w,h,texture,z)=>{s.screenTextures.push(texture);const bezel=new THREE.Mesh(new RoundedBoxGeometry(w+.18,h+.18,.13,5,.09),dark);parent.add(bezel);const glass=new THREE.MeshPhysicalMaterial({map:texture,roughness:.12,metalness:.08,clearcoat:1,clearcoatRoughness:.08,emissive:0x07152e,emissiveIntensity:.05});const screen=new THREE.Mesh(new THREE.PlaneGeometry(w,h),glass);screen.position.z=z;parent.add(screen);const cameraDot=new THREE.Mesh(new THREE.SphereGeometry(.025,10,10),new THREE.MeshBasicMaterial({color:0x111827}));cameraDot.position.set(0,h*.46,z+.006);parent.add(cameraDot)};
  const monitor=new THREE.Group();addScreen(monitor,4.2,2.6,screenTexture('Painel operacional'),.075);const neck=new THREE.Mesh(new RoundedBoxGeometry(.32,1.5,.32,4,.08),metal);neck.position.y=-2;monitor.add(neck);const foot=new THREE.Mesh(new RoundedBoxGeometry(2.1,.16,.9,4,.08),metal);foot.position.set(0,-2.75,.05);monitor.add(foot);monitor.position.set(1.8,.8,0);monitor.userData={base:monitor.position.clone(),explode:new THREE.Vector3(2.8,.6,1),phase:.2};s.group.add(monitor);s.parts.push(monitor);
  const laptop=new THREE.Group();const lid=new THREE.Group();addScreen(lid,3.35,2.05,screenTexture('Gestão de projetos'),.075);lid.position.y=.95;lid.rotation.x=-.08;laptop.add(lid);const base=new THREE.Mesh(new RoundedBoxGeometry(3.65,.18,2.25,5,.1),metal);base.position.set(0,-.25,1);base.rotation.x=.08;laptop.add(base);const keyboard=new THREE.Mesh(new THREE.PlaneGeometry(2.7,1.1),new THREE.MeshStandardMaterial({color:0x30363b,roughness:.6}));keyboard.rotation.x=-Math.PI/2+.08;keyboard.position.set(0,-.14,.85);laptop.add(keyboard);laptop.position.set(-2.7,-1.1,.3);laptop.rotation.y=.16;laptop.userData={base:laptop.position.clone(),explode:new THREE.Vector3(-3.3,-1.4,1.2),phase:1.1};s.group.add(laptop);s.parts.push(laptop);
  const phone=new THREE.Group();addScreen(phone,1.05,2.25,screenTexture('Atendimento'),.075);phone.position.set(4.15,-1,.5);phone.rotation.y=-.18;phone.userData={base:phone.position.clone(),explode:new THREE.Vector3(4.5,-.4,1.8),phase:2.1};s.group.add(phone);s.parts.push(phone);
  const tablet=new THREE.Group();addScreen(tablet,2.15,2.8,screenTexture('Indicadores'),.075);tablet.position.set(-2.7,2.2,-.7);tablet.rotation.y=.12;tablet.userData={base:tablet.position.clone(),explode:new THREE.Vector3(-3.4,2.4,.8),phase:2.8};s.group.add(tablet);s.parts.push(tablet);
  s.connections=[];s.markers=[];[[2,1],[1,0],[3,0]].forEach(([a,b],i)=>{const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(new Array(9).fill(0),3));const material=new THREE.LineBasicMaterial({color:0x7da8bd,transparent:true,opacity:.28});const line=new THREE.Line(geo,material);s.group.add(line);s.connections.push({line,a,b});const marker=new THREE.Mesh(new THREE.SphereGeometry(.035,10,10),new THREE.MeshBasicMaterial({color:0xc7e5ef,transparent:true,opacity:.9}));s.group.add(marker);s.markers.push({marker,a,b,offset:i*.31})});
}
function buildStructure(s,targets){
  const mats=[new THREE.MeshPhysicalMaterial({color:0xdfe9ef,roughness:.24,metalness:.68,clearcoat:.25}),new THREE.MeshPhysicalMaterial({color:0x174b68,roughness:.3,metalness:.72,clearcoat:.18}),new THREE.MeshPhysicalMaterial({color:0x7da8bd,roughness:.2,metalness:.76})];
  targets.forEach((t,i)=>{const panel=new THREE.Group();panel.position.set(...t.p);panel.userData={base:new THREE.Vector3(...t.p),explode:new THREE.Vector3(...t.e),phase:i*.47};const geo=new RoundedBoxGeometry(t.s[0],t.s[1],t.s[2],5,.1);panel.add(new THREE.Mesh(geo,mats[t.c]));panel.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo,20),new THREE.LineBasicMaterial({color:0xc6e7f3,transparent:true,opacity:.36})));const ui=new THREE.Group();ui.position.z=.1;const bar=new THREE.Mesh(new THREE.PlaneGeometry(t.s[0]*.72,.045),new THREE.MeshBasicMaterial({color:t.c===0?0x2f6f8e:0x9fc9d8}));bar.position.set(-t.s[0]*.08,t.s[1]*.32,0);ui.add(bar);for(let n=0;n<3;n++){const line=new THREE.Mesh(new THREE.PlaneGeometry(t.s[0]*(.28+n*.1),.025),new THREE.MeshBasicMaterial({color:t.c===0?0x9bb1bd:0x71a6ba,transparent:true,opacity:.78}));line.position.set(-t.s[0]*.18,t.s[1]*(.1-n*.14),0);ui.add(line)}panel.add(ui);s.group.add(panel);s.parts.push(panel)})
  s.links=[];s.flow=[];const pairs=[[0,1],[1,2],[2,3],[3,4],[4,0],[5,0],[5,3]];pairs.forEach(([a,b],i)=>{const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...targets[a].p),new THREE.Vector3(...targets[b].p)]),new THREE.LineBasicMaterial({color:0x73a9be,transparent:true,opacity:.28}));s.group.add(line);s.links.push(line);for(let n=0;n<2;n++){const dot=new THREE.Mesh(new THREE.SphereGeometry(.045,8,8),new THREE.MeshBasicMaterial({color:0xb9e0eb}));s.group.add(dot);s.flow.push({dot,a,b,offset:(n+i*.3)/2})}})
}
function smoothstep(a,b,x){x=THREE.MathUtils.clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)}
function updateStructure(s,p,state,t,dt=16){
  const damping=1-Math.exp(-dt*.045);
  const explode=smoothstep(.12,.53,p),assemble=smoothstep(.6,.94,p),spread=explode*(1-assemble*.88);
  s.parts.forEach(mesh=>{mesh.position.lerpVectors(mesh.userData.base,mesh.userData.explode,spread);mesh.rotation.x=Math.sin(mesh.userData.phase)*.18*spread;mesh.rotation.y=Math.cos(mesh.userData.phase)*.24*spread;mesh.position.z+=Math.sin(t*.00055+mesh.userData.phase)*.025*(reduced?0:1)});
  s.flow?.forEach((flow,i)=>{const a=s.parts[flow.a].position,b=s.parts[flow.b].position;const q=(t*.00008+flow.offset)%1;flow.dot.position.lerpVectors(a,b,q);flow.dot.visible=!reduced&&spread<.9});
  s.connections?.forEach((connection,i)=>{const a=s.parts[connection.a].position,b=s.parts[connection.b].position;const mid=a.clone().lerp(b,.5);mid.z+=.55;connection.line.geometry.setFromPoints([a,mid,b]);connection.line.material.opacity=.12+.22*(1-spread);const q=reduced?.5:(t*.00007+s.markers[i].offset)%1;const first=q<.5?a.clone().lerp(mid,q*2):mid.clone().lerp(b,(q-.5)*2);s.markers[i].marker.position.copy(first);s.markers[i].marker.visible=!reduced});
  const sync=Math.round((72+Math.sin(p*Math.PI)*27));if(s.sync!==sync){s.sync=sync;s.screenTextures?.forEach(tex=>{const x=tex.userData.ctx;x.fillStyle='#f5f7f8';x.fillRect(680,490,180,45);x.fillStyle='#0f3b57';x.font='700 14px Lato';x.fillText(`Sincronizado ${sync}%`,690,520);tex.needsUpdate=true})}
  const mx=reduced?0:state.mx,my=reduced?0:state.my;s.group.rotation.y=THREE.MathUtils.lerp(s.group.rotation.y,-.14+mx*.12+(p-.5)*.28,.045);s.group.rotation.x=THREE.MathUtils.lerp(s.group.rotation.x,-.05+my*.07,.045);const travel=smoothstep(.22,.78,p);s.group.position.x=mobile?0:THREE.MathUtils.lerp(2.4,-2.4,travel);s.group.position.y=THREE.MathUtils.lerp(0,.35,smoothstep(.45,.85,p));s.camera.position.x=THREE.MathUtils.lerp(s.camera.position.x,(p-.5)*1.8,.025);s.camera.position.y=THREE.MathUtils.lerp(s.camera.position.y,.2+Math.sin(p*Math.PI)*.45,.025);s.camera.position.z=14-p*.8;s.camera.lookAt(0,0,0);
}
function resizeScene(s){const r=s.canvas.getBoundingClientRect();if(!r.width||!r.height)return;s.renderer.setSize(r.width,r.height,false);s.camera.aspect=r.width/r.height;s.camera.updateProjectionMatrix()}
