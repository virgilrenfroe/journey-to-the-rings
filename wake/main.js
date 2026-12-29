import {play,route} from './assets/planet-play.js'
import * as T from 'three'
import {hero} from './assets/hero.js'
import {environment} from './assets/environment.js'
import {effects} from './assets/effects.js'
export function create(panel,active){
let r=new T.WebGLRenderer({antialias:true}),s=new T.Scene(),c=new T.PerspectiveCamera(46,1,.05,170),phone=matchMedia("(pointer:coarse)").matches||innerWidth<760,e=environment(T,phone,route),game=play(s,undefined,e.userData.stone,panel,active),groups=[e,hero(T,phone),effects(T,e.userData.forms,phone)]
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
let mode=0,pixel=Math.min(devicePixelRatio,phone?1.25:1.65)
const resize=()=>{c.aspect=innerWidth/innerHeight;r.setPixelRatio(pixel);r.setSize(innerWidth,innerHeight)}
resize()
function draw(t){

let {p,focus}=game
let zoom=game.frozen?[1,.82,1][mode]:1
c.fov=c.aspect<.8?74:61;c.updateProjectionMatrix()
c.position.set(focus.x,6.7*zoom+1.8+focus.y,focus.z+10.2*zoom)
c.rotation.x=-.338
c.updateMatrixWorld()
groups[1].actor.position.copy(p);groups.forEach(o=>o.update(t,c,game.crowd))
groups[1].actor.position.copy(p)
groups[1].actor.rotation.y=game.heading
groups[2].follow(p)
for(let l of s.children)if(l.isPointLight||l.isSpotLight){l.position.set(p.x,l.isPointLight?p.y+2:p.y+7,p.z+1);if(l.isSpotLight){l.target.position.copy(p);l.target.updateMatrixWorld()}}
r.render(s,c);let {calls,triangles}=r.info.render;frames++;if(t-start>.45){fps=Math.round(frames/(t-start));start=t;frames=0}hud.textContent=fps+" FPS · "+triangles+" tris · "+calls+" calls";return hud.textContent}
window.gameCapture=i=>{
  hud.hidden=true
  mode=i;game.capture(i);game.update(0)
  return draw(performance.now()/1000)
}
let last=0,slow=0
function tick(ms,dt){if(ms-last>36)slow++;else slow=Math.max(0,slow-1);if(slow>50&&pixel>.8){pixel*=.8;resize();slow=0}game.update(dt);last=ms;draw(ms*.001)}
let hud=document.createElement('button'),start=0,frames=0,fps=0
hud.style='position:fixed;right:8px;top:8px;background:#090827bc;border:0;border-radius:6px;color:#beffff;font:11px monospace;padding:7px;cursor:pointer'
panel.append(hud);hud.hidden=true;addEventListener("resize",resize)
hud.onclick=()=>hud.hidden=true
return {tick,game,hud,canvas:r.domElement,ui:panel}
}
