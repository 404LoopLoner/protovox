import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const canvas=document.querySelector('#labModel'),button=document.querySelector('#labPause')
function make(){
 const r=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
 r.setPixelRatio(Math.min(devicePixelRatio,1.6))
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-4.14,4.14,3.6,-3.6,.1,45)
 cam.position.set(0,6,14);cam.lookAt(0,0,0)
 function add(parent,obj,x=0,y=0,z=0){obj.position.set(x,y,z);parent.add(obj);return obj}
 const unit=add(scene,new T.Group())
 const layers=[0,1,2].map(()=>add(unit,new T.Group()))
 scene.add(new T.HemisphereLight(0xe7f6ff,0x456db7,1.6))
 add(scene,new T.DirectionalLight(0xffffff,3),-3,7,5)
 add(scene,new T.DirectionalLight(0x007aff,6),3,1,-4)
 const metal=c=>new T.MeshStandardMaterial({color:c,metalness:.54,roughness:.29})
 const black=metal(0x15202f),grey=metal(0x8194ad),board=metal(0x064b86),gold=metal(0xffb646),ice=new T.MeshBasicMaterial({color:0x4feaff}),blue=metal(0x1255d1)
 function block(g,x,y,z,w,h,d,m){return add(g,new T.Mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(.09,h/3)),m),x,y,z)}
 function disk(g,x,y,z,r,h,m){return add(g,new T.Mesh(new T.CylinderGeometry(r,r,h,48),m),x,y,z)}
 const [bottom,pcb,lid]=layers
 block(bottom,0,0,0,4.1,.36,3.18,black)
 block(bottom,0,.17,0,4.04,.036,3.1,ice)
 block(bottom,0,.23,0,4.04,.09,3.1,grey)
 block(bottom,0,.31,0,3.7,.13,2.88,black)
 block(pcb,0,0,0,3.84,.13,2.95,board)
 block(pcb,0,.2,0,1.26,.24,1.26,black)
 block(pcb,0,.33,0,.85,.035,.85,grey)
 for(let i=0;i<12;i++){
 const q=(i-5.5)*.09
 for(let side of [-1,1]){
 block(pcb,q,.15,side*.71,.04,.08,.22,gold)
 block(pcb,side*.71,.15,q,.22,.08,.04,gold)
 block(pcb,q*1.4,.077,side*1.07,.018,.015,.52,ice)
 block(pcb,side*1.26,.077,q*1.5,.85,.015,.018,gold)
 }
 block(bottom,-.82+i*.15,0,1.593,.075,.12,.02,grey)
 }
 for(let side of [-1,1]){
 for(let n=-2;n<=2;n++)block(pcb,side*1.36,.2,n*.38,.46,.23,.25,black)
 for(let k of [-1,1]){
 for(let g of layers)disk(g,side*1.63,g===lid?.23:.15,k*1.18,.103,.18,g===pcb?gold:grey)
 disk(bottom,side*1.63,.4,k*1.18,.065,.47,grey)
 disk(lid,side*1.63,.33,k*1.18,.046,.025,black)
 }}
 block(lid,0,0,0,4.08,.35,3.14,black)
 block(lid,0,.17,0,3.99,.06,3.05,blue)
 block(lid,0,.21,0,3.84,.05,2.92,black)
 for(let i=0;i<7;i++)block(lid,-1.44,.252,(i-3)*.23,.51,.022,.072,grey)
 for(const [radius,y,h,m] of [[1.06,.27,.12,grey],[.97,.37,.13,black],[.92,.44,.04,ice],[.89,.51,.13,black],[.71,.59,.06,blue],[.65,.63,.04,black]])disk(lid,.19,y,0,radius,h,m)
 const label=document.createElement('canvas');label.width=512;label.height=128
 const ctx=label.getContext('2d');ctx.fillStyle='#ccedff';ctx.textAlign='center';ctx.font='bold 81px sans-serif';ctx.fillText('PROTOVOX',256,94)
 add(lid,new T.Mesh(new T.PlaneGeometry(1.42,.32),new T.MeshBasicMaterial({map:new T.CanvasTexture(label),transparent:true})),0,0,1.58)
 const glass=new T.MeshPhysicalMaterial({color:0x0065ce,metalness:.65,roughness:.12,clearcoat:1})
 const lens=add(lid,new T.Mesh(new T.SphereGeometry(.52,36,24),glass),.19,.65,0);lens.scale.y=.4
 for(let i=0;i<4;i++)block(lid,1.28+i*.12,0,1.58,.056,.095,.03,ice)
 return t=>{
 if(canvas.width!==Math.floor(canvas.clientWidth*r.getPixelRatio())||canvas.height!==Math.floor(canvas.clientHeight*r.getPixelRatio()))r.setSize(canvas.clientWidth,canvas.clientHeight,false)
 unit.rotation.y=.56+t*.19
 const f=.5+.5*Math.cos(t*.95),gap=.88+1.24*f*f*(3-2*f)
 bottom.position.y=-gap-.15;lid.position.y=gap-.15;pcb.position.y=-.15
 r.render(scene,cam)
 }
}
let draw
try{draw=make()}catch{
 const img=document.createElement('img');img.src='assets/studio/bench.webp';img.alt='Electronics prototyping bench';img.style.cssText='width:100%;mask-image:radial-gradient(ellipse,black 38%,transparent 73%)';canvas.replaceWith(img);button.hidden=true;button.style.display='none'
}
if(draw){
 let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,visible=false,time=0,last=0,frame
 function paint(now){frame=0;if(!visible)return
 if(!paused)time+=Math.min(.06,(now-last)/1000)
 last=now;draw(time);if(!paused)frame=requestAnimationFrame(paint)}
 function update(){button.textContent=paused?'Play animation':'Pause animation';if(!frame)frame=requestAnimationFrame(paint)}
 button.onclick=()=>{paused=!paused;update()}
 new ResizeObserver(update).observe(canvas)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(canvas)
}
