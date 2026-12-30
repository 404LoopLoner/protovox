/* Dependency-free checks for real client code using VM and controlled doubles. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {webcrypto}=require('node:crypto');
const root=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const run=(name,ctx)=>vm.runInContext(read(name),ctx,{filename:name});
function environment(extra={}){
 const ctx=vm.createContext({console,crypto:webcrypto,URLSearchParams,Date,...extra});
 ctx.window=ctx;return ctx;
}
function element(){
 return {hidden:false,dataset:{},style:{},open:false,value:'',textContent:'',innerHTML:'',
  classList:{add(){},remove(){},toggle(){return true},contains(){return false}},
  events:{},addEventListener(t,fn){this.events[t]=fn;},setAttribute(){},removeAttribute(){},getAttribute(){return null;},
  showModal(){this.open=true;},close(){this.open=false;},querySelector(){return element();},querySelectorAll(){return[];},
  replaceChildren(...items){this.textContent=items.join('');},append(){},reset(){this.resetCalled=true;},focus(){},scrollIntoView(){}};
}
(async()=>{
 let calls=[],mode='ok',release;
 const ctx=environment({PROTOVOX_SUPABASE:{url:'https://example.invalid',anonKey:'publishable-test'},
  supabase:{createClient:()=>({rpc:async(name,args)=>{
   calls.push({name,args});
   if(mode==='fail')return {error:{message:'offline'}};
   if(mode==='rate')return {error:{message:'PV_RATE_LIMIT'}};
   if(mode==='invalid')return {error:{message:'PV_INVALID'}};
   if(mode==='pending')return new Promise(r=>{release=()=>r({data:args.p_request_id});});
   return {data:args.p_request_id};
  }})},document:{createTextNode:s=>s}});
 run('proto-submit.js',ctx);
 const payload={name:'Test Person',email:'test@example.test',message:'A question',topic:'Support'};
 for(const type of ['kit_order','workshop','internship','idea','help','research','contact','project_enquiry']){
  const result=await ctx.protoSaveRequest(type,payload);
  assert.equal(result.ok,true);assert.equal(calls.at(-1).name,'submit_proto_request');assert.equal(calls.at(-1).args.p_request_type,type);
  assert.match(result.id,/^[0-9a-f-]{36}$/);
 }
 assert.equal(calls.at(-1).args.p_sender_name,'Test Person');
 assert.equal((await ctx.protoSaveRequest('unknown',payload)).reason,'invalid');
 assert.equal((await ctx.protoSaveRequest('idea',{...payload,email:'invalid'})).reason,'invalid');
 assert.equal((await ctx.protoSaveRequest('idea',{...payload,website_confirm:'spam'})).reason,'invalid');
 assert.equal((await ctx.protoSaveRequest('idea',{...payload,message:'x'.repeat(15000)})).reason,'invalid');
 assert.equal((await ctx.protoSaveRequest('workshop',{contact:'Coordinator',email:'person@example.test',institution:'School'})).ok,true);
 assert.equal(calls.at(-1).args.p_sender_name,'Coordinator');
 assert.equal(calls.at(-1).args.p_organisation,'School');
 for(const [m,reason] of [['fail','unavailable'],['rate','rate_limit'],['invalid','invalid']]){
  mode=m;assert.equal((await ctx.protoSaveRequest('contact',payload)).reason,reason);
 }
 const form=element(),status=element(),button=element();button.tagName='BUTTON';button.textContent='Submit';button.disabled=false;
 form.querySelector=()=>status;form.querySelectorAll=()=>[button];
 mode='pending';const pending=ctx.protoSubmitForm(form,'contact',payload);
 assert.equal(button.disabled,true);
 assert.equal((await ctx.protoSubmitForm(form,'contact',payload)).reason,'busy');
 release();assert.equal((await pending).ok,true);assert.equal(button.disabled,false);assert.equal(button.textContent,'Submit');assert.equal(form.resetCalled,true);assert.match(status.textContent,/Reference:/);
 const offline=environment();run('proto-submit.js',offline);
 assert.equal((await offline.protoSaveRequest('contact',payload)).reason,'unavailable');
 console.log('PASS: request validation, all 8 types, RPC normalization, failure paths, duplicate-submit lock, receipt/reset and offline fallback');

 // Execute the actual catalogue and form builders without a browser.
 const projectCtx=environment({document:{readyState:'loading',addEventListener(){},querySelector(){return null;},querySelectorAll(){return[];}},localStorage:{getItem(k){return k.includes('saved')?JSON.stringify(['obstacle-avoidance-robot','missing','obstacle-avoidance-robot']):'[]';}}});
 run('project-data.js',projectCtx);run('site.js',projectCtx);run('catalog.js',projectCtx);
 const ps=projectCtx.PROTOVOX_PROJECTS,site=projectCtx.PVSite,cat=projectCtx.PVCatalog;
 assert.equal(ps.length,16);
 assert.equal(new Set(ps.map(p=>p.slug)).size,16);
 assert.deepEqual(Array.from(cat.getSaved()),['obstacle-avoidance-robot']);
 for(const p of ps){
  assert.ok(p.slug&&p.title&&p.overview&&p.working&&p.skills.length&&p.components.length>=2,p.slug);
  assert.ok(fs.existsSync(path.join(root,p.image)),p.image);
  assert.ok(cat.categories.includes(p.category),p.category);
  assert.ok(cat.levels.includes(p.level),p.level);
  const card=cat.card(p);
  assert.match(card,/class="kit-peek"/);
  assert.match(card,/data-quick=/);
  assert.match(card,/data-save=/);
  assert.match(card,/data-compare=/);
  assert.ok(card.includes('project-detail.html?id='+p.slug));
  for(const match of card.matchAll(/src="([^"]+)"/g))assert.ok(fs.existsSync(path.join(root,match[1])),match[1]);
 }
 assert.equal(cat.filtered(ps,{category:'Robotics'}).length,5);
 assert.equal(cat.filtered(ps,{query:'obstacle avoidance'}).some(p=>p.slug==='obstacle-avoidance-robot'),true);
 assert.equal(cat.filtered(ps,{query:'@@not-found@@'}).length,0);
 assert.equal(cat.filtered(ps,{level:'Beginner'}).every(p=>p.level==='Beginner'),true);
 assert.equal(cat.filtered(ps,{sort:'name'})[0].title,[...ps].sort((a,b)=>a.title.localeCompare(b.title))[0].title);
 assert.ok(cat.card(ps[0]).includes('assets/components/'));
 assert.equal(cat.componentImage('Ultrasonic sensor'),'distance-sensor');
 console.log('PASS: 16 unique projects, all image and component assets, card controls, saved-state normalization, catalogue search/filter/sort');

 const required={contact:['name','email','message'],kit_order:['name','email','quantity','project'],workshop:['name','email','phone','institution','students','type'],idea:['name','email','ideaName','technology','problem'],help:['name','email','category','details'],internship:['name','email','domain','course','duration','requirements'],research:['name','email','topic','interest','message'],project_enquiry:['name','email','message']};
 for(const [type,fields] of Object.entries(required)){
  const output=site.formMarkup(type,{projectId:'obstacle-avoidance-robot',topic:'<img src=x onerror=alert(1)>',message:'<script>alert(1)</script>'});
  for(const field of fields)assert.ok(output.includes('name="'+field+'"'),type+': '+field);
  assert.equal(output.includes('<script>'),false);
  assert.equal(output.includes('<img src=x'),false);
  assert.ok(output.includes('data-request-type="'+type+'"'));
 }
 assert.match(site.formMarkup('kit_order',{projectId:'obstacle-avoidance-robot'}),/Smart Obstacle Avoidance Robot/);
 assert.match(site.formMarkup('idea',{title:'Test',technology:'Robotics',description:'Roadmap'}),/value="Robotics" selected/);
 console.log('PASS: all 8 enquiry types contain the required data fields; safe escaping and selected kit/roadmap prefill');

 // Verify complete project detail rendering for every canonical slug plus an unknown route.
 for(const id of [...ps.map(p=>p.slug),'not-a-project']){
  const ids=new Map(['#projectDetail','#projectSections','#projectBlueprint','#relatedSection','#relatedKits','#downloadComponents','#printBlueprint'].map(x=>[x,element()]));
  const env=environment({location:{search:'?id='+id},document:{readyState:'loading',addEventListener(){},querySelector(sel){return ids.get(sel)||null;},querySelectorAll(){return[];}},localStorage:{getItem(){return '[]';}}});
  run('project-data.js',env);run('site.js',env);run('catalog.js',env);run('project-detail.js',env);
  const html=ids.get('#projectDetail').innerHTML;
  if(id==='not-a-project')assert.match(html,/Project not found/);
  else{
   assert.ok(html.includes('data-project="'+id+'"'));
   assert.ok(html.includes('Request kit details'));
   assert.ok(ids.get('#projectBlueprint').innerHTML.includes('id="components"'));
   assert.ok(ids.get('#projectBlueprint').innerHTML.includes('id="build-steps"'));
  }
 }
 console.log('PASS: all 16 project-detail routes, component sections, build steps and unknown-project fallback (DOM doubles)');
})().catch(e=>{console.error(e);process.exitCode=1;});
