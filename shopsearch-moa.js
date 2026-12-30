(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const moa = document.createElement('canvas');
  moa.id = 'moa-chaser';
  moa.setAttribute('aria-hidden','true');
  moa.hidden = true;
  moa.width = 336;
  moa.height = 300;
  const pen = moa.getContext('2d');
  if (!pen) return;
  document.body.append(moa);
  pen.scale(3,3);
  const ink='#1d3c37', mint='#9de3b5', coat='#ecae51', gold='#ffd16e';
  pen.lineWidth=2.5;
  pen.lineCap='round';
  pen.lineJoin='round';
  function oval(x,y,w,h,color,outline=true) {
    pen.beginPath();
    pen.ellipse(x,y,w,h,0,0,Math.PI*2);
    pen.fillStyle=color;
    pen.fill();
    if (outline) { pen.strokeStyle=ink; pen.stroke(); }
  }
  function line(x,y,u,v,color=ink,width=2.5) {
    pen.beginPath();
    pen.moveTo(x,y);
    pen.lineTo(u,v);
    pen.strokeStyle=color;
    pen.lineWidth=width;
    pen.stroke();
    pen.lineWidth=2.5;
  }
  function paw(x,y,u,v) {
    line(x,y,u,v,ink,10);
    line(x,y,u,v,mint,5);
    oval(u,v,5.8,5.5,mint);
  }
  function draw(phase,grip,angle,reach,blink) {
    pen.clearRect(0,0,112,100);
    const stride=Math.sin(phase)*(1-grip);
    const lift=Math.abs(stride);
    oval(43,94,24-4*lift,2,'#152f2d40',false);
    for (const side of [-1,1]) {
      const foot=43+side*(10+stride*10);
      const ground=88-Math.max(0,side*Math.cos(phase))*9*(1-grip);
      line(43+side*8,74,foot,ground,ink,7);
      oval(foot+2,ground,8,4.6,ink,false);
    }
    pen.save();
    pen.translate(43,71-4*lift+Math.sin(grip*Math.PI)*3);
    pen.rotate(angle);
    paw(-14,-8,-24-6*stride,-2+6*stride);
    oval(0,-3,20,15,coat);
    line(-10,-13,0,-2);line(0,-2,11,-13);line(0,-2,0,10);
    pen.rotate(-angle*.6);
    oval(0,-26,29,21,mint);
    oval(1,-19,10,6,'#fff9dc',false);
    oval(-17,-22,3,3,'#ffae95',false);
    oval(18,-22,3,3,'#ffae95',false);
    for (const eye of [-10,12]) {
      if(blink) line(eye-2,-28,eye+2,-28);
      else oval(eye+1,-28,2.3,2.6,ink,false);
    }
    line(-2,-20,1,-18);line(1,-18,4,-20);
    pen.rotate(.045*stride);
    oval(0,-41,30,14,'#236957');
    oval(0,-53,3.6,3.6,gold);
    oval(0,-45,5,5,gold);
    line(-2,-45,0,-43,ink,1.5);line(0,-43,3,-47,ink,1.5);
    oval(1,-37,33,4,'#38896f');
    pen.restore();
    const lensX=64+stride*3+grip*7,lensY=46-lift*5+grip*6;
    oval(lensX,lensY,14,14,'#edfff83d');
    line(lensX-9,lensY-5,lensX-5,lensY-9,'white',2);
    line(lensX+8,lensY+11,lensX+16,lensY+22,ink,5);
    paw(58,65-lift*4,76+stride*3+grip*15,68-lift*5+(reach-68)*grip);
    if(grip>.2) {
      paw(55,74,76+grip*21,74+(reach+5-74)*grip);
      line(99,reach-8,102,reach-12,'#ffb224',2);
      line(102,reach-3,108,reach-4,'#ffb224',2);
    }
  }
  let x,y,tx,ty,previous,moved,frame,phase=0,grip=0,facing=1,blinkAt=0;
  function hide() {
    cancelAnimationFrame(frame);
    frame=null;
    moa.hidden=true;
    grip=0;
  }
  function chase(now) {
    frame=null;
    const dt=Math.max(0,Math.min(50,now-previous));
    previous=now;
    const dx=tx-x,dy=ty-y,dist=Math.hypot(dx,dy);
    const step=Math.min(dist,dt*Math.min(.43,.115+dist*.002));
    if(dist){x+=dx*step/dist;y+=dy*step/dist}
    const holding=dist<=step && now-moved>=140;
    grip=Math.min(1,Math.max(0,grip+(holding?1:-1)*dt/155));
    phase+=step*.15;
    const w=moa.offsetWidth,unit=w/112;
    if(tx<w) facing=-1;
    else if(tx>innerWidth-w) facing=1;
    else if(Math.abs(dx)>17) facing=Math.sign(dx);
    const left=x-facing*96*unit;
    const top=Math.min(innerHeight-96*unit,Math.max(0,y-68*unit));
    moa.style.transform='translate3d('+left+'px,'+top+'px,0) scaleX('+facing+')';
    if(now>=blinkAt)blinkAt=now+2400+Math.random()*2400;
    draw(phase,grip,(1-grip)*(.2*Math.min(1,dist/70)+.06*Math.sin(phase)),(y-top)/unit,blinkAt-now<110);
    if(grip<1||!holding)frame=requestAnimationFrame(chase);
    else {
      // Blink occasionally without continuously redrawing a stationary mascot.
      frame=null;
      clearTimeout(idle);
      idle=setTimeout(()=>{if(!moa.hidden && frame==null)frame=requestAnimationFrame(chase)},Math.max(60,blinkAt-now-100));
    }
  }
  let idle;
  document.addEventListener('pointermove',event=>{
    if(event.pointerType!=='mouse'||reduced.matches||event.buttons)return hide();
    if(!moa.hidden&&tx===event.clientX&&ty===event.clientY)return;
    clearTimeout(idle);
    tx=event.clientX;ty=event.clientY;moved=performance.now();
    if(moa.hidden){
      x=tx>innerWidth/2?0:innerWidth;
      y=innerHeight-40;
      previous=moved;
      moa.hidden=false;
    }
    grip=0;
    if(frame==null)frame=requestAnimationFrame(chase);
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',hide);
  window.addEventListener('blur',hide);
  window.addEventListener('resize',hide);
  document.addEventListener('visibilitychange',hide);
  reduced.addEventListener('change',hide);
})();
