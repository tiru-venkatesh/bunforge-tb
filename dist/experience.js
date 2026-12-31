'use strict';
/* A unified, product-led experience; preserve all existing demo order data. */
const visualLab=$('.builder-visual'), extraPhotos=[4,3,6,2];
visualLab.insertAdjacentHTML('beforeend','<div class="lab-drop" id="labDrop"><span>DROP INGREDIENT HERE</span></div>');
$('#extras').insertAdjacentHTML('beforebegin','<p class="lab-instruction">Tap an ingredient or drag it onto your stack.</p>');
$$('#extras .extra').forEach((label,i)=>{
  const check=label.querySelector('input');
  label.draggable=true;
  const image=document.createElement(i===3?'span':'img');if(i===3){image.className='sauce-sample';image.setAttribute('aria-hidden','true')}else{image.src=assetLayer(extraPhotos[i]);image.alt=''}label.insertBefore(image,check.nextSibling);
  label.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',String(i));e.dataTransfer.effectAllowed='copy';visualLab.classList.add('drop-active')});
  label.addEventListener('dragend',()=>visualLab.classList.remove('drop-active','drop-over'));
});
visualLab.addEventListener('dragover',e=>{if(!visualLab.classList.contains('drop-active'))return;e.preventDefault();e.dataTransfer.dropEffect='copy';visualLab.classList.add('drop-over')});
visualLab.addEventListener('dragleave',e=>{if(!visualLab.contains(e.relatedTarget))visualLab.classList.remove('drop-over')});
visualLab.addEventListener('drop',e=>{if(!visualLab.classList.contains('drop-active'))return;e.preventDefault();const raw=e.dataTransfer.getData('text/plain'),i=Number(raw);if(/^[0-3]$/.test(raw)){const input=$('#extras input[value="'+i+'"]');if(input){input.checked=true;input.dispatchEvent(new Event('change',{bubbles:true}));toast(extras[i].name+' added to stack');playCue('assemble')}}visualLab.classList.remove('drop-active','drop-over')});
// Fixed warm studio lighting for the whole customizable experience.
const labRefresh=refreshAssembly;refreshAssembly=function(){labRefresh();visualLab.style.background='radial-gradient(ellipse at 52% 46%,#674029,#2d1b13 56%,#20140f)'};$('#baseChoice').addEventListener('change',refreshAssembly);$$('#extras input').forEach(e=>e.addEventListener('change',refreshAssembly));refreshAssembly();
const trayStageCinema=$('#trayStage');
if(!reduced){
 trayStageCinema.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=trayStageCinema.getBoundingClientRect();trayStageCinema.style.setProperty('--tray-x',((e.clientX-r.left)/r.width-.5)*6+'deg');trayStageCinema.style.setProperty('--tray-y',((e.clientY-r.top)/r.height-.5)*-6+'deg');trayStageCinema.style.setProperty('--tray-shift',((e.clientX-r.left)/r.width-.5)*12+'px')});
 trayStageCinema.addEventListener('pointerleave',()=>{trayStageCinema.style.setProperty('--tray-x','0deg');trayStageCinema.style.setProperty('--tray-y','0deg');trayStageCinema.style.setProperty('--tray-shift','0px')});
}
// Storefront checkout now unfolds a physical-looking printed token after the existing demo order is saved.
const packStage=$('.pack-stage');
packStage.insertAdjacentHTML('beforeend','<div class="pack-printer" id="packPrinter" hidden><div class="printer-housing"><b>BUNFORGE</b><span>KITCHEN TICKET</span><i></i></div><div class="printer-slot"><div class="print-paper"><span>ORDER ACCEPTED</span><strong id="printedToken"></strong><span id="printedOrder"></span><div class="ticket-bars"></div><small>SHOW AT PICKUP</small></div></div></div>');
const openCheckoutCinema=openCheckout;openCheckout=function(){if(!bag.length)return;$('#packPrinter').hidden=true;packStage.classList.remove('order-printed');openCheckoutCinema()};
const completeOrderCinema=completeOrder;completeOrder=function(){if(placingOrder||!bag.length)return;completeOrderCinema();const o=orders[0];if(!o)return;$('#printedToken').textContent=o.token||o.id;$('#printedOrder').textContent=o.id;$('#packPrinter').hidden=false;packStage.classList.add('order-printed');$('#receipt').classList.add('receipt-arrive')};
const checkoutRenderCinema=renderCheckout;renderCheckout=function(){checkoutRenderCinema();$('#receipt').classList.remove('receipt-arrive');if(!reduced){void $('#receipt').offsetWidth;$('#receipt').classList.add('receipt-arrive')}};
const originalTokenMarkup=tokenMarkup;tokenMarkup=function(o,confirmation=false){let markup=originalTokenMarkup(o,confirmation);if(!o||confirmation)return markup;const i=o.items?.[0]?.i??0,status=o.status,detail={Received:'Your ticket is in the kitchen queue.',Preparing:'The kitchen is preparing your order.',Ready:'Your meal is packed and ready.',Completed:'Your order has been collected.'}[status]||'Kitchen status';return '<div class="track-kitchen" data-status="'+esc(status)+'"><div class="track-food"><img alt="" src="'+(status==='Ready'||status==='Completed'?'assets/package.webp':img(i))+'"><div class="track-grill"></div><div class="track-steam"><i></i><i></i><i></i></div></div><div><span>KITCHEN STATUS</span><h3>'+esc(status)+'</h3><p>'+esc(detail)+'</p></div></div>'+markup};
window.addEventListener('storage',e=>{if(e.key!=='stackd-orders-v1')return;orders=read('stackd-orders-v1',[]);if($('#trackDialog').open)openTrack($('#trackSelect')?.value);if($('#admin').open)renderAdmin()});
// The original silent storyboard now has an opening, a menu reveal, packaging and a demo token finale.
const journey=[{end:2.15,kind:'logo'},{end:7.1,kind:'product',p:0},{end:11,kind:'product',p:1},{end:14.6,kind:'product',p:2},{end:18.2,kind:'product',p:3},{end:21.1,kind:'product',p:4},{end:24.4,kind:'menu'},{end:27.6,kind:'pack'},{end:30,kind:'token'}];
const filmBody=$('.reel-body'),filmFrame=$('#reelFrame');
filmBody.insertAdjacentHTML('beforeend','<div class="journey-special" id="journeySpecial" hidden></div>');
const journeySpecial=$('#journeySpecial'),filmPaint=reelPaint;
function paintJourney(i){
 const shot=journey[i];filmBody.classList.remove('journey-logo','journey-menu','journey-token','journey-pack','journey-product','ingredient-reel','clean-ingredient-reel');
 journeySpecial.hidden=true;journeySpecial.innerHTML='';
 if(shot.kind==='product'||shot.kind==='pack'){filmPaint(shot.kind==='pack'?5:shot.p);filmBody.classList.add('journey-'+shot.kind);if(shot.kind==='pack'){$('#reelTitle').textContent='Packed for pickup.';$('#reelCaption').textContent='Your stack, secured.'}else{$('#reelCaption').textContent=['Double seared. Double stacked.','Turn up the crunch.','Dark bun. Bold flavour.','Molten cheddar.','A cool finish.'][shot.p];}}
 else{
  filmBody.classList.add('journey-'+shot.kind);$('#reelLayers').innerHTML='';$('#reelImage').src=img(0);journeySpecial.hidden=false;
  if(shot.kind==='logo')journeySpecial.innerHTML='<div class="journey-lockup"><b>BUN<span>FORGE</span></b><p>FORGED FOR FLAVOUR.</p></div>';
  if(shot.kind==='menu')journeySpecial.innerHTML='<div class="journey-menu-book"><div class="journey-book-cover"><span>BUNFORGE / MENU</span><b>LET’S<br>STACK.</b><img alt="" src="'+img(0)+'"></div><div class="journey-book-page"><span>THE FULL LINEUP</span>'+[0,1,3].map(n=>'<div><img alt="" src="'+img(n)+'"><b>'+esc(products[n].name)+'</b><span>'+money(products[n].price)+'</span></div>').join('')+'</div></div><h2>53 dishes.</h2><p>Every craving, covered.</p>';
  if(shot.kind==='token')journeySpecial.innerHTML='<div class="journey-printer"><b>BUNFORGE</b><span>DEMO TOKEN</span></div><div class="journey-ticket"><span>YOUR PICKUP TOKEN</span><strong>1001</strong><small>SD-1001 · SAMPLE</small><div class="ticket-bars"></div></div><h2>Order ready.</h2><p>@lockintiru</p>';
 }
 filmFrame.style.setProperty('--rBg','#21140f');filmFrame.style.setProperty('--rInk','#fff0dc');filmFrame.style.setProperty('--rMid','#a97750');filmFrame.style.setProperty('--rAccent','#eeb479');
}
reelTick=function(t){if(!reelPlaying)return;const seconds=Math.min(30,(reelElapsed+t-reelStart)/1000),i=journey.findIndex(s=>seconds<s.end);if(i!==-1&&i!==reelScene){reelScene=i;paintJourney(i)}$('#reelProgress').style.width=(seconds/30*100)+'%';$('#reelTime').textContent='0:'+String(Math.floor(seconds)).padStart(2,'0')+' / 0:30';if(seconds<30)reelRAF=requestAnimationFrame(reelTick);else{reelPlaying=false;reelElapsed=30000;$('#reelPause').textContent='Replay';reelAudio.pause()}};
const journeyStart=startReel;startReel=function(){filmFrame.classList.remove('journey-paused');journeyStart()};$('#reelBtn').onclick=startReel;$('#reelRestart').onclick=startReel;
const journeyPause=$('#reelPause').onclick;$('#reelPause').onclick=()=>{journeyPause();filmFrame.classList.toggle('journey-paused',!reelPlaying&&reelElapsed<30000)};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#reel').hidden)exitReel()});
