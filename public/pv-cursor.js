(() => {
  const finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!finePointer || reduceMotion || document.querySelector('.pv-cursor')) return;

  // Glowing ProtoVox pointer with a restrained trail of tiny technical words.
  const cursor = document.createElement('div');
  cursor.className = 'pv-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cursor);
  const trail = document.createElement('canvas');
  trail.className = 'pv-cursor-trail';
  trail.setAttribute('aria-hidden', 'true');
  document.body.appendChild(trail);
  const ctx = trail.getContext('2d');
  let width = 0, height = 0, dpr = 1;
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth; height = window.innerHeight;
    trail.width = Math.round(width * dpr); trail.height = Math.round(height * dpr);
    trail.style.width = `${width}px`; trail.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize(); window.addEventListener('resize', resize, { passive: true });

  const words = ['BUILD', 'CREATE', 'INNOVATE', 'PROTOVOX', '01', '✦'];
  const particles = [];
  let lastX = -100, lastY = -100, x = -100, y = -100, raf = 0, lastSpawn = 0;
  const spawn = (px, py, burst = false) => {
    const count = burst ? 9 : 2;
    for (let i = 0; i < count; i++) {
      if (particles.length > 54) particles.shift();
      particles.push({
        x: px + (Math.random() - .5) * 12,
        y: py + (Math.random() - .5) * 12,
        vx: (Math.random() - .5) * (burst ? 1.8 : .8),
        vy: -Math.random() * (burst ? 1.5 : .7) - .15,
        life: burst ? 1 : .8, decay: .009 + Math.random() * .009,
        size: burst ? 2 + Math.random() * 2 : 1 + Math.random() * 1.5,
        text: Math.random() > .58 ? words[Math.floor(Math.random() * words.length)] : ''
      });
    }
  };
  const draw = () => {
    raf = 0;
    ctx.clearRect(0, 0, width, height);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]; p.x += p.vx; p.y += p.vy; p.life -= p.decay;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, p.life) * .7;
      ctx.shadowBlur = 12; ctx.shadowColor = '#39dfe5';
      if (p.text) {
        ctx.font = '9px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillStyle = '#8cecf0'; ctx.fillText(p.text, p.x + 5, p.y - 4);
      } else {
        ctx.fillStyle = '#65f4ef'; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    if (particles.length) raf = requestAnimationFrame(draw);
  };
  const move = (event) => {
    x = event.clientX; y = event.clientY;
    cursor.style.setProperty('--pv-x', `${x - 24}px`);
    cursor.style.setProperty('--pv-y', `${y - 24}px`);
    cursor.classList.add('is-visible');
    const now = performance.now();
    if (Math.hypot(x - lastX, y - lastY) > 9 && now - lastSpawn > 24) {
      spawn(x, y); lastX = x; lastY = y; lastSpawn = now;
      if (!raf) raf = requestAnimationFrame(draw);
    }
    const stage = event.target.closest && event.target.closest('#armStage');
    if (stage) {
      const rect = stage.getBoundingClientRect();
      stage.style.setProperty('--pv-scan-x', `${((x - rect.left) / rect.width) * 100}%`);
      stage.style.setProperty('--pv-scan-y', `${((y - rect.top) / rect.height) * 100}%`);
      stage.classList.add('pv-rover-tracking');
    } else document.querySelector('#armStage.pv-rover-tracking')?.classList.remove('pv-rover-tracking');
  };
  document.addEventListener('pointermove', move, { passive: true });
  document.addEventListener('pointerover', (event) => {
    if (event.target.closest('a,button,summary,[role="button"],.clickable')) cursor.classList.add('is-hovering');
    else cursor.classList.remove('is-hovering');
  }, { passive: true });
  document.addEventListener('pointerdown', (event) => {
    cursor.classList.add('is-down'); spawn(event.clientX, event.clientY, true);
    if (!raf) raf = requestAnimationFrame(draw);
    const stage = event.target.closest && event.target.closest('#armStage');
    if (stage) { stage.classList.remove('pv-rover-ping'); void stage.offsetWidth; stage.classList.add('pv-rover-ping'); }
  });
  document.addEventListener('pointerup', () => cursor.classList.remove('is-down'));
  document.addEventListener('pointerleave', () => cursor.classList.remove('is-visible'));
  document.addEventListener('pointerenter', () => cursor.classList.add('is-visible'));
})();
