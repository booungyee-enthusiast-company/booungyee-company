// Only the visit marks are stored, never an identifier or the visitor's answers.
const tickets = Array.from(document.querySelectorAll('[data-stamp]'));
const punches = Array.from(document.querySelectorAll('.stampbar span'));
const report = document.getElementById('stamp-count');
const storageKey = 'shopsearch.museum.stamps.1';
const visits = new Set();
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if(Array.isArray(saved)) for (const b of tickets)if(saved.includes(b.dataset.stamp))visits.add(b.dataset.stamp);
} catch {}
function paintBook(){
  tickets.forEach((b,i)=>{
    const marked=visits.has(b.dataset.stamp);
    b.setAttribute('aria-pressed',String(marked));
    b.textContent=marked?'✓ 도장 찍었어요':'도장 찍기';
    punches[i].classList.toggle('stamped',marked);
    punches[i].textContent=marked?'★':String(i+1);
    b.hidden=false;
  });
  report.textContent=visits.size===tickets.length?'도장 3개 완성! 숍서치 명예 탐정이 됐어요.':'도장 '+visits.size+'개 / 총 '+tickets.length+'개';
  document.querySelector('.stampbar').hidden=false;
}
function saveBook(){
  try{
    if(visits.size)localStorage.setItem(storageKey,JSON.stringify([...visits]));
    else localStorage.removeItem(storageKey);
  }catch{}
  paintBook();
}
for(const b of tickets)b.addEventListener('click',()=>{
  if(visits.has(b.dataset.stamp))visits.delete(b.dataset.stamp);
  else visits.add(b.dataset.stamp);
  saveBook();
});
document.getElementById('reset-stamps').addEventListener('click',()=>{visits.clear();saveBook()});
paintBook();

for (const exhibit of document.querySelectorAll('.artifact')) {
  const link = exhibit.querySelector('a[download]');
  const note = exhibit.querySelector('.curator');
  link.setAttribute('aria-expanded', 'false');
  link.addEventListener('click', () => {
    note.hidden = false;
    link.setAttribute('aria-expanded', 'true');
  });
  note.querySelector('button').addEventListener('click', () => {
    note.hidden = true;
    link.setAttribute('aria-expanded', 'false');
    link.focus({preventScroll:true});
  });
}

// The development and Play builds use different numbering, so age by release version.
function ageDrives(exhibits) {
  const versions = [...new Set(exhibits.map(item => item.dataset.version))]
    .sort((a,b) => b.localeCompare(a, 'en', {numeric:true}));
  // One step per newer release, capped at the last of the 50 preview stages.
  const ranks = new Map(versions.map((version, rank) => [version, rank]));
  for (const item of exhibits) {
    const stage = Math.min(50, ranks.get(item.dataset.version) + 1);
    const age = (stage - 1) / 49;
    // Eleven incremental amounts of corrosion, starting at stage 40.
    const corrosion = Math.max(0, stage - 39) / 11;
    item.style.setProperty('--corrosion', corrosion.toFixed(5));
    item.style.setProperty('--dust', (corrosion ** 2).toFixed(5));
    item.style.setProperty('--age', age.toFixed(5));
    item.style.setProperty('--shine', (1 - age).toFixed(5));
  }
}
ageDrives(Array.from(document.querySelectorAll('.artifact[data-version]')));

