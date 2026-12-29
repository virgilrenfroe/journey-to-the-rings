import {create as wake} from './wake/main.js'
import {create as sea} from './sea/main.js'
import {create as flight} from './rings/main.js'
let prepared=false,stage=0,blend=0,last=0
const title=document.querySelector('header')
function dismiss(){title.hidden=true}
for(const event of ['keydown','pointerdown','touchstart'])addEventListener(event,dismiss)
const stages=[wake,sea,flight].map((make,i)=>{
 const panel=document.createElement('div')
 panel.className='panel'
 panel.append(document.querySelector('template').content.cloneNode(true))
 if(i<2)document.body.append(panel)
 const part=i===2?make():make(panel,()=>stage===i)
 return {...part,test:window.gameTest,state:window.gameState,capture:window.gameCapture}
})
function show(i){
 stage=i;blend=0;prepared=false
 stages.forEach(({canvas,ui},j)=>{
 canvas.style.opacity=i===j?1:0
 ui.style.opacity=1
 ui.hidden=i!==j
 })
}
show(0)
function frame(ms){
 const dt=last?Math.min(.1,(ms-last)/1000):0
 last=ms
 const current=stages[stage]
 current.tick(ms,dt)
 if(stage<2&&!current.game.frozen){
 const state=current.state()
 // Render the incoming view once offscreen before its first visible frame.
 if(!prepared&&(stage===0?state.glide>0:state.position.z < -35)){
   const incoming=stages[stage+1]
   if(stage===0)incoming.game.enter()
   else incoming.reset()
   incoming.tick(ms,0)
   prepared=true
 }
 if(stage===0?state.glide>3.25:state.won){
 const next=stages[stage+1]

 blend=Math.min(1,blend+dt/1.42)
 if(stage===1){
 const {p,focus}=current.game
 p.y+=dt*1.6;p.z-=dt*2;focus.lerp(p,dt*5)
 }else{
 const {p,focus}=next.game
 p.z=focus.z=2*(1-blend)**2
 }
 next.tick(ms,stage===1?dt:0)
 const fade=blend*blend*(3-2*blend)
 next.canvas.style.opacity=fade
 current.ui.style.opacity=1-fade
 if(blend===1)show(stage+1)
 }
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
addEventListener('keydown',e=>{
 if(e.code==='KeyF'&&!e.repeat){
 const hidden=!stages[stage].hud.hidden
 stages.forEach(s=>s.hud.hidden=hidden)
 }
})
window.gameState=()=>{
 const state=stages[stage].state(),audio=stages[2].audioState()
 const pos=state.position
 return {...state,stage,position:Array.isArray(pos)?{x:pos[0],y:pos[1],z:pos[2]}:pos,audio,audioRunning:audio.running,musicActive:audio.active}
}
function place(i,key,args){
 dismiss();show(i)
 const current=stages[i]
 current.test[key](...args)
 current.tick(performance.now(),0)
}
window.gameTest={nearStageEnd:i=>place(i,'near',[])}
stages.forEach(({test},i)=>{
 for(const key in test)if(key!=='near')window.gameTest[key]=(...args)=>place(i,key,args)
})
window.gameCapture=i=>{dismiss();return stages[stage].capture(i)}
for(const event of ['selectstart','contextmenu','dragstart','gesturestart','gesturechange','gestureend'])document.addEventListener(event,e=>e.preventDefault(),{passive:false})
document.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
