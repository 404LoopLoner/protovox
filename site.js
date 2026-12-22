/* Shared navigation, accessible enquiry forms and interaction helpers. */
(() => {
 'use strict';
 const $=(s,r=document)=>r.querySelector(s);
 const $$=(s,r=document)=>[...r.querySelectorAll(s)];
 const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const projectData=window.PROTOVOX_PROJECTS||[];
 const projectsById=new Map(projectData.map(p=>[p.slug,p]));
 const money=p=>p?.price || 'Request a quote';
 const routes={
  contact:{label:'General',title:'Contact ProtoVox',intro:'Tell us what you would like to discuss.',id:'generalEnquiryForm'},
  workshop:{label:'Workshop',title:'Workshop enquiry',intro:'Tell us about the audience and programme you would like to arrange.',id:'workshopBookingForm'},
  idea:{label:'Project idea',title:'Submit your project idea',intro:'Describe the problem you want to solve and the technology you want to explore.',id:'ideaForm'},
  help:{label:'Technical help',title:'Technical support enquiry',intro:'Describe your technical issue, what you tested and what help you need.',id:'helpForm'},
  internship:{label:'Internship',title:'Internship interest',intro:'Express an interest in a domain. An enquiry is not a confirmed internship or placement.',id:'internshipForm'},
  research:{label:'Research',title:'Research collaboration enquiry',intro:'Describe a research question or collaboration interest.',id:'rdInquiryForm'},
  kit_order:{label:'Kit',title:'Request kit details',intro:'Ask about exact contents, price, availability and guidance. No purchase or payment is made here.',id:'kitOrderForm'},
  project_enquiry:{label:'Project',title:'Project enquiry',intro:'Share a specific engineering project or learning goal.',id:'projectEnquiryForm'}
 };
 const opt=(items,selected='')=>items.map(item=>{
  const [value,label]=Array.isArray(item)?item:[item,item];
  return '<option value="'+escape(value)+'"'+(value===selected?' selected':'')+'>'+escape(label)+'</option>';
 }).join('');
 const field=(label,name,opts={})=>{
  const full=opts.full?' full':'',req=opts.required?' required':'',value=escape(opts.value??''),ph=opts.placeholder?' placeholder="'+escape(opts.placeholder)+'"':'';
  const attr=' name="'+escape(name)+'"'+req+(opts.maxlength?' maxlength="'+opts.maxlength+'"':'');
  let control;
  if(opts.options)control='<select'+attr+'><option value="">Choose an option</option>'+opt(opts.options,opts.value)+'</select>';
  else if(opts.textarea)control='<textarea'+attr+ph+' rows="'+(opts.rows||4)+'">'+value+'</textarea>';
  else control='<input type="'+(opts.type||'text')+'"'+attr+ph+' value="'+value+'"'+(opts.min!==undefined?' min="'+opts.min+'"':'')+(opts.max!==undefined?' max="'+opts.max+'"':'')+(opts.autocomplete?' autocomplete="'+opts.autocomplete+'"':'')+'>';
  return '<label class="field'+full+'"><span>'+escape(label)+(opts.required?' *':'')+'</span>'+control+(opts.note?'<small>'+escape(opts.note)+'</small>':'')+'</label>';
 };
 const domains=['ECE','Robotics','AI & ML','Mechatronics','CSE','Other / Interdisciplinary'];
 const technology=['Robotics','IoT','AI / machine learning','Electronics / PCB','Embedded systems','Mechanical design','Software / web','Sustainability','Not sure yet'];
 function formMarkup(type,initial={}){
  if(!Object.prototype.hasOwnProperty.call(routes,type))type='contact';
  const route=routes[type];
  const parts=[field('Full name','name',{required:true,maxlength:120,autocomplete:'name',placeholder:'Your name'}),
   field('Email address','email',{required:true,type:'email',maxlength:180,autocomplete:'email',placeholder:'name@example.com'})];
  if(type==='workshop'){
   parts.push(field('Phone','phone',{required:true,type:'tel',maxlength:60,autocomplete:'tel'}),field('Institution','institution',{required:true,maxlength:180,placeholder:'School / college / organization'}),field('Number of students','students',{required:true,type:'number',min:1,max:5000,value:initial.students||''}),field('Workshop type','type',{required:true,options:['Robotics fundamentals','Embedded electronics','IoT & connected systems','AI / software','Advanced interdisciplinary build','Custom workshop'],value:initial.topic||''}),field('Learning goals and preferred dates','notes',{full:true,textarea:true,maxlength:4000,placeholder:'Audience, facilities, preferred timeframe and objectives'}));
  }else if(type==='kit_order'){
   const p=projectsById.get(initial.projectId);
   const selection=p?.title||initial.project||'';
   if(p){
    parts.push('<div class="field full"><span>Selected kit</span><div class="callout" style="margin:0"><strong>'+escape(p.title)+'</strong><p>'+escape(p.category)+' · '+escape(p.level)+' · '+escape(money(p))+'</p></div><input type="hidden" name="project" value="'+escape(p.title)+'"><input type="hidden" name="kitId" value="'+escape(p.slug)+'"></div>');
   }else parts.push(field('Kit or project name','project',{required:true,full:true,maxlength:180,value:selection}));
   parts.push(field('Quantity','quantity',{required:true,type:'number',min:1,max:50,value:1}),field('Phone (optional)','phone',{type:'tel',maxlength:60,autocomplete:'tel'}),field('Requirements or questions','notes',{full:true,textarea:true,maxlength:4000,value:initial.message||'',placeholder:'Tell us your target delivery location or component questions'}));
  }else if(type==='idea'){
   parts.push(field('Project title','ideaName',{required:true,full:true,maxlength:180,value:initial.title||initial.topic||''}),field('Technology area','technology',{required:true,full:true,options:technology,value:initial.technology||''}),field('Describe the problem and desired prototype','problem',{required:true,full:true,textarea:true,maxlength:4000,value:initial.description||initial.message||'',rows:6,placeholder:'What are you trying to build? What constraints do you have?'}));
  }else if(type==='help'){
   parts.push(field('Technical category','category',{required:true,full:true,options:['Robotics','Circuit / electronics','Microcontroller programming','IoT','AI / software','Mechanical design','Other'],value:initial.topic||''}),field('What problem are you facing?','details',{required:true,full:true,textarea:true,maxlength:4000,rows:6,value:initial.message||'',placeholder:'Device, expected behavior, actual behavior, tests already attempted'}));
  }else if(type==='internship'){
   parts.push(field('Engineering domain','domain',{required:true,options:domains,value:initial.topic||''}),field('Course / qualification','course',{required:true,maxlength:180,placeholder:'e.g. B.Tech ECE'}),field('Duration or timeframe','duration',{required:true,maxlength:180,placeholder:'e.g. 4 weeks, January'}),field('Institution (optional)','organisation',{maxlength:180}),field('Learning goals and experience','requirements',{required:true,full:true,textarea:true,maxlength:4000,rows:5,placeholder:'Describe what you would like to learn and your existing skills'}));
  }else if(type==='research'){
   parts.push(field('Research topic','topic',{required:true,full:true,maxlength:180,value:initial.topic||''}),field('Area of interest','interest',{required:true,full:true,maxlength:180,placeholder:'e.g. IoT environmental sensing'}),field('Research question or collaboration idea','message',{required:true,full:true,textarea:true,maxlength:4000,rows:5,value:initial.message||''}));
  }else{
   parts.push(field('Subject','topic',{required:false,full:true,maxlength:180,value:initial.topic||'',placeholder:'What would you like to discuss?'}),field('Message','message',{required:true,full:true,textarea:true,maxlength:4000,rows:5,value:initial.message||'',placeholder:'Please include any relevant details'}),field('Phone (optional)','phone',{type:'tel',maxlength:60,autocomplete:'tel'}),field('Organization (optional)','organisation',{maxlength:180,autocomplete:'organization'}));
  }
  return '<form id="'+route.id+'" class="request-form" data-request-type="'+type+'"><div class="form-grid">'+parts.join('')+'</div><button type="submit" class="button">'+(type==='kit_order'?'Request kit details':'Submit enquiry')+' ↗</button></form>';
 }
 function toast(message){
  const node=$('#pvToast');if(!node)return;
  node.textContent=message;node.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>node.classList.remove('show'),2700);
 }
 function wireForm(form,type){
  if(!form)return;
  window.protoEnhanceForm?.(form);
  if(!window.protoSubmitForm){
   form.addEventListener('submit',e=>{e.preventDefault();toast('Online enquiry is unavailable. Email protovox.tech@gmail.com.');});
   return;
  }
  form.addEventListener('submit',async e=>{
   e.preventDefault();
   const payload=Object.fromEntries(new FormData(form).entries());
   const subject=payload.project||payload.ideaName||payload.topic||type.replaceAll('_',' ');
   const body=Object.entries(payload).filter(([key])=>key!=='website_confirm').map(([key,value])=>key.replace(/([a-z])([A-Z])/g,'$1 $2')+': '+value).join('\n');
   let result;
   try{result=await window.protoSubmitForm(form,type,payload);}
   catch(_){result={ok:false,reason:'unavailable'};}
   if(result?.reason==='unavailable')window.protoOfferEmail?.(form,'ProtoVox enquiry — '+subject,body);
   if(result?.ok)toast('Your enquiry was received.');
  });
 }
 function makeDialog(id,title,wide=false){
  const dialog=document.createElement('dialog');dialog.id=id;dialog.className='dialog'+(wide?' dialog-wide':'');
  const titleID=id+'Title';
  dialog.setAttribute('aria-labelledby',titleID);
  dialog.innerHTML='<div class="dialog-head"><div><h2 id="'+titleID+'">'+escape(title)+'</h2><p data-dialog-intro></p></div><button class="dialog-close" type="button" data-close-dialog aria-label="Close dialog">×</button></div><div class="dialog-body"></div>';
  dialog.addEventListener('click',e=>{if(e.target===dialog||e.target.closest('[data-close-dialog]'))dialog.close();});
  dialog.addEventListener('close',()=>{if(!document.querySelector('dialog[open]') && dialog._pvReturn && document.contains(dialog._pvReturn))dialog._pvReturn.focus({preventScroll:true});});
  document.body.append(dialog);
  return dialog;
 }
 function showDialog(dialog,trigger){
  if(dialog.open)return;
  dialog._pvReturn=trigger||document.activeElement;
  dialog.showModal();
  dialog.querySelector('[data-close-dialog]')?.focus();
 }
 function openEnquiry(type,initial={},trigger){
  if(!Object.prototype.hasOwnProperty.call(routes,type))type='contact';
  const active=trigger||document.activeElement;
  const previous=active?.closest?.('dialog');
  const restore=previous?previous._pvReturn:active;
  $$('dialog[open]').forEach(d=>d.close());
  let dialog=$('#requestDialog');
  if(!dialog)dialog=makeDialog('requestDialog','Enquiry');
  const route=routes[type];
  $('#requestDialogTitle').textContent=route.title;
  $('[data-dialog-intro]',dialog).textContent=route.intro;
  const body=$('.dialog-body',dialog);
  body.innerHTML=formMarkup(type,initial);
  const form=$('form',body);form.id='modal-'+form.id;wireForm(form,type);
  showDialog(dialog,restore);
 }
 function initialFromQuery(params){
  const data={topic:(params.get('topic')||params.get('domain')||'').slice(0,180),projectId:params.get('project')||''};
  if(params.get('dialog')==='idea'||params.get('type')==='idea'){
   try{
    const transfer=JSON.parse(sessionStorage.getItem('pv_planner_transfer')||'null');
    if(transfer){sessionStorage.removeItem('pv_planner_transfer');Object.assign(data,{title:String(transfer.title||'').slice(0,180),description:String(transfer.description||'').slice(0,4000),technology:String(transfer.technology||'')});}
   }catch(_){}
  }
  return data;
 }
 function installContact(params){
  const mount=$('#contactMount'),tabs=$('#contactTabs');
  if(!mount||!tabs)return;
  const choices=['contact','kit_order','workshop','idea','help','internship','research'];
  tabs.innerHTML=choices.map(t=>'<button type="button" data-contact-type="'+t+'">'+escape(routes[t].label)+'</button>').join('');
  const render=(type,initial={})=>{
   if(!choices.includes(type))type='contact';
   tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.contactType===type)));
   mount.innerHTML='<h3>'+escape(routes[type].title)+'</h3><p class="small" style="margin:7px 0 18px">'+escape(routes[type].intro)+'</p>'+formMarkup(type,initial);
   wireForm($('form',mount),type);
  };
  tabs.addEventListener('click',e=>{const b=e.target.closest('[data-contact-type]');if(b)render(b.dataset.contactType);});
  render(params.get('type')||params.get('dialog')||'contact',initialFromQuery(params));
 }
 // Expose pure helpers and a single enquiry entry point for catalogue and planner.
 window.PVSite={escape,projects:projectData,projectsById,money,routes,formMarkup,openEnquiry,makeDialog,showDialog,toast};
 function installReadiness(){
  const mount=$('#readinessChecks');if(!mount)return;
  const boxes=$$('input[type=checkbox]',mount);const key='pv_v25_readiness';
  try{const data=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(data))boxes.forEach(b=>b.checked=data.includes(b.value));}catch(_){}
  function render(){const selected=boxes.filter(b=>b.checked);$('#readinessCount').textContent=selected.length+' of '+boxes.length+' tasks complete';$('#readinessProgress').value=selected.length;try{localStorage.setItem(key,JSON.stringify(selected.map(b=>b.value)));}catch(_){}}
  boxes.forEach(b=>b.addEventListener('change',render));
  $('#resetReadiness').addEventListener('click',()=>{boxes.forEach(b=>b.checked=false);render();});
  $('#downloadReadiness').addEventListener('click',()=>{
   const text=['ProtoVox — build readiness checklist','',...boxes.map(b=>(b.checked?'[x] ':'[ ] ')+b.parentElement.textContent.trim())].join('\n');
   const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='protovox-build-checklist.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  render();
 }
 function init(){
  $$('[data-year]').forEach(node=>node.textContent=new Date().getFullYear());
  const menu=$('.menu-toggle'),mobile=$('.mobile-nav');
  menu?.addEventListener('click',()=>{const open=mobile?.classList.toggle('open');menu.setAttribute('aria-expanded',String(!!open));menu.textContent=open?'×':'☰';});
  mobile?.addEventListener('click',e=>{if(e.target.closest('a')){mobile.classList.remove('open');menu?.setAttribute('aria-expanded','false');if(menu)menu.textContent='☰';}});
  const toastNode=document.createElement('div');toastNode.className='toast';toastNode.id='pvToast';toastNode.setAttribute('role','status');toastNode.setAttribute('aria-live','polite');document.body.append(toastNode);
  document.addEventListener('click',e=>{
   const btn=e.target.closest('[data-enquire]');
   if(btn){e.preventDefault();openEnquiry(btn.dataset.enquire,{topic:btn.dataset.topic||'',projectId:btn.dataset.project||'',message:btn.dataset.message||''},btn);}
  });
  const help=document.createElement('div');help.innerHTML='<button type="button" class="help-widget" id="voxHelpToggle" aria-expanded="false" aria-controls="voxHelpPanel" aria-label="Open Vox quick help"><span aria-hidden="true">◎</span><span>Vox help</span></button><aside class="help-panel" id="voxHelpPanel" hidden><h3>How can we help?</h3><p>Vox is a quick navigation guide, not a live AI chat.</p><a href="projects.html">Explore kit concepts</a><a href="builder.html">Generate a build roadmap</a><button type="button" data-enquire="help">Ask about a technical problem ↗</button><a href="contact.html">Contact the team</a></aside>';document.body.append(help);
  const toggle=$('#voxHelpToggle'),panel=$('#voxHelpPanel');
  toggle.addEventListener('click',()=>{const open=panel.hidden;panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open));});
  panel.addEventListener('click',e=>{if(e.target.closest('button,a')){panel.hidden=true;toggle.setAttribute('aria-expanded','false');}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){panel.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.focus();}});
  const params=new URLSearchParams(location.search);
  installContact(params);installReadiness();
  const requested=params.get('dialog');
  if(requested&&!$('#contactMount')&&Object.prototype.hasOwnProperty.call(routes,requested))openEnquiry(requested,initialFromQuery(params));
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
