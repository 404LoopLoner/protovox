(()=>{
const projects=window.PROTOVOX_PROJECTS||[];
const params=new URLSearchParams(location.search);
const id=params.get('id');
const p=projects.find(x=>x.slug===id);
if(!p){location.replace("projects.html");return;}
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
document.title=`${p.title} | ProtoVox`;
$('#detailKicker').textContent=`PROTO VOX / ${p.domain.toUpperCase()} / PROJECT BLUEPRINT`;
$('#detailTitle').textContent=p.title;
$('#detailDescription').textContent=p.overview;
$('#detailOverview').textContent=p.overview;
$('#detailWorking').textContent=p.working;
$('#detailLevel').textContent=`${p.level} · ${p.domain}. Follow the build in stages: plan the circuit or architecture, assemble the parts, implement the code, test each subsystem and document the result.`;
const preview=$('#kitPreview');
preview.src='assets/studio/kit-'+(projects.indexOf(p)+1)+'.webp';
preview.alt=p.kit+' concept image';
$('#kitPreviewLabel').textContent=p.kit+' · '+p.price+' →';
const componentList=$('#componentList');
if(componentList){componentList.innerHTML=(p.components||[]).map(([name,detail])=>`<div class="component-item"><strong>${esc(name)}</strong><small>${esc(detail)}</small></div>`).join('')||'<p class="checkout-note">Component list will be updated for this project.</p>';}
const essentialList=$('#essentialList');
if(essentialList){
 const isSoftware=/AI|ML|signal|classifier/i.test(p.domain+' '+p.title);
 const isDesign=/design|3D|fabrication|CAD/i.test(p.domain+' '+p.title);
 const setup=isSoftware
  ? ['Laptop or desktop computer','Python environment and package manager','Code editor / notebook environment','Version-control workspace and project README','Sample data storage and backup']
  : isDesign
  ? ['Laptop with suitable CAD software','Digital caliper or measurement tools','3D printer access (if required)','Small hand tools for assembly','Safety glasses and a clean work surface']
  : ['Laptop with Arduino IDE or PlatformIO','USB data cable compatible with the controller','Digital multimeter for voltage and continuity checks','Small screwdriver and wire stripper','Safety glasses and an insulated work surface'];
 const used=[...(p.components||[]).map(item=>item[0]),...(p.contents||[])].map(x=>String(x).toLowerCase());
 const essentials=setup.filter(item=>!used.some(existing=>existing.includes(item.toLowerCase())||item.toLowerCase().includes(existing)));
 essentialList.innerHTML=essentials.map(item=>`<li>${esc(item)}</li>`).join('')||'<li>Suitable workspace and lighting</li><li>Project documentation and test log</li>';
}
const destination='kit.html?id='+encodeURIComponent(p.slug);
document.querySelectorAll('a[href="#project-kit"]').forEach(a=>a.href=destination);
if(location.hash==='#project-kit')location.replace(destination);
const menu=document.querySelector('.menu-toggle'),mobile=document.querySelector('.mobile-nav');
menu?.addEventListener('click',()=>{const open=mobile.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});
mobile?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>mobile.classList.remove('open')));
})();