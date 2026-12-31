(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];

  // Lightweight reveal motion, respecting reduced-motion preferences.
  if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('hub-visible');observer.unobserve(entry.target);}
    }),{threshold:.12});
    $$('.universe-card,.pathway-card,.mission-card,.component-entry,.hub-banner,.quiz-panel,.sim-layout,.calculator-panel').forEach(el=>{el.classList.add('hub-reveal');observer.observe(el);});
  }

  // Responsive navigation for all student hub pages.
  const menu=$('.menu-toggle'), mobile=$('.mobile-nav');
  menu?.addEventListener('click',()=>{const open=mobile.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});
  mobile?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{mobile.classList.remove('open');menu?.setAttribute('aria-expanded','false');}));

  // Component Atlas: live search + category filtering.
  const componentCards=$$('.component-entry'), componentSearch=$('#componentSearch');
  let componentCategory='All';
  function filterComponents(){
    const q=(componentSearch?.value||'').toLowerCase().trim();let visible=0;
    componentCards.forEach(card=>{
      const matchCategory=componentCategory==='All'||card.dataset.category===componentCategory;
      const matchText=(card.dataset.search+' '+card.textContent).toLowerCase().includes(q);
      card.hidden=!(matchCategory&&matchText);if(!card.hidden)visible++;
    });
    const empty=$('#atlasEmpty');if(empty)empty.hidden=visible!==0;
  }
  componentSearch?.addEventListener('input',filterComponents);
  $$('[data-component-filter]').forEach(btn=>btn.addEventListener('click',()=>{
    componentCategory=btn.dataset.componentFilter;
    $$('[data-component-filter]').forEach(b=>b.classList.toggle('active',b===btn));filterComponents();
  }));

  // Interactive engineering quiz. Score is stored only in this browser.
  const questions=[
    {q:'Which component converts electrical energy into rotational motion?',o:['LDR','DC motor','Resistor','Push button'],a:1,e:'A DC motor converts electrical energy into rotational mechanical motion. A motor driver is commonly used to control it from a microcontroller.'},
    {q:'Why do we place a resistor in series with a basic LED circuit?',o:['To increase LED voltage','To store program code','To limit current','To measure distance'],a:2,e:'The resistor limits current through the LED. Without appropriate current limiting, the LED can be damaged.'},
    {q:'Which sensor is commonly used to estimate distance using sound pulses?',o:['Ultrasonic sensor','DHT11','LDR','MPU6050'],a:0,e:'An ultrasonic sensor sends a sound pulse and measures the time taken for its echo to return.'},
    {q:'What does PWM commonly help a controller do?',o:['Store files','Control average power to a load','Measure humidity directly','Increase battery capacity'],a:1,e:'Pulse-width modulation changes the duty cycle of a digital signal. It is commonly used for LED dimming and motor speed control.'},
    {q:'What should you check before connecting a module to a microcontroller?',o:['Only its colour','Its voltage and pinout requirements','The brand logo','The cable length only'],a:1,e:'Check the datasheet or board documentation for supply voltage, logic levels, pinout and current requirements before wiring.'}
  ];
  let qi=0,answered=false,score=0;
  const qEl=$('#quizQuestion'),opts=$('#quizOptions'),feedback=$('#quizFeedback'),next=$('#quizNext');
  const stored=(()=>{try{return Number(localStorage.getItem('pvMissionScore')||0)}catch(e){return 0}})();
  const scoreEl=$('#missionScore'),meter=$('#missionMeter'),progress=$('#missionProgress');
  function renderQuestion(){
    if(!qEl||!opts)return;
    const q=questions[qi];answered=false;qEl.textContent=q.q;
    $('#quizCount').textContent=`QUESTION ${String(qi+1).padStart(2,'0')} / ${questions.length}`;
    $('#quizProgress').style.width=`${(qi/questions.length)*100}%`;
    opts.innerHTML='';
    q.o.forEach((option,index)=>{const b=document.createElement('button');b.type='button';b.textContent=option;b.dataset.answer=index;b.addEventListener('click',()=>answer(index));opts.appendChild(b);});
    feedback.textContent='Select an answer to reveal the engineering explanation.';
    next.disabled=true;next.textContent=qi===questions.length-1?'Finish mission ↗':'Next question ↗';
  }
  function updateScore(){
    if(scoreEl)scoreEl.textContent=String(stored+score).padStart(2,'0');
    if(meter)meter.style.width=`${Math.min(100,(stored+score)/10*100)}%`;
    if(progress)progress.textContent=`${stored+score} points recorded on this device. Complete the quiz to earn more.`;
  }
  function answer(index){
    if(answered)return;answered=true;const q=questions[qi],correct=index===q.a;
    if(correct){score+=10;feedback.textContent='CORRECT — '+q.e;feedback.style.color='#6fe3c6';}
    else{feedback.textContent='NOT QUITE — '+q.e;feedback.style.color='#f2b18b';}
    $$('button',opts).forEach((b,i)=>{b.disabled=true;if(i===q.a)b.classList.add('correct');else if(i===index)b.classList.add('wrong');});
    next.disabled=false;updateScore();
  }
  next?.addEventListener('click',()=>{
    if(!answered)return;
    if(qi<questions.length-1){qi++;renderQuestion();return;}
    try{localStorage.setItem('pvMissionScore',String(stored+score));}catch(e){}
    qEl.textContent=`Mission complete. You earned ${score} points.`;
    opts.innerHTML='';feedback.textContent='Your score is saved in this browser. Restart to practise again.';next.disabled=true;
    $('#quizProgress').style.width='100%';updateScore();
  });
  $('#quizRestart')?.addEventListener('click',()=>{qi=0;score=0;renderQuestion();updateScore();});
  if(qEl){renderQuestion();updateScore();}

  // Robot motion sandbox. All movement is local visual simulation.
  const rover=$('#simRover'),field=$('#simField');let x=50,y=50,angle=0;
  const step=$('#moveStep');
  function paint(status){
    if(!rover)return;
    rover.style.left=x+'%';rover.style.top=y+'%';rover.style.transform=`translate(-50%,-50%) rotate(${angle}deg)`;
    $('#simCoord').textContent=`X: ${Math.round(x)} · Y: ${Math.round(y)}`;
    $('#simStatus').textContent=status||'Command executed. Rover position updated.';
  }
  $$('[data-move]').forEach(btn=>btn.addEventListener('click',()=>{
    const d=Number(step?.value||5),move=btn.dataset.move;
    if(move==='up'){y=Math.max(7,y-d);angle=0;}
    if(move==='down'){y=Math.min(93,y+d);angle=180;}
    if(move==='left'){x=Math.max(7,x-d);angle=270;}
    if(move==='right'){x=Math.min(93,x+d);angle=90;}
    if(move==='stop'){paint('STOP command received. Rover holding position.');return;}
    paint(`${move.toUpperCase()} command received. Simulated movement complete.`);
  }));
  step?.addEventListener('input',()=>$('#stepValue').textContent=step.value);
  $('#simReset')?.addEventListener('click',()=>{x=50;y=50;angle=0;paint('Rover reset to its starting coordinates.');});


  // Project Build Planner: domain-specific plans adjusted for experience and budget.
  $('#buildPlanner')?.addEventListener('submit',e=>{
    e.preventDefault();
    const domain=$('#planDomain').value,level=$('#planLevel').value,budget=Number($('#planBudget').value),goal=$('#planGoal').value.trim();
    const plans={
      robot:{name:'Mobile robotics prototype',parts:['ESP32 or Arduino-compatible controller','Dual H-bridge motor driver rated for the motors','2 geared DC motors, wheels and chassis','Ultrasonic distance sensor or IR line sensors','Battery pack with a suitable switch and protection'],steps:['Choose one behaviour: obstacle avoidance, line following or remote control.','Assemble the chassis and test each motor separately at low voltage.','Connect the driver and sensors; verify pin mapping before powering the system.','Implement movement logic with a stop condition and tune sensor thresholds.','Run repeatable track tests; record stopping distance, success rate and failures.'],skills:'Motor control, sensor calibration, embedded C/C++, power budgeting and mechanical iteration.',advanced:['Add wheel encoders and closed-loop speed control','Compare PID tuning or sensor-fusion approaches','Measure repeatability, battery runtime and stopping distance']},
      iot:{name:'Connected environment monitoring node',parts:['ESP32 Wi-Fi development board','A task-specific sensor (temperature/humidity, air quality or light)','Stable regulated power supply and decoupling','Enclosure, connectors and suitable wiring','Local dashboard or MQTT-compatible data endpoint'],steps:['Select one environmental variable and define its useful measurement range.','Wire the sensor and validate readings locally before connecting to Wi-Fi.','Add calibration, timestamps and basic outlier handling.','Publish readings to a dashboard using MQTT or HTTPS.','Test reconnect behaviour, data gaps and safe recovery after power loss.'],skills:'Sensor calibration, microcontroller programming, Wi-Fi, MQTT/HTTP, data logging and basic security.',advanced:['Add device identity and authenticated transport','Store data and chart trends over time','Measure packet loss, latency and power consumption']},
      ai:{name:'Applied AI / machine-learning project',parts:['Laptop or suitable compute environment','Python with a virtual environment','A small, permitted and clearly labelled dataset','Notebook or script for training and evaluation','Baseline model and visualisation tools'],steps:['Turn the idea into a measurable prediction or classification question.','Collect or choose a permitted dataset; inspect labels, balance and missing values.','Create a simple baseline and split data into training and held-out test sets.','Train one suitable model and compare it against the baseline.','Review errors, bias, limitations and performance before presenting results.'],skills:'Python, data cleaning, feature engineering, model selection, evaluation metrics and responsible AI.',advanced:['Compare multiple models with cross-validation','Track precision/recall or task-specific metrics','Document data provenance, failure cases and model limitations']},
      electronics:{name:'Electronic sensing and control circuit',parts:['Breadboard or perfboard and jumper wires','Sensor module matched to the target measurement','Suitable low-voltage supply or microcontroller board','Correctly rated resistors, LEDs and protection components','Digital multimeter; oscilloscope access if available'],steps:['Write the circuit requirements and draw a schematic before wiring.','Calculate resistor values and check voltage/current limits from datasheets.','Build the power stage first and verify rails with a multimeter.','Add the sensor and output stage one block at a time.','Measure real readings, compare with expected values and troubleshoot systematically.'],skills:'Circuit analysis, Ohm’s law, datasheet reading, soldering, measurement and fault finding.',advanced:['Create a PCB schematic and layout','Check tolerances, noise and thermal limits','Capture waveforms and validate under varied loads']},
      design:{name:'CAD and 3D-printed product prototype',parts:['Parametric CAD software','Calipers and a dimensioned reference sketch','3D printer access and suitable filament','Fasteners, inserts or bearings as required','Basic finishing and fit-check tools'],steps:['Define the product function, user needs and physical constraints.','Measure mating parts and create a dimensioned concept sketch.','Build a simple parametric CAD model with clear assembly features.','Print a small fit-check or critical section before the full part.','Test fit, strength and usability; revise tolerances and document versions.'],skills:'Parametric modelling, design for assembly, tolerancing, material selection and iterative testing.',advanced:['Run load/fit checks and optimise geometry','Compare print orientation and material choices','Prepare an assembly drawing and revision-controlled files']}
    };
    const base=plans[domain]; if(!base)return;
    const levelNotes={Beginner:'Begin with a safe proof of concept. Focus on one core function and verify each subsystem before combining them.',Intermediate:'Build a working prototype with measurable acceptance criteria, repeatable tests and a short results log.',Advanced:'Treat this as an engineering validation project: define system requirements, compare design options and quantify reliability.'};
    const budgetNote=budget<=1000?'Budget approach: reuse a laptop, tools and available parts; buy only the minimum sensor/controller needed for a proof of concept. Avoid buying a complete kit before validating the idea.':budget<=3000?'Budget approach: prioritise the controller, essential sensor/actuator and safe power. Keep a reserve for wiring, connectors and one revision.':budget<=6000?'Budget approach: allow for a more robust chassis/enclosure, additional sensors or measurement tools, while reserving funds for iteration.': 'Budget approach: split spending into prototype, testing and refinement stages. Consider better instrumentation or fabrication only after the core design works.';
    let parts=[...base.parts];
    if(budget<=1000) parts=parts.slice(0,3).concat(['Use existing tools and salvaged parts where safe; verify ratings before reuse.']);
    if(level==='Advanced') parts=parts.concat(base.advanced);
    const steps=[...base.steps];
    if(level==='Beginner') steps.splice(1,0,'Make a simple block diagram and list the tools or safety checks needed before starting.');
    if(level==='Advanced') steps.push('Document test data, compare results against acceptance criteria and identify the next design iteration.');
    const safeGoal=goal.replace(/[<>]/g,'').slice(0,100);
    const out=$('#plannerOutput');
    out.innerHTML=`<div class="planner-output-top"><span class="eyebrow">GENERATED / STARTER BLUEPRINT</span><span class="planner-status"><i></i> ${level.toUpperCase()} · ${budget<=1000?'LEAN BUDGET':budget<=3000?'STARTER BUDGET':budget<=6000?'DEVELOPMENT BUDGET':'EXPANDED BUDGET'}</span></div><h3>${base.name}</h3><p class="planner-goal">${safeGoal?`Your target: “${safeGoal}”. `:''}${levelNotes[level]}</p><div class="generated-plan"><section><b>01 / RECOMMENDED COMPONENTS</b><ul>${parts.map(x=>`<li>${x}</li>`).join('')}</ul></section><section><b>02 / PROJECT-SPECIFIC BUILD SEQUENCE</b><ol>${steps.map(x=>`<li>${x}</li>`).join('')}</ol></section><section><b>03 / SKILLS TO DEVELOP</b><p>${base.skills}</p></section><section><b>04 / BUDGET & SCOPE</b><p>${budgetNote} Local prices and component compatibility must be checked before purchase.</p></section></div><div class="planner-result-actions"><button type="button" class="button button-primary" id="copyPlan">Copy roadmap ↗</button><a class="button button-ghost" href="mailto:protovox.tech@gmail.com?subject=${encodeURIComponent('ProtoVox build plan discussion: '+base.name)}">Discuss with ProtoVox</a></div>`;
    $('#copyPlan')?.addEventListener('click',async()=>{
      const text=`ProtoVox starter roadmap: ${base.name}\nDomain: ${domain}\nLevel: ${level}\nBudget: ₹${budget}\nIdea: ${safeGoal}\nComponents:\n- ${parts.join('\n- ')}\nBuild sequence:\n- ${steps.join('\n- ')}\nSkills: ${base.skills}\n${budgetNote}\nNote: starter guidance only; verify component specifications, compatibility and costs.`;
      try{await navigator.clipboard.writeText(text);$('#copyPlan').textContent='Copied ✓';}catch(err){$('#copyPlan').textContent='Copy unavailable';}
    });
  });

  // Ohm's law helper for a simple LED series resistor estimate.
  function calculate(){
    const vs=Number($('#supplyV')?.value),vf=Number($('#ledV')?.value),ma=Number($('#ledMA')?.value);
    const result=$('#resistorResult'),explain=$('#resistorExplain'),power=$('#resistorPower');
    if(!result)return;
    if(!Number.isFinite(vs)||!Number.isFinite(vf)||!Number.isFinite(ma)||vs<=vf||ma<=0){
      result.textContent='Check inputs';explain.textContent='Supply voltage must be greater than LED forward voltage, and current must be positive.';power.textContent='No estimate available.';return;
    }
    const amps=ma/1000,r=(vs-vf)/amps,p=(vs-vf)*amps;
    const standard=[100,120,150,180,220,270,330,390,470,560,680,820,1000,1200,1500,1800,2200,2700,3300,3900,4700,5600,6800,8200,10000];
    const nearest=standard.reduce((a,b)=>Math.abs(b-r)<Math.abs(a-r)?b:a);
    result.textContent=`${Math.ceil(r)} Ω`;
    explain.textContent=`Calculated: ${r.toFixed(1)} Ω. Nearest listed common value: ${nearest} Ω. Formula: R = (Vsupply − VLED) / I.`;
    power.textContent=`Estimated resistor dissipation: ${(p*1000).toFixed(1)} mW. Choose a suitable power rating with margin.`;
  }
  $('#calcResistor')?.addEventListener('click',calculate);
  if($('#resistorResult'))calculate();
})();