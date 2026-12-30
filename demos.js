function clock(){
 document.querySelector('time').textContent=new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})
}
clock();setInterval(clock,30000)
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
function demo(index,title,frames){
 const el=document.querySelector('.art[data-demo="'+index+'"]')
 el.innerHTML='<div class="demohead">'+title+'<span class="tag">SIMULATION</span></div><svg viewBox="0 0 500 240"></svg><div class="controls"><output aria-live="polite"></output><button></button></div>'
 let step=0
 function draw(){
 el.dataset.step=step
 const [graphic,caption,action]=frames(step)
 el.querySelector('svg').innerHTML=graphic
 el.querySelector('output').textContent=caption
 el.querySelector('button').textContent=action
 }
 el.querySelector('button').onclick=()=>{step=1-step;draw()}
 draw()
}
demo(0,'CAM 01 / ENTRANCE',s=>[
'<path fill="#343841" d="M0 240L177 82H323L500 240"/>'+repeat(12,i=>'<path stroke="#525764" d="M250 30L'+(i*80-190)+' 240"/>')+
repeat(6,i=>'<rect x="'+(i<3?i*54:339+(i-3)*54)+'" y="30" width="48" height="128" fill="#272b34"/>')+
'<g transform="translate('+(s?281:190)+' 70)"><circle r="14" fill="#aaa"/><path stroke="#aaa" stroke-linecap="round" stroke-width="14" d="M0 24V74L-19 122M0 74L19 122M-29 57L0 31L35 '+(s?21:59)+'"/><rect x="-42" y="-24" width="89" height="165" fill="none" stroke="'+(s?'#ff692d':'#74d9bd')+'" stroke-width="2"/></g>',
s?'Flagged for human review':'Person detected',''+(s?'Reset':'Next frame')])
demo(1,'KISANMITRA / LEAF',s=>[
'<g transform="rotate(32 250 120)"><path fill="#69af74" d="M250 9Q99 143 250 215Q401 143 250 9"/><path stroke="#284f36" stroke-width="4" d="M250 44V239M250 113L211 80M250 145L301 101M250 178L193 133"/>'+
repeat(8,i=>'<circle cx="'+(221+i*9)+'" cy="'+(90+Math.sin(i*8)*37+i*7)+'" r="'+(5+i%4)+'" fill="#834928" stroke="'+(s?'#ffe366':'#ac8939')+'" stroke-width="3"/>')+'</g>',
s?'Illustrative result · Leaf spots':'Sample leaf image',s?'Reset':'Show spots'])
demo(2,'PHARMACY / INVENTORY',s=>[
repeat(5,i=>'<text font-size="15" fill="#eee" x="28" y="'+(45+i*41)+'">Item '+(i+1)+'</text><rect x="110" y="'+(29+i*41)+'" height="19" rx="4" width="'+([280,s?52:176,210,100,241][i])+'" fill="'+(i===1?'#ff692d':'#8c99d2')+'"/>'),
s?'Item 2 · 13 left · Reorder':'Item 2 · 44 in stock',s?'Restock 31':'Sell 31'])
demo(3,'COURT 02 / HEARINGS',s=>[
 '<g font-family="M,Arial" font-size="17" fill="#c2c5d0">'+
 repeat(3,i=>{
  const y=14+i*74, active=i===(s?2:0)
  return '<rect x="16" y="'+y+'" width="468" height="64" rx="10" fill="'+(active?'#403528':'#242730')+'"/>'+
   '<text x="34" y="'+(y+39)+'">'+['09:30','10:30','11:30'][i]+'</text>'+
   '<text x="135" y="'+(y+39)+'" fill="'+(active?'#ffda90':'#ccc')+'">'+(active?'Case 042':i===1?'Case 057':'Open slot')+'</text>'+
   '<text text-anchor="end" x="463" y="'+(y+39)+'" font-size="14">'+(active?(s?'Rescheduled':'Selected'):i===1?'Scheduled':'Available')+'</text>'
 }).concat('</g>'),
 s?'Case 042 · 11:30':'Case 042 · 09:30',s?'Reset':'Move to 11:30'])
