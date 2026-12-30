(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const moa = document.createElement('div');
  moa.id = 'moa-chaser';
  moa.setAttribute('aria-hidden','true');
  moa.hidden = true;
  document.body.append(moa);

  let x, y, targetX, targetY, lastMove, lastFrame, animation;
  let facing = 1;
  function hide() {
    cancelAnimationFrame(animation);
    animation = null;
    moa.hidden = true;
    moa.classList.remove('holding');
  }
  function chase(now) {
    animation = null;
    const dt = Math.min(50, Math.max(0, now - lastFrame));
    lastFrame = now;
    const dx = targetX - x, dy = targetY - y;
    const distance = Math.hypot(dx, dy);
    const step = Math.min(distance, dt * .37);
    if (distance) {
      x += dx * step / distance;
      y += dy * step / distance;
    }
    const caught = distance <= step && now - lastMove >= 180;
    moa.classList.toggle('holding', caught);
    const w = moa.offsetWidth, h = moa.offsetHeight;
    if (targetX < w) facing = -1;
    else if (targetX > innerWidth - w) facing = 1;
    else if (Math.abs(dx) > 12) facing = Math.sign(dx);
    const left = x - facing * w * .98;
    const top = Math.max(-h*.53, Math.min(innerHeight - h*.78, y - h*.66));
    moa.style.setProperty('--reach', (y - top - h*.66)+'px');
    moa.style.transform = 'translate3d('+left+'px,'+top+'px,0) scaleX('+facing+')';
    if (!caught) animation = requestAnimationFrame(chase);
  }
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reduced.matches || event.buttons) return hide();
    if (!moa.hidden && targetX === event.clientX && targetY === event.clientY) return;
    targetX = event.clientX;
    targetY = event.clientY;
    lastMove = performance.now();
    if (moa.hidden) {
      x = targetX > innerWidth/2 ? 0 : innerWidth;
      y = innerHeight - 40;
      lastFrame = lastMove;
      moa.hidden = false;
    }
    moa.classList.remove('holding');
    if (animation == null) animation = requestAnimationFrame(chase);
  }, {passive:true});
  document.documentElement.addEventListener('pointerleave', hide);
  window.addEventListener('blur', hide);
  window.addEventListener('resize', hide);
  document.addEventListener('visibilitychange', hide);
  reduced.addEventListener('change', hide);
})();
