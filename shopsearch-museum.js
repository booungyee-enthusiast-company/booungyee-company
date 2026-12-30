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
