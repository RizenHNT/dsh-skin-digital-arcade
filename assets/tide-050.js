;(()=>{
"use strict";
// Tidal Arcade. No images, fetch, storage or account data. All geometry is local.
function tidalPainter(ctx) {
  const PI = Math.PI, TAU = PI*2, {sin,cos,pow,abs,max,min,sqrt} = Math
  const sat = n => min(1,max(0,n))
  const themes = [
    ['#39f6ff','#147cff','#9754ff','#caffff','#3593ff'],
    ['#d599ff','#8453ff','#fc67ce','#ffedff','#6356ff'],
    ['#3dffce','#00a5bc','#437eff','#defff4','#04d6c9'],
    ['#72baff','#325fff','#6150ff','#f2faff','#279aff']
  ]
  let seed=27849
  const rnd=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0) / 4294967296
  const dust = Array.from({length:270},()=>[rnd(),rnd(),rnd(),rnd()])
  const clouds = Array.from({length:245},()=>[rnd(),rnd(),rnd(),rnd()])
  const mix=(a,b,u)=>a+(b-a)*u
  const {floor}=Math
  function color(a,b,v){
    const n=parseInt(a.slice(1),16),m=parseInt(b.slice(1),16)
    return '#'+[16,8,0].map(i=>Math.round(mix((n>>i)&255,(m>>i)&255,v)).toString(16).padStart(2,'0')).join('')
  }
  const palettes=themes.map(([mint,blue,purple,ice])=>{
    const gradient=['#0a114a',purple,blue,mint,ice,'#ffffff']
    return Array.from({length:101},(_,i)=>{
      const a=min(4,floor(i/20))
      return color(gradient[a],gradient[a+1],i/20-a)
    })
  })
  function dot(x,y,w,c,a=1,h=w) {
    if(a<.012||w<=0)return
    ctx.fillStyle=c;ctx.globalAlpha=min(a,1)
    ctx.fillRect(x-w/2,y-h/2,w,h)
  }
  function line(x,y,u,v,c,a,width=1) {
    ctx.strokeStyle=c;ctx.globalAlpha=min(a,1);ctx.lineWidth=width
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
  }
  function glow(x,y,r,c,a,ry=r) {
    if(r<.5||a<.005)return
    ctx.save()
    ctx.translate(x,y);ctx.scale(1,ry/r)
    const g=ctx.createRadialGradient(0,0,0,0,0,r)
    g.addColorStop(0,c);g.addColorStop(.25,c+'90');g.addColorStop(.6,c+'2b');g.addColorStop(1,c+'00')
    ctx.fillStyle=g;ctx.globalAlpha=min(a,1);ctx.fillRect(-r,-r,2*r,2*r)
    ctx.restore()
  }
  function flare(x,y,k,c,a=1) {
    glow(x,y,21*k,c,.84*a)
    dot(x,y,68*k,c,.46*a,.8*k)
    dot(x,y,22*k,'#ffffff',.94*a,1.3*k)
    dot(x,y,1.2*k,'#ffffff',.9*a,19*k)
    dot(x,y,4*k,'#ffffff',a)
  }
  function arc(r,start,end,c,a,lw=1) {
    ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.globalAlpha=min(a,1)
    ctx.beginPath();ctx.arc(0,0,r,start,end);ctx.stroke()
  }
  function ring(r,t,power,theme,small) {
    const [a,b,c,d]=theme
    const k=r/160
    glow(0,0,1.85*r,b,.55);glow(0,-r*.18,1.34*r,c,.28)
    ctx.save()
    ctx.globalCompositeOperation='lighter'
    arc(r*.88,0,TAU,b,.32,1.5*k)
    arc(r*.96,0,TAU,a,.25,1*k)
    arc(r,0,TAU,a,.18,5*k)
    arc(r,0,TAU,a,.58,k)
    arc(r*1.13,0,TAU,c,.41,.8*k)
    const N=small?80:140
    for(let i=0;i<N;i++) {
      const theta=i*TAU/N-.055*t
      const at=i%5===0,length=(at?.087:.027)*r
      const u=cos(theta),v=sin(theta)
      line(u*1.04*r,v*1.04*r,u*(r*1.04+length),v*(r*1.04+length),at?d:a,at?.55:.26,at?1.22:.77)
      if(i%3===0)dot(u*r*.81,v*r*.81,1.95*k,a,.55)
    }
    for(let i=0;i<8;i++){
      const q=i*PI/4-t*.15
      const tail=i%2?.45:.11
      arc(r*.93,q,q+tail,i%2?b:c,.75,3*k)
      arc(r*1.13,q,q+.16,a,.8,1.4*k)
      dot(cos(q)*r*1.13,sin(q)*r*1.13,4*k,d,.86)
    }
    for(let j=0;j<3;j++){
      const u=t*.68+j*TAU/3+power*.54
      const ink=j===2?c:a
      for(let i=0;i<13;i++)arc(r,u-.066*(i+1),u-.066*i,ink,.88-i*.067,(j===2?4:2.6)*k)
      glow(cos(u)*r,sin(u)*r,45*k,ink,.69)
      flare(cos(u)*r,sin(u)*r,1.18*k,ink)
    }
    ctx.restore()
  }
  // A tapered body made of elliptical cross sections. The stroke of each
  // fluke lags behind the spine. The two fins project on different depth planes.
  function whale(r,t,spin,scatter,theme,lut,small) {
    const [a,b,c,d] = theme
    const phase=t*2.75, k=r/155
    const bend=x=>max(0,.24-x)**2*(.142*sin(phase+1.8*x)-.048)
    const perspective=x=>1+(.027+.042*spin)*x
    const X=(x,z)=>r*(x+.08+z*(.14*spin+.065*sin(t*1.4)))
    const Y=(x,y,z)=>r*(y+bend(x)+z*(-.09+.11*sin(t*1.35)))*perspective(x)
    let idx=0
    const sq=(x,y,z,s,h,a1=1)=>{
      let u=X(x,z),v=Y(x,y,z)
      const n=clouds[idx++%clouds.length]
      if(scatter>.001){
        const d=scatter*(.24+n[0])**2
        u-=r*(1.1+n[2])*d
        v+=r*(n[1]-.5)*d*1.42
        a1*=1-.6*d
      }
      const bright=sat(h+n[3]*.11)*100|0
      dot(u,v,s,lut[bright],a1)
    }
    function sail(x0,y0,x1,y1,x2,y2,width,z,pitch,bright) {
      const n=small?28:44, m=small?9:14
      for(let i=0;i<n;i++){
        const u=i/n, v=1-u
        const x=v*v*x0+2*v*u*x1+u*u*x2
        const y=v*v*y0+2*v*u*y1+u*u*y2+u*u*pitch
        const nx=-(v*(y1-y0)+u*(y2-y1+pitch)),ny=v*(x1-x0)+u*(x2-x1)
        const l=sqrt(nx*nx+ny*ny)||1
        const w=(.42*v+sin(u*PI)**.78)*width
        for(let j=0;j<=m;j++){
          const q=2*j/m-1,edge=abs(q)
          sq(x+nx*q*w/l,y+ny*q*w/l,z+.09*(1-edge),r*(small?.022:.014),bright+.33*edge**3+.052*sin(j*4)+.18*u,.93)
        }
      }
    }
    ctx.save()
    ctx.translate(0,r*.037*sin(phase-.8))
    ctx.rotate(-.235+.038*cos(phase-.4))
    glow(0,0,1.42*r,b,.58,r*.51)
    // Wake, from the tail to open water.
    for(let i=0;i<clouds.length;i++){
      const [p,q,f,h]=clouds[i],u=(p+t*.34)%1
      const x=-.55-1.86*u,y=bend(max(x,-1))+.21*sin(phase+4*x)*(u+.1)+(q-.45)*(.28+u*.47)
      dot(x*r,r*y,(.95+3*f)*k,f>.55?a:c,h*(1-u),(.9+2*f)*k)
      if(i%8===0)line(x*r,y*r,x*r-22*k*h,y*r,f>.4?a:c,(1-u)*.54,.9)
    }
    sail(-.98,.014,-1.16,-.28,-1.54,-.30,.074,.18,-.13*cos(phase),.26)
    sail(-.98,.02,-1.27,.24,-1.46,.22,.073,-.06,.11*cos(phase+.9),.33)
    sail(-.18,-.18,-.34,-.35,-.57,-.27,.057,-.11,.02*sin(phase),.32)
    sail(.44,.18,.62,.54,.1,.66,.061,-.31,-.095*sin(phase),.24)
    const cols=small?88:130,rows=small?37:54
    const cross=u=>{
      // Rounded snout, high brow, tapered tail stock.
      const x=-1.06+2.27*sin(u*PI*.5)
      const f=(x+1.06)/2.27
      const w=(.047+.39*f**1.36+.135*sin(f*PI)**3)*sqrt(sat((1-f**6)*1.26))
      const y=.04-.054*sin(PI*f)-.066*f**4
      return [x,w,y]
    }
    if(scatter<.55){
      ctx.beginPath()
      for(const sign of [-1,1])for(let i=0;i<=cols;i++){
        const [x,w,y]=cross(sign===1?1-i/cols:i/cols)
        ctx.lineTo(X(x,0),Y(x,y+sign*w,0))
      }
      ctx.closePath();ctx.globalAlpha=.96*(1-scatter*1.7);ctx.fillStyle='#051744';ctx.fill()
    }
    for(let i=0;i<=cols;i++){
      const u=i/cols,[x,w,y]=cross(u)
      const cm=sat((x-.53)/.75)
      const size=r*(small?.018:.0122)
      for(let j=0;j<=rows;j++){
        const theta=(j/rows-.5)*PI
        const q=sin(theta),z=w*cos(theta),v=y+w*q
        const rim=pow(abs(q),5), flash=pow(max(0,cos(5*x+t*2.6+theta*.5)),14)
        let tone=.29-.11*q+.31*rim+.055*sin(12*x-2*t+5*theta)+flash*.18
        const stripe=.48-cm*.61
        if(q>stripe&&x>-.58)tone=.65+.13*cos(62*v+7*x)+.08*rim
        if(x>.48&&abs(q-stripe)<.057)tone=.014
        if(j===0||j===rows)tone=.84
        if((i*31+j*3)%53===0&&q<0)tone=.88
        const eye=((x-.59)/.063)**2+((v-.02)/.061)**2
        if(eye<1.28)tone=eye<.86?0:.65
        sq(x,v,z,size,tone,1)
      }
    }
    sail(.32,.15,.07,.57,-.47,.56,.092,.4,.122*sin(phase+.25),.29)
    if(scatter<.35){
      const ex=X(.586,.38),ey=Y(.59,.014,.38)
      dot(ex,ey,k*13,'#031029');dot(ex+1,ey-k,k*5.4,d);glow(ex,ey,10*k,a,.31)
      for(const [i,x] of [.12,-.59,.81].entries()){
        const [u,w,y]=cross(2/PI*Math.asin((x+1.06)/2.27))
        flare(X(u,0),Y(u,y-w,0),k*.71,d,.64+.34*sin(t*3+i*1.4))
      }
    }
    ctx.restore()
  }
  return function paint({w,h,t=0,mode=0,art=false,cx=w*.68,cy=h*.46,r=min(w*.222,h*.335),mx=0,my=0,hit=4,hx=cx,hy=cy,enter=8,dim=1,lite=false}) {
    if(w<10||h<10||r<2)return
    const small=lite||w<530||r<85,theme=themes[mode]||themes[0]
    const [a,b,c,d,f]=theme
    const scatter=(1-sat(enter/.93))**3, power=(1-sat(hit/1.2))**2
    const x=cx+r*mx*.056, y=cy+r*my*.07
    ctx.save();ctx.clearRect(0,0,w,h)
    ctx.globalCompositeOperation='source-over'
    const sx=r/160
    glow(x,y,r*2.85,b,.34,r*1.8)
    glow(x-r*.72,y+r*.55,r*1.44,c,.23,r*.92)
    for(let i=0;i<(small?120:260);i++){
      const [u,v,z,j]=dust[i]
      const dx=((u-.008*t*(.28+z)+1000)%1)*w+z*mx*10,dy=((v+t*.011*(j-.51)+1000)%1)*h+z*my*10
      const bright=(.35+.56*z)*(.73+.26*sin(j*8+t*(1.2+z*1.8)))*dim
      const size=(small?.75:1)*(z**5*3.25+.85)
      dot(dx,dy,size,j>.73?c:(z>.88?d:a),bright)
      if(i%23===0){dot(dx,dy,1,d,bright,10);dot(dx,dy,10,d,bright,1)}
    }
    ctx.save();ctx.translate(x,y)
    ring(r*(1-scatter*.26),t,scatter+power,theme,small)
    ctx.restore()
    // Curved, perspective-projected matrix. Advect the samples towards the camera.
    const horizon=art?cy+r*.53:cy+r*.54
    const bottom=max(28,h-horizon)
    const columns=small?58:min(144,Math.ceil(w/8)),rows=small?19:29
    ctx.save()
    ctx.globalCompositeOperation='lighter'
    glow(x,horizon,r*2,a,.46,r*.091)
    line(0,horizon,w,horizon,b,.48,.9)
    for(let j=0;j<rows;j++){
      const v=(j/rows+t*.128)%1,dep=.26+.88*v*v
      const centre=horizon+bottom*(v*v*1.36)
      const shift=(x/w-.5)*.56
      const fade=sat(v*10)*sat(6*(1-v))
      for(let i=-columns;i<columns;i++){
        const u=i/columns+shift
        const dx=x+u*w*dep*1.89
        if(dx<0||dx>w)continue
        const rr=(dx-x)/r
        const wave1=sin(6.1*u+v*4.64+t*1.65),wave2=cos(12*u-9*v+t*1.35)
        const wave=(.62*wave1+.38*wave2)
        const dy=centre+min(r*.42,bottom*.32)*wave*(.4+sat(abs(rr*.75))*.95)-power*15*cos(rr*3)
        const stripe=pow(sat(cos(rr*1.8-v*5.2+t*1.5)),9)
        const weight=(.36+.52*wave**2+.46*stripe)*(.44+.55*v)*fade
        const wt=(small?.9:1.05)+dep*(1.26+stripe*.95)
        const col=stripe>.78?d:wave<-.25?a:wave>.38?c:f
        dot(dx,dy,wt,col,weight*.94,wt*(.5+v*.4))
      }
    }
    ctx.restore()
    // Orbital trajectories, sweeping fragments, moving depth cues.
    ctx.save();ctx.translate(x,y);ctx.rotate(-.33+my*.1)
    for(let k=0;k<2;k++){
      ctx.save()
      if(k)ctx.rotate(.66)
      const rx=r*(k?1.54:1.82),ry=r*(k?.43:.315)
      ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,TAU)
      ctx.strokeStyle=k?c:a;ctx.globalAlpha=k?.45:.52;ctx.lineWidth=.8;ctx.stroke()
      const phase=(k?-1:1)*t*(k?1.55:1.17)+k
      for(let i=0;i<48;i++){
        const angle=phase-i*.009*(k?-1:1)
        dot(cos(angle)*rx,sin(angle)*ry,max(.85,2.4*sx)*(1-i/66),k?c:a,1-i/48)
      }
      flare(cos(phase)*rx,sin(phase)*ry,max(.45,sx*.96),k?c:a)
      ctx.restore()
    }
    ctx.restore()
    for(let j=0;j<(small?45:110);j++){
      const [p,q,v,z]=clouds[j]
      const theta=p*TAU+t*.13*(q+.4)
      const rad=r*(.79+((v+t*.14)%1)*1.29)
      const px=x+cos(theta)*rad*1.11,py=y+sin(theta)*rad*.89
      const bright=.72+sin(q*6+t*2.38)*.28
      const size=(1.7+7.8*z**4)*min(1,sx+.26)
      if(z>.91)glow(px,py,18,a,.42*bright)
      dot(px,py,size,q>.52?a:c,bright*.84)
      if(q>.83)dot(px+1.5,py-1.5,size*.58,d,.82)
    }
    // On the start screen the same swimmer crosses the gate and exits as a
    // stream of pixels. Its resting position is reserved for the owner's artwork.
    if(!art||enter<1.85) {
      const depart=art?sat((enter-1.02)/.83):0
      const swim=art?.65:.96
      const shift=art?(-.39*scatter+1.78*depart*depart):0
      ctx.save()
      ctx.translate(x+r*(sin(t*.82)*.07+shift),y+r*(-.048+sin(t*1.6)*.055-depart*.54))
      whale(r*swim,t,mx,Math.max(scatter,depart**2),theme,palettes[mode]||palettes[0],small)
      ctx.restore()
    }
    if(power>.001) {
      const rad=r*(.025+2.55*(1-power))
      ctx.save();ctx.translate(hx,hy);ctx.globalCompositeOperation='lighter'
      arc(rad,0,TAU,a,power*.95,2*power+.45)
      arc(rad*.91,0,TAU,d,power*.63,.8)
      for(const [p,q,u,v] of clouds.slice(0,80)){
        const theta=p*TAU,len=rad*(.32+.69*q)
        dot(cos(theta)*len,sin(theta)*len,(1+v*7)*power,u>.5?c:a,power)
      }
      ctx.restore()
    }
    ctx.restore()
  }
}

