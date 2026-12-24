function createScrollLock({root,body,readY,restoreY}){
 let y=null;
 return {
  get locked(){return y!==null},
  set(active){
   if(active&&y===null){y=Math.max(0,readY()||0);body.style.setProperty('--locked-scroll-y',(-y)+'px');root.classList.add('overlay-locked');return;}
   if(!active&&y!==null){const previous=y;y=null;root.classList.remove('overlay-locked');body.style.removeProperty('--locked-scroll-y');restoreY(previous);}
  }
 };
}
function canScrollInDirection(element,dy){
 return element&&element.scrollHeight>element.clientHeight+1&&(dy>0?element.scrollTop>1:dy<0?element.scrollTop+element.clientHeight<element.scrollHeight-1:true);
}
const root=document.documentElement,panel=document.querySelector('dialog')
const lock=createScrollLock({root,body:document.body,readY:()=>window.scrollY,restoreY:y=>window.scrollTo(0,y)})
panel.addEventListener('close',()=>{if(!panel.open)lock.set(false)})
for(const event of ['gesturestart','gesturechange','gestureend'])document.addEventListener(event,e=>e.preventDefault(),{passive:false})
let sx,sy,prev
document.addEventListener('touchstart',e=>{
 const t=e.touches[0];sx=t.clientX;prev=sy=t.clientY
},{passive:true})
document.addEventListener('touchmove',e=>{
 const t=e.touches[0],dy=t.clientY-prev;prev=t.clientY
 if(e.touches.length>1||Math.abs(t.clientX-sx)>Math.abs(t.clientY-sy)||panel.open&&(!panel.contains(e.target)||!canScrollInDirection(panel,dy)))if(e.cancelable)e.preventDefault()
},{passive:false})
document.addEventListener('wheel',e=>{if(e.ctrlKey||panel.open&&!panel.contains(e.target))e.preventDefault()},{passive:false})
