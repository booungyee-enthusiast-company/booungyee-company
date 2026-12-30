(() => {
  const audio = document.getElementById('hallway');
  const bell = document.getElementById('school-bell');
  const normalVolume = 0.23;
  const interval = 10 * 60 * 1000;
  let timer;
  audio.volume = normalVolume;
  bell.volume = 0.35;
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
    if (timer === undefined) timer = setInterval(ring, interval);
  });
  function stopBell() {
    clearInterval(timer);
    timer = undefined;
    bell.pause();
    restore();
  }
  audio.addEventListener('pause', stopBell);
  audio.addEventListener('error', stopBell);
  function stopWaiting() {
    document.removeEventListener('click', firstGesture);
    document.removeEventListener('keydown', firstGesture);
  }
  function firstGesture(event) {
    if (event.key === 'Tab') return;
    play();
  }
  async function play() {
    try {
      await audio.play();
      stopWaiting();
    } catch { /* Retry on the next gesture. */ }
  }
  document.addEventListener('click', firstGesture);
  document.addEventListener('keydown', firstGesture);
  play();
})();
