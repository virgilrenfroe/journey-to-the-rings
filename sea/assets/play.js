import * as T from 'three'
export const route=[0,0,1.6,-.5,0,-2,-3,-2,0,2,0,0,3.5,4.6,3.5].map((x,i)=>({x,z:-5.6*(i<12?i:i-7),r:i===11?3.35:i>=12?1.39:2.14,y:1.8,age:20,warn:0}))
export function play(scene,panel,active){
const keys=new Set(),p=new T.Vector3(),focus=p.clone(),sticks=[0,0],get=id=>panel.querySelector('[data-id='+id+']')
let t,at,last,vy,buffer,grace,dash,returning,origin,won,count,stars,heading,preview=false
const dummy=new T.Object3D()
function instances(geo,n){
let m=new T.InstancedMesh(geo,new T.MeshBasicMaterial(),n);scene.add(m);m.frustumCulled=false;return m}
const shoal=instances(new T.SphereGeometry(1,9,6),36)
function scatter(){
for(let j=0;j<9;j++){
let side=j%2?1:-1,z=-47-j*1.7
let flee=T.MathUtils.smoothstep(z-p.z,-7,1)
let x=side*(2.8+Math.sin(j*7)+4*flee),y=.34+.15*Math.sin(4*t+j)+.65*Math.sin(flee*Math.PI)
for(let k=0;k<4;k++){
dummy.position.set(x-side*(k?.28:.0),y+(k===1?.11:k===2?-.11:k===3?.05:0),z+(k===3?.105:0))
if(!k)dummy.scale.set(.29,.134,.14)
else if(k===3){dummy.position.x=x+side*.14;dummy.scale.setScalar(.037)}
else dummy.scale.set(.145,.055,.05)
dummy.rotation.z=k===1?-.62*side:k===2?.62*side:0
dummy.updateMatrix();shoal.setMatrixAt(j*4+k,dummy.matrix)
shoal.setColorAt(j*4+k,new T.Color(k===3?0x171343:k?0xff98ee:0x48fff8))
}}
shoal.instanceMatrix.needsUpdate=shoal.instanceColor.needsUpdate=true}
const rims=instances(new T.TorusGeometry(1,.022,6,64).rotateX(Math.PI/2),15)
const waves=instances(new T.RingGeometry(.98,1,96).rotateX(-Math.PI/2),15)
waves.material.transparent=true;waves.material.blending=T.AdditiveBlending;waves.material.depthWrite=false
const shape=new T.Shape()
for(let j=0;j<10;j++){let a=j*Math.PI/5,r=j%2?.22:.48;shape[j?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a))}
shape.closePath()
const prizes=instances(new T.ExtrudeGeometry(shape,{depth:.1,bevelThickness:.035,bevelSize:.035,bevelSegments:2}),3)
function put(m,i,x,y,z,r,color,turn=0){
dummy.position.set(x,y,z);dummy.scale.setScalar(r);dummy.rotation.y=turn;dummy.updateMatrix()
m.setMatrixAt(i,dummy.matrix);m.setColorAt(i,new T.Color(color));m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}
const sparks=instances(new T.OctahedronGeometry(),24)
let events,dashed,warning,scattered
function reward(name,color){
 events.push({name,color,time:t})
}
function reset(i=0){
events=[];dashed=warning=scattered=false
t=vy=buffer=dash=returning=count=stars=heading=0;grace=.16;won=false;at=last=i
keys.clear();sticks.fill(0);get('result').hidden=true
route.forEach((a,j)=>Object.assign(a,{age:20,lit:j===0,phase:(j*2.7)%12,y:1.8,warn:0}))
let a=route[i];a.phase=0;a.age=i?.34:20;a.lit=true
focus.copy(p.set(a.x,a.y,a.z))}
reset()
get('replay').onclick=()=>reset()
let restore
function input(code){
if(preview){preview=false;restore()}
keys.add(code)
if(code==='Space')buffer=.24
if(code.startsWith('Shift')&&dash<=0)dash=.88}
addEventListener('keydown',e=>{if(active()&&!e.repeat)input(e.code)})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',()=>{keys.clear();sticks.fill(0)})
for(let id of ['stick','Space','ShiftLeft']){
let el=get(id),active
function move(e){
if(active!==e.pointerId||id!=='stick')return
let b=el.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,z=e.clientY-b.top-b.height/2,d=Math.max(32,Math.hypot(x,z))
sticks[0]=x/d;sticks[1]=z/d;el.firstChild.style.transform='translate('+32*x/d+'px,'+32*z/d+'px)'}
let type
function on(target,name,fn,capture=true){target.addEventListener(name,fn,{capture})}
function release(){if(active==null)return;const previous=active;active=null;keys.delete(id);if(id==='stick'){sticks.fill(0);el.firstChild.style.transform=''};if(el.hasPointerCapture(previous))el.releasePointerCapture(previous)}
function end(e){if(active!==e.pointerId)return;release()}
function lost(e){if(e.target!==el&&active===e.pointerId&&el.hasPointerCapture(active))return;end(e)}
function recover(e){if(e.pointerType==='touch'&&e.isPrimary&&type==='touch')release()}
el.onpointerdown=e=>{recover(e);if(active!=null)return;active=e.pointerId;type=e.pointerType;el.setPointerCapture(active);input(id);move(e)}
el.onpointermove=move
el.onpointerup=el.onpointercancel=end
el.onlostpointercapture=lost
for(const name of ['pointerup','pointercancel'])on(window,name,end)
on(window,'lostpointercapture',lost)
on(window,'pointerdown',recover)
for(const name of ['touchend','touchcancel'])on(window,name,e=>{if(e.touches.length===0&&type==='touch')release()})
on(window,'blur',()=>release(),false)
on(document,'visibilitychange',()=>{if(document.hidden)release()})}
function land(i){
const previous=last
at=last=i;vy=0;grace=.16
let a=route[i];a.phase=a.age=0;p.y=a.y;count++
if(i>=12&&!a.lit){stars++;reward('Bonus star '+(i-11),0xffdf58)}
if(i<12&&i!==previous){
 if(dashed)reward('Dash landing',0x69fffa)
 if(warning)reward('Safe escape',0xff92ee)
}
warning=i<12&&a.warn>.35
dashed=false
a.lit=true
if(i===11){won=true;get('score').textContent=t.toFixed(1)+' s · '+count+' landings · ★ '+stars+'/3';get('result').hidden=true}}
const axis=(a,b)=>+(keys.has('Key'+a)||keys.has('Arrow'+b))
function step(dt){
if(won||preview)return
t+=dt;buffer-=dt;dash-=dt;grace-=dt
route.forEach((a,i)=>{
a.age+=dt
if(i===0||i===11)return
let u=a.phase=(a.phase+dt)%12
a.warn=u>6&&u<9?(.52+.48*Math.sin(u*11)):0
let sink=T.MathUtils.smoothstep(u,8.85,9.7)-T.MathUtils.smoothstep(u,10.55,11.8)
a.y=1.8+.23*Math.sin(t*1.8+i)+.19*a.warn-2.45*sink})
let safe=route[last]
if(returning>0){
safe.phase=0;returning=Math.max(0,returning-dt)
let k=1-returning/1.6
p.lerpVectors(origin,new T.Vector3(safe.x,safe.y,safe.z),k*k*(3-2*k));p.y+=3*Math.sin(k*Math.PI)
if(!returning){at=last;vy=0;grace=.16}
}else{
let x=axis('D','Right')-axis('A','Left')+sticks[0],z=axis('S','Down')-axis('W','Up')+sticks[1]
let speed=(5.15+(dash>.64?7:0))/Math.max(1,Math.hypot(x,z))
if(x||z)heading+=Math.atan2(Math.sin(Math.atan2(x,z)-heading),Math.cos(Math.atan2(x,z)-heading))*dt*14
if(at>=0){p.y=route[at].y;grace=.16}
if(at>=0&&dash<=.64)dashed=false
if(dash>.64&&(x||z))dashed=true
if(at>0&&at<11&&safe.warn>.35)warning=true
if(buffer>0&&grace>0){vy=9.7;at=-1;buffer=grace=0}
p.x+=x*speed*dt;p.z+=z*speed*dt
let dist=a=>Math.hypot(p.x-a.x,p.z-a.z)
if(at>=0&&dist(route[at])>route[at].r+.18)at=-1
if(at<0){
vy-=17.7*dt;let old=p.y;p.y+=vy*dt
if(vy<0)for(let [i,a] of route.entries())if(a.y>.33&&old>=a.y-.065&&p.y<=a.y&&dist(a)<a.r+.38){land(i);break}}
if(!scattered&&p.z<-40&&p.y>.15){scattered=true;reward('Sea lights',0x48fff8)}
if(p.y<.15){warning=dashed=false;origin=p.clone();returning=1.6;at=-1;safe.phase=0}}
focus.lerp(p,1-Math.exp(-6*dt))}
window.gameTest={near(){preview=false;reset(10);heading=Math.PI},
 beforeBonusStar(index){
  preview=false;reset([4,12,13][index])
  stars=index
  route[12+index].phase=0
  for(let j=0;j<index;j++)route[12+j].lit=true
 },
 beforeCreatures(){preview=false;reset(7)}
}
window.gameState=()=>({rewardMoments:events.map(e=>e.name),stars,position:{x:p.x,y:p.y,z:p.z},currentPlatform:at,won})
return {enter(){preview=false;reset();heading=Math.PI},p,focus,get cheer(){return !preview&&events.length>0&&t-events.at(-1).time<3.5},get heading(){return heading},get frozen(){return preview},capture(stage){
if(!preview){
const state=[t,at,last,vy,buffer,grace,dash,returning,origin,won,count,stars,heading,events,dashed,warning,scattered],pos=p.clone(),cam=focus.clone(),saved=route.map(a=>({...a}))
restore=()=>{
;[t,at,last,vy,buffer,grace,dash,returning,origin,won,count,stars,heading,events,dashed,warning,scattered]=state
p.copy(pos);focus.copy(cam);saved.forEach((a,i)=>Object.assign(route[i],a));get('result').hidden=!won
}}
reset([0,2,4][stage]);preview=true},
update(dt){
while(dt>0){let h=Math.min(dt,.01);step(h);dt-=h}
const event=events.at(-1),u=event?(t-event.time)/.85:1
sparks.visible=u<1
if(sparks.visible)for(let j=0;j<24;j++){
 let angle=j*2.4,r=.65+u*(1.2+j%4*.32)
 put(sparks,j,p.x+r*Math.cos(angle),p.y+.45+Math.sin(u*Math.PI)*(1+j%5*.45),p.z+r*Math.sin(angle),(.09+.025*(j%3))*(1-u),j%3?event.color:0xfffada,angle+u*6)
}
scatter();route.forEach((a,i)=>{
let color=a.warn>.35?0xff3155:i===11||i>=12?0xffdd58:a.lit?0x66ffed:0xfff4d5
put(rims,i,a.x,a.y-.19,a.z,a.r*.88,color)
put(waves,i,a.x,.205,a.z,a.age<1.45?a.r+a.age*4:0,new T.Color(0x54fcff).multiplyScalar(Math.max(0,1-a.age/1.45)))
if(i>=12)put(prizes,i-12,a.x,a.y+1.35+.15*Math.sin(t*3),a.z,a.lit?0:1,0xffe957,t*2)})
get('progress').textContent=(last>=12?last-6:last+1)+' / 12   ✦   ★ '+stars+'/3'
}}
}
