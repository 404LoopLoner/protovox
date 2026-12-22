import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const stage=document.querySelector('#armStage'),canvas=document.querySelector('#robot'),status=document.querySelector('#armState'),pause=document.querySelector('#armPause')
function init(){
const r=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
r.setPixelRatio(Math.min(devicePixelRatio,1.7))
const scene=new T.Scene(),camera=new T.OrthographicCamera(-3.95,3.95,3.04,-3.04,.1,50)
camera.position.set(0,6,12);camera.lookAt(0,1.15,0)
function put(g,item,x=0,y=0,z=0){item.position.set(x,y,z);g.add(item);return item}
const car=put(scene,new T.Group())
const mat=c=>new T.MeshStandardMaterial({color:c,metalness:.53,roughness:.34})
const steel=mat(0x8194af),blue=mat(0x105bdc),black=mat(0x162039),rubber=mat(0x111722),white=mat(0xc9d9e8),ice=new T.MeshBasicMaterial({color:0x58dfff}),head=ice.clone()
scene.add(new T.HemisphereLight(0xbbe5ff,0x526994,1.6))
put(scene,new T.DirectionalLight(0xffffff,3.4),4,7,5)
put(scene,new T.DirectionalLight(0x227aff,6),-3,3,-4)
const box=(g,x,y,z,w,h,d,m)=>put(g,new T.Mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(.09,w/4,h/4,d/4)),m),x,y,z)
const disk=(g,x,y,z,rad,h,m)=>put(g,new T.Mesh(new T.CylinderGeometry(rad,rad,h,40),m),x,y,z)
for(const radius of [2.85,3.03,3.48])put(scene,new T.Mesh(new T.RingGeometry(radius,radius+.015,100),new T.MeshBasicMaterial({color:0x174774}))).rotation.x=-Math.PI/2
for(let i=0;i<48;i++){let tick=put(scene,new T.Group());tick.rotation.y=i*Math.PI/24;box(tick,0,0,3.21,.018,.012,i%4?.06:.18,i%4?steel:ice)}
box(car,0,.84,0,2.43,.72,4.2,black)
box(car,0,1.21,0,2.53,.12,4.24,blue)
box(car,0,1.38,0,2.52,.25,4.19,steel)
box(car,0,1.55,0,2.25,.14,3.84,black)
box(car,0,1.08,2.115,2.12,.06,.04,ice)
const wheels=[]
for(let s of [-1,1]){
 for(let j of [-1,0,1]){
 const w=put(car,new T.Group(),s*1.49,.645,j*1.42);wheels.push(w)
 function axle(x,rad,h,m){disk(w,x,0,0,rad,h,m).rotation.z=Math.PI/2}
 axle(0,.59,.58,rubber);axle(s*.295,.425,.046,steel);axle(s*.326,.36,.04,black);axle(s*.35,.235,.04,blue);axle(s*.374,.11,.05,steel)
 for(let i=0;i<20;i++){let t=put(w,new T.Group());t.rotation.x=i*Math.PI/10;box(t,0,.59,0,.62,.095,.126,rubber).rotation.y=i%2?.14:-.14}
 for(let i=0;i<6;i++){let bolt=put(w,new T.Group());bolt.rotation.x=i*Math.PI/3;disk(bolt,s*.36,.297,0,.034,.037,white).rotation.z=Math.PI/2}
 }
 box(car,s*.84,.8,2.12,.53,.26,.085,head)
 box(car,s*1.13,1.61,0,.09,.07,3.49,ice)
 disk(car,s*.85,1.97,-1.5,.027,.91,steel);disk(car,s*.85,2.45,-1.5,.047,.1,ice)
}
for(let i=0;i<8;i++)box(car,0,1.67,-1.48+i*.14,1.37,.085,.08,steel)
disk(car,0,1.77,.5,.69,.32,blue);disk(car,0,2.03,.5,.31,.37,steel)
const turret=put(car,new T.Group(),0,2.36,.5)
box(turret,0,0,0,1.85,.69,.89,white)
box(turret,0,0,.44,1.72,.57,.11,black)
for(let s of [-1,1])for(let [z,rad,m] of [[.52,.253,steel],[.57,.206,ice],[.61,.166,black],[.65,.093,blue]])disk(turret,s*.49,0,z,rad,.068,m).rotation.x=Math.PI/2
disk(turret,0,.38,0,.39,.12,black);disk(turret,0,.46,0,.38,.05,ice);disk(turret,0,.545,0,.37,.12,blue)
let rot=-.72,target=rot,tilt=0,light=true,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,visible=false,frame=0,t=0,last=0,start=null,moved=false
function paint(now){
 frame=0;if(!visible)return
 const dt=Math.min(.05,(now-last)/1000);last=now
 if(!paused)t+=dt
 rot+=(target-rot)*(1-Math.exp(-12*dt))
 car.rotation.y=rot+.18*Math.sin(t*.7)
 turret.rotation.y=Math.sin(t*1.34)*.69;turret.rotation.x=tilt
 wheels.forEach(w=>w.rotation.x=t*.88)
 head.color.setHex(light?0xb6faff:0x213148)
 r.render(scene,camera)
 if(!paused||Math.abs(rot-target)>.001)wake()
}
function wake(){if(!frame&&visible)frame=requestAnimationFrame(paint)}
function update(){pause.textContent=paused?'Play':'Pause';status.textContent=light?'LIGHTS ON':'LIGHTS OFF';wake()}
function toggle(){light=!light;update()}
stage.onpointerdown=e=>{start=[e.clientX,e.clientY,target,tilt];moved=false;stage.setPointerCapture(e.pointerId)}
stage.onpointermove=e=>{if(!start)return;const dx=e.clientX-start[0],dy=e.clientY-start[1];if(Math.hypot(dx,dy)>4)moved=true;target=start[2]+dx*6/stage.clientWidth;tilt=Math.max(-.23,Math.min(.25,start[3]+dy*.007));wake()}
stage.onpointerup=()=>{if(start&&!moved)toggle();start=null}
stage.onpointercancel=()=>start=null
stage.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){target+=e.key==='ArrowLeft'?-.26:.26;wake();e.preventDefault()}if(e.key===' '||e.key==='Enter'){e.preventDefault();toggle()}}
pause.onclick=()=>{paused=!paused;update()}
document.querySelector('#armReset').onclick=()=>{target=-.72;tilt=t=0;light=true;update()}
new ResizeObserver(()=>{r.setSize(stage.clientWidth,stage.clientHeight,false);wake()}).observe(stage)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;wake()}).observe(stage)
update()
}
try{init()}catch{stage.innerHTML='<img src="assets/studio/ares.webp" alt="ARES rover concept">';document.querySelector('.arm-controls').remove();status.textContent='CONCEPT'}
