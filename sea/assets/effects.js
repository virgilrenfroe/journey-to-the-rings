export function effects(T,forms=[[0,0,1.85,1.65]],phone=false){
let g=new T.Group(),t={value:0},R=Math.random
let geo=new T.PlaneGeometry(2,2),data=[],colors=[],loc=[]
for(let i=0;i<(phone?2300:8500);i++){
let j=i%forms.length,[x,z,r,h]=forms[j],kind=i<forms.length*5?1:i<2600?2:0
if(!kind){x=R()*34-17;z=R()*30-21}
loc.push(x,z,r,h);data.push(kind,R(),R()*6.283,.35+.65*R())
colors.push(...(R()<.5?[.26,.85,1]:[.78,.47,1]))}
for(let [k,a,s] of [['life',data,4],['tint',colors,3],['loc',loc,4]])geo.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(a),s))
let mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t},vertexShader:`
uniform float t;attribute vec4 life,loc;attribute vec3 tint;varying vec2 q;varying vec4 col;varying float ring;
void main(){
q=position.xy;ring=life.x;
float a=life.z,k=fract(life.y+t*(ring==1.? .31:.76)),s=.016+life.y*.047;
vec2 p=loc.xy;float b=t*.65-p.x*.59;
float y=loc.z>1.8?1.3:loc.w-(.5+.5*sin(b))*(loc.w+.63);
float f=life.w*(.55+.45*sin(a+t*2.));
if(ring==1.){s=loc.z*(.78+k*.98);p+=q*s;f=life.w*(1.-k)*smoothstep(-.55,.15,y);}
if(ring==2.){p+=loc.z*vec2(cos(a),sin(a))*(.91+.3*k);f=life.w*sin(k*3.14)*smoothstep(-.8,.1,y);s*=.62;}
float h=.085*sin(p.x*1.45+p.y+t)+.05*sin(p.y*3.-t*1.4)+.035*sin(p.x*4.+p.y*5.+t*2.)+.055;
vec4 v=modelViewMatrix*vec4(p.x,h,p.y,1.);
if(ring!=1.)v.xy+=q*s;
if(ring==2.){v.y+=max(.12,y)*(cos(b)<0.?1.-k*k:.24*sin(k*3.14));v.y+=q.y*s*3.*(1.-k);}
col=vec4(tint,f);gl_Position=projectionMatrix*v;}`,fragmentShader:`
varying vec2 q; varying vec4 col;varying float ring;
void main(){float r=length(q);float a=ring==1.?exp(-abs(r-.94)*66.):exp(-r*r*5.);gl_FragColor=vec4(col.rgb,col.a*a);}`})
let m=new T.InstancedMesh(geo,mat,data.length/4);m.frustumCulled=false;g.add(m)
let c=document.createElement('canvas');c.width=c.height=128;let ctx=c.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
grad.addColorStop(0,'white');grad.addColorStop(.32,'#ffffff55');grad.addColorStop(1,'#ffffff00');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
let map=new T.CanvasTexture(c)
function glow(x,y,z,w,h,color,opacity){let o=new T.Sprite(new T.SpriteMaterial({map,color,opacity,depthWrite:false,blending:T.AdditiveBlending}));o.position.set(x,y,z);o.scale.set(w,h,1);g.add(o);return o}
glow(0,3,-.9,5,6,0xffa436,.19);glow(0,5,-.65,2,10,0xffdf84,.23)
let star=glow(0,4.1,.14,2,2,0xffce53,.39)
let lights=[]
for(let i=0;i<90;i++){let x=R()*16-8;lights.push(glow(x,.66,8.65-.077*x*x,.81,.81,i%2?0x49fffd:0xce72ff,.22))}
let sprites=new T.InstancedMesh(new T.PlaneGeometry(.81,.81),new T.MeshBasicMaterial({map,transparent:true,opacity:.22,depthWrite:false,blending:T.AdditiveBlending}),90);g.add(sprites);lights.forEach((l,i)=>{g.remove(l);sprites.setColorAt(i,l.material.color)})
g.follow=p=>g.children.slice(1,4).forEach((o,i)=>o.position.set(p.x,p.y+[1.2,3.2,2.32][i],p.z+[-.9,-.65,.14][i]));g.update=(v,c)=>{lights.forEach((l,i)=>{l.quaternion.copy(c.quaternion);l.scale.setScalar(1);l.updateMatrix();sprites.setMatrixAt(i,l.matrix)});sprites.instanceMatrix.needsUpdate=true;t.value=v;}
return g}
