document.querySelectorAll('.concept-view').forEach(button=>{
 const panel=button.parentElement
 const image=panel.querySelector('.concept-pic')
 const caption=document.createElement('span')
 caption.className='render-note'
 caption.textContent='CONCEPT RENDER'
 panel.append(caption)
 button.onclick=()=>{
  const diagram=panel.classList.toggle('show-original')
  image.hidden=caption.hidden=diagram
  button.textContent=diagram?'Show image':'Show diagram'
 }
})
