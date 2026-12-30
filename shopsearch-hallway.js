(() => {
  const audio = document.getElementById('hallway');
  const toggle = document.getElementById('hall-toggle');
  audio.volume = 0.23;
  toggle.hidden = false;
  function update() {
    toggle.textContent = audio.paused ? '복도 소리 켜기' : '복도 소리 끄기';
    toggle.setAttribute('aria-pressed', String(!audio.paused));
  }
  function stopWaiting() {
    document.removeEventListener('click', firstGesture);
    document.removeEventListener('keydown', firstGesture);
  }
  function firstGesture(event) {
    if (toggle.contains(event.target) || event.key === 'Tab') return;
    play();
  }
  async function play() {
    try {
      await audio.play();
      stopWaiting();
    } catch {
      update();
    }
  }
  audio.addEventListener('playing', update);
  audio.addEventListener('pause', update);
  toggle.addEventListener('click', () => {
    stopWaiting();
    if (audio.paused) play();
    else audio.pause();
  });
  let muted = false;
  try { muted = localStorage.getItem('shopsearch.hallway.off') === '1'; } catch {}
  toggle.addEventListener('click', () => {
    try { localStorage.setItem('shopsearch.hallway.off', audio.paused ? '1' : '0'); } catch {}
  });
  if (!muted) {
    document.addEventListener('click', firstGesture);
    document.addEventListener('keydown', firstGesture);
    play();
  }
})();
