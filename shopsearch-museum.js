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
  const x = 818, y = 148, width = 124, height = 102;
  flag.width = width;
  flag.height = height;
  const ctx = flag.getContext('2d');
  if (!ctx || photo.naturalWidth !== 1448 || photo.naturalHeight !== 1086) return;
  ctx.drawImage(photo,x,y,width,height,0,0,width,height);
  const original = ctx.getImageData(0,0,width,height);
  const frame = ctx.createImageData(width,height);
  hall.insertBefore(flag,photo.nextSibling);

  // Match object-fit: cover and object-position: 56% top at every viewport size.
  function align() {
    const scale = Math.max(photo.clientWidth/photo.naturalWidth,photo.clientHeight/photo.naturalHeight);
    flag.style.left = (x*scale + (photo.clientWidth-photo.naturalWidth*scale)*.56)+'px';
    flag.style.top = (y*scale)+'px';
    flag.style.width = (width*scale)+'px';
    flag.style.height = (height*scale)+'px';
  }
  new ResizeObserver(align).observe(photo);
  align();

  function ripple(time, strength) {
    for (let col=0;col<width;col++) {
      const distance = col/100;
      const motion = strength * Math.min(1,distance) * Math.min(1,(width-1-col)/22);
      const phase = time*5 - distance*6.6;
      const lift = motion*(6*Math.sin(phase)+1.6*Math.sin(phase*2.2));
      const shade = 1 + motion*.14*Math.cos(phase);
      for (let row=0;row<height;row++) {
        const edge = Math.min(1,row/13,(height-1-row)/13);
        const source = row - lift*edge;
        const pos = (row*width+col)*4;
        const a = (Math.floor(source)*width+col)*4;
        const b = Math.min(a+width*4,original.data.length-4);
        const fraction = source-Math.floor(source);
        const light = original.data[a]>185 ? 1 : shade;
        for (let c=0;c<3;c++) {
          frame.data[pos+c] = light*((1-fraction)*original.data[a+c]+fraction*original.data[b+c]);
        }
        frame.data[pos+3] = 255;
      }
    }
    ctx.putImageData(frame,0,0);
  }

  let visible=false, timer, animation;
  function rest() {
    flag.hidden=true;
    clearTimeout(timer);
    cancelAnimationFrame(animation);
    if (visible && !document.hidden && !reduced.matches) {
      timer=setTimeout(gust,1800+Math.random()*4200);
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
      flag.hidden=false;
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
