// Each version keeps its own selection. Without JavaScript both the PNGs and text remain readable.
const museumViews = document.querySelectorAll('[data-edition]');
for (const edition of museumViews) {
  const pages = Array.from(edition.querySelectorAll('figure'));
  const notes = edition.querySelector('.lesson-notes');
  const controls = edition.querySelector('.reader-controls');
  const buttons = controls.querySelectorAll('button');
  const counter = edition.querySelector('.page-count');
  const pager = edition.querySelector('.pager');
  function selectView(index) {
    const reading = index === pages.length;
    notes.hidden = !reading;
    pages.forEach((p, i) => { p.hidden = i !== index; });
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
    if (pager) {
      pager.hidden = reading;
      counter.textContent = reading ? '' : (index + 1) + ' / ' + pages.length;
      const [back, next] = pager.querySelectorAll('button');
      back.disabled = index === 0;
      next.disabled = index === pages.length - 1;
    }
    edition.classList.toggle('reading', reading);
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => selectView(i)));
  controls.hidden = false;
  selectView(0);
}
function showVersion(){
  const v=document.getElementById(location.hash.substring(1));
  if(v && v.matches('details[data-edition]'))v.open=true;
}
window.addEventListener('hashchange',showVersion);
showVersion();
const gallery=document.querySelector('#enlarge');
const picture=gallery.querySelector('img');
const title=gallery.querySelector('h2');
for (const a of document.querySelectorAll('a.view-slide')){
  a.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||!gallery.showModal)return;
    e.preventDefault();
    picture.src=a.href;
    title.textContent=picture.alt=a.querySelector('img').alt;
    gallery.querySelector('a').href=a.href;
    gallery.showModal();
  });
}
gallery.querySelector('button').onclick=()=>gallery.close();
gallery.onclick=e=>{if(e.target===gallery)gallery.close()};
gallery.onclose=()=>picture.removeAttribute('src');

