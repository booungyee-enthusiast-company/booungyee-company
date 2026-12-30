(() => {
  const audio = document.getElementById('hallway');
  const bell = document.getElementById('school-bell');
  const toggle = document.getElementById('hall-toggle');
  const normalVolume = 0.23;
  const interval = 10 * 60 * 1000;
  let timer;
  audio.volume = normalVolume;
  bell.volume = 0.35;
  toggle.hidden = false;

  function update() {
    toggle.textContent = audio.paused ? '학교 소리 켜기' : '학교 소리 끄기';
    toggle.setAttribute('aria-pressed', String(!audio.paused));
  }
  function restore() {
    audio.volume = normalVolume;
  }
  async function ring() {
    if (audio.paused || !bell.paused) return;
    try {
      bell.currentTime = 0;
      await bell.play();
    } catch {
      restore();
    }
  }
  bell.addEventListener('playing', () => { audio.volume = 0.06; });
  for (const event of ['ended','pause','error']) bell.addEventListener(event, restore);
  audio.addEventListener('playing', () => {
    update();
    if (timer === undefined) timer = setInterval(ring, interval);
  });
  function stopBell() {
    clearInterval(timer);
    timer = undefined;
    bell.pause();
    restore();
    update();
  }
  audio.addEventListener('pause', stopBell);
  audio.addEventListener('error', stopBell);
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
  toggle.addEventListener('click', () => {
    stopWaiting();
    const enable = audio.paused;
    if (enable) play();
    else {
      audio.pause();
      stopBell();
    }
    try { localStorage.setItem('shopsearch.hallway.off', enable ? '0' : '1'); } catch {}
  });
  let muted = false;
  try { muted = localStorage.getItem('shopsearch.hallway.off') === '1'; } catch {}
  if (!muted) {
    document.addEventListener('click', firstGesture);
    document.addEventListener('keydown', firstGesture);
    play();
  }
})();
