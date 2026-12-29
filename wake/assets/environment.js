export function environment(T,phone,route){
let g=new T.Group(),time={value:0},seed=42,R=()=> (seed=seed*16807%2147483647)/2147483647,{sin,cos,PI}=Math
function mesh(geo,m,x=0,y=0,z=0){let o=new T.Mesh(geo,m);g.add(o);o.position.set(x,y,z);return o}
const noise=`
float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float fb(vec2 p){return .52*n(p)+.27*n(p*2.13)+.14*n(p*4.51)+.07*n(p*9.);}
`
function shader(f,v='',opts={}){let h='varying vec3 p,N,V; varying vec2 u; uniform float t;\n'+noise
return new T.ShaderMaterial({uniforms:{t:time},vertexShader:h+'void main(){u=uv;V=(modelMatrix*vec4(position,1.)).xyz;N=normal;p=position;'+v+'gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:h+'void main(){vec3 c;float a=1.;'+f+' gl_FragColor=vec4(c,a);}',...opts})}
let sky=mesh(new T.SphereGeometry(115,48,32),shader(`
vec3 d=normalize(p);float b=fb(d.xy*7.+fb(d.xy*15.));
c=vec3(.024,.027,.067)+vec3(.22,.19,.37)*exp(-abs(d.y)*10.)+vec3(.28,.1,.36)*pow(b,3.)*exp(-abs(d.y-.18-d.x*.18)*5.);
`,'',{side:T.BackSide}))
let planet=mesh(new T.SphereGeometry(5.35,128,96),shader(`
vec3 d=normalize(N);vec2 q=d.xy;
float y=d.y+.058*fb(q*7.)+.016*fb(q*27.)+.016*sin(q.x*9.+d.y*12.+t*.13);
float h=fb(vec2(q.x*4.,y*68.));
c=mix(vec3(.135,.11,.34),vec3(.2,.85,.85),smoothstep(.28,.88,.36*sin(y*14.)+.65*h+.2));
c=mix(c,vec3(.99,.46,.85),smoothstep(.45,.98,sin(y*29.+h)*.7+h*.55));
c*= (.65+.46*h+.09*sin(y*410.))*(.38+.65*max(0.,dot(d,normalize(vec3(-.35,.78,.53)))))*(1.-.23*smoothstep(.05,.12,-y)*smoothstep(-.34,-.2,y));
vec3 sun=normalize(vec3(-.35,.78,.53)),rn=normalize(vec3(-.27,.79,.66));
vec3 pos=(V-center)/planetScale;
float dist=-dot(pos,rn)/dot(sun,rn),rr=length(pos+sun*dist);
c*=1.-.24*smoothstep(0.,1.,dist)*smoothstep(6.,6.6,rr)*(1.-smoothstep(9.6,10.5,rr))*smoothstep(.08,.26,abs(rr-8.45));
c+=vec3(.38,.76,1.)*pow(1.-abs(dot(normalize(V-center),normalize(cameraPosition-V))),3.);
`),-17,6,-28)
planet.material.uniforms.center={value:planet.position}
planet.material.uniforms.planetScale={value:1}
planet.material.fragmentShader='uniform float planetScale; uniform vec3 center;\n'+planet.material.fragmentShader
planet.rotation.set(.26,-.35,.28,'YXZ')
let ring=mesh(new T.RingGeometry(6.25,10.4,256),shader(`
float r=length(p),b=n(vec2(r*61.,0.));
c=mix(vec3(1.,.89,.66),vec3(1.,.61,.49),smoothstep(7.,8.2,r));
c=mix(c,vec3(.79,.68,1.),smoothstep(8.3,8.6,r));
c=mix(c,vec3(.36,.96,.95),smoothstep(9.13,9.27,r));
c+=.14*sin(29.*r)+.18*b;
a=(.66+.28*b+.08*sin(97.*r))*smoothstep(6.25,6.62,r)*(1.-smoothstep(9.44,10.4,r))*smoothstep(.15,.21,abs(r-8.45))*(.39+.61*smoothstep(.025,.065,abs(r-7.32)));

`,'',{transparent:true,side:T.DoubleSide,depthWrite:false}))
ring.position.copy(planet.position);ring.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(-.27,.79,.66).normalize())
let moon=mesh(new T.SphereGeometry(1.65,64,48),shader(`
vec3 d=normalize(N);vec2 q=d.xy*6.;float k=fb(q*4.);
for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 l=floor(q)+vec2(i,j);float r=hash(l)*.35+.04;vec2 v=q-l-.5;float e=length(v)/r;k+=.34*exp(-80.*(e-1.)*(e-1.))-(.35+v.y)*smoothstep(1.,.67,e);}
c=vec3(.79,.75,.94)*(.57+.54*k)*(.24+.83*max(0.,dot(d,normalize(vec3(.62,.7,.33)))));
`),6,10,-40)
let dummy=new T.Object3D()
function batch(geo,mat,list,parent=g){
let o=new T.InstancedMesh(geo,mat,list.length);parent.add(o);o.frustumCulled=true
list.forEach(([x,y,z,w,h,d,color,a=0,b=0,e=0],i)=>{dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(a,b,e,'YXZ');dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);o.setColorAt(i,new T.Color(color))});return o}
let basic=new T.MeshBasicMaterial(),lit=new T.MeshStandardMaterial({roughness:.65}),ice=new T.IcosahedronGeometry(1),stars=[],dust=[]
for(let i=0;i<(phone?4000:14000);i++){
let a=R()*6.28,r=6.4+R()*3.9,s=.004+.028*R()**5
dust.push([r*cos(a),s*(R()-.5)*5,r*sin(a),s,s*.8,s*1.6,R()<.5?0xe1beac:0x99aeda])
s=.015+.085*R()**9;stars.push([R()*196-98,R()*44-2,-76,s,s,s,[0xa4b6ec,0xffebdf,0x726da8][i%3]])}
function points(list,parent){
let geo=new T.BufferGeometry()
geo.setAttribute('position',new T.Float32BufferAttribute(list.flatMap(([x,y,z])=>[x,y,z]),3))
geo.setAttribute('color',new T.Float32BufferAttribute(list.flatMap(a=>new T.Color(a[6]).toArray()),3))
geo.setAttribute('radius',new T.Float32BufferAttribute(list.map(a=>a[3]),1))
let size={value:1}
let o=new T.Points(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{height:size},vertexShader:`
attribute float radius;attribute vec3 color;uniform float height;varying vec3 tint;
void main(){
vec4 v=modelViewMatrix*vec4(position,1.);
float d=radius*height*projectionMatrix[1][1]/(-v.z);
gl_PointSize=max(1.,d*1.6);
tint=sqrt(color)*min(.91,d*d*.86);
gl_Position=projectionMatrix*v;}`,fragmentShader:`varying vec3 tint;void main(){gl_FragColor=vec4(tint,1.-smoothstep(.18,.57,length(gl_PointCoord-.5)));}`}))
o.renderOrder=1;o.onBeforeRender=r=>size.value=r.domElement.height;parent.add(o);return o}
let skyStars=points(stars,g);let orbit=new T.Group();g.add(orbit);orbit.position.copy(planet.position);orbit.quaternion.copy(ring.quaternion);orbit.rotateX(-PI/2)
let belt=points(dust.filter(a=>Math.abs(Math.hypot(a[0],a[2])-8.45)>.16),orbit)
let sea=mesh(new T.PlaneGeometry(150,110,phone?115:320,phone?96:260).rotateX(-PI/2).translate(0,0,-42),shader(`
vec2 q=V.xz;float w=fb(q*vec2(2.,9.)+t*.42)+.36*fb(q*vec2(7.,32.)-t*.56);
vec2 j=q+vec2(fb(q*.68+t*.09),fb(q*.74-t*.08))*1.65+w*.16;
float v=abs(n(j*.72)-.5),f=abs(n(j*1.64)-.5);
vec3 ir=.54+.42*cos(vec3(3.,1.4,.3)+j.x*.42+j.y*.31-t*.58);
float l=smoothstep(.49,.99,w);
c=mix(vec3(.018,.045,.13),vec3(.16,.29,.49),l)+vec3(.065,.035,.105)*sin(j.y*1.8);
c+=ir*(.65*exp(-v*110.)+.33*exp(-f*125.)*exp(-v*9.)+.14*exp(-v*16.))*(.65+.35*sin(t*2.+j.y+j.x));
c+=vec3(.94,.38,.095)*exp(-abs(q.x+(w-.65)*3.)*.94-abs(q.y)*.19)*l;
c+=vec3(.16,.5,.58)*l*exp(-abs(q.x+6.)*.39);
c=mix(c,vec3(.23,.2,.39),smoothstep(12.,75.,length(q-cameraPosition.xz)));
`,`p.z+=0.;p.y=.085*sin(p.x*1.45+p.z+t)+.05*sin(p.z*3.-t*1.4)+.035*sin(p.x*4.+p.z*5.+t*2.);`))
let rocks=[],buds=[],leaves=[],gems=[]
for(let i=0;i<1500;i++){
let x=R()*20-10,z=7.05-.077*x*x+R()*4.6+.16*sin(x*4),y=.27+.21*(z-7.05+.077*x*x),s=.08+R()**4*.55
if(i<310){for(let k=0;k<4;k++)rocks.push([x,y-.19-k*.29,z,s*1.8,.25,s*1.3,[0x26244c,0x393461,0x191937,0x304068][k],.06,x,.08*sin(i)])}
else rocks.push([x,y+.07,z,s*.33,s*.22,s*.29,0x504779,0,x])
if(i%8===0&&(z>8.55-.077*x*x||Math.abs(x)<1.25||Math.abs(x)>6)){
let col=[0x58ffe1,0xff86db,0x84beff,0xc39afa][i%3],h=.12+R()*.51
for(let k=-2;k<=2;k++){let a=k*.33,b=h*(1-R()*.5)
leaves.push([x+sin(a)*b*.5,y+b*.45,z,.044,b*.58,.035,0x328fa0,0,0,-a])
buds.push([x+sin(a)*b,y+cos(a)*b,z,.035,.063,.035,col,0,0,-a])}
if(i%24===0)gems.push([x,y+.17,z,.13,h,.13,col,.24,x,.42])}}
let stone=lit.clone()
stone.onBeforeCompile=S=>{
S.uniforms.clock=time
S.vertexShader='varying vec3 worldRock;\n'+S.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n worldRock=(instanceMatrix*vec4(position,1.)).xyz;')
S.fragmentShader='varying vec3 worldRock;uniform float clock;\n'+noise+S.fragmentShader.replace('#include <emissivemap_fragment>',`
vec2 rq=worldRock.xz;
vec2 rj=rq+vec2(fb(rq*.68+clock*.09),fb(rq*.74-clock*.08))*1.65+.1;
float rv=abs(n(rj*.72)-.5);
totalEmissiveRadiance+=(.5+.47*cos(vec3(3.,1.4,.3)+rj.x*.42+rj.y*.31-clock*.58))*(exp(-rv*175.)+.08*exp(-rv*32.))*(.56+.38*sin(clock*2.+rj.y+rj.x));
diffuseColor.rgb*=.68+.28*sin(worldRock.y*68.+fb(rq*4.)*5.);`)
}
batch(phone?new T.OctahedronGeometry():new T.DodecahedronGeometry(),stone,rocks);batch(phone?new T.OctahedronGeometry():ice,lit,leaves);batch(new T.OctahedronGeometry(),basic,gems);batch(phone?ice:new T.SphereGeometry(1,6,4),basic,buds)
let caps=[],pores=[],stems=[],rims=[]
let forms=route.map(p=>[p.x,p.z,p.r,1.1])
for(let i=0;i<364;i++){
let z=3-Math.floor(i/4)*2.35+R(),x=(i%2?1:-1)*(8.65+R()*3.3+(i%4>1?3.4+R()*5:0)+.85*sin(z*.54)+(z<-18&&z>-46?2:0))
forms.push([x,z,.55+R()*1.48,.46+R()*3.28])}
let islands=[]
for(let i=0;i<12;i++)for(let side of [-1,1]){
let x=side*(i>=4&&i<=7?7.6:5.55),z=-i*5.6
for(let j=0;j<12;j++)islands.push([x+.72*cos(j*2.4),.12,z+.65*sin(j*2.4),.75,.43,.64,j%2?0x474775:0x286686,0,j])}
batch(ice,stone,islands)
let blooms=[]
for(let i=0;i<12;i++)for(let side of [-1,1])for(let j=0;j<32;j++){
let angle=j*.46,x=side*((i>=4&&i<=7?7.6:5.55)+Math.cos(angle)),z=-5.6*i+Math.sin(angle)*.91,h=.13+.36*R()
blooms.push([x,.34+h*.4,z,.075,h,.075,[0x4adfc9,0xff8cda,0xaa93ff,0x59fdf9][j%4],.3*sin(j),j,.4*cos(j)])}
batch(new T.OctahedronGeometry(),basic,blooms)
forms.forEach(([x,z,r,h],i)=>{
for(let k=0;k<(i<15?6:4);k++){
let a=k*2.4+i,b=k?r*(.23+R()*.28):r,X=x+(k?cos(a)*r*.89:0),Z=z+(k?sin(a)*r*.89:0),Y=k?h*(.3+R()*.48):h
let color=[0xff7427,0xf54a21,0xff932d,0xe54b25][k%4]
stems.push([X,Y*.42-.46,Z,b*.66,Y*.62+.56,b*.65,color,0,a,0,i])
for(let l=0;l<3;l++){
let s=b*(1-l*.14),y=Y-l*b*.24
caps.push([X,y,Z,s,s*.3,s,color,0,a,0,i])
rims.push([X,y-.035*s,Z,s*.984,s*.082,s*.984,0xffac51,0,a,0,i])}
for(let j=0;j<13;j++){let u=R()*6.28,d=.53+R()*.42,s=b*(.009+.033*R()**3)
pores.push([X+b*d*cos(u),Y+.3*b*Math.sqrt(1-d*d),Z+b*d*sin(u),s,s,s,0xffde72,0,0,0,i])}
}})
// The local field drives pigment, cavity shadows and a derivative bump normal.
function coral(stalk){
let m=new T.MeshStandardMaterial({roughness:.86})
m.customProgramCacheKey=()=>String(stalk)
m.onBeforeCompile=S=>{
let header='varying vec2 pulse;varying vec3 localP;varying float wetY,fade;\n'
S.vertexShader=header+'attribute vec2 glow;attribute float blend;\n'+S.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
pulse=glow;localP=position;wetY=(instanceMatrix*vec4(position,1.)).y;fade=blend;`)
S.fragmentShader=header+noise+S.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
float screen=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
if(fade>=0.?screen>fade:screen<=1.+fade)discard;
vec3 P=localP;
float rad=length(P.xz),ang=atan(P.z,P.x+.00001);
vec2 q=P.xz+P.y*vec2(.073,.121);
float grain=fb(q*42.+P.y*8.),warp=fb(q*5.+P.y);
float band=${stalk?'P.y*24.':'rad*49.'}+warp*11.+grain*1.7;
float ridge=sin(ang*73.+warp*9.+grain*2.);
float rings=.5+.5*sin(band);
float cut=pow(.5+.5*cos(ang*27.+warp*5.+grain),6.)*smoothstep(.28,.86,rad);
vec2 cell=q*15.+warp*2.;
float pore=2.;
for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
vec2 id=floor(cell)+vec2(i,j);
pore=min(pore,length(cell-id-.15-.7*vec2(hash(id),hash(id+8.)))/(.055+.32*pow(hash(id-7.),2.)));}
float pit=1.-smoothstep(.5,1.,pore),lip=1.-smoothstep(.0,.34,abs(pore-1.1));
float relief=.12*rings+.28*grain+.05*ridge-.32*cut-.45*pit+.14*lip;
float edge=${stalk?'0.':'1.-smoothstep(.03,.26,abs(P.y-.06))'};
float wet=1.-smoothstep(.02,.55,wetY);
diffuseColor.rgb*= (.46+.57*grain+.24*rings+.1*ridge+.42*lip)*(1.-.8*pit)*(1.-.68*cut)*${stalk?'.58':'(.43+.57*smoothstep(-.64,.25,P.y))'};
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.42,.093),edge*.62);
`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
roughnessFactor=mix(.73+.24*grain,.23+.17*grain,wet);`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);
vec3 A=cross(dy,normal),B=cross(normal,dx);
float det=dot(dx,A);
normal=normalize(normal+.011*sign(det)*(A*dFdx(relief)+B*dFdy(relief))/max(abs(det),.0000001));
float wave=exp(-abs(rad-pulse.x*1.55)*5.);
totalEmissiveRadiance+=vec3(1.,.03,.08)*pulse.y+wave*(rad<.35?vec3(2.,.54,.04):rad<.7?vec3(2.,.04,.64):vec3(.08,1.6,2.));
totalEmissiveRadiance+=vec3(.52,.134,.018)*edge*(.55+grain);`)
}
return m}
function fold(w,h,stem){
let geo=new T.SphereGeometry(1,w,h),p=geo.attributes.position
for(let i=0;i<p.count;i++){
let x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),r=1-y*y
let f=1+r*(.084*sin(a*6+y)+.034*sin(23*a+2*y)+.06*cos(a*3)+.018*sin(49*a+y*5)-.066*(.5+.5*cos(17*a+y))**6)
p.setXYZ(i,x*f+.08*y,y+r*(.27*sin(6*a+y)+.15*cos(3*a)+.065*sin(a*36)+.055*sin(32*r+sin(a*6))),z*f)}
geo.computeVertexNormals();return geo}
let levels=[],shell=coral(false),base=coral(true)
for(let [list,stem] of [[caps,false],[stems,true]]){
let dims=phone?[[23,7],[13,4],[8,3]]:[[50,12],[24,7],[12,4]]
levels.push([list,dims.map(([w,h])=>{
let geo=fold(w,h,stem)
geo.setAttribute('glow',new T.InstancedBufferAttribute(new Float32Array(list.length*2),2));geo.setAttribute('blend',new T.InstancedBufferAttribute(new Float32Array(list.length),1))
return batch(geo,stem?base:shell,list)
})])}
let twigs=[]
for(let [x,y,z,b,,,,,,a0,i] of stems){
let top=(y+.46)/.42,B=b/.66
for(let l=0;l<3;l++){
let a=R()*6.28,X=x+B*.64*cos(a),Z=z+B*.64*sin(a)
for(let k=-1;k<=1;k++){
let h=B*(.11+.07*R()),w=B*.026
twigs.push([X+k*.045*B,top+B*.235+(k?0:.039*B),Z,w,h,w,k?0xff8a32:0xffb95b,0,0,-k*.48,i])}}}
let details=[[twigs,batch(new T.CylinderGeometry(.52,1,2,5),lit,twigs)],[pores,batch(new T.OctahedronGeometry(),lit,pores)]]
let fr=new T.Frustum(),sphere=new T.Sphere(),mat=new T.Matrix4()
function put(o,p,y,f,scale=1){
let j=o.count++
dummy.position.set(p[0],y,p[2]);dummy.scale.set(p[3],p[4],p[5]).multiplyScalar(scale)
dummy.rotation.set(p[7],p[8],p[9],'YXZ');dummy.updateMatrix()
o.setMatrixAt(j,dummy.matrix);o.setColorAt(j,new T.Color(p[6]))
if(f!==null)o.geometry.attributes.glow.setXY(j,route[p[10]]?.age??10,route[p[10]]?.warn??0);if(f!==null)o.geometry.attributes.blend.setX(j,f)}
function finish(o){
o.visible=o.count>0;if(!o.visible)return
o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true
if(o.geometry.attributes.blend)o.geometry.attributes.glow.needsUpdate=o.geometry.attributes.blend.needsUpdate=true
o.computeBoundingSphere()}
g.userData.forms=forms
g.userData.stone=stone
g.update=(t,c)=>{
// Fit the tilted outer orbit between the horizon and the top camera plane.
for(let o of [sky,skyStars,sea])o.position.z=c.position.z-10
moon.position.set(c.position.x+10,c.position.y+7,c.position.z-48)
planet.position.set(c.position.x-16,6,c.position.z-46)
let forward=c.getWorldDirection(new T.Vector3())
let pitch=Math.asin(forward.y)
forward.setY(0).normalize()
let depth=forward.dot(planet.position.clone().sub(c.position))
let ceiling=Math.tan(pitch+Math.atan(.94*Math.tan(c.fov*PI/360)))
let normal=new T.Vector3(0,0,1).applyQuaternion(ring.quaternion)
// Support of the ring disk along each clipping plane, including dust thickness.
function extent(slope){
let dot=normal.y-slope*normal.dot(forward)
return Math.max(5.35*Math.hypot(1,slope),10.4*Math.sqrt(1+slope*slope-dot*dot)+.14)
}
let floor=.012,lower=extent(floor)
let scale=Math.min(1,depth*(ceiling-floor)/(lower+extent(ceiling)))
planet.position.y=c.position.y+depth*floor+scale*lower
// Keep both lateral edges inside the frame on narrow screens.
let right=new T.Vector3().setFromMatrixColumn(c.matrixWorld,0)
let offset=planet.position.clone().sub(c.position)
let view=c.getWorldDirection(new T.Vector3())
let width=.96*c.aspect*Math.tan(c.fov*PI/360)
function margin(sign){
let axis=view.clone().multiplyScalar(width).addScaledVector(right,sign)
return Math.max(5.35*axis.length(),10.4*axis.projectOnPlane(normal).length()+.14)
}
let left=margin(1),rightEdge=margin(-1),half=width*offset.dot(view)
scale=Math.min(scale,2*half/(left+rightEdge))
let x=offset.dot(right)
planet.position.addScaledVector(right,T.MathUtils.clamp(x,scale*left-half,half-scale*rightEdge)-x)
planet.material.uniforms.planetScale.value=scale
planet.scale.setScalar(scale)
ring.scale.setScalar(scale)
orbit.scale.setScalar(scale)
ring.position.copy(planet.position);orbit.position.copy(planet.position)
time.value=t;belt.rotation.y=t*.018
fr.setFromProjectionMatrix(mat.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse))
let lift=forms.map(([x,z,r,h],i)=>route[i]?route[i].y-h-.3*r:-.26+.27*sin(t*.72+i))
function distance(p,y){
sphere.center.set(p[0],y,p[2]);sphere.radius=1.45*Math.max(p[3],p[4])
return Math.abs(p[2]-c.position.z)>(phone?32:52)||y+sphere.radius<-.2||!fr.intersectsSphere(sphere)?Infinity:c.position.distanceTo(sphere.center)}
for(let [list,os] of levels){
os.forEach(o=>o.count=0)
for(let p of list){
let y=p[1]+lift[p[10]],d=distance(p,y)/p[3]
if(!isFinite(d))continue
let k=d<13?0:d<32?1:2,f=k===2?1:Math.min(1,([13,32][k]-d)/(k?6:3))
put(os[k],p,y,f)
if(f<1)put(os[k+1],p,y,f-1)}
os.forEach(finish)}
for(let [list,o] of details){
o.count=0
for(let p of list){
let y=p[1]+lift[p[10]],d=distance(p,y)/forms[p[10]][2],end=list===pores?12:15
if(d<end)put(o,p,y,null,Math.min(1,(end-d)/5))}
finish(o)}
}
return g}