// Animate a small patch of the original sky. The pole stays fixed at x=818.
function installOwlFlag(photo) {
  const hall = photo.parentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const flag = document.createElement('canvas');
  flag.className = 'owl-flag';
  flag.setAttribute('aria-hidden','true');
  const x = 818, y = 148, width = 124, height = 166;
  flag.width = width;
  flag.height = height;
  const ctx = flag.getContext('2d');
  if (!ctx || photo.naturalWidth !== 1448 || photo.naturalHeight !== 1086) return;
  // Separate the dark cloth from the peach sky, retaining the owl and gold stitching.
  const cloth = document.createElement('canvas');
  cloth.width = width;
  cloth.height = height;
  const fabric = cloth.getContext('2d');
  if (!fabric) return;
  fabric.drawImage(photo,x,y,width,height,0,0,width,height);
  const pixels = fabric.getImageData(0,0,width,height);
  const sky = ctx.createImageData(width,height);
  sky.data.set(pixels.data);
  for (let i=3;i<pixels.data.length;i+=4) pixels.data[i]=0;
  // Erase the entire printed silhouette, including its antialiased fringe.
  // Feather only the outer sky margin, independently of the fabric mask.
  for (let row=21;row<=94;row++) {
    const offset=row*width*4;
    for(let col=0;col<=110;col++) {
      const p=offset+col*4;
      const opacity=Math.min(1,(110-col)/8,(row-21)/4,(94-row)/4);
      for(let c=0;c<3;c++) {
        const ambient=pixels.data[offset+112*4+c];
        sky.data[p+c]+=opacity*(ambient-pixels.data[p+c]);
      }
    }
    let left=0, right=105;
    while (left<=right && pixels.data[offset+left*4]>185) left++;
    while (right>=left && pixels.data[offset+right*4]>185) right--;
    for (let col=left;col<=right;col++) {
      pixels.data[offset+col*4+3]=Math.min(255,4*(250-pixels.data[offset+col*4]));
      if (col>left+1 && col<right-1) pixels.data[offset+col*4+3]=255;
    }
  }
  fabric.putImageData(pixels,0,0);
  hall.insertBefore(flag,photo.nextSibling);

  // Match object-fit: cover and object-position: 56% top at every viewport size.
  const trigger=hall.querySelector('.flag-tap');
  const figures=Array.from(document.querySelectorAll('#museum .case img'));
  if(trigger && figures.length) {
    trigger.hidden=false;
    let taps=0, lastTap=-Infinity, nextFigure=0;
    trigger.addEventListener('click',()=>{
      if(hall.querySelector('.escapee')) return;
      const now=performance.now();
      taps=now-lastTap<2000 ? taps+1 : 1;
      lastTap=now;
      if(taps<3) return;
      taps=0;
      const original=figures[nextFigure++ % figures.length];
      const guest=original.cloneNode(false);
      guest.className='escapee';
      guest.alt='';
      guest.removeAttribute('width');
      guest.removeAttribute('height');
      guest.setAttribute('aria-hidden','true');
      hall.append(guest);
      original.style.visibility='hidden';
      function returnHome(){
        original.style.removeProperty('visibility');
        guest.remove();
      }
      setTimeout(returnHome,reduced.matches?2400:7100);
    });
  }
  function align() {
    const scale = Math.max(photo.clientWidth/photo.naturalWidth,photo.clientHeight/photo.naturalHeight);
    if(trigger) {
      trigger.style.left=((x+44)*scale+(photo.clientWidth-photo.naturalWidth*scale)*.56)+'px';
      trigger.style.top=((y+65)*scale)+'px';
      trigger.style.width=112*scale+'px';
      trigger.style.height=121*scale+'px';
    }
    flag.style.left = (x*scale + (photo.clientWidth-photo.naturalWidth*scale)*.56)+'px';
    flag.style.top = (y*scale)+'px';
    flag.style.width = (width*scale)+'px';
    flag.style.height = (height*scale)+'px';
  }
  new ResizeObserver(align).observe(photo);
  align();

  function ripple(time, strength) {
    ctx.putImageData(sky,0,0);
    const slack=1-strength;
    // Keep the hoist fixed. The free end falls and folds inward as wind fades.
    for (let col=0;col<104;col++) {
      const t=col/100;
      const phase=time*5-t*6.6;
      const fold=slack*(1-Math.cos(t*18));
      const dx=col*(1-.66*slack)+1.4*fold;
      const dy=slack*(67*t+5*Math.sin(t*3.14))+
        strength*t*(7*Math.sin(phase)+1.6*Math.sin(phase*2.2));
      const stripWidth=1-.66*slack+.252*slack*Math.sin(t*18);
      ctx.filter='brightness('+(1-.23*fold+.12*strength*t*Math.cos(phase))+')';
      ctx.drawImage(cloth,col,0,1,100,dx,dy,stripWidth+.35,100-12*t*slack);
    }
    ctx.filter='none';
  }

  let visible=false, timer, animation;
  function rest() {
    ripple(0,0);
    clearTimeout(timer);
    cancelAnimationFrame(animation);
    if (visible && !document.hidden && !reduced.matches) {
      timer=setTimeout(gust,1400+Math.random()*3000);
    }
  }
  function gust() {
    const start=performance.now();
    const duration=3200+Math.random()*3500;
    function wave(now) {
      const elapsed=Math.max(0,now-start);
      if (elapsed>=duration) return rest();
      const strength=Math.sin(Math.PI*elapsed/duration)**2;
      ripple(elapsed/1000,strength);

      animation=requestAnimationFrame(wave);
    }
    animation=requestAnimationFrame(wave);
  }
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    rest();
  }).observe(hall);
  reduced.addEventListener('change',rest);
  document.addEventListener('visibilitychange',rest);
  rest();
}
const entrancePhoto=document.querySelector('.portico > img');
if (entrancePhoto) {
  if (entrancePhoto.complete) installOwlFlag(entrancePhoto);
  else entrancePhoto.addEventListener('load',()=>installOwlFlag(entrancePhoto),{once:true});
}

for (const greeter of document.querySelectorAll('.welcomers button')) {
  let resetGreeting;
  greeter.addEventListener('click', () => {
    clearTimeout(resetGreeting);
    greeter.classList.add('greeting');
    resetGreeting = setTimeout(() => greeter.classList.remove('greeting'), 760);
  });
}

function startParade() {
  const host = document.querySelector('.welcomers button');
  const route = document.querySelector('.mascot-route');
  if (!host || !route) return;
  const cast = [
    ['모아 셰프',0,0], ['딱이 탐정',1,1], ['두루 탐정',1,2],
    ['모아 정찰대원',0,1], ['딱이 셰프',1,3], ['두루 경장',1,8],
    ['모아 경장',0,2], ['딱이 정찰대원',1,4], ['두루 셰프',1,6],
    ['모아 탐정',1,0], ['딱이 경장',1,5], ['두루 정찰대원',1,7]
  ];
  function dress(element,[name,sheet,cell]) {
    const row = sheet ? Math.floor(cell/3)*50 : 50;
    element.style.setProperty('--sheet',sheet?'url(museum-parade.png)':'url(museum-welcome.png)');
    element.style.setProperty('--size',sheet?'300% 300%':'300% 100%');
    element.style.setProperty('--place',(cell%3)*50+'% '+row+'%');
    element.dataset.costume=name;
  }
  const line = cast.slice(1).map((_,index)=>{
    const walker = document.createElement('div');
    walker.className='marcher';
    walker.style.setProperty('--beat',(-index*.13)+'s');
    walker.append(document.createElement('i'),document.createElement('i'),document.createElement('i'));
    route.append(walker);
    return walker;
  });
  let lead=0;
  function arrange(){
    dress(host,cast[lead]);
    host.setAttribute('aria-label',cast[lead][0]+'와 인사하기');
    line.forEach((item,i)=>dress(item,cast[(lead+i+1)%cast.length]));
  }
  arrange();
  route.addEventListener('animationiteration',event=>{
    if(event.target!==route || event.animationName!=='parade-pass') return;
    lead=(lead+1)%cast.length;
    arrange();
  });
}
startParade();
