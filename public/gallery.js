document.querySelectorAll('.pv-switch').forEach(button=>{
 const frame=button.parentElement
 const title=frame.closest('article').querySelector('h3').textContent
 frame.querySelector('.pv-shot').alt=title+' — concept illustration'
 button.addEventListener('click',()=>{
  const diagram=frame.classList.toggle('diagram')
  button.textContent=diagram?'Show photo':'Show diagram'
  button.setAttribute('aria-pressed',String(diagram))
  frame.querySelector('.pv-shot').setAttribute('aria-hidden',String(diagram))
 })
})