function installTide() {
  const key=Symbol.for('dsh.arcade.tide.050')
  const body=document.body
  if(!body||window[key]||typeof ResizeObserver!=='function')return ()=>{}
  const media=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const selector='[data-whale-scene],.sd-desk .sd-empty'
  const dict=new Map()
  const active=()=>body.hasAttribute('data-dsh-arcade')
  let scheduled=0
  function attach(host){
    const canvas=document.createElement('canvas')
    let g
    try{g=canvas.getContext('2d',{alpha:true})}catch{}
    if(!g)return
    const art=host.hasAttribute('data-whale-scene'),portrait=art?host.querySelector('[data-whale-art]'):null
    const parent=art?host:host.closest('.sd-desk')
    if(!parent)return
    const paint=tidalPainter(g)
    const view={w:0,h:0,cx:0,cy:0,r:0,art,mode:0,t:0,mx:0,my:0,enter:0,hit:5}
    let gate=null,visible=true,frame=0,last=0,idle=performance.now(),px=0,py=0,prevMode=-1,budget=0,dpr=1
    canvas.className='dsh-tide-surface'
    canvas.setAttribute('aria-hidden','true')
    host.appendChild(canvas)
    function wake(reset){
      if(reset===true)last=0
      if(!frame&&!document.hidden&&visible&&host.isConnected&&view.w>0&&view.h>0)frame=requestAnimationFrame(tick)
    }
    function tick(now){
      frame=0
      if(document.hidden||!visible||!host.isConnected||!view.w||!view.h)return
      const reduce=media?.matches
      const interval=Math.max(now-idle>45000?82:(view.w<540?40:30),budget)
      if(!reduce&&last&&now-last+.2<interval){wake();return}
      const dt=last?Math.min(.12,(now-last)*.001):0
      last=now
      view.t+=dt; view.enter=art&&gate&&gate.currentTime!=null?(gate.playState==='finished'?2:gate.currentTime*.001):view.enter+dt; view.hit+=dt
      const amount=1-Math.exp(-7*dt)
      view.mx+=(px-view.mx)*amount;view.my+=(py-view.my)*amount
      const start=performance.now()
      g.setTransform(dpr,0,0,dpr,0,0)
      paint(reduce?{...view,hit:8,enter:8,mx:0,my:0,t:1.23}:view)
      const time=performance.now()-start
      // Slow devices drop detail and target fewer frames instead of blocking input.
      if(time>15)budget=Math.min(80,budget+8)
      else if(time<8)budget=Math.max(0,budget-2)
      view.lite=budget>=48
      if(!reduce)wake()
    }
    function size(){
      const {width:w,height:h,left,top}=canvas.getBoundingClientRect()
      const rec=portrait?.getBoundingClientRect()
      // Measure the resting frame even while the host's entrance CSS is scaling it.
      const pos=art&&portrait&&portrait.offsetParent===host?
        {left:left+portrait.offsetLeft,top:top+portrait.offsetTop,width:portrait.offsetWidth,height:portrait.offsetHeight}:rec
      if(w<2||h<2){view.w=view.h=0;return}
      const wide=w>=720&&h>=210,stack=!wide&&h>=336
      host.dataset.tide=art?'art':wide?'wide':stack?'stack':'compact'
      const box=art&&pos?[pos.left+pos.width/2-left,pos.top+pos.height*.442-top,
        Math.min(pos.width*.495,pos.height*.464)]:
        wide?[w*.718,h*.46,Math.min(w*.146,h*.366,294)]:
        stack?[w*.5,(h-148)*.49,Math.min(w*.237,(h-150)*.375,210)]:
        [w*.79,h*.45,Math.min(w*.124,h*.32)]
      Object.assign(view,{w,h,cx:box[0],cy:box[1],r:box[2]})
      dpr=Math.min(window.devicePixelRatio||1,w<530?1.65:1.45,Math.sqrt(1390000/(w*h)))
      const pw=Math.round(w*dpr),ph=Math.round(h*dpr)
      if(pw!==canvas.width||ph!==canvas.height){canvas.width=pw;canvas.height=ph}
      wake(true)
    }
    function arrive(){
      if(!art||!portrait||media?.matches)return
      const illustration=portrait.querySelector('[data-whale-portrait]')
      if(!illustration?.animate)return
      gate?.cancel()
      gate=illustration.animate([
        {opacity:0,clipPath:'inset(0 0 100% 0)',offset:0},
        {opacity:0,clipPath:'inset(0 0 100% 0)',offset:.6},
        {opacity:1,clipPath:'inset(0 0 0% 0)',offset:1}
      ],{duration:1780,easing:'linear'})
    }
    function reset(full=true){
      view.hx=view.cx;view.hy=view.cy
      idle=performance.now()
      if(full){view.enter=0;arrive()}
      view.hit=0;wake(true)
    }
    function mode(){
      const menu=parent.querySelector('[data-arcade-start-menu]')
      const index=art?Number(menu?.dataset.selectedOption||1)-1:
        Array.from(parent.querySelectorAll('.sd-unit')).findIndex(n=>n.getAttribute('aria-pressed')==='true')
      view.mode=([0,1,2,3].includes(index)?index:0)
      if(view.mode!==prevMode){
        if(prevMode>=0)reset(!art)
        prevMode=view.mode
        host.dataset.spectrum=String(view.mode)
        wake(true)
      }
    }
    function aim(e){
      if(media?.matches||!visible)return
      idle=performance.now()
      const rect=canvas.getBoundingClientRect()
      px=Math.max(-1,Math.min(1,((e.clientX-rect.left)/view.w-.5)*2))
      py=Math.max(-1,Math.min(1,((e.clientY-rect.top)/view.h-.5)*2))
    }
    const rest=()=>{px=0;py=0}
    function pulse(e){
      if(media?.matches||e.button!==0||e.target.closest('input,textarea,select,[contenteditable="true"]'))return
      aim(e)
      const rect=canvas.getBoundingClientRect()
      view.hx=e.clientX-rect.left;view.hy=e.clientY-rect.top
      view.hit=0
      if(art&&e.target.closest('[data-whale-art]')){view.enter=0;arrive()}
      wake()
    }
    const ro=new ResizeObserver(size)
    ro.observe(host)
    if(art&&portrait)ro.observe(portrait)
    const io=typeof IntersectionObserver==='function'?new IntersectionObserver(list=>{
      visible=!!list.at(-1)?.isIntersecting
      if(visible)wake(true)
    }):null
    io?.observe(host)
    const mo=new MutationObserver(mode)
    mo.observe(parent,{attributes:true,subtree:true,attributeFilter:['aria-pressed','data-selected-option']})
    host.addEventListener('pointermove',aim,{passive:true})
    host.addEventListener('pointerleave',rest,{passive:true})
    host.addEventListener('pointerdown',pulse,{passive:true})
    const revive=()=>{if(media?.matches)gate?.cancel();wake(true)}
    window.addEventListener('resize',size,{passive:true})
    document.addEventListener('visibilitychange',revive)
    media?.addEventListener?.('change',revive)
    dict.set(host,{canvas,reset,dispose(){
      ro.disconnect();io?.disconnect();mo.disconnect();gate?.cancel()
      host.removeEventListener('pointermove',aim)
      host.removeEventListener('pointerleave',rest)
      host.removeEventListener('pointerdown',pulse)
      window.removeEventListener('resize',size)
      document.removeEventListener('visibilitychange',revive)
      media?.removeEventListener?.('change',revive)
      if(frame)cancelAnimationFrame(frame)
      canvas.remove();delete host.dataset.tide;delete host.dataset.spectrum
    }})
    size();mode();arrive()
  }
  function sync(){
    scheduled=0
    for(const [host,rec] of dict)if(!active()||!host.isConnected||rec.canvas.parentElement!==host||!host.matches(selector)){
      rec.dispose();dict.delete(host)
    }
    if(active())for(const host of body.querySelectorAll(selector))if(!dict.has(host))attach(host)
  }
  const queue=()=>{if(!scheduled)scheduled=requestAnimationFrame(sync)}
  const observer=new MutationObserver(list=>{
    if(list.some(m=>m.type==='attributes'||(dict.size&&m.removedNodes.length&&[...dict.values()].some(r=>!r.canvas.isConnected))
      ||(active()&&Array.from(m.addedNodes).some(n=>n.nodeType===1&&(n.matches(selector)||n.querySelector(selector))))))queue()
  })
  observer.observe(body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-dsh-arcade']})
  function spark(e){
    if(media?.matches||!active()||e.button!==0)return
    const target=e.target.closest?.('.sd-unit,.sd-picks button,.sd-nav button,.sd-composer button,[data-arcade-option],.arcade-bar button,[data-disclosure-row]')
    if(!target||target.disabled||!target.animate)return
    target.animate([{filter:'brightness(1.55)'},{filter:'brightness(1)'}],{duration:370,easing:'ease-out'})
  }
  document.addEventListener('pointerdown',spark,{capture:true,passive:true})
  const stop=()=>{
    observer.disconnect()
    if(scheduled)cancelAnimationFrame(scheduled)
    document.removeEventListener('pointerdown',spark,true)
    for(const r of dict.values())r.dispose()
    dict.clear()
    delete window[key]
  }
  window[key]={stop,replay(){for(const r of dict.values())r.reset()}}
  sync()
  return stop
}

installTide()
})()
