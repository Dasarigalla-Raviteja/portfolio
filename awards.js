(() => {
 const root=document.querySelector('.archive')
 const viewer=root.querySelector('.display-case')
 const image=viewer.querySelector('img')
 const actions=viewer.querySelector('.proof-actions')
 const dialog=document.querySelector('.lightbox')
 const preview=dialog.querySelector('img')
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 const mobile=matchMedia('(max-width:800px)')
 const rows=[...root.querySelectorAll('li')].filter(row=>row.dataset.file)
 const card=viewer.querySelector('.enlarge')
 // Keep the active certificate as the only interactive sheet.
 const mount=card.parentElement
 const papers=rows.slice().reverse().map((row,i)=>{
   const sheet=document.createElement('img')
   sheet.className='paper'
   sheet.alt=''
   sheet.setAttribute('aria-hidden','true')
   sheet.loading='lazy'
   sheet.draggable=false
   sheet.src='proofs/'+row.dataset.file+'.jpg'
   sheet.style.setProperty('--tilt',[5,-5,3.5,-3,2,-1.5,1][i%7]+'deg')
   mount.insertBefore(sheet,card)
   return {row,sheet}
 })
 mount.classList.add('stack')
 function settle(){
   for (const paper of mount.children) {
     paper.getAnimations?.().forEach(anim=>anim.finish())
   }
 }
 const status=document.createElement('div')
 status.className='current-proof'
 status.setAttribute('aria-live','polite')
 viewer.insertBefore(status,actions)
 image.draggable=false
 let index=0
 function open(){
   settle()
   preview.src=image.src
   preview.alt=image.alt
   const links=actions.cloneNode(true)
   dialog.querySelector('.proof-actions')?.remove()
   dialog.append(links)
   dialog.showModal()
 }
 function select(row,clicked){
   settle()
   papers.forEach(p=>p.sheet.hidden=p.row===row)
   index=rows.indexOf(row)
   rows.forEach(item=>item.querySelector('button').setAttribute('aria-pressed',String(item===row)))
   const title=row.querySelector('strong').textContent
   status.textContent=(index+1)+' / '+rows.length+'   ·   '+title
   card.setAttribute('aria-label','Enlarge '+title+'. Use left and right arrows to browse.')
   image.alt=title+' certificate'
   image.src='proofs/'+row.dataset.file+'.jpg'
   actions.replaceChildren(...Array.from(row.querySelectorAll('a'),a=>a.cloneNode(true)))
   if(clicked&&mobile.matches)open()
   else if(clicked&&!reduce.matches)image.animate([{opacity:.4,transform:'perspective(850px) rotateX(9deg) translateY(-8px)'},{opacity:1,transform:'none'}],{duration:390,easing:'ease-out'})
 }
 rows.forEach(row=>{
   const button=document.createElement('button')
   button.className='choice'
   button.type='button'
   button.append(row.querySelector('.record-title'))
   row.prepend(button)
   row.querySelector('.sources').hidden=true
   button.onclick=()=>select(row,true)
 })
 viewer.hidden=false
 select(rows[0],false)
 function browse(step){
   select(rows[(index+step+rows.length)%rows.length],false)
   if(!reduce.matches && image.animate) {
     image.getAnimations().forEach(anim=>anim.cancel())
     image.animate([
       {transform:'perspective(800px) translateX('+(step*32)+'%) rotateY('+(-step*42)+'deg) rotate('+(step*5)+'deg)',opacity:.28},
       {transform:'none',opacity:1}
     ],{duration:490,easing:'cubic-bezier(.2,.78,.22,1)'})
   }
 }
 card.onkeydown=e=>{
   if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return
   e.preventDefault()
   browse(e.key==='ArrowRight'?1:-1)
 }
 card.onclick=open
 const controls=document.createElement('div')
 controls.className='proof-nav'
 for(const step of [-1,1]){
   const arrow=document.createElement('button')
   arrow.type='button'
   arrow.setAttribute('aria-label',step<0?'Previous certificate':'Next certificate')
   arrow.textContent=String.fromCodePoint(step<0?8592:8594)
   arrow.onclick=()=>browse(step)
   controls.append(arrow)
 }
 viewer.insertBefore(controls,status)
 dialog.querySelector('button').onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}

})()
