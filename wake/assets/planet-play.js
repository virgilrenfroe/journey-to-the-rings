import * as T from 'three'

export const route=[0,1,-1,0,2,1,0].map((x,i)=>({x,z:-216-i*5.6,r:2.1,y:-4,age:20,warn:0}))
export function play(scene,onComplete=()=>{},stone,panel,active){
const root=new T.Group(),signal=new AbortController(),listen=(type,f)=>addEventListener(type,f,{signal:signal.signal})
scene.add(root)

const keys=new Set(),p=new T.Vector3(),focus=p.clone(),sticks=[0,0],get=id=>panel.querySelector('[data-id='+id+']')
const {sin,cos,hypot,abs,min,max}=Math,clamp=x=>max(0,min(1,x)),smooth=x=>T.MathUtils.smoothstep(x,0,1)
const path=d=>2.65*sin(d*.16),hearts=[48,96,144,192],gaps=[[19,20.75],[68,69.75],[115,116.75],[164.25,166]],gap=d=>gaps.some(([a,b])=>d>a&&d<b)
let rewards, t,n,vy,buffer,grace,dash,returning,origin,heading,phase,end,ages,seeds,safe,preview=false,restore
function reset(){
t=n=vy=buffer=dash=returning=heading=end=0;grace=.14;phase='playing';rewards={};ages=[];seeds={};preview=false
keys.clear();sticks.fill(0);get('result').hidden=true
focus.set(0,0,0);safe=p.set(0,1.8,0).clone()}
reset()
get('replay').onclick=()=>reset()
function input(code){
if(preview){preview=false;restore()}
keys.add(code)
if(code==='Space')buffer=.24
if(code.startsWith('Shift')&&dash<=0)dash=.88}
listen('keydown',e=>{if(active()&&!e.repeat)input(e.code)})
listen("keyup",e=>keys.delete(e.code))
listen("blur",()=>{keys.clear();sticks.fill(0)})
for(let id of ['stick','Space','ShiftLeft']){
let el=get(id),active
function move(e){
if(active!==e.pointerId||id!=='stick')return
let b=el.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,z=e.clientY-b.top-b.height/2,d=Math.max(32,Math.hypot(x,z))
sticks[0]=x/d;sticks[1]=z/d;el.firstChild.style.transform='translate('+32*x/d+'px,'+32*z/d+'px)'}
let type
function on(target,name,fn,capture=true){target.addEventListener(name,fn,{signal:signal.signal,capture})}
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
const springs=[34,82,132,180],dist=(d,x=path(d))=>hypot(p.x-x,p.z+d)
const fountains=['Pod fountain','Bloom fountain','Aurora fountain','Star fountain']
function place(d,count,x){
reset()
n=count;ages=Array(n).fill(-20);heading=Math.PI
p.set(x,1.8,-d);safe.copy(p);focus.set(x*.75,0,-d)
}
window.gameTest={near(){place(188.5,3,path(192))},
beforeFinalGap(){place(gaps[3][0]-.55,3,0)},
beforeMushroom(index){
if(!Number.isInteger(index)||springs[index]===undefined)throw new RangeError('Expected 0–3')
let d=springs[index]-1
place(d,index,path(d))
}}
function reward(name){rewards[name]??=t}
function step(dt){
t+=dt
if(phase==='playing'){
if(returning>0){
returning=max(0,returning-dt);p.lerpVectors(origin,safe,smooth(1-returning));p.y+=3*sin(returning*Math.PI)
if(!returning)vy=0
}else{
let axis=(a,b)=>+(keys.has('Key'+a)||keys.has('Arrow'+b)),x=axis('D','Right')-axis('A','Left')+sticks[0],z=axis('S','Down')-axis('W','Up')+sticks[1]
let speed=(3.18+(dash>.60?12:0))/max(1,hypot(x,z))
if(x||z)heading=Math.atan2(x,z)
if(grace>0&&buffer>0){vy=9;buffer=grace=0}
dash-=dt;buffer-=dt;grace-=dt
p.x+=x*speed*dt;p.z=Math.max(-hearts[n]-2,Math.min(4,p.z+z*speed*dt))
let old=p.y;vy-=17*dt;p.y+=vy*dt
let d=-p.z
if(vy<-2&&old>=1.79&&p.y<=1.8&&abs(p.x)<6.4){
for(let [a,b] of gaps)if(d<b&&d>b-.42){d=b;p.z=-b}
}
if(!gap(d)&&abs(p.x)<6.4&&old>=1.79&&p.y<=1.8){
p.y=1.8;grace=.15
if(vy<-2&&dist(hearts[n])<2.1){
ages[n++]=t
if(n===4){phase='gliding';origin=p.clone()}
}
let landed=vy<-2
let spring=springs.findIndex(a=>dist(a,path(a)+1.4)<.84)
vy=spring<0?0:10
if(vy){
seeds[Math.ceil(springs[spring]/6)*6]??=t
reward(fountains[spring])
}
if(landed&&dist(gaps[2][1]+.85)<1.4)reward('Aurora arch')
if(!vy&&abs(p.x)<5&&!gaps.some(([a,b])=>d>a-.95&&d<b+.6))safe.copy(p)
}
for(let a=6;a<192;a+=6)if(a%48&&!gap(a)&&dist(a)<1.2)seeds[a]??=t
if(seeds[72]&&seeds[78]&&seeds[84])reward('Seed bloom')
if(dash>.6&&dist(174)<1.45){seeds[174]??=t;reward('Crystal wave')}
if(p.y<.2){origin=p.clone();returning=1;dash=0}
}
}else if(phase==='gliding'){
end+=dt;heading=Math.PI
p.lerpVectors(origin,new T.Vector3(0,1.8,-208),smooth((end-.7)/4));p.y+=1.25*sin(Math.PI*clamp((end-.7)/4))
if(end>=6){phase='complete';get('result').hidden=false;onComplete()}
}
focus.lerp(new T.Vector3(p.x*.75,phase==='playing'?max(0,p.y-1.8)*.28:0,p.z),1-Math.exp(-6*dt))
}
let dummy=new T.Object3D(),color=new T.Color(),batches=[]
function batch(geo,lit,count){
let m=new T.InstancedMesh(geo,lit?new T.MeshStandardMaterial({roughness:.64}):new T.MeshBasicMaterial(),count)
root.add(m);batches.push(m);m.count=0
return (x,y,d,w,h,l,c,a=0,b=0,f=1)=>{
dummy.position.set(x,y,-d);dummy.scale.set(w,h,l);dummy.rotation.set(0,b,a,'YXZ');dummy.updateMatrix()
m.setMatrixAt(m.count,dummy.matrix);m.setColorAt(m.count++,color.set(c).multiplyScalar(f))}}
let rock=batch(new T.DodecahedronGeometry(),true,4000),leaf=batch(new T.OctahedronGeometry(),true,5000),gem=batch(new T.OctahedronGeometry(),false,4500),line=batch(new T.BoxGeometry(),false,2500),ring=batch(new T.TorusGeometry(1,.023,5,44).rotateX(Math.PI/2),false,50),cap=batch(new T.CylinderGeometry(.65,1,1,12),true,100)
const teal=0x56ffec,pink=0xff70d9,purple=0xa878ff,palette=[teal,purple,pink]
let seed=31,R=()=>((seed=seed*16807%2147483647)/2147483647)
let garden=[]
for(let i=0;i<2600;i++){
let d=R()*216-6,x=(R()<.5?-1:1)*(4.6+R()*4)
if(!gap(d))garden.push([x,d,R(),R(),R()])}
// Fixed, opaque masonry. Keep the full batch bounds independent of camera travel.
let floor=batch(new T.BoxGeometry(),true,1000)
let starts=[],start=-6,row=0
for(let [stop,next] of [...gaps,[211,211]]){
let rows=Math.ceil((stop-start)/1.65),length=(stop-start)/rows
starts.push(start)
floor(0,.73,(start+stop)/2,12.8,1.86,stop-start,0x28223f)
for(let j=0;j<rows;j++,row++){
let d=start+(j+.5)*length
for(let k=0;k<6;k++){
let x=-6.4+k*2.56-(row%2)*1.28,left=max(-6.4,x),right=min(6.4,x+2.56)
if(right>left)starts.push(d-length*.5)
if(right>left)floor((left+right)/2,.8,d,right-left-.034,2,length-.034,[0x504865,0x484360,0x544c6b,0x494561][(row*7+k*3+j*k)%4])
}}
start=next}
let ground=batches.pop()
ground.computeBoundingSphere()
// Preserve full bounds while trimming distant rows.
function strand(x,d,X,D,w,c,f){
if(gaps.some(([a,b])=>min(d,D)<b&&max(d,D)>a))return
line((x+X)/2,1.825,(d+D)/2,w,.024,hypot(X-x,D-d)+.035,c,0,Math.atan2(x-X,D-d),f)}
const shadow=new T.Mesh(new T.CircleGeometry(1,32).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x100524,transparent:true,opacity:.5,depthWrite:false})),aura=new T.PointLight(teal,0,6);root.add(shadow,aura)
function render(){
for(let m of batches)m.count=0
let pos=-p.z
let cutoff=starts.findIndex(d=>d>pos+42)
ground.count=cutoff<0?starts.length:cutoff
for(let [a,b] of gaps){
if(a>pos+42||b<pos-8)continue
for(let side of [-1,1]){
let d=side<0?a:b,c=side<0?0xffb358:teal
line(0,1.805,d+side*.09,12.8,.04,.17,c)
for(let k=-5;k<=5;k++){
line(k,1.81,d+side*.36,.57,.035,.095,c)
line(k,1.44,d-side*.015,.085,.52,.05,c,0,0,.65)
}
}}
let landing=gaps[2][1]+.85
for(let d of [34,72,78,84,landing,174]){
if(abs(pos-d)>22)continue
let x=path(d)+(d===34?1.4:0),r=d===landing?1.35:d===34?1:.77
ring(x,1.88,d,r,1,r,0xffcd64,0,0,.8+.2*sin(t*5))
if(d===174&&rewards["Crystal wave"]===undefined)for(let side of [-1,1])for(let i=0;i<5;i++)
gem(x+side*(1+i*.19),2.12,d+i*.24,.18,.84-i*.1,.2,palette[i%3],-side*.32)
}
for(let [name,time] of Object.entries(rewards)){
let age=t-time
if(age>3)continue
for(let i=0;i<36;i++){
let u=i/35,a=i*2.4,f=clamp(3-age)
let spring=fountains.indexOf(name)
if(spring>=0){
let center=springs[spring]
let r=age*(1+u)
gem(path(center)+1.4+r*cos(a),2.4+age*(6+2*u-3*age),center+r*sin(a),.12,.24,.12,palette[(i+spring)%3],a,0,f)
}else if(name==='Seed bloom'){
gem(5*sin(a),2+age*(1+u),81+7*cos(a),.08,.14,.08,0xffef93,a,0,f)
}else if(name==='Aurora arch'){
for(let d of gaps[2])gem(4*cos(u*Math.PI),1.9+4*sin(u*Math.PI)*smooth(age*2),d,.14,.2,.14,palette[i%3],a,0,f)
}else if(name==='Crystal wave'){
let d=174+8*u,h=1.7*sin(Math.PI*clamp(age-u))
if(h>0)gem(path(d)+(i%2?1:-1)*2,1.8+h,d,.26,h,.3,palette[i%3],i%2?-.3:.3)
}
}}
shadow.visible=!gap(pos)
shadow.position.set(p.x,1.858,p.z)
shadow.scale.setScalar(.65+max(0,p.y-1.8)*.1)
let near=hearts.find(d=>abs(d-pos)<13)
aura.intensity=near?max(0,13-abs(near-pos))*2:0
if(near){aura.position.set(path(near),3,-near);aura.color.set(ages[hearts.indexOf(near)]===undefined?0xff5189:teal)}
for(let [x,d,r,q,u] of garden){
if(d<pos-7||d>pos+42)continue
let region=min(3,max(0,Math.floor(d/48))),h=(region===0?2.25:region===3?.8:1.5)*r*clamp(abs(x)-5),s=.25+q*.82
for(let k=0;k<4;k++)rock(x,1.45+h*k*.26,d,s*(1.4-k*.14),.4+h*.18,s,[0x221f41,0x393056,0x514475,0x62547f][k],.13*sin(d),d)
let open=smooth(t-(ages[abs(d-48*Math.round(d/48))<10?Math.round(d/48)-1:region]??1e6)-min(abs(d-hearts[region]),abs(d-48*Math.round(d/48)))*.055)
if(abs(d-81)<9)open=max(open,smooth(t-(rewards["Seed bloom"]??1e6)-abs(d-84)*.08))
if(q>.45){
let size=(.35+u)*(region===1?2.1:region===2?1.75:1),y=1.78+h
for(let k=-2;k<=2;k++){
let a=k*(region===2?.29:.12+.45*open),l=size*(1-abs(k)*.16)
leaf(x-sin(a)*l*.5,y+cos(a)*l*.5,d,.14*l,.61*l,.16*l,region===2?0x9484ff:k%2?0x287886:0x417591,a)
gem(x-sin(a)*l,y+cos(a)*l,d,.05+open*.18,.14+open*.23,.07+open*.15,palette[(k+2)%3],a,0,.36+open)
}}
}
for(let i=max(-16,Math.floor(pos*4)-24);i<min(844,pos*4+160);i++){
let d=i/4,x=path(d),j=max(0,min(3,Math.floor(d/48))),a=t-(ages[j]??1e6),wake=smooth(a-abs(hearts[j]-d)*.07),c=palette[Math.abs(i>>3)%3]
if(gap(d+.125))continue
if(d>192)wake=smooth(end*2-(d-192)*.21);let pulse=.5+.5*cos(d*1.8-t*4),f=.14+.47*pulse**6+wake
for(let b=0;b<3;b++){
let u=d+b*10,v=u+.25
strand(x+.36*sin(u*2),d,path(d+.25)+.36*sin(v*2),d+.25,.043+wake*.045,palette[b],f)}
if(i%4===0){
for(let b of [-1,1]){
let X=x,D=d
for(let k=0;k<6;k++){
let xx=X+b*(.65+.3*sin(i+k)),dd=D+.42*sin(i*7+k*4)
strand(X,D,xx,dd,.035,c,.105+wake);if(k%2)strand(xx,dd,xx+b*.45,dd-.67,.025,teal,.13+wake)
X=xx;D=dd}}
for(let k=0;k<12;k++){
let X=6.2*sin(i*14+k*5),s=.05+.15*cos(i*k+2)**4
rock(X,1.79,d+.5*sin(k),s,.29*s,s*.78,k%2?0x655689:0x292444,0,i)
if(wake&&k<5)gem(X,1.83+(t+k*.34+d)%3,d,.035,.06,.035,c)}
}
if(i>0&&i%24===0&&i%192&&d<192){
let age=t-(seeds[d]??1e5)
ring(x,1.86,d,.43,.43,.43,teal)
if(age<0){
gem(x,2.42+.12*sin(t*3+d),d,.19,.4,.19,teal,0,t)
for(let k=-1;k<=1;k++)leaf(x+k*.16,2,d,.1,.34,.12,0x43baad,-k*.65)}
else if(age<2){let D=min(d+age*10,hearts[j]);gem(path(D),2.2,D,.22,.22,.32,0xfffcb0);ring(x,1.85,d,age*3,1,age*3,teal)}
}}
for(let d of springs){
let x=path(d)+1.4
cap(x,2,d,.36,.48,.36,0xffcf85);rock(x,2.32,d,.93,.34,.93,0xff4886);ring(x,2.42,d,.83,1,.83,0xffde67)}
hearts.forEach((d,j)=>{
let x=path(d),a=t-(ages[j]??1e6),o=smooth(a),c=o?teal:0xffce72
for(let k=0;k<3;k++)ring(x,1.87,d,2-k*.18,1,2-k*.18,c,0,0,.72+.27*sin(t*4+k))
if(a>0&&a<2)ring(x,1.9,d,a*6,2,a*6,pink)
for(let k=0;k<18;k++){
let b=k*2.4,r=1.42+.18*sin(k)
rock(x+r*sin(b),1.88,d+r*cos(b),.39,.26,.35,0x625084,0,b)
let l=k%2?1.6:2.4,A=.25+.24*(k%3)+o*.62
leaf(x+sin(b)*sin(A)*l*.5,1.92+cos(A)*l*.5,d-cos(b)*sin(A)*l*.5,.34,l*.58,.36,[0x853ebd,0xef589f,0x615bcb][k%3],-A,b-Math.PI/2)}
gem(x,3.22+o,d,.56,.98,.56,c,0,t)
gem(x,5+.22*sin(3*t),d,.23,.41,.23,c,0,t)
})
for(let m of batches){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.computeBoundingSphere()}
route.forEach((a,i)=>a.y=-4+5.8*smooth((end-2.4-i*.29)/1.5))
let hint=pos<5?'Move · WASD / ↑   ✦   Jump · Space   ✦   Dash · Shift':pos>154&&pos<168?'Jump across':hearts[n]-pos<10?'Jump onto the golden circle':'Follow the seeds'
if(innerWidth<760&&pos<5)hint='Follow the seeds'
for(let [d,msg,name] of [[34,'Bounce on the pink mushroom','Pod fountain'],[72,'Gather three gold-ringed seeds','Seed bloom'],[landing,'Land in the gold ring','Aurora arch'],[174,'Dash through the crystals','Crystal wave']])
if(pos>d-7&&pos<=(d===72?84:d)&&!(name in rewards))hint=msg
get('progress').textContent='✧  '+n+' / 4    ·    '+(n===4?'Shore reached':hint)
}
window.gameState=()=>({finalGap:{start:gaps[3][0],end:gaps[3][1]},rewardMoments:Object.keys(rewards),position:{...p},phase:returning?'recovering':phase,awakenedHearts:n,glide:end})
return {p,focus,start:reset,reset,get heading(){return heading},get frozen(){return preview},
get crowd(){
let age=t-Math.max(...Object.values(rewards))
if(!preview&&age<3.5)return {cheer:true,z:p.z}
let d=hearts[n-1]||0;return {z:-d,spread:n?3*(1-smooth(t-ages[n-1])):0}},
update(dt){if(!preview)while(dt>0){let h=min(dt,.01);step(h);dt-=h}render()},
capture(i){
if(!preview){let saved=[t,n,ages,heading,end,phase],P=p.clone(),F=focus.clone()
restore=()=>{[t,n,ages,heading,end,phase]=saved;p.copy(P);focus.copy(F);get('result').hidden=phase!=='complete'}}
preview=true;n=i===1?3:i?4:0;ages=Array(n).fill(t-2);end=i===2?7:0;phase=end?'complete':'playing';heading=i?Math.PI:0
p.set(i===1?-1:0,1.8,-[0,158,208][i]);focus.set(p.x,0,p.z);get('result').hidden=true},
dispose(){signal.abort();scene.remove(root);root.children.forEach(m=>{m.dispose?.();if(!m.material)return;if(m.material!==stone)m.material.dispose();m.geometry.dispose()});for(let id of ['stick','Space','ShiftLeft','replay'])get(id).onclick=get(id).onpointerdown=get(id).onpointermove=get(id).onlostpointercapture=get(id).onpointerup=get(id).onpointercancel=null}}
}
