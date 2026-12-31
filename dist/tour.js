'use strict';
/* Decode product assets before transitions; all five assets retain native detail. */
(()=>{
 const home=$('#home'),wrap=$('#foodWrap'),hero=$('#heroFood'),title=$('#productName');
 const images=Array.from({length:5},(_,i)=>{const image=new Image();image.src=img(i);image.decoding='async';return image});
 hero.decoding='async';hero.fetchPriority='high';
 const animateTitle=()=>{
  const words=products[scene].name.split(' ');
  title.classList.remove('text-leaving');title.textContent='';
  words.forEach((word,i)=>{if(i)title.append(' ');const clip=document.createElement('span'),span=document.createElement('span');clip.className='hero-word';clip.style.setProperty('--word-i',i);span.textContent=word;clip.append(span);title.append(clip)});
  for(const el of [$('#productTag'),$('#productDesc'),home.querySelector('.buy')]){el.style.animation='none';void el.offsetWidth;el.style.animation=''}
 };
 const beforePaint=paint;
 paint=function(i){beforePaint(i);animateTitle()};
 animateTitle();$('#explodeBtn').textContent='＋ Expand ingredients';$('#explodeBtn').setAttribute('aria-pressed','false');
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 let pending=null,serial=0;
 go=async function(i){
  i=(i+5)%5;if(changing){pending=i;return}if(i===scene)return;
  changing=true;const current=++serial;clearIngredientTimers();
  try{
   if(macroMode)$('#macroBtn').click();
   if(!reduced){wrap.classList.add('hero-exit');title.classList.add('text-leaving')}
   await Promise.all([images[i].decode().catch(()=>{}),wait(reduced?0:220)]);
   if(current!==serial)return;
   paint(i);wrap.classList.remove('hero-exit','product-arrival','product-departure');
   if(!reduced){
    for(const el of [$('#heroTitle'),$('#outlineTitle')]){el.classList.remove('title-arrival','title-departure');void el.offsetWidth;el.classList.add('title-arrival')}
    wrap.classList.add('hero-enter');await wait(680);wrap.classList.remove('hero-enter')
   }
  }finally{changing=false;if(pending!==null){const next=pending;pending=null;if(next!==scene)go(next)}else if(auto&&!tour.active&&window.scrollY<home.offsetHeight)autoIngredients(850)}
 };
 // Hero remains assembled on initial arrival; expanding is always a deliberate action.
 clearIngredientTimers();
 const originalAuto=autoIngredients;autoIngredients=function(delay){if(tour.active||!auto)return;originalAuto(delay)};
 // Smooth content entrance without hiding controls or moving whole sections.
 const sections=['menu','builder','kitchen','tray'].map(id=>$('#'+id));
 const headings=sections.map(s=>s.querySelector('h2')).filter(Boolean);
 const revealObserver=!reduced&&'IntersectionObserver'in window?new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add('section-heading-reveal');revealObserver.unobserve(entry.target)}}},{threshold:.15}):null;
 headings.forEach(el=>revealObserver?.observe(el));
 if(!reduced&&'IntersectionObserver'in window){
  const blocks=[$('.book-shell'),$('.lab-studio'),$('.builder-copy'),$('.vk-stage-host'),$('.vk-panel'),$('.tray-stage'),$('.tray-config')].filter(Boolean);
  const obs=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.remove('motion-pending');entry.target.classList.add('motion-in');obs.unobserve(entry.target)}}},{threshold:.04,rootMargin:'0px 0px 0px 0px'});
  for(const el of blocks){if(el.getBoundingClientRect().top>innerHeight){el.classList.add('motion-reveal','motion-pending');obs.observe(el)}}
  // Don't keep controls hidden if they receive keyboard focus.
  document.addEventListener('focusin',e=>{const block=e.target.closest('.motion-pending');if(block){block.classList.remove('motion-pending');obs.unobserve(block)}});
 }
 document.body.insertAdjacentHTML('beforeend','<div id="tourScrollLine" aria-hidden="true"></div>');
 let scrollRAF=0;
 const scrollState=()=>{
  scrollRAF=0;const max=document.documentElement.scrollHeight-innerHeight;
  $('#tourScrollLine').style.transform='scaleX('+(max>0?Math.min(1,Math.max(0,scrollY/max)):0)+')';
  if(!tour.active){const visible=[home,...sections].reduce((a,b)=>b.getBoundingClientRect().top<innerHeight*.40?b:a,home);$$('.nav-link').forEach(b=>b.classList.toggle('active',b.dataset.go===visible.id))}
  if(auto&&home.getBoundingClientRect().bottom<80)$('#autoplay').click();
 };
 window.addEventListener('scroll',()=>{if(!scrollRAF)scrollRAF=requestAnimationFrame(scrollState)},{passive:true});
 // Guided live tour, never modifies a cart or places an order.
 const steps=[
  {id:'home',label:'Signature',title:'Meet the signature.',desc:'A clean product reveal in the original studio.',ms:4800,action:()=>{if(exploded)setExploded(false);if(scene!==0)go(0)}},
  {id:'home',label:'Ingredients',title:'Every layer, revealed.',desc:'Watch the burger separate into its ingredients.',ms:5300,action:()=>{if(products[scene].kind!=='burger')go(0);after(900,()=>{if(products[scene].kind==='burger'&&!exploded)setExploded(true)})}},
  {id:'menu',label:'Menu',title:'Turn the menu.',desc:'Open the interactive booklet and explore the lineup.',ms:6300,action:()=>{selectChapter('all');$('#viewBook').click();after(1700,()=>$('#bookNext').click());after(3900,()=>$('#bookNext').click())}},
  {id:'builder',label:'Stack Lab',title:'Build your stack.',desc:'A closer look at the live ingredient configurator.',ms:5800,action:()=>{$('#labAssemble').click();after(1600,()=>$('#labExplode').click())}},
  {id:'kitchen',label:'Kitchen',title:'Into the kitchen.',desc:'See the sear, the melt and the sauce.',ms:7900,action:()=>{vpause();vrender(0);vstart()}},
  {id:'kitchen',label:'Packaging',title:'Fold. Seal. Ready.',desc:'The complete black-label package reveal.',ms:13000,action:()=>{vpackReplay()}},
  {id:'tray',label:'Tray',title:'Complete the experience.',desc:'Combine a main, side and drink for your meal.',ms:5500,action:()=>{}}
 ];
 const tour={active:false,paused:false,index:0,elapsed:0,start:0,raf:0,timers:[],generation:0};
 const actionBar=$('.nav-actions');actionBar.insertAdjacentHTML('afterbegin','<button type="button" id="tourLaunch">Tour mode</button>');
 $('.landing-menu-link').insertAdjacentHTML('beforeend','<button type="button" class="tour-launch-home" id="tourHome">Take the guided tour</button>');
 actionBar.insertAdjacentHTML('afterbegin','<aside id="tourDock" class="tour-dock tour-mini" aria-label="Guided tour" hidden><div class="tour-sr"><h2 id="tourTitle"></h2><p id="tourDesc"></p></div><div class="tour-buttons"><button id="tourCount" aria-label="Choose tour chapter" aria-expanded="false">1/7</button><button id="tourPrev" aria-label="Previous chapter" title="Previous chapter">‹</button><button id="tourPause" aria-label="Pause tour" title="Pause or resume">Ⅱ</button><button id="tourNext" aria-label="Next chapter" title="Next chapter">›</button><button id="tourClose" aria-label="Exit tour" title="Exit tour">×</button></div><div class="tour-chapters" id="tourChapterMenu" hidden>'+steps.map((s,i)=>'<button data-tour-step="'+i+'">'+s.label+'</button>').join('')+'</div><div class="tour-track"><i id="tourProgress"></i></div></aside>');
 const dock=$('#tourDock');
 function clearTimers(){tour.timers.forEach(timer=>clearTimeout(timer.id));tour.timers=[];tour.generation++}
 function after(ms,fn){const task={remaining:ms,fn,g:tour.generation,id:0,deadline:0};tour.timers.push(task);schedule(task)}
 function schedule(task){task.deadline=performance.now()+task.remaining;task.id=setTimeout(()=>{tour.timers=tour.timers.filter(t=>t!==task);if(tour.active&&!tour.paused&&tour.generation===task.g)task.fn()},task.remaining)}
 function scrollToStep(s){const section=$('#'+s.id);const nav=$('.nav');let y=section.getBoundingClientRect().top+scrollY-nav.offsetHeight-10;
  if(s.id==='kitchen')y=$('#vkHomeStage').getBoundingClientRect().top+scrollY-nav.offsetHeight-8;
  if(s.id==='builder')y=$('.lab-studio').getBoundingClientRect().top+scrollY-nav.offsetHeight-8;
  if(s.id==='menu')y=$('.book-shell').getBoundingClientRect().top+scrollY-nav.offsetHeight-8;
  if(s.id==='tray')y=$('#trayStage').getBoundingClientRect().top+scrollY-nav.offsetHeight-8;
  window.scrollTo({top:Math.max(0,y),behavior:reduced?'instant':'smooth'});$$('.nav-link').forEach(b=>b.classList.toggle('active',b.dataset.go===s.id))
 }
 function cleanStep(){clearTimers();if(vplay)vpause();if(exploded)setExploded(false);if(tour.index===3)$('#labAssemble').click()}
 function setStep(i){cleanStep();tour.index=Math.max(0,Math.min(steps.length-1,i));tour.elapsed=0;tour.start=performance.now();tour.paused=false;const s=steps[tour.index];$('#tourCount').textContent=(tour.index+1)+'/'+steps.length;$('#tourCount').title=s.title;closeTourMenu();$('#tourTitle').textContent=s.title;$('#tourDesc').textContent=s.desc;$('#tourPause').textContent='Ⅱ';$('#tourPause').setAttribute('aria-label','Pause tour');$('#tourPrev').disabled=tour.index===0;$('#tourNext').textContent=tour.index===steps.length-1?'✓':'›';$('#tourNext').setAttribute('aria-label',tour.index===steps.length-1?'Finish tour':'Next chapter');$$('[data-tour-step]').forEach(b=>{if(+b.dataset.tourStep===tour.index)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});$('#tourProgress').style.transform='scaleX(0)';scrollToStep(s);s.action();cancelAnimationFrame(tour.raf);tour.raf=requestAnimationFrame(tick)}
 function tick(t){if(!tour.active||tour.paused)return;const ms=tour.elapsed+t-tour.start;$('#tourProgress').style.transform='scaleX('+Math.min(1,ms/steps[tour.index].ms)+')';if(ms>=steps[tour.index].ms){if(tour.index===steps.length-1){stopTour();return}setStep(tour.index+1);return}tour.raf=requestAnimationFrame(tick)}
 function launch(){if(tour.active){setStep(0);return}if(auto)$('#autoplay').click();clearIngredientTimers();tour.active=true;dock.hidden=false;document.body.classList.add('tour-running');setStep(0)}
 function stopTour(){if(!tour.active)return;tour.active=false;cleanStep();cancelAnimationFrame(tour.raf);dock.hidden=true;closeTourMenu();document.body.classList.remove('tour-running');scrollState()}
 function togglePause(){if(!tour.active)return;if(!tour.paused){tour.elapsed+=performance.now()-tour.start;tour.paused=true;cancelAnimationFrame(tour.raf);tour.timers.forEach(task=>{clearTimeout(task.id);task.remaining=Math.max(0,task.deadline-performance.now())});if(vplay)vpause();$('#tourPause').textContent='▶';$('#tourPause').setAttribute('aria-label','Resume tour')}else{tour.paused=false;tour.start=performance.now();tour.timers.forEach(schedule);$('#tourPause').textContent='Ⅱ';$('#tourPause').setAttribute('aria-label','Pause tour');if([4,5].includes(tour.index)&&vt<30&&!vplay)vstart();tour.raf=requestAnimationFrame(tick)}}
 function closeTourMenu(){$('#tourChapterMenu').hidden=true;$('#tourCount').setAttribute('aria-expanded','false')}
 $('#tourCount').onclick=()=>{const menu=$('#tourChapterMenu');menu.hidden=!menu.hidden;$('#tourCount').setAttribute('aria-expanded',String(!menu.hidden))};
 document.addEventListener('click',e=>{if(!e.target.closest('#tourDock'))closeTourMenu()});
 $('#tourLaunch').onclick=$('#tourHome').onclick=launch;
 $('#tourPrev').onclick=()=>setStep(tour.index-1);$('#tourNext').onclick=()=>tour.index===steps.length-1?stopTour():setStep(tour.index+1);
 $('#tourPause').onclick=togglePause;$('#tourClose').onclick=stopTour;$$('[data-tour-step]').forEach(b=>b.onclick=()=>setStep(+b.dataset.tourStep));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&tour.active)stopTour()});
 document.addEventListener('click',e=>{if(tour.active&&e.target.closest('.nav-link,#bagBtn,#reelBtn,#trackBtn,#adminBtn,#vkDirector'))stopTour()},true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&tour.active&&!tour.paused)togglePause()});
 for(const ev of ['wheel','touchstart'])window.addEventListener(ev,e=>{if(tour.active&&!tour.paused&&!e.target.closest('#tourDock'))togglePause()},{passive:true});
 scrollState();
})();
