(() => {
  if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (document.querySelector('.pv-cursor')) return;

  const cursor = document.createElement('div');
  cursor.className = 'pv-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cursor);
  document.documentElement.classList.add('pv-cursor-ready');

  let x = -100, y = -100, raf = 0;
  const move = (event) => {
    x = event.clientX - 24;
    y = event.clientY - 24;
    if (!raf) raf = requestAnimationFrame(() => {
      cursor.style.setProperty('--pv-x', `${x}px`);
      cursor.style.setProperty('--pv-y', `${y}px`);
      cursor.classList.add('is-visible');
      raf = 0;
    });
  };
  document.addEventListener('pointermove', move, { passive: true });
  document.addEventListener('pointerover', (event) => {
    if (event.target.closest('a,button,summary,[role="button"],.clickable')) cursor.classList.add('is-hovering');
    else cursor.classList.remove('is-hovering');
  }, { passive: true });
  document.addEventListener('pointerdown', () => cursor.classList.add('is-down'));
  document.addEventListener('pointerup', () => cursor.classList.remove('is-down'));
  document.addEventListener('pointerleave', () => cursor.classList.remove('is-visible'));
  document.addEventListener('pointerenter', () => cursor.classList.add('is-visible'));
})();
