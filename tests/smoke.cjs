/* Run with Node + Playwright + Chromium: node tests/smoke.cjs.
   All external URLs are blocked, and Supabase is mocked in the browser.
   No credentials or genuine submissions are used. */
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg'};
const server=http.createServer((req,res)=>{
 const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'text/plain'});fs.createReadStream(file).pipe(res);
});
const mock = `
window.__requests=[];
window.__mockRows=Array.from({length:32},(_,i)=>({id:'00000000-0000-4000-8000-'+String(i+1).padStart(12,'0'),request_type:i%2?'internship':'idea',subject:'Mock request '+i,sender_name:'Test visitor',email:'visitor@example.test',phone:'',organisation:'Test institute',status:'new',assigned_to:'',internal_notes:'',payload:{domain:i%2?'ECE':'Robotics',technology:'Robotics'},created_at:'2026-01-01T00:00:00Z',updated_at:'2026-01-01T00:00:00Z'}));
window.supabase={createClient:()=>({
 auth:{getUser:async()=>({data:{user:window.__mockLogin?{id:'test-founder',email:'founder@example.test'}:null}}),signInWithPassword:async()=>{window.__mockLogin=true;return {data:{user:{email:'founder@example.test'}}}},signOut:async()=>{window.__mockLogin=false;return {}},onAuthStateChange:()=>{}},
 rpc:async(name,args)=>{if(name==='is_proto_founder')return {data:window.__mockLogin===true};if(name==='submit_proto_request'){window.__requests.push(args);return window.__failRequest?{error:{message:window.__failRequest}}:{data:args.p_request_id};}return {error:{message:'Unknown RPC'}};},
 from:table=>{let filters=[],action='read',changes={};const q={select(){return q},order(){return q},eq(k,v){filters.push([k,v]);return q},range(a,b){return Promise.resolve({data:window.__mockRows.slice(a,b+1)})},update(v){action='update';changes=v;return q},delete(){action='delete';return q},maybeSingle:async()=>{if(table==='founder_admins')return {data:{founder_name:'Test Founder'}};const i=window.__mockRows.findIndex(r=>filters.every(([k,v])=>r[k]===v));if(i<0)return {data:null};if(action==='update'){Object.assign(window.__mockRows[i],changes,{updated_at:new Date().toISOString()});return {data:window.__mockRows[i]}}if(action==='delete'){return {data:window.__mockRows.splice(i,1)[0]}}return {data:window.__mockRows[i]}}};return q;}
})};
`;
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
 const context=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true,reducedMotion:'reduce'});
 await context.route('**/*',async route=>{
  const url=route.request().url();
  if(url.startsWith(base))return route.continue();
  if(url.includes('cdn.jsdelivr.net/npm/@supabase/supabase-js'))return route.fulfill({status:200,contentType:'application/javascript',body:mock});
  return route.abort();
 });
 const page=await context.newPage();const errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 const visit=async file=>{await page.goto(base+'/'+file);await page.waitForLoadState('domcontentloaded');};
 const fill=async(form,name,value)=>page.locator('#'+form+' [name="'+name+'"]').fill(value);
 const select=async(form,name,value)=>page.locator('#'+form+' [name="'+name+'"]').selectOption({label:value});
 const submit=async(form,type)=>{
  await page.locator('#'+form+' button[type="submit"]').click();
  await page.locator('#'+form+' .pv-form-status').getByText('Request received.',{exact:false}).waitFor();
  assert.equal(await page.evaluate(()=>window.__requests.at(-1).p_request_type),type);
  assert.match(await page.evaluate(()=>window.__requests.at(-1).p_email),/@example.test$/);
 };
 const identity=async(form,key='name')=>{await fill(form,key,'Test visitor');await fill(form,'email','visitor@example.test');};
 // Public pages and all project detail routes.
 const routes=['index.html','about.html','builder.html','campaign-projects.html','contact.html','founder.html','innovation-lab.html','projects.html','privacy.html','learn.html','shortlist.html'];
 for(const file of routes)await visit(file);
 await visit('projects.html');
 const slugs=await page.locator('#kitCatalogue .kit-card').evaluateAll(els=>els.map(el=>el.dataset.kit));
 assert.equal(slugs.length,16);
 for(const slug of slugs){await visit('project-detail.html?id='+slug);assert.ok(await page.locator('#downloadComponents').isVisible(),slug);}
 await visit('project-detail.html?id=missing');
 assert.ok(await page.getByRole('heading',{name:'Project not found'}).isVisible());
 // Kit hover, quick view and enquiry from selected concept.
 await visit('projects.html');
 const kit=page.locator('#kitCatalogue .kit-card').first();
 await kit.hover();
 await page.waitForFunction(()=>getComputedStyle(document.querySelector('#kitCatalogue .kit-card .kit-peek')).opacity==='1');
 await kit.locator('.kit-actions [data-quick]').click();
 await page.locator('#quickDialog[open]').waitFor();
 await page.locator('#quickDialog [data-enquire=kit_order]').click();
 await page.locator('#requestDialog[open]').waitFor();
 const kitForm='modal-kitOrderForm';
 assert.equal(await page.locator('#'+kitForm+' [name=kitId]').inputValue(),slugs[0]);
 await identity(kitForm);await submit(kitForm,'kit_order');
 // Search, category filter, sort, shortlist and comparison.
 await visit('projects.html');
 await page.locator('#kitSearch').fill('obstacle');
 assert.ok(await page.locator('#kitCatalogue .kit-card').count()>0);
 await page.locator('#kitSearch').fill('zzzz-no-match');await page.getByText('No results found').waitFor();
 await page.locator('#resetFilters').click();
 assert.equal(await page.locator('#kitCatalogue .kit-card').count(),16);
 await page.locator('#categoryFilters input[value=Robotics]').check();
 assert.equal(await page.locator('#kitCatalogue .kit-card').count(),5);
 await page.locator('#resetFilters').click();
 await page.locator('#kitSort').selectOption('name');
 await page.locator('#kitCatalogue .kit-card [data-save]').first().click();
 await page.locator('#kitCatalogue .kit-card [data-compare]').nth(0).click();
 await page.locator('#kitCatalogue .kit-card [data-compare]').nth(1).click();
 await page.locator('#openCompare').click();
 await page.locator('#compareDialog[open]').waitFor();
 assert.equal(await page.locator('.comparison-table thead th').count(),3);
 await page.locator('#compareDialog [data-close-dialog]').click();
 await page.locator('#clearCompare').click();
 await visit('shortlist.html');assert.equal(await page.locator('#savedKits .kit-card').count(),1);
 // All eight request forms using mock RPC; preserve email fallback.
 const data={
  contact:['generalEnquiryForm',{topic:'Demo topic',message:'Demo message'}],
  workshop:['workshopBookingForm',{phone:'1234567890',institution:'Demo college',students:'30',type:'Robotics fundamentals'}],
  idea:['ideaForm',{ideaName:'Test rover',technology:'Robotics',problem:'Test prototype plan'}],
  help:['helpForm',{category:'Robotics',details:'Test technical issue'}],
  internship:['internshipForm',{domain:'ECE',course:'B.Tech ECE',duration:'4 weeks',requirements:'Test learning plan'}],
  research:['rdInquiryForm',{topic:'Research prototype',interest:'Environmental sensors',message:'Test research question'}],
  kit_order:['kitOrderForm',{project:'Test kit',quantity:'1'}],
  project_enquiry:['projectEnquiryForm',{topic:'Test project',message:'Test project question'}]
 };
 for(const [type,[id,fields]] of Object.entries(data)){
  await visit('index.html?dialog='+type);
  const form='modal-'+id;await page.locator('#'+form).waitFor();
  await identity(form);
  for(const [name,value] of Object.entries(fields)){
   const control=page.locator('#'+form+' [name="'+name+'"]');
   if(await control.evaluate(el=>el.tagName==='SELECT'))await control.selectOption(value);
   else await fill(form,name,value);
  }
  await submit(form,type);
 }
 await visit('contact.html');await identity('generalEnquiryForm');await fill('generalEnquiryForm','message','Fallback test');
 await page.evaluate(()=>window.__failRequest='Network failure');
 await page.locator('#generalEnquiryForm button[type=submit]').click();await page.locator('#generalEnquiryForm a.pv-email-link').waitFor();
 assert.equal(await page.locator('#generalEnquiryForm [name=message]').inputValue(),'Fallback test');
 await page.locator('[data-contact-type=workshop]').click();assert.ok(await page.locator('#workshopBookingForm').isVisible());
 // Learning hub, persistence, checklist and planner transfers.
 await visit('learn.html');
 await page.locator('#finderCategory').selectOption('Robotics');await page.locator('#finderLevel').selectOption('Beginner');
 await page.locator('#kitFinderForm button[type=submit]').click();assert.ok(await page.locator('#finderResults .kit-card').count()>0);
 await page.locator('#readinessChecks input').first().check();
 await page.reload();assert.ok(await page.locator('#readinessChecks input').first().isChecked());
 const checkDownload=page.waitForEvent('download');await page.locator('#downloadReadiness').click();assert.equal((await checkDownload).suggestedFilename(),'protovox-build-checklist.txt');
 await visit('builder.html');await page.locator('#planGoal').fill('Test rover');await page.locator('#buildPlanner button[type=submit]').click();await page.locator('#planProgress').waitFor();
 await page.locator('.pv-plan-checks input').first().check();assert.match(await page.locator('#planProgress').innerText(),/^1 of /);
 const dl=page.waitForEvent('download');await page.locator('#downloadPlan').click();assert.equal((await dl).suggestedFilename(),'protovox-build-roadmap.txt');
 await page.locator('#sendPlan').click();await page.locator('#requestDialog[open]').waitFor();assert.equal(await page.locator('#modal-ideaForm [name=ideaName]').inputValue(),'Test rover');
 // Founder login, pagination, assignment/notes, export, deletion, logout.
 await visit('founder.html');await page.locator('#loginForm [name=email]').fill('founder@example.test');await page.locator('#loginForm [name=password]').fill('test-only');await page.locator('#loginForm button').click();await page.getByText('Connected',{exact:true}).waitFor();assert.equal(await page.locator('#statTotal').innerText(),'32');
 await page.locator('#sideNav [data-view=all]').click();assert.equal(await page.locator('#requestRows tr[data-id]').count(),25);await page.locator('#pageNext').click();assert.equal(await page.locator('#requestRows tr[data-id]').count(),7);
 await page.locator('#requestRows tr[data-id]').first().click();await page.locator('#detailAssignee').selectOption('Arjun Krishna');await page.locator('#detailStatus').selectOption('reviewing');await page.locator('#detailNotes').fill('Follow up next week');await page.locator('#saveStatusBtn').click();await page.locator('#detailDrawer').waitFor({state:'hidden'});
 assert.ok(await page.evaluate(()=>window.__mockRows.some(r=>r.internal_notes==='Follow up next week'&&r.assigned_to==='Arjun Krishna'&&r.status==='reviewing')));
 page.once('dialog',d=>d.accept());const csv=page.waitForEvent('download');await page.locator('#exportBtn').click();assert.equal((await csv).suggestedFilename(),'protovox-requests.csv');
 await page.locator('#requestRows tr[data-id]').first().click();page.once('dialog',d=>d.accept());await page.locator('#deleteRequestBtn').click();await page.locator('#detailDrawer').waitFor({state:'hidden'});assert.equal(await page.evaluate(()=>window.__mockRows.length),31);
 await page.locator('#logoutBtn').click();await page.locator('#loginScreen').waitFor({state:'visible'});assert.ok(await page.locator('#consoleShell').isHidden());
 // Mobile viewport avoids horizontal page overflow and usable navigation.
 await page.setViewportSize({width:390,height:844});
 for(const f of [...routes,'project-detail.html?id='+slugs[0]]){
  await visit(f);const size=await page.evaluate(()=>({page:document.documentElement.scrollWidth,viewport:innerWidth}));assert.ok(size.page<=size.viewport+2,f+' horizontal overflow: '+JSON.stringify(size));
 }
 await visit('projects.html');await page.locator('.menu-toggle').click();await page.locator('.mobile-nav').getByRole('link',{name:'Learn',exact:true}).click();await page.waitForURL('**/learn.html');
 assert.deepEqual(errors,[],'Browser runtime exceptions');
 console.log('PASS: mock browser checks for hover, filters, saved kits, comparison, all forms, project routes, learning, planner, founder workflow, fallback and mobile pages.');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
