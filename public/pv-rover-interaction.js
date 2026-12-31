(() => {
  const stage = document.getElementById('armStage');
  if (!stage || stage.dataset.pvRoverFx === 'ready') return;
  stage.dataset.pvRoverFx = 'ready';
  const move = (event) => {
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    stage.style.setProperty('--pv-scan-x', `${((event.clientX - rect.left) / rect.width) * 100}%`);
    stage.style.setProperty('--pv-scan-y', `${((event.clientY - rect.top) / rect.height) * 100}%`);
    stage.classList.add('pv-rover-tracking');
  };
  stage.addEventListener('pointermove', move, { passive: true });
  stage.addEventListener('pointerleave', () => stage.classList.remove('pv-rover-tracking'), { passive: true });
  stage.addEventListener('pointerdown', (event) => {
    const rect = stage.getBoundingClientRect();
    stage.style.setProperty('--pv-scan-x', `${((event.clientX - rect.left) / rect.width) * 100}%`);
    stage.style.setProperty('--pv-scan-y', `${((event.clientY - rect.top) / rect.height) * 100}%`);
    stage.classList.remove('pv-rover-ping');
    void stage.offsetWidth;
    stage.classList.add('pv-rover-ping');
  });
})();
