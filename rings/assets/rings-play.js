import {createSpaceSynth} from './space-audio.js'
import {route} from './play.js'
import * as T from 'three'

import {environment} from './environment.js'
import {effects} from './effects.js'
import {createReaderCaptain,createLittleWatchers} from './hero.js'
export function create({onComplete=()=>{}}={}){
let r=new T.WebGLRenderer({antialias:true}),s=new T.Scene(),c=new T.PerspectiveCamera(46,1,.05,170),phone=matchMedia("(pointer:coarse)").matches||innerWidth<760,e=environment(T,phone,route),heroModel=createReaderCaptain(T),actor=heroModel.root,fx=effects(T,e.userData.forms,phone),crowd=new T.Group(),watch=createLittleWatchers(T,crowd,{phone}),groups=[e,actor,fx,crowd]
document.body.append(r.domElement)
s.add(...groups,new T.HemisphereLight(0xffeeff,0x8866cd,1.25))
function light(o,x,y,z){s.add(o);o.position.set(x,y,z)}
light(new T.DirectionalLight(0x8ccfff,2.35),-5,4,-6)
light(new T.DirectionalLight(0xffdbac,1.45),4,7,3)
light(new T.PointLight(0xffac42,24,6),0,4,1)
light(new T.SpotLight(0xffda85,85,14,.29,.84),0,9,1)
let canvas=document.createElement('canvas');canvas.width=256;canvas.height=128
let ctx=canvas.getContext('2d'),grad=ctx.createLinearGradient(0,0,0,128)
;['#241845','#9579cc','#241734','#ffbc63','#fffbea','#526ac4','#090927'].forEach((x,i)=>grad.addColorStop(i/6,x))
ctx.fillStyle=grad;ctx.fillRect(0,0,256,128);ctx.fillStyle='#fff';ctx.fillRect(38,53,21,41)
let tex=new T.CanvasTexture(canvas);tex.mapping=T.EquirectangularReflectionMapping;tex.colorSpace=T.SRGBColorSpace;s.environment=tex;s.environmentIntensity=.55
const {sin,cos,PI,abs}=Math,clamp=T.MathUtils.clamp,smooth=T.MathUtils.smoothstep,V=T.Vector3
const end=850,z0=-61.6,base=d=>9+14*smooth(d,0,130)+1.5*sin(d*.032),bend=d=>6*sin(d*.024)*smooth(d,0,100)
const gold=0xffdf87,cyan=0x78faff,lilac=0xd1a2ff,colors=[0xffedaf,cyan,lilac]
actor.scale.setScalar(3);heroModel.materials.gold.emissive.setHex(0x774004)
const dummy=new T.Object3D(),color=new T.Color(),batches=[]
function batch(geo,n,material=new T.MeshStandardMaterial({flatShading:true})){
 let m=new T.InstancedMesh(geo,material,n);s.add(m);batches.push(m);return m
}
function put(m,x,y,z,w,h,b,col,a=0,l=0,k=0){
 if(m.count>=m.instanceMatrix.count)return
 dummy.position.set(x,y,z);dummy.rotation.set(a,l,k);dummy.scale.set(w,h,b);dummy.updateMatrix()
 m.setMatrixAt(m.count,dummy.matrix);m.setColorAt(m.count++,color.set(col))
}
let levels=[2,1,0].map((n,i)=>batch(new T.IcosahedronGeometry(1,phone?Math.max(0,n-1):n),[450,1000,4000][i]))
let ice=batch(new T.CylinderGeometry(.43,1,2,5),2300,new T.MeshStandardMaterial({flatShading:true,roughness:.24,metalness:.24}))
let rays=batch(new T.OctahedronGeometry(),3000,new T.MeshBasicMaterial())
let hoops=batch(new T.TorusGeometry(1,.019,6,80),18,new T.MeshBasicMaterial())
let shape=new T.Shape()
for(let j=0;j<10;j++){let a=j*PI/5,h=j%2?.44:1;shape[j?'lineTo':'moveTo'](sin(a)*h,cos(a)*h)}
let stars=batch(new T.ExtrudeGeometry(shape,{depth:.12,bevelSegments:1,bevelSize:.045,bevelThickness:.06}),100,new T.MeshBasicMaterial())
let halos=batch(new T.PlaneGeometry(),500,new T.MeshBasicMaterial({map:fx.children[1].material.map,blending:T.AdditiveBlending,transparent:true,opacity:.56,depthWrite:false}))
let beam=new T.Mesh(new T.CylinderGeometry(1.6,2,22,32,1,true),new T.MeshBasicMaterial({color:gold,transparent:true,opacity:.14,blending:T.AdditiveBlending,depthWrite:false}))
s.add(beam);beam.position.set(0,12,z0)
// A curved, translucent ring surface under the separated fragments.
let laneGeo=new T.PlaneGeometry(50,112,1,80).rotateX(-PI/2)
let lane=new T.Mesh(laneGeo,new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
 uniforms:{travel:{value:0}},
 vertexShader:`uniform float travel;varying vec2 uvRing;
 void main(){
 float u=travel+44.-position.z;
 float x=position.x;
 uvRing=vec2(x,u);
 vec3 q=vec3(x+6.*sin(u*.024)*smoothstep(0.,100.,u),
 2.46+14.*smoothstep(0.,130.,u)+1.5*sin(u*.032)+x*.1,-61.6-u);
 gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
 fragmentShader:`varying vec2 uvRing;uniform float travel;
 void main(){
 float x=uvRing.x,u=uvRing.y;
 vec3 col=mix(vec3(1.,.52,.32),vec3(.69,.42,1.),smoothstep(-8.,-4.,x));
 col=mix(col,vec3(.23,.88,1.),smoothstep(3.,7.,x));
 float strand=pow(.5+.5*sin(x*17.+sin(x*3.)*3.),9.);
 float a=(.13+.24*strand+.08*sin(x*4.))*(.65+.35*sin(x*1.7));
 a*=smoothstep(18.,87.,u)*(1.-smoothstep(45.,99.,u-travel))*(1.-smoothstep(17.,25.,abs(x)));
 gl_FragColor=vec4(col,a);}`
}))
lane.frustumCulled=false;s.add(lane)
let seed=61,R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
let field=[],loot=[],hazards=[]
for(let i=0;i<9000;i++){
 let u=R()*930+10,side=R()<.5?-1:1,far=i%4===0,x=side*(far?16+R()*40:7.6+R()*16),y=far?R()*34-19:R()*11-10
 if(i%3===0){x=R()*32-16;y=-7-R()*6}
 let w=(.24+R()**3*2.45)*(far?2:1)
 // Bound the full rock stack, crystal tips and curvature across its depth.
 if(u>=590 && abs(x)<7+1.6*w && y+2.3*w>-5)
   x=side*(7+1.6*w)
 field.push({u,x,y,w,i})
}
for(let j=0;j<23;j++){
 let u=38+j*34,x=3.2*sin(j*2.1),y=1.7*cos(j*1.4)
 for(let i=0;i<6;i++)loot.push({group:j,u:u+i*3.8,x:x+.6*sin(i*.8),y:y+.45*cos(i),col:colors[j%3]})
 hazards.push({u:u+10,x:x>0?-1.45:1.45,y:-y*.56})
 if(j%3===1)hazards.push({u:u+26,x:0,y:0})
}
// Leave the centre open from the last checkpoint, including peak drift.
for(const o of hazards)if(o.u>=600)o.x=(o.x<0?-1:1)*(o.u>=742?10:6)
const drift=(o,time)=>bend(o.u)+o.x+.65*sin(time+o.u)
const local=new V(),rotation=new T.Euler(),captain=.42
function hits(o,time,u,lateral,height){
 if(abs(o.u-u)>2)return false
 const X=bend(u)+lateral-drift(o,time),Y=base(u)+height-base(o.u)-o.y
 // Same five oriented lobes as scenery, padded for the captain's body.
 for(let j=-2;j<=2;j++){
  local.set(X,Y-j*.42,o.u-u).applyEuler(rotation.set(-.14,-time*.28-j,-.18,'ZYX'))
  if((local.x/(1.36-.16*abs(j)+captain))**2+(local.y/(.59+captain))**2+(local.z/(1.14+captain))**2<1)return true
 }
 return false
}
const fr=new T.Frustum(),sphere=new T.Sphere(),matrix=new T.Matrix4()
function scenery(){
 lane.material.uniforms.travel.value=d;batches.forEach(m=>m.count=0)
 fr.setFromProjectionMatrix(matrix.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse))
 for(let {u,x,y,w,i} of field){
 let depth=u-d;if(depth< -17||depth>94)continue
 let X=x+bend(u),Y=y+base(u),Z=z0-u
 sphere.center.set(X,Y,Z);sphere.radius=4*w
 if(!fr.intersectsSphere(sphere))continue
 let dist=c.position.distanceTo(sphere.center),q=dist/(.7+w*.42)
 w*=1-smooth(depth,66,94)
 let a=.32*sin(i),b=.26*cos(i),cold=i%5<2
 for(let j=0;j<3;j++){
 let f=[1-smooth(q,12,19),smooth(q,12,19)-smooth(q,32,44),smooth(q,32,44)][j]
 if(!f)continue
 for(let k=0;k<3;k++){
 let h=w*(1-.16*k)*f
 put(levels[j],X+.11*k*w,Y+k*w*.34,Z,h,h*.45,h*.8,cold?[0x336395,0x63b8d2,0xb5edff][k]:[0x272142,0x564579,i%7?0x8576ac:0xe78963][k],a,i+k*.17,b)}
 }
 if(i%3===0||cold){
 for(let k=-2;k<=2;k++){
 let h=w*(1.07-.26*abs(k))*(k?1-smooth(q,25,46):1)
 if(h<.02)continue
 let col=cold?0x81ecff:i%2?0xca91ff:0xffb071
 put(ice,X+k*w*.24,Y+w*.74+h*.48,Z+.25*w*sin(k),w*.23,h*.68,w*.21,col,a,i,-k*.26)
 put(rays,X+k*w*.24+h*.29*k,Y+w*.74+h*1.16,Z,w*.11,h*.22,w*.12,col,0,0,-k*.26)
 }
 }
 }
 // Fine parallel streams of orbiting dust below the flight path
 for(let j=0;j<24;j++)for(let k=0;k<54;k++){
 let u=Math.floor(d/2)*2+k*2-10
 if(u<22)continue
 let x=(j-12)*1.08+.14*sin(j*51+k*3),w=.012+.026*(1+sin(j*31+Math.floor(u/2)))
 put(rays,bend(u)+x,base(u)-6.5+.1*x+.15*sin(j*6),z0-u,w,w,.45+w*12,colors[Math.floor(j/8)],0,-.144*cos(u*.024))
 }
 for(let o of loot)if(!o.got&&abs(o.u-d-28)<36){
 let X=bend(o.u)+o.x,Y=base(o.u)+o.y,Z=z0-o.u
 put(stars,X,Y,Z,.36,.36,.36,o.col,0,.48*sin(t*3+o.u),.2*sin(t*2))
 put(halos,X,Y,Z,1.85,1.85,1,o.col)
 }
 for(let o of hazards)if(abs(o.u-d-30)<40){
 let X=drift(o,t),Y=base(o.u)+o.y,Z=z0-o.u
 for(let j=-2;j<=2;j++)put(levels[0],X,Y+j*.42,Z,1.36-.16*abs(j),.59,1.14,j%2?0x943852:0x492842,.14,t*.28+j,.18)
 for(let j=0;j<14;j++)put(rays,X+1.34*sin(j*.449),Y+1.35*cos(j*.449),Z,.095,.28,.11,0xff694a,0,0,-j*.449)
 put(hoops,X,Y,Z,1.48,1.48,1.48,0xff8057)
 }
 for(let u of arches)if(abs(u-d)<87){
 let X=bend(u),Y=base(u),Z=z0-u
 for(let h of [5,5.36,5.5])put(hoops,X,Y,Z,h,h,h,h===5?cyan:gold)
 for(let j=0;j<32;j++){let a=j*PI/16
 put(rays,X+5.3*sin(a),Y+5.3*cos(a),Z,.22,j%4?.43:1,.32,j%4?gold:lilac,0,0,-a)
 if(j%4===0)put(halos,X+5.3*sin(a),Y+5.3*cos(a),Z,3,3,1,gold)}
 }
 if(t<5)for(let j=0;j<130;j++)put(rays,1.6*sin(j*45),2+(j*.78+t*4)%15,z0+1.6*cos(j*45),.025,.29,.025,gold)
 if(finish)for(let j=0;j<320;j++){
 let h=(j*.81+finish*4)%12
 put(rays,p.x+(j%2?1:-1)*(2+h*.37+sin(j*23)),p.y+h-1,p.z-3-3*cos(j),.034,.14+.21*abs(sin(j)),.035,colors[j%3],0,0,j%2?-.31:.31)}
 for(let m of batches)if(m.visible=!!m.count){m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;m.computeBoundingSphere()}
}
let ui=document.createElement('div')
ui.innerHTML=`<style>
#flight{position:fixed;inset:0;pointer-events:none;color:#fff1bf;font:600 15px system-ui;text-shadow:0 2px 6px #100b33}
#flight button,#flight aside,#flight section{color:inherit;background:#0e0a2ccc;border:1px solid #b7ccff44;border-radius:24px;padding:10px 16px}
#flight button{pointer-events:auto;cursor:pointer;touch-action:none}
#flight aside{position:absolute;top:14px;left:14px;letter-spacing:2px}
#flight small{position:absolute;bottom:18px;left:50%;transform:translateX(-50%);white-space:nowrap}
#flight section{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:26px;text-align:center;min-width:220px}
#flight section button{background:#ffe697;color:#261944;font-weight:bold}
#flight nav{position:absolute;bottom:6%;left:6%;right:6%;display:flex;align-items:center;gap:8px}
#flight nav button{width:72px;height:72px;border-radius:50%;font-weight:bold;padding:0}
#flight nav button:first-child{width:102px;height:102px;margin-right:auto}
#flight b{display:inline-block;border-radius:50%;background:#d3eaff99;width:38px;height:38px}
#flight button:active{background:#594e90}
</style><aside></aside><button style="position:absolute;right:6px;top:8px;font:10px monospace;padding:7px"></button><small>WASD / arrows · Move　 Space · Flutter　 Shift · Dash　 ★ Restore shields</small><nav><button aria-label="Move"><b></b></button><button>Flutter</button><button>Dash</button></nav><section hidden>Okay, back to work!<p></p><button>Replay</button></section>`
ui.id='flight';document.body.append(ui)
const get=q=>ui.querySelector(q),hud=get('button'),result=get('section'),keys=new Set(),touch=new Map(),stick=[0,0],events=new AbortController()
function listen(el,name,fn){el.addEventListener(name,fn,{signal:events.signal})}
get('nav').style.display=phone?'flex':'none'
hud.hidden=true;hud.onclick=()=>hud.hidden=true
const synth=createSpaceSynth()
let audio
function unlock(){
 if(audio?.state==='running'&&synth.running)return
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
 const Context=window.AudioContext||window.webkitAudioContext
 if(!Context)return
 audio??=new Context()
 audio.resume().catch(()=>{})
 if(!synth.running)synth.start(audio,audio.destination,{loop:true})
}
for(const name of ['keydown','pointerdown','pointerup','touchstart','touchend','click'])listen(window,name,unlock)
listen(window,'keydown',e=>{keys.add(e.code);})
listen(window,'keyup',e=>keys.delete(e.code))
const touchControls=[];function clear(){keys.clear();touch.clear();touchControls.forEach(m=>m.clear());stick.fill(0);get('b').style.transform=''}
listen(window,'blur',clear)
ui.querySelectorAll('nav button').forEach((el,i)=>{
 function move(e){if(i||!touch.has(e.pointerId))return
 let a=el.getBoundingClientRect(),x=e.clientX-a.left-51,y=e.clientY-a.top-51,n=Math.max(32,Math.hypot(x,y))
 stick[0]=x/n;stick[1]=-y/n;get('b').style.transform='translate('+32*x/n+'px,'+32*y/n+'px)'}
 const owned=new Map();touchControls.push(owned)
 function release(pointer){if(!owned.has(pointer))return;owned.delete(pointer);touch.delete(pointer);if(!i){stick.fill(0);get('b').style.transform=''};if(el.hasPointerCapture(pointer))el.releasePointerCapture(pointer)}
 function clearTouches(onlyTouch=false){for(const [pointer,type] of owned)if(!onlyTouch||type==='touch')release(pointer)}
 function end(e){release(e.pointerId)}
 function lost(e){if(e.target!==el&&el.hasPointerCapture(e.pointerId))return;end(e)}
 function recover(e){if(e.pointerType==='touch'&&e.isPrimary)clearTouches(true)}
 function on(target,name,fn,capture=true){target.addEventListener(name,fn,{signal:events.signal,capture})}
 el.onpointerdown=e=>{recover(e);el.setPointerCapture(e.pointerId);touch.set(e.pointerId,i);owned.set(e.pointerId,e.pointerType);move(e)}
 el.onpointermove=move
 el.onpointerup=el.onpointercancel=end
 el.onlostpointercapture=lost
 for(const name of ['pointerup','pointercancel'])on(window,name,end)
 on(window,'lostpointercapture',lost)
 on(window,'pointerdown',recover)
 for(const name of ['touchend','touchcancel'])on(window,name,e=>{if(e.touches.length===0)clearTouches(true)})
 on(window,'blur',()=>clearTouches(),false)
 on(document,'visibilitychange',()=>{if(document.hidden)clearTouches()})
})
let pixel=Math.min(devicePixelRatio,phone?1.25:1.65)
function resize(){c.aspect=innerWidth/innerHeight;c.fov=c.aspect<.8?76:58;c.updateProjectionMatrix();r.setPixelRatio(pixel);r.setSize(innerWidth,innerHeight)}
listen(window,'resize',resize);resize()
let p=new V(),t,d,x,y,vx,vy,shields,grace,count,checkpoint,finish,capture,phase,last,frames=0,stamp=0,fps=0,slow=0
const arches=Array.from({length:5},(_,i)=>778+18*i)
const rewards=new Set(),overlay=new T.Scene(),origin=new V(),screen=new V()
overlay.environment=tex;overlay.environmentIntensity=.55
overlay.add(new T.HemisphereLight(0xffeeff,0x8866cd,2),new T.DirectionalLight(0xffdbac,2))
let cheer=-100,dashTime=0,testing=false
function reward(name){
 if(rewards.has(name))return
 rewards.add(name);cheer=t
}
function persist(){
 if(checkpoint.d)save({...checkpoint,t,count,found:loot.map(o=>!!o.got),rewards:[...rewards]})
}
function cheerPose(){
 const age=t-cheer
 const active=!capture&&age<3
 crowd.visible=!!finish||active
 if(!crowd.visible)return
 if(finish){
  s.add(crowd);crowd.position.copy(p);crowd.quaternion.identity()
  watch.pose(t+(active?.14*sin(age*9):0),false,{viewWidth:-1,jump:active?.32+.38*Math.exp(-age*3):.32},null,origin)
  return
 }
 // Position the rows in camera coordinates, leaving the centre clear.
 overlay.add(crowd)
 screen.copy(p).applyMatrix4(c.matrixWorldInverse)
 crowd.position.copy(p);crowd.quaternion.copy(c.quaternion)
 const width=-screen.z/c.projectionMatrix.elements[0]
 const room=Math.min(3.4,width-Math.abs(screen.x))
 const size=Math.min(1.65,room*.55)*(1-smooth(age,2.56,3))*(.68+.32*smooth(age,0,.18)+.15*sin(age*11)*Math.exp(-age*3))
 const slots=[]
 for(let i=0;i<3;i++)for(let sign of [-1,1]){
  const depth=-1.25-.36*i,k=depth/screen.z
  slots.push({east:sign*(room*(.69+.09*(i%2)))*(1+k)+screen.x*k,
   depth,y:screen.y*k+(1+k)*(-.88+i*.84)})
 }
 watch.pose(t+cheer*.31,false,{slots,size,jump:.21+.32*Math.exp(-age*4)},null,origin)
}
let damaged=false
const controlled=()=>phase==='flight'&&d<=751&&!capture
const key='rings-flight-v1'
function save(value){if(!capture&&!testing)try{if(value)localStorage.setItem(key,JSON.stringify(value));else localStorage.removeItem(key)}catch{}}
function reset(){
 rewards.clear();cheer=-100;dashTime=0;testing=false;damaged=false;capture=false;t=d=x=y=vx=vy=grace=count=finish=last=0;shields=3;checkpoint={d:0,count:0};phase='rise'
 loot.forEach(o=>o.got=false);clear();result.hidden=true;ui.style.display=''
}
get('section button').onclick=reset
function restore(){
 damaged=false;d=checkpoint.d;dashTime=0;cheer=-100;x=y=vx=vy=0;shields=3;grace=2

}
function update(dt){
 if(capture||phase==='result')return
 t+=dt;grace-=dt
 let down=(...k)=>k.some(a=>keys.has(a)),buttons=[...touch.values()]
 let dash=down('ShiftLeft','ShiftRight')||buttons.includes(2)
 if(t>=5&&!finish){
 const oldD=d,oldX=x,oldY=y
 phase='flight'
 let dx=stick[0]+Number(down('KeyD','ArrowRight'))-Number(down('KeyA','ArrowLeft'))
 let dy=stick[1]+Number(down('KeyW','ArrowUp'))-Number(down('KeyS','ArrowDown'))+(down('Space')||buttons.includes(1)?1.25:0)
 let force=d>751?4:.18
 vx=T.MathUtils.damp(vx,d>751?0:clamp(dx,-1,1)*8,8,dt)
 vy=T.MathUtils.damp(vy,d>751?0:clamp(dy,-1,1)*6,8,dt)
 x=clamp((x+vx*dt)*Math.exp(-force*dt),-5,5);y=clamp((y+vy*dt)*Math.exp(-force*dt),-3.35,3.35)
 d=Math.min(end,d+dt*(dash?16:10))
 const previous=count,earned=rewards.size
 for(let o of loot)if(!o.got&&Math.hypot(o.u-d,o.x-x,o.y-y)<1.48){o.got=true;count++;reward("Star group "+(o.group+1));shields=Math.min(3,shields+1)}
 arches.forEach((u,i)=>{if(oldD<u&&d>=u&&Math.hypot(x,y)<5)reward("Arch "+(i+1))})
 dashTime=dash&&oldD<=751?dashTime+dt:0
 if(controlled()&&grace<=0)for(let o of hazards){
 if(o.u<oldD-2||o.u>d+2)continue
 const steps=Math.ceil((d-oldD)/.32)
 let hit=false
 for(let i=1;i<=steps&&!hit;i++){
  const f=i/steps
  hit=hits(o,t-dt*(1-f),oldD+(d-oldD)*f,oldX+(x-oldX)*f,oldY+(y-oldY)*f)
 }
 if(!hit)continue
 dashTime=0;damaged=true
 grace=2;if(--shields===0)restore()
 break
 }
 if(dashTime>=1.2)reward("Comet dash")
 if(previous!==count||earned!==rewards.size)persist()
 if(d>=checkpoint.d+204&&checkpoint.d<612){checkpoint={d:checkpoint.d+204};persist()}
 if(d===end){finish=.001;phase='celebration';save(null)}
 }else if(finish){
 finish+=dt
 if(finish>=5){
 phase='result';result.hidden=false
 let score={time:+(t-finish).toFixed(1),stars:count}
 get('p').textContent=score.time+' s　 ·　 ★ '+count;onComplete(score)
 }}
 draw()
}
function draw(){
 let rise=smooth(t,0,4.6),fly=smooth(t,2,5),approach=smooth(d,0,230)*(1-smooth(d,744,850))
 p.set(bend(d)+x,2.85+(base(d)-2.85)*rise+y,z0-d)
 actor.position.copy(p)
 let lean=fly*(1-.76*smooth(finish,0,2))
 actor.rotation.set(1.02*lean+vy*.026,PI-vx*.046-.14*cos(d*.024)*approach,vx*.049,'YZX')
 heroModel.pivots.head.rotation.x=-.91*lean
 for(let side of [-1,1])heroModel.setArm(side,{lift:1.36+.16*sin(t*5)+.85*smooth(finish,0,1)})
 heroModel.frame(t);actor.visible=!controlled()||!damaged||grace<=0||sin(t*23)>-.45
 c.position.set(bend(d)+x*.77,p.y+5.6-3.8*fly,z0-d+11-4.3*fly+5.8*smooth(finish,0,1.5))
 c.rotation.set(-.259+.184*fly,-.08*cos(d*.024)*approach,-vx*.005,'YXZ');c.updateMatrixWorld()
 e.update(t,c,approach,finish?5+finish*2:-5)
 fx.visible=d<25;fx.follow(p);fx.update(t,c)
 beam.visible=t<5;beam.material.opacity=.19*(1-fly)
 cheerPose()
 for(let l of s.children)if(l.isPointLight||l.isSpotLight){l.position.set(p.x,p.y+(l.isPointLight?2:7),p.z+1);if(l.isSpotLight){l.target.position.copy(p);l.target.updateMatrixWorld()}}
 scenery()
 r.info.autoReset=false;r.info.reset();r.render(s,c)
 if(crowd.visible&&!finish){r.autoClear=false;r.clearDepth();r.render(overlay,c);r.autoClear=true}
 let {calls,triangles}=r.info.render
 hud.textContent=fps+' FPS · '+triangles+' tris · '+calls+' calls'
 get('aside').innerHTML='<span style="color:#91faff">'+'◆'.repeat(shields)+'◇'.repeat(3-shields)+'</span>　★ '+count+'　'+Math.floor(100*d/end)+'%'
 get('small').hidden=phone||t>10
}
function before(o){
 if(!o)throw new RangeError('Invalid stage index')
 testing=true;capture=false;clear();result.hidden=true;ui.style.display=''
 phase='flight';d=o.u-(o.group===22?1.55:8);t=5+d/10;finish=vx=vy=last=grace=dashTime=count=0
 x=o.x||0;y=o.y||0;damaged=false;shields=3;checkpoint={d:Math.min(612,204*Math.floor(d/204))}
 loot.forEach(o=>o.got=false);rewards.clear();cheer=-100;draw()
}
window.gameTest={near:()=>before({u:end-18}),beforeStarGroup:i=>before(loot[i*6]),beforeArch:i=>before(arches[i]&&{u:arches[i]})}
window.gameState=()=>Object.freeze({rewardMoments:[...rewards],stars:count,position:p.toArray(),forward:new V(0,0,1).applyQuaternion(heroModel.pivots.head.quaternion).applyQuaternion(actor.quaternion).toArray(),shields,phase,audio:Object.freeze({running:audio?.state==='running',active:synth.running})})
window.gameCapture=i=>{
 capture=true;ui.style.display='none';t=[2.4,48,90.8][i];d=[0,430,end][i];finish=i===2?1.55:0;phase=['rise','flight','celebration'][i];x=y=vx=vy=grace=0;loot.forEach(o=>o.got=false);draw();return hud.textContent
}
function tick(ms,dt){
 let delta=last?ms-last:0;last=ms
 frames++;if(ms-stamp>500){fps=Math.round(frames*1000/(ms-stamp));frames=0;stamp=ms}
 slow=delta>36?slow+1:Math.max(0,slow-1)
 if(slow>45&&pixel>.8){pixel*=.8;resize();slow=0}
 update(dt)
}
function dispose(){
 r.setAnimationLoop(null);events.abort();synth.stop();s.add(crowd);delete window.gameTest;audio?.close();s.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose()});tex.dispose();r.dispose();r.domElement.remove();ui.remove();delete window.gameState;delete window.gameCapture
}
return {tick,update,reset,dispose,ui,hud,canvas:r.domElement,audioState:()=>({running:audio?.state==="running",active:!!synth.running})}
}
