/* Shared scroll and navigation entrances. All content is visible without JavaScript. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')

  if (!Element.prototype.animate || !window.IntersectionObserver) return
  const running = new Set()
  const ease = 'cubic-bezier(.18,.78,.2,1)'
  function play(node, frames, duration = 620, delay = 0, easing = ease) {
    if (!node || reduce.matches) return
    const anim = node.animate(frames, {duration, delay, easing, fill:'backwards'})
    running.add(anim)
    if (queue) { anim.pause(); queue.push(anim) }
    anim.onfinish = anim.oncancel = () => running.delete(anim)
  }
  reduce.addEventListener('change', () => {
    if (reduce.matches) running.forEach(anim => anim.cancel())
  })
  const lift = [{opacity:0,translate:'0 22px'},{opacity:1,translate:'0 0'}]
  const wipe = [{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}]
  function illustrate(panel, entering) {
    const svg = panel.querySelector('svg')
    const active = panel.dataset.step === '1'
    const next = active ? 1 : -1
    switch(panel.dataset.demo) {
      case '0':
        play(svg.querySelector('g'),[{translate:(entering ? -35 : -91*next)+'px 0'},{translate:'0 0'}],560)
        play(svg.querySelector('g rect'),[{strokeDasharray:'0 510'},{strokeDasharray:'510 0'}],640,120)
        break
      case '1':
        play(svg,[{backgroundPosition:'0 -280px'},{backgroundPosition:'0 0px'}],840)
        svg.querySelectorAll('circle').forEach((spot,i) => {
          play(spot,[{scale:'0'},{scale:'1.45',offset:.55},{scale:'1'}],420,i*52+90)
        })
        break
      case '2':
        svg.querySelectorAll('rect').forEach((bar,i) => {
          if (!entering && i!==1) return
          const ratio = entering ? 0 : active ? 176/52 : 52/176
          play(bar,[{transform:'scaleX('+ratio+')'},{transform:'scaleX(1)'}],590,entering ? 64*i:0)
        })
        break
      case '3':
        svg.querySelectorAll('rect').forEach((row,i) => {
          if (entering) play(row,lift,460,i*85)
          else if (i!==1) play(row,[{translate:'0 '+(i===2?-148:148)+'px'},{translate:'0 0'}],480)
        })
        svg.querySelectorAll('text').forEach((text,i) => {
          if (entering || (Math.floor(i/3)!==1 && i%3!==0)) play(text,[{opacity:0},{opacity:1}],350,entering?Math.floor(i/3)*85:180)
        })
    }
  }
  const panels = document.querySelectorAll('.art')
  panels.forEach(panel => panel.addEventListener('click',event=>{
    if (!event.target.closest('button')) return
    illustrate(panel,false)
    play(panel.querySelector('output'),lift,380)
  }))

  // A click prepares the destination offscreen. Start its timeline on arrival.
  let queue = null
  let pending = null
  const sections = {
    about: ['#about > h3','.journey li',320],
    skills: ['#skill-title','.skill-list li',115],
    achievements: ['#achievements','.prize',260],
    certifications: ['#certifications','.display-case,.records li',95],
    work: ['#work h3','.gallery article',170],
    contact: ['#connect','.reach p,.mail-actions,footer a',110]
  }
  const owners = new Map()
  const enter = (x,y,scale=1) => [
    {opacity:0,translate:x+'px '+y+'px',scale:String(scale)},
    {opacity:1,translate:'0 0',scale:'1'}
  ]

  // Accents are positioned relative to the original 16:9 photographs.
  function accent(parent,name) {
    let el=parent.querySelector('.'+name)
    if (!el) {
      el=document.createElement('span')
      el.className=name
      el.setAttribute('aria-hidden','true')
      parent.append(el)
    }
    return el
  }
  function projectDetail(card,delay) {
    const summary=card.querySelector('summary')
    if (summary.parentElement.open) return
    const art=summary.querySelector('img')
    const pulse=[{opacity:0,scale:'1.7'},{opacity:1,scale:'1',offset:.48},
      {opacity:1,scale:'1',offset:.78},{opacity:0,scale:'1'}]
    switch (art.getAttribute('src')) {
      case 'projects/kisanmitra.jpg':
        play(art,[{filter:'saturate(.1)'},{filter:'saturate(1)'}],900,delay)
        for (const [i,name] of ['leaf-top','leaf-center','leaf-low'].entries())
          play(accent(summary,name),pulse,880,delay+160*i+120)
        break
      case 'projects/pharmacy.jpg':
        play(accent(summary,'scanner'),[
          {opacity:0,translate:'0 0'},{opacity:1,offset:.18},
          {opacity:1,offset:.84},{opacity:0,translate:'0 100%'}],1050,delay+100)
        break
      case 'projects/court.jpg':
        play(accent(summary,'booking'),[
          {opacity:0,scale:'1.65'},{opacity:1,scale:'.96',offset:.26},
          {opacity:1,scale:'1',offset:.78},{opacity:0,scale:'1'}],1200,delay+170)
        break
    }
  }
  // Run the detail when a new photo becomes readable, including horizontal swipes.
  const gallery=document.querySelector('.gallery')
  const photos=new IntersectionObserver(entries=>{
    for (const entry of entries) {
      if (entry.intersectionRatio<.65 || reduce.matches || pending) continue
      projectDetail(entry.target.closest('article'),100)
    }
  },{threshold:.65})
  gallery.querySelectorAll('summary img').forEach(img=>photos.observe(img))

  function reveal(id,node,delay) {
    if (node.matches('h3')) {
      // The heading itself is a scroll target. Keep its position stable.
      play(node,[{clipPath:'inset(0 0 100% 0)',opacity:0},
                 {clipPath:'inset(0)',opacity:1}],560)
      play(node.querySelector('span'),enter(0,8,.5),300,300)
      return
    }
    switch (id) {
      case 'about':
        if (!node.previousElementSibling) {
          play(document.querySelector('.journey path'),
            [{strokeDasharray:'0 1'},{strokeDasharray:'1 0'}],1150,delay)
          play(node.parentElement,[{backgroundSize:'2px 0%'},{backgroundSize:'2px 100%'}],1200,delay)
        }
        play(node,enter(0,58,.96),720,delay)
        play(node.querySelector('time'),wipe,420,delay+130)
        play(node.querySelector('strong'),lift,440,delay+265)
        break
      case 'skills': {
        // Trace the icon, then reveal its tools and their practical application.
        play(node,enter(0,12),460,delay)
        play(accent(node,'skill-trace'),[
          {scale:'0 1',opacity:1},{scale:'1 1',opacity:.85,offset:.72},
          {scale:'1 1',opacity:0}],850,delay)
        node.querySelectorAll('svg path').forEach(path=>{
          path.setAttribute('pathLength','1')
          play(path,[{strokeDasharray:'0 1'},{strokeDasharray:'1 0'}],740,delay)
        })
        play(node.querySelector('h4'),enter(14,0),480,delay+80)
        play(node.querySelector('p'),wipe,550,delay+170)
        play(node.querySelector('small'),enter(0,8),440,delay+320)
        break
      }
      case 'achievements': {
        const medal=node.querySelector('.medal')
        const coin=node.querySelector('.coin')
        play(node,enter(0,18),500,delay)
        play(medal,[
          {opacity:0,transform:'translateY(-65%) rotate(-14deg)'},
          {opacity:1,transform:'translateY(0) rotate(7deg)',offset:.42},
          {transform:'rotate(-3deg)',offset:.67},
          {transform:'rotate(1deg)',offset:.84},{transform:'rotate(0deg)'}
        ],1350,delay+60,'ease-in-out')
        play(coin,[{rotate:'y -72deg'},{rotate:'y 0deg'}],820,delay+200)
        play(accent(coin,'glint'),[{translate:'-100% 0'},{translate:'100% 0'}],740,delay+670)
        play(node.querySelector('.prize-copy'),enter(0,20),600,delay+260)
        break
      }
      case 'certifications':
        if (node.matches('.display-case')) {
          const mount=node.querySelector('.mount')
          // Deal the back sheets first and land the selected certificate last.
          const stack=mount.querySelectorAll('.paper:not([hidden]),.enlarge')
          stack.forEach((sheet,i)=>{
            const front=i===stack.length-1
            const side=i%2 ? -1 : 1
            const tilt=sheet.style.getPropertyValue('--tilt') || '0deg'
            const rest='rotate('+tilt+')'
            play(sheet,[
              {opacity:0,transform:'perspective(850px) translate3d('+(side*24)+'%,-98%,70px) rotateX(32deg) rotate('+(side*16)+'deg)',easing:'cubic-bezier(.4,0,.76,.55)'},
              {opacity:1,offset:.32},
              {transform:'perspective(850px) translate3d(0,1%,0) rotateX(0deg) '+rest,offset:.7,easing:'ease-out'},
              {transform:'translateY(-1.4%) '+rest,offset:.84,easing:'ease-in-out'},
              {opacity:1,transform:rest}
            ],front?600:470,delay+45+i*145,'linear')
          })
          play(node.querySelector('.proof-actions'),lift,430,delay+420)
        } else play(node,enter(20,0),480,delay)
        break
      case 'work': {
        const rect=node.getBoundingClientRect()
        const rail=gallery.getBoundingClientRect()
        if (Math.min(rect.right,rail.right)-Math.max(rect.left,rail.left)<rect.width*.55) break
        play(node,enter(0,28,.98),640,delay)
        if (queue) projectDetail(node,delay+80)
        play(node.querySelector('h2'),lift,480,delay+100)
        play(node.querySelector('p'),lift,480,delay+180)
        break
      }
      case 'contact':
        play(node,node.matches('.mail-actions') ? wipe : lift,560,delay)
    }
  }
  const observer = new IntersectionObserver(entries=>{
    const counts = new Map()
    for (const {target:node,isIntersecting} of entries) {
      if (!isIntersecting) continue
      observer.unobserve(node)
      if (reduce.matches || node.matches(':focus-within')) continue
      const id=owners.get(node)
      if (id) {
        const count=counts.get(id)||0
        reveal(id,node,90+count*sections[id][2])
        if (!node.matches('h3')) counts.set(id,count+1)
      } else if (node.matches('.art')) {
        play(node,enter(0,24,.965),570)
        illustrate(node,true)
      } else play(node,node.matches('label') ? wipe : lift,460)
    }
  },{rootMargin:'0px 0px -4% 0px'})
  for (const [id,[heading,items]] of Object.entries(sections)) {
    document.querySelectorAll(heading+','+items).forEach(node=>{
      owners.set(node,id)
      observer.observe(node)
    })
  }
  document.querySelectorAll('aside,main>section>label,.art').forEach(node=>observer.observe(node))

  function cancelJump() {
    if (!pending) return
    pending.forEach(anim=>anim.cancel())
    pending=null
  }
  document.addEventListener('click',event=>{
    const link=event.target.closest('a[href^="#"]')
    if (!link || event.defaultPrevented || event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    cancelJump()
    const id=link.hash.slice(1)
    if (!Object.hasOwn(sections,id) || reduce.matches) return
    const anchor=document.getElementById(id)
    const [heading,items,interval]=sections[id]
    const batch=[]
    pending=queue=batch
    try {
      let i=0
      for (const node of document.querySelectorAll(heading+','+items)) {
        observer.unobserve(node)
        for (const anim of running) {
          if (node.contains(anim.effect?.target)) anim.cancel()
        }
        reveal(id,node,node.matches('h3') ? 0 : 140+i++*interval)
      }
    } finally { queue=null }
    const start=performance.now()
    function arrive() {
      if (pending!==batch) return
      const y=anchor.getBoundingClientRect().top
      const offset=parseFloat(getComputedStyle(anchor).scrollMarginTop)||0
      const atEnd=scrollY+innerHeight>=document.documentElement.scrollHeight-3
      // Start as scrolling eases to a stop. Mobile layouts can settle several
      // pixels away from the requested offset as earlier cards finish moving.
      if (Math.abs(y-offset)>36 && !(atEnd && y>=0 && y<innerHeight)) {
        if (performance.now()-start<2000) requestAnimationFrame(arrive)
        else cancelJump()
        return
      }
      pending=null
      anchor.setAttribute('tabindex','-1')
      anchor.focus({preventScroll:true})
      if (!reduce.matches) batch.forEach(anim=>anim.play())
    }
    requestAnimationFrame(arrive)
  })
  for (const type of ['wheel','touchstart','keydown']) window.addEventListener(type,cancelJump,{passive:true})
  play(document.querySelector('nav'),[{opacity:0,translate:'0 -14px'},{opacity:1,translate:'0 0'}],590)
})()
