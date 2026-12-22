(()=>{
const projects=window.PROTOVOX_PROJECTS||[];
const params=new URLSearchParams(location.search);
const id=params.get('id');
const p=projects.find(x=>x.slug===id);
if(!p){location.replace("projects.html");return;}
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
document.title=p.kit+' | ProtoVox';
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.scrollTo({top:0,behavior:'instant'});
const image=document.createElement('img');
image.alt=p.kit+' concept'; image.src='kit-'+(projects.indexOf(p)+1)+'.webp';image.className='kit-photo';
const note=document.createElement('small');note.textContent='Concept image · See listed contents for included items.';note.className='photo-note';
const gallery=document.createElement('div');gallery.className='kit-gallery';gallery.append(image,note);$('#project-kit').prepend(gallery);
$('#kitTitle').setAttribute('role','heading');$('#kitTitle').setAttribute('aria-level','1');
$('#kitTitle').textContent=p.kit;$('#kitCode').textContent=`MATCHED KIT / ${String(projects.indexOf(p)+1).padStart(3,'0')}`;
$('#kitDescription').textContent=p.kitdesc;$('#kitPrice').textContent=p.price;
$('#kitContents').innerHTML=p.contents.map(x=>`<li>${esc(x)}</li>`).join('');
const kit=$('#project-kit'),panel=$('#checkoutPanel');
const idx=projects.indexOf(p),digital=[1,4,6,8].includes(idx)
const [audience,skills,needs,result]=[
 ['Students exploring IoT and environmental sensing','Sensor wiring, threshold settings and Wi-Fi messaging','Computer with an ESP32 programming environment, a compatible power source and Wi-Fi for online alerts.','A tabletop sensor station that triggers alerts and logs changes.'],
 ['Students learning signal processing and Python','Filtering, feature extraction and classification','Computer with Python and a notebook environment. The included data is synthetic.','A dashboard that compares predicted and known signal categories.'],
 ['Robotics teams familiar with basic programming','Motion sensing, motor control and steering','Computer with Arduino IDE, suitable batteries and assembly tools. Confirm any wireless modules needed for your build.','A two-wheel robot controlled by hand movements.'],
 ['Students investigating renewable energy and IoT','Light sensing, voltage and current measurement, data logging','Computer with ESP32 support, compatible power supply and a steady light source. Confirm the optional servo if you want motorised movement.','A comparison of measured solar power at different panel angles.'],
 ['Students exploring image recognition','Image preparation, model training and testing','Computer with Python and OpenCV. A camera is optional for live images.','A leaf image classifier with a record of its test results.'],
 ['First-time builders exploring automation','Motion detection, timing logic and LED control','Computer with ESP32 support and a compatible USB power source. Use only the low-voltage demo load.','A model room light that responds to movement.'],
 ['Students building a first web application','Interface design, data modelling and search','Computer, browser, code editor and a development database. Hosting is separate.','A searchable campus lost-and-found prototype.'],
 ['Students with experience in sensors and data logging','Probe calibration, sampling and trend analysis','Computer with ESP32 support, test containers and reference solutions. The pack includes a calibration checklist, not the solutions.','A dashboard that compares pH and turbidity over time.'],
 ['Beginners interested in Python and voice interfaces','Speech recognition, command matching and audio feedback','Computer with Python, a microphone and audio output.','A voice assistant that handles a small set of approved commands.']
][idx]
const format=digital?'Digital learning pack':'Physical hardware kit'
$('#kitCode').textContent=format+'  /  '+p.domain
$('#priceNote').textContent='Indicative price per '+(digital?'pack':'kit')+' · '+p.level
$('#kitFacts').innerHTML='<h3>Product details</h3>'+[['Designed for',audience],['Skills you’ll practise',skills],['Finished project',result]].map(([k,v])=>'<div><b>'+k+'</b><span>'+esc(v)+'</span></div>').join('')
$('#buyDetails').innerHTML=[['What you’ll need',needs],['Product notes',p.kitdesc],['Delivery & support',digital?'This pack contains digital resources only. ProtoVox will confirm the file format and access instructions by email.':'ProtoVox will confirm parts, shipping charges and estimated dispatch time for your PIN code. Confirm any substitutions before payment.']].map(([k,v])=>'<h3>'+k+'</h3><p>'+esc(v)+'</p>').join('')+'<a href="mailto:protovox.tech@gmail.com">Ask about compatibility or returns →</a>'
$('#purchaseTitle').textContent=p.kit
$('#deliveryNote').textContent=digital?'Digital delivery. Availability and final price are confirmed before payment.':'Shipping is extra if applicable. Availability and final price are confirmed before payment.'
$('#askKit').onclick=()=>location.href='project-detail.html?id='+encodeURIComponent(id)
const form=$('#kitOrderForm'),qty=$('#qty'),review=$('#review'),status=$('#orderStatus'),email=$('#emailOrder'),buy=$('#buyKit'),place=$('#placeOrder')
let unit=Number(p.price.replace(/\D/g,'')),money=v=>'₹'+v.toLocaleString('en-IN')
let payload,busy=false,complete=false
if(window.pvClient && location.protocol!=="file:") window.pvClient.from("pv_products").select("price,stock").eq("slug",id).maybeSingle().then(({data})=>{if(data){unit=data.price;p.price=money(unit);$("#kitPrice").textContent=p.price;$("#priceNote").textContent=(data.stock?"Available":"Out of stock")+" · "+p.level;update()}})
for(const k of ['city','pin']){
 const field=form.elements[k];field.required=!digital;field.disabled=digital;field.parentElement.hidden=digital
}
function edit(){
 if(busy||complete)return
 payload=null;form.hidden=false;review.hidden=true;email.hidden=true;status.textContent=''
}
function update(){
 edit()
 const valid=qty.checkValidity()
 $('#subtotal').textContent=valid?money(unit*qty.valueAsNumber):'Choose 1–10'
 $('#minus').disabled=+qty.value<=1
 $('#plus').disabled=+qty.value>=10
}
qty.oninput=update
$('#minus').onclick=()=>{qty.stepDown();update()}
$('#plus').onclick=()=>{qty.stepUp();update()}
update()
function reveal(el){el.scrollIntoView({block:'start',behavior:'instant'})}
buy.onclick=()=>{
 if(!qty.reportValidity())return
 panel.classList.add('open');buy.setAttribute('aria-expanded','true');reveal(panel)
 if(!form.hidden)form.elements.name.focus({preventScroll:true})
}
$('#editOrder').onclick=()=>{edit();reveal(panel)}
form.onsubmit=e=>{
 e.preventDefault()
 if(!qty.reportValidity())return
 const fields=Object.fromEntries(new FormData(form))
 for(const k of Object.keys(fields))fields[k]=fields[k].trim()
 for(const k of digital?['name']:['name','city']){
 if(!fields[k]){const el=form.elements[k];el.setCustomValidity('Please fill in this field.');el.reportValidity();el.oninput=()=>el.setCustomValidity('');return}}
 payload={...fields,project:p.title,kit:p.kit,quantity:+qty.value,indicativePrice:p.price,subtotal:money(unit*qty.valueAsNumber),format}
 $('#summary').textContent=[p.kit+' × '+payload.quantity+' · '+payload.subtotal+' estimated',fields.name,fields.email,fields.phone,digital?'Digital delivery':fields.city+' · '+fields.pin,fields.notes].filter(Boolean).join('\n')
 form.hidden=true;review.hidden=false;reveal(panel)
}
place.onclick=async()=>{
 if(!payload||busy||complete)return
 busy=true;status.textContent='Placing your order…'
 const controls=[place,$('#editOrder'),qty,$('#plus'),$('#minus'),buy]
 controls.forEach(el=>el.disabled=true)
 let saved=false
 try{saved=(await window.protoSaveRequest?.('kit_order',payload))?.ok===true}catch{}
 busy=false
 if(saved){
 complete=true;review.hidden=true;form.reset();buy.textContent='Order submitted'
 status.textContent='Order submitted for '+payload.quantity+' × '+p.kit+'. ProtoVox will confirm the details by email. No payment has been taken.'
 }else{
 controls.forEach(el=>el.disabled=false)
 $('#plus').disabled=+qty.value>=10;$('#minus').disabled=+qty.value<=1
 status.textContent='Online confirmation is unavailable. Check for any previous confirmation before sending your order by email.'
 email.href='mailto:protovox.tech@gmail.com?subject='+encodeURIComponent('ProtoVox order — '+p.kit)+'&body='+encodeURIComponent($('#summary').textContent)
 email.hidden=false
 }
 reveal(panel)
}
const menu=document.querySelector('.menu-toggle'),mobile=document.querySelector('.mobile-nav');
menu?.addEventListener('click',()=>{const open=mobile.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});
mobile?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>mobile.classList.remove('open')));
})();