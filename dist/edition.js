'use strict';
/* Expanded product catalogue, studio art-direction, macro view and tray lab. */
// The hero remains a deliberately curated five-product display.
renderMenu();
for(const b of $$('[data-filter]')){b.onclick=()=>{filter=b.dataset.filter;$$('[data-filter]').forEach(x=>x.classList.toggle('selected',x===b));renderMenu()}}
// Photo studio world backplates use two layers to crossfade rather than flash.
let bgCurrent=$('#studioBackdrop'),bgNext=$('#studioIncoming'),bgTimer;
function showSet(i,first=false){let url='url("assets/set'+i+'.webp")';if(first||reduced){bgCurrent.style.backgroundImage=url;return}clearTimeout(bgTimer);bgNext.style.backgroundImage=url;bgNext.classList.add('visible');bgTimer=setTimeout(()=>{bgCurrent.style.backgroundImage=url;bgNext.classList.remove('visible')},790)}
showSet(scene,true);
const editionPaint=paint;
paint=function(i){editionPaint(i);showSet(i);$('#macroLens img').src=img(i);if(macroMode)updateMacroCenter(.5,.43);autoStarted=performance.now()};
let macroMode=false;
function updateMacroCenter(x,y){const im=$('#macroLens img');im.style.transform='translate('+(-Math.min(58,Math.max(0,x*58)))+'%,'+(-Math.min(58,Math.max(0,y*58)))+'%)'}
$('#macroBtn').onclick=()=>{macroMode=!macroMode;$('#macroLens').classList.toggle('visible',macroMode);$('#macroBtn').setAttribute('aria-pressed',macroMode);$('#macroBtn').textContent=macroMode?'Close macro':'Macro lens';updateMacroCenter(.5,.43)};
$('#stage').addEventListener('pointermove',e=>{if(!macroMode)return;const r=e.currentTarget.getBoundingClientRect();updateMacroCenter((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)});
let auto=false,autoStarted=performance.now(),autoRAF=0;
function autoFrame(t){if(!auto)return;const paused=$('dialog[open]')||!$('#reel').hidden||document.hidden||$('#drawer').classList.contains('open');if(paused){autoStarted=t}else if(t-autoStarted>=5600&&!changing){autoStarted=t;go(scene+1)}$('#sceneProgress').style.width=(Math.max(0,Math.min(100,(t-autoStarted)/56)))+'%';autoRAF=requestAnimationFrame(autoFrame)}
$('#autoplay').onclick=()=>{auto=!auto;$('#autoplay').setAttribute('aria-pressed',auto);$('#autoplay').innerHTML=auto?'<span>Ⅱ</span> Pause explore':'<span>▶</span> Auto explore';cancelAnimationFrame(autoRAF);if(auto){autoStarted=performance.now();autoRAF=requestAnimationFrame(autoFrame)}else $('#sceneProgress').style.width='0%'};
// Tray selections are ordinary cart items, so existing checkout and local admin stay compatible.
const trayGroups={main:[0,1,2,3,9],side:[5,6,8],drink:[7,4,10]};
let trayChoice={main:0,side:5,drink:7};
const shortName={0:'Smash',1:'Toxic',2:'After Dark',3:'Melt',4:'Strawberry',5:'Crinkle fries',6:'Onion rings',7:'Cola',8:'Fire wings',9:'Pizza',10:'Vanilla'};
const trayImages={main:'#trayMain',side:'#traySide',drink:'#trayDrink'};
function renderTray(changed){for(const [group,ids] of Object.entries(trayGroups)){const target=$({main:'#trayMains',side:'#traySides',drink:'#trayDrinks'}[group]);target.innerHTML=ids.map(i=>'<button class="tray-option '+(trayChoice[group]===i?'active':'')+'" aria-pressed="'+(trayChoice[group]===i)+'" data-tray="'+group+','+i+'"><img src="'+img(i)+'" alt=""><b>'+shortName[i]+'</b><small>'+money(products[i].price)+'</small></button>').join('');let el=$(trayImages[group]);el.src=img(trayChoice[group]);el.alt=products[trayChoice[group]].name;if(group===changed){el.classList.remove('swap');void el.offsetWidth;el.classList.add('swap')}}$('#trayPrice').textContent=money(Object.values(trayChoice).reduce((s,i)=>s+products[i].price,0));$('#trayCaption').textContent=Object.values(trayChoice).map(i=>shortName[i]).join(' · ');$$('[data-tray]').forEach(b=>b.onclick=()=>{const [g,n]=b.dataset.tray.split(',');trayChoice[g]=Number(n);renderTray(g);playCue('assemble')})}
$('#trayAdd').onclick=()=>{const ids=Object.values(trayChoice);ids.forEach(i=>add(i));toast('Your full tray is in the bag');openBag()};
renderTray();
const editionReelPaint=reelPaint;
reelPaint=function(i){editionReelPaint(i);const sceneIndex=i===5?5:reelScenes[i].p;$('#reelSet').style.backgroundImage='url("assets/set'+sceneIndex+'.webp")';if(i===5){const p=products[0],f=$('#reelFrame');f.style.setProperty('--rBg','#17130f');f.style.setProperty('--rAccent','#d06937');f.style.setProperty('--rMid','#e7c49a');f.style.setProperty('--rInk','#fff3e2');$('#reelImage').src='assets/package.webp';$('#reelWord').textContent='PACKED';$('#reelLabel').textContent='HUNGER, ENGINEERED.';$('#reelTitle').textContent='Stack secured.';$('#reelCaption').textContent='A creative food experience by @lockintiru'}}
const editionOpenCheckout=openCheckout;openCheckout=function(){editionOpenCheckout();const item=bag.find(x=>products[x.i]?.kind==='burger'||products[x.i]?.kind==='pizza')??bag[0];if(item)$('#boxBurger').src=img(item.i)};
document.querySelectorAll('.nav-link').forEach(b=>b.addEventListener('click',()=>{if(auto&&b.dataset.go!=='home'){auto=false;cancelAnimationFrame(autoRAF);$('#autoplay').setAttribute('aria-pressed','false');$('#autoplay').innerHTML='<span>▶</span> Auto explore';$('#sceneProgress').style.width='0%'}}));

/* Clean ingredient cuts: fixed studio light, product-led movement, no colour wipes. */
let expandTimer=0, collapseTimer=0, introTimer=0, layerGeneration=0;
const layerStage=$('#stage'),layerWrap=$('#foodWrap'),layerHost=$('#layers');
function clearIngredientTimers(){clearTimeout(expandTimer);clearTimeout(collapseTimer);clearTimeout(introTimer)}
function ingredientView(p){const layers=stackLayers(p,[]),n=layers.length;return layers.map((asset,j)=>{
 const f=(n-1)/2-j,upper=j===n-1,lower=j===0,style='--layer-index:'+j+';--layer-count:'+n+';--spread:'+f+';--packed-offset:'+f*10+'px;--order:'+(j+1)+';--height-factor:'+(upper?1.23:lower?1.03:.90)+';'+(p===2&&(asset===0||asset===5)?'filter:brightness(.38) saturate(.15) drop-shadow(0 10px 5px #0005);':'');
 return '<img class="expanded-ingredient" src="'+assetLayer(asset)+'" alt="" style="'+style+'"><span class="expanded-label" style="--spread:'+f+';--label-index:'+j+'">'+layerInfo[asset]+'</span>'
 }).join('')}
setExploded=function(value){
 if(products[scene].kind!=='burger')return;
 const id=++layerGeneration;
 exploded=!!value;
 const btn=$('#explodeBtn');
 btn.textContent=value?'− Rebuild burger':'＋ Expand ingredients';btn.setAttribute('aria-pressed',String(value));
 if(value){
   layerStage.style.setProperty('--ingredient-count',stackLayers(scene,[]).length);layerHost.innerHTML=ingredientView(scene);layerWrap.classList.remove('layers-rebuilding');layerWrap.classList.add('clean-expanded');layerStage.classList.add('ingredients-active');
   requestAnimationFrame(()=>{if(layerGeneration===id){layerWrap.classList.add('layers-separated');playCue('assemble')}});
 }else{
   layerWrap.classList.remove('layers-separated');layerWrap.classList.add('layers-rebuilding');layerStage.classList.remove('ingredients-active');
   setTimeout(()=>{if(layerGeneration===id&&!exploded){layerWrap.classList.remove('clean-expanded','layers-rebuilding');layerHost.innerHTML=''}},reduced?0:570);
 }
};
const cleanPaint=paint;
paint=function(i){++layerGeneration;layerWrap.classList.remove('clean-expanded','layers-separated','layers-rebuilding');layerStage.classList.remove('ingredients-active');cleanPaint(i);$('#explodeBtn').textContent='＋ Expand ingredients';$('#explodeBtn').setAttribute('aria-pressed','false')};
function autoIngredients(delay=520){
 if(reduced||products[scene].kind!=='burger')return;
 const target=scene;
 expandTimer=setTimeout(()=>{if(scene!==target||changing||$('dialog[open]')||!$('#reel').hidden||$('#drawer').classList.contains('open')||document.hidden)return;setExploded(true);collapseTimer=setTimeout(()=>{if(scene===target&&exploded)setExploded(false)},2100)},delay);
}
$('#explodeBtn').onclick=()=>{clearIngredientTimers();setExploded(!exploded)};
go=function(i){
 i=(i+5)%5;if(i===scene||changing)return;
 clearIngredientTimers();changing=true;
 const wrap=$('#foodWrap');
 ++layerGeneration;wrap.classList.remove('clean-expanded','layers-separated','layers-rebuilding','exit','enter','zoom','dissolve','exploded');layerHost.innerHTML='';layerStage.classList.remove('ingredients-active');exploded=false;
 if(reduced){paint(i);changing=false;return}
 wrap.classList.add('product-departure');$('#heroTitle').classList.add('title-departure');$('#outlineTitle').classList.add('title-departure');
 setTimeout(()=>{
   paint(i);wrap.classList.remove('product-departure');wrap.classList.add('product-arrival');for(const node of [$('#heroTitle'),$('#outlineTitle')]){node.classList.remove('title-departure');node.classList.remove('title-arrival');void node.offsetWidth;node.classList.add('title-arrival')}
   setTimeout(()=>{wrap.classList.remove('product-arrival');changing=false;autoIngredients(180)},620);
 },330)
};
for(const node of [$('#heroFood'),$('#layers')]){node.addEventListener('click',()=>{if(!changing&&products[scene].kind==='burger'){clearIngredientTimers();setExploded(!exploded)}})}
// Introduce the first burger's ingredients once, then rebuild; manual control stays available.
introTimer=setTimeout(()=>{if(scene===0&&!changing&&!exploded&&window.scrollY<180)autoIngredients(0)},1650);
// Reel shots expand each burger in the product itself; disable all full-frame wipes.
const cleanReelPaint=reelPaint;
reelPaint=function(i){
 cleanReelPaint(i);const body=$('.reel-body');$('#reelWipe').classList.remove('wipe-now');$('#reelDebris').innerHTML='';
 if(i<4){body.classList.add('ingredient-reel','clean-ingredient-reel');$('#reelLayers').innerHTML=layerMarkup(reelScenes[i].p,[],'reel');$('#reelCaption').textContent='Every layer. Every detail.'}
 else{body.classList.remove('ingredient-reel','clean-ingredient-reel');$('#reelLayers').innerHTML=''}
};
