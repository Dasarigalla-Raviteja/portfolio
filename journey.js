(() => {
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const gallery=document.querySelector('.gallery')
 const cards=Array.from(gallery.children)
 const arrows=document.querySelector('.arrows')
 const [prev,next]=arrows.querySelectorAll('button')
 arrows.hidden=false
 let index=0
 function positions(){
  const end=gallery.scrollWidth-gallery.clientWidth
  return cards.map((card,i)=>i===0?0:i===cards.length-1?end:card.offsetLeft-cards[0].offsetLeft-(gallery.clientWidth-card.offsetWidth)/2)
 }
 function update(){
  const stops=positions()
  index=stops.reduce((a,x,i)=>Math.abs(x-gallery.scrollLeft)<Math.abs(stops[a]-gallery.scrollLeft)?i:a,0)
  const counter=arrows.querySelector('output')
  const value='0'+(index+1)+' / 0'+cards.length
  if(counter.textContent!==value)counter.textContent=value
 }
 function move(dir){
  index=(index+dir+cards.length)%cards.length
  gallery.scrollTo({left:positions()[index],behavior:reduced.matches?'instant':'smooth'})
 }
 prev.onclick=()=>move(-1)
 next.onclick=()=>move(1)
 gallery.addEventListener('keydown',e=>{
  if(e.target!==gallery || !['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault()
  move(e.key==='ArrowRight'?1:-1)
 })
 gallery.addEventListener('scroll',update,{passive:true})
 window.addEventListener('resize',update)
 update()


})()
;(() => {
 const button=document.querySelector('.copy-mail')
 const email=document.querySelector('.mail-actions a').href.slice(7)
 const label=button.querySelector('span')
 if(!navigator.clipboard?.writeText)return
 button.hidden=false
 let timer
 button.onclick=async()=>{
   try{
     await navigator.clipboard.writeText(email)
     label.textContent='Copied!'
     clearTimeout(timer)
     timer=setTimeout(()=>label.textContent='Copy email',2000)
   }catch{
     button.hidden=true
     const fallback=document.createElement('input')
     fallback.readOnly=true
     fallback.value=email
     fallback.setAttribute('aria-label','Email address')
     button.after(fallback)
     fallback.select()
   }
 }
})()
