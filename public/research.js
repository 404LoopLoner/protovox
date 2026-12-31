(() => {
const form=document.querySelector('.research-form'),out=form.querySelector('.research-result')
form.oninput=()=>out.hidden=true
form.onsubmit=e=>{
 e.preventDefault()
 const {name,area,email,message}=Object.fromEntries(new FormData(form))
 const subject=form.dataset.topic+' / '+area
 const text='Hello ProtoVox,\n\nI would like to discuss '+subject+'.\n\n'+message+'\n\n'+name+'\n'+email
 out.querySelector('p').textContent=text
 out.querySelector('a').href='mailto:protovox.tech@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(text)
 out.hidden=false
 out.scrollIntoView({block:'nearest'})
}
})()
