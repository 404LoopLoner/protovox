(()=>{
const projects=window.PROTOVOX_PROJECTS
const n=projects.findIndex(x=>x.slug===new URLSearchParams(location.search).get('id'))
if(n<0)return
const p=projects[n],q=s=>document.querySelector(s)
const lessons=[
['Build a warning system that compares water level, vibration and humidity with limits you set. When a reading crosses its limit, the board triggers a local alert.','Change one threshold and compare the number of alerts. This is a classroom model, not an emergency warning device.'],
['Turn a simulated brainwave recording into a chart of predicted signal categories. Clean the signal, calculate features and test a classifier on unseen samples.','Add noise to the samples and check which categories become harder to distinguish.'],
['Tilt your hand to steer a small robot. A motion sensor measures tilt, the controller interprets it and the motor driver changes wheel speed.','Adjust the neutral zone so small hand movements leave the robot stationary.'],
['Measure how the angle of a miniature solar panel affects its output. Compare light intensity with electrical power at different positions.','Record readings at three angles under the same lamp. Which position gives the highest power?'],
['Build a tool that compares a leaf photo with patterns learned from sample images. Display the predicted category for someone to review.','Photograph the same leaf under different lighting and compare the results.'],
['Build a model room that responds to movement. The controller turns on a low-voltage light and switches it off after a period of inactivity.','Compare two timeout settings. How long does the light stay on after you leave?'],
['Create a campus noticeboard for lost and found items. Students post an item, search by category and arrange a handover without exposing personal details.','Use fictional posts to check whether a student can find a blue bottle by date and location.'],
['Chart changes in acidity and cloudiness using two sensors. Calibrate the probes, log their readings and compare trends across samples.','Repeat a reading to see how much it varies. These measurements cannot establish drinking water safety.'],
['Build a desktop assistant that turns speech into text, matches a small set of approved commands and speaks a response.','Try two phrases for the same request and check that an unknown command does nothing.']
]
const roles=[
['Reads the sensors, checks your thresholds and sends readings over Wi-Fi.','Measures the air temperature and humidity around the station.','Flags a vibration event for the controller to log.','Detects water reaching the exposed sensing tracks.','Give a sound and light signal when a limit is crossed.','Connect the controller and sensors while you test different layouts.','Power and program the board, then check the pin connections.'],
['Start the signal-processing application and load your first sample.','Practise with simulated signals without collecting personal data.','Check the Python version and required packages.','Compare raw and filtered waveforms.','Record errors and compare predictions against known labels.','Plot the waveform and display model output.'],
['Turns tilt readings into left and right motor commands.','Measures acceleration and rotation to detect hand movement.','Controls motor direction and speed from the board’s signals.','Drive the robot forward or turn it by varying the wheel speeds.','Supports the motors, electronics and power supply.','Holds the cells and lets you disconnect power.','Connect the electronic modules and follow the assembly sequence.'],
['Reads the sensors and records a measurement at each angle.','Measures voltage and current so you can calculate power.','Responds to changes in light intensity.','Turns light into electrical energy for the experiment.','Rotates the panel in the optional motorised version.','Connect the parts for testing before fixing them in place.','Check the connections and establish baseline readings.'],
['Load an image and run the classification workflow.','Provides example leaves to compare and classify.','Set up the tools for reading and resizing images.','Train a classifier and inspect its predictions.','Check compatibility if you want to capture live images.','Record classification errors and document limitations.'],
['Reads the motion signal and manages the light timer.','Detects changes in infrared energy as someone moves.','Shows whether the model room light is on or off.','Switches the demonstration load from a controller signal.','Build a temporary circuit and change connections easily.','Power the board and follow the low-voltage setup instructions.'],
['Start with a working application structure.','Organise item descriptions, dates and claim status.','Plan the posting form and results screen.','Match reports by location, category and date.','Check configuration before publishing the application.','Review what information appears in public posts.'],
['Collects sensor readings and transmits them to a dashboard.','Measures acidity after calibration against reference solutions.','Uses light to detect changes in water cloudiness.','Lists the reference solutions needed for calibration. Liquids are not listed as supplied.','Connect the probes and save readings over time.','Plot both readings to compare trends.'],
['Organise speech recognition, command handling and responses.','Convert recorded phrases to text.','Turn the assistant’s response into spoken audio.','Match only approved commands and reject unknown ones.','Check recognition accuracy and record failed examples.']
]
const digital=[1,4,6,8].includes(n)
// Each rectangle is measured against the original square concept image at 245 units.
const regions=[
[[38,115,65,36,0],[110,115,24,36,1],[141,115,31,35,2],[176,115,33,35,'Sensor module','An extra sensor shown in the illustration.'],[29,157,56,64,'Wind sensor','The cups turn in moving air.'],[89,166,46,54,'Rain sensor','The grid detects moisture on its surface.'],[139,151,36,70,3],[180,155,41,66,5]],
[[24,115,132,106,'Laptop','Run the classifier and inspect the waveform here.'],[155,120,79,100,'Display device','A second screen for reviewing results.']],
[...[38,81,124,167].map(x=>[x,109,41,37,3]),[28,149,47,41,3],[85,148,34,38,2],[124,148,38,38,2],[25,190,60,31,0],[88,190,25,31,1],[116,190,53,31,'USB cable','Connects a controller to a computer.'],[170,146,53,76,6]],
[[30,116,95,57,3],[129,121,52,47,0],[182,119,28,50,'Battery','An example power source.'],...[28,66,105].map(x=>[x,179,37,42,4]),[144,178,37,44,'Servo fittings','Mounting accessories for the optional extension.'],[183,175,35,47,5]],
[[24,115,132,106,'Laptop','Train the model and review its predictions.'],[155,115,78,106,'Display device','Review a sample image beside the model output.']],
[[36,117,71,57,0],[109,117,51,58,4],[167,121,47,49,1],[25,181,38,40,'Additional components','Extra components shown in the concept layout.'],[63,181,31,40,2],[94,184,27,29,'Buzzer','An optional audible output.'],[119,181,106,40,4]],
[[30,117,65,106,'Phone','Check the mobile layout of your app.'],[95,112,138,112,'Laptop','Develop the site and test the search filters.']],
[[26,113,43,107,1],[77,131,89,43,1],[174,140,43,80,'USB cable','A data connection shown for context.'],...[76,106,136].map(x=>[x,179,28,43,3])],
[[24,112,60,110,'Microphone','Captures your spoken command.'],[83,112,138,110,'Laptop','Runs the assistant and plays its response.']]
]
const gallery=q('.kit-gallery'),img=q('.kit-photo'),list=q('#kitContents')
const make=(tag,cl,txt)=>{const el=document.createElement(tag);el.className=cl;if(txt)el.textContent=txt;return el}
const stage=make('div','unbox'),caption=make('div','part-info'),hint=make('div','kit-hint','Move over the box or tap a part to inspect it.')
caption.setAttribute('aria-live','polite')
const label=make('small',''),name=make('strong',''),desc=make('span','')
caption.append(label,name,desc)
gallery.prepend(hint,stage);stage.append(img,caption)
const expl=make('section','lesson')
expl.append(make('small','','WHAT YOU’LL BUILD  /  '+p.level.toUpperCase()),make('h2','',p.title),make('p','',lessons[n][0]))
const test=make('details','try-it')
test.append(make('summary','','Try a first experiment'),make('p','',lessons[n][1]))
expl.append(test)
q('#kitDescription').replaceWith(expl)
const dataSheet=make('details','try-it')
dataSheet.append(make('summary','','How the project works'),make('p','',p.working),make('p','',p.kitdesc))
expl.append(dataSheet)
gallery.querySelector('.photo-note').textContent=digital?'Digital pack · Devices shown are not included. Select a file below to see its role.':'Concept image · Check the list for included items. Select any item for details.'
const tabs=[],zones=[]
let current=null,locked=null
function show(k){
 if(current===k)return
 current=k
 tabs.forEach((el,i)=>el.classList.toggle('picked',i===k))
 zones.forEach(z=>z.el.classList.toggle('lift',z.key===k))
 stage.classList.toggle('inspecting',k!==null)
 if(k===null)return
 const extra=typeof k==='string'
 const zone=zones.find(z=>z.key===k)
 label.textContent=extra?'ILLUSTRATION ONLY':digital?'DIGITAL RESOURCE':!zone?'CONTENTS LIST':n===3&&k===4?'OPTIONAL EXTENSION':n===7&&k===3?'CHECKLIST ONLY':'COMPONENT '+String(k+1).padStart(2,'0')
 name.textContent=extra?k:p.contents[k]
 desc.textContent=extra?zone.info:roles[n][k]
}
function bind(el,k){
 el.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')show(k)})
 el.addEventListener('focus',()=>show(k))
 el.addEventListener('blur',()=>show(locked))
 el.onclick=()=>{locked=locked===k?null:k;show(locked)}
}
regions[n].forEach(([x,y,w,h,key,info])=>{
 const el=make('button','part-zone'),face=make('span','part-face')
 el.type='button';el.setAttribute('aria-label',typeof key==='string'?key:p.contents[key])
 const pct=v=>100*v/245+'%'
 Object.assign(el.style,{left:pct(x),top:pct(y),width:pct(w),height:pct(h)})
 Object.assign(face.style,{backgroundImage:'url("'+img.src+'")',backgroundSize:24500/w+'% '+24500/h+'%',backgroundPosition:100*x/(245-w)+'% '+100*y/(245-h)+'%'})
 el.append(face);stage.append(el);zones.push({x,y,w,h,key,info,el});bind(el,key)
})
list.replaceChildren()
p.contents.forEach((t,i)=>{
 const li=make('li',''),btn=make('button','part-row'),detail=make('span','part-detail',roles[n][i])
 btn.type='button';btn.append(make('span','num',String(i+1).padStart(2,'0')),make('span','',t),make('span','indicator','+'),detail)
 li.append(btn);list.append(li);tabs.push(btn);bind(btn,i)
 btn.onpointerleave=()=>show(locked)
})
stage.onpointermove=e=>{
 if(e.pointerType==='touch')return
 const r=stage.getBoundingClientRect(),x=(e.clientX-r.left)*245/r.width,y=(e.clientY-r.top)*245/r.height
 let nearest=locked,best=6
 for(const z of zones){
 const d=Math.hypot(Math.max(z.x-x,0,x-z.x-z.w),Math.max(z.y-y,0,y-z.y-z.h))
 if(d<best){best=d;nearest=z.key}
 }
 show(nearest)
}
stage.onpointerleave=()=>show(locked)
document.addEventListener('keydown',e=>{if(e.key==='Escape'){locked=null;show(null)}})
document.addEventListener('click',e=>{if(!e.target.closest('.part-row,.part-zone')){locked=null;show(null)}})
})();
