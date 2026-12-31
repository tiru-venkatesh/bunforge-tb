'use strict';
/* The Stack Lab: original photographic configurator, continuously adjustable ingredient spacing. */
const lab=$('#builder'),labVisual=$('.builder-visual'),labCopy=$('.builder-copy'),labSelect=$('#baseChoice'),labExtras=$('#extras'),labAdd=$('#customAdd'),labPrice=$('#customPrice');
lab.classList.add('stacklab');
lab.insertAdjacentHTML('afterbegin','<header class="lab-header"><div><p>THE STACK LAB</p><h2>Built your way.</h2></div><span>Choose a burger and design your own stack.</span></header>');
labVisual.insertAdjacentHTML('beforeend','<div class="lab-studio"><div class="lab-studio-head"><div><span>YOUR CREATION</span><h3 id="labName">The Original Smash</h3></div><button type="button" id="labReset">Reset</button></div><div class="lab-canvas" id="labCanvas"><div class="lab-backtype" id="labWord">SMASH</div><div class="lab-rim"></div><div class="lab-ground"></div><div class="lab-photo" id="labPhoto"><img id="labHero" src="assets/item0.webp" alt="The Original Smash"></div><div id="labLayers" class="lab-layers"></div><div id="labLabels" class="lab-labels" aria-hidden="true"></div><div id="labLayerCount" class="lab-layer-count">8 ingredients</div></div><div class="lab-studio-controls"><div class="lab-view-toggle"><button id="labAssemble" type="button" aria-pressed="true">Assembled</button><button id="labExplode" type="button" aria-pressed="false">Exploded</button></div><label class="lab-range"><span>Layer separation</span><input id="labSpread" type="range" min="0" max="100" value="0" aria-label="Ingredient layer separation"></label><button id="lab3D" type="button">3D view</button></div></div>');
labCopy.querySelector('.eyeline').hidden=true;labCopy.querySelector('h2').hidden=true;labCopy.querySelector('p:not(.eyeline)').hidden=true;
labCopy.querySelector('.field-label').hidden=true;
labCopy.insertAdjacentHTML('afterbegin','<div class="lab-panel-title"><h3>Customize your stack</h3><button type="button" id="labSurprise">Surprise me</button></div><div class="lab-step"><h4>Choose your base</h4><div class="lab-bases" id="labBases"></div></div><div class="lab-step lab-addons-head"><h4>Make it extra</h4><span id="labExtraCount">0 selected</span></div>');
$('.lab-instruction').textContent='Tap or drag an ingredient into the studio.';
labExtras.insertAdjacentHTML('afterend','<div class="lab-recipe"><div><h4>Your recipe</h4><button id="labClear" type="button">Clear extras</button></div><p id="labRecipeText">Original recipe · no extras</p><div id="labBill"></div></div>');
$('.builder-total').innerHTML='<div class="lab-total-price"><small>YOUR TOTAL</small></div><div class="lab-quantity"><button type="button" id="labQtyDown" aria-label="Decrease stack quantity">−</button><b id="labQty">1</b><button type="button" id="labQtyUp" aria-label="Increase stack quantity">+</button></div>';
$('.lab-total-price').append(labPrice);$('.builder-total').append(labAdd);labAdd.textContent='Add to bag';
const labBaseNames=['Original Smash','Toxic Crunch','After Dark','Melt Deluxe'];
$('#labBases').innerHTML=[0,1,2,3].map(i=>'<button type="button" data-lab-base="'+i+'" aria-pressed="'+(i===0)+'"><img src="'+img(i)+'" alt="" loading="lazy"><b>'+labBaseNames[i]+'</b><span>'+money(products[i].price)+'</span></button>').join('');
let labQtyValue=1,labSpreadValue=0,labLastBase=-1,labNodes=new Map(),labSignature='';
const labLayerHost=$('#labLayers'),labLabelHost=$('#labLabels'),labCanvas=$('#labCanvas');
const naturalName=n=>n===8?'House sauce':layerInfo[n];
function currentLabCost(){return products[Number(labSelect.value)].price+picked().reduce((s,i)=>s+extras[i].price,0)}
function renderLab(animate=true){
 const base=Number(labSelect.value),p=products[base],chosen=picked(),ls=stackLayers(base,chosen),key=base+':'+chosen.join(',');
 $('#labName').textContent=p.name;$('#labWord').textContent=p.word;$('#labHero').alt=p.name;
 if(base!==labLastBase){$('#labHero').src=img(base);labLastBase=base;if(animate&&!reduced){$('#labPhoto').classList.remove('lab-photo-in');void $('#labPhoto').offsetWidth;$('#labPhoto').classList.add('lab-photo-in')}}
 const showLayers=labSpreadValue>0||chosen.length>0;
 labCanvas.classList.toggle('lab-show-layers',showLayers);labCanvas.classList.toggle('lab-separated',labSpreadValue>30);
 labCanvas.style.setProperty('--layer-count',ls.length);labCanvas.style.setProperty('--spread-value',labSpreadValue/100);
 const counts={},newMap=new Map(),labelRows=[];
 ls.forEach((n,j)=>{
  const occ=counts[n]=(counts[n]||0)+1,k=base+'-'+n+'-'+occ;
  let el=labNodes.get(k);
  if(!el){el=document.createElement('div');el.className='lab-layer'+(n===8?' lab-sauce-layer':'');if(n!==8){const im=document.createElement('img');im.src=assetLayer(n);im.alt='';if(base===2&&(n===0||n===5))im.className='lab-black-bun';el.append(im)}labLayerHost.append(el);if(animate&&!reduced)el.animate([{opacity:0,translate:'0 -42px'},{opacity:1,translate:'0 0'}],{duration:430,easing:'cubic-bezier(.18,.8,.25,1)'})}
  const f=(ls.length-1)/2-j;el.style.setProperty('--offset-index',f);el.style.setProperty('--z',j+1);
  el.style.setProperty('--layer-width',n===0?'1':n===5?'.95':n===8?'.65':n===4?'.93':'.91');
  el.style.setProperty('--layer-height',n===0?'1.28':n===5?'1.08':n===8?'.28':n===4?'.86':'.92');
  newMap.set(k,el);labelRows.push('<div style="--offset-index:'+f+'"><span>'+esc(naturalName(n))+'</span></div>');
 });
 for(const [k,el] of labNodes)if(!newMap.has(k))el.remove();labNodes=newMap;
 if(labSignature!==key){labLabelHost.innerHTML=labelRows.join('');labSignature=key}
 $('#labLayerCount').textContent=ls.length+' ingredients'+(chosen.length?' · '+chosen.length+' extra'+(chosen.length===1?'':'s'):'');
 $('#labSpread').value=labSpreadValue;$('#labAssemble').setAttribute('aria-pressed',String(labSpreadValue===0));$('#labExplode').setAttribute('aria-pressed',String(labSpreadValue>0));
 $$('[data-lab-base]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.labBase)===base)));
 $('#labExtraCount').textContent=chosen.length+' selected';$('#labRecipeText').textContent=chosen.length?chosen.map(j=>extras[j].name).join(' · '):'Original recipe · no extras';
 $('#labBill').innerHTML='<div><span>'+esc(p.name)+'</span><b>'+money(p.price)+'</b></div>'+chosen.map(j=>'<div><span>'+esc(extras[j].name)+'</span><b>+'+money(extras[j].price)+'</b></div>').join('');
 labPrice.textContent=money(currentLabCost()*labQtyValue);$('#labQty').textContent=labQtyValue;$('#labQtyDown').disabled=labQtyValue<=1;$('#labQtyUp').disabled=labQtyValue>=10;
}
function setLabBase(i){labSelect.value=i;labSelect.dispatchEvent(new Event('change',{bubbles:true}))}
function changeLabExtras(values){for(const input of $$('#extras input'))input.checked=values.includes(Number(input.value));customUpdate();refreshAssembly();labSpreadValue=values.length?100:0;renderLab()}
$$('[data-lab-base]').forEach(b=>b.onclick=()=>setLabBase(Number(b.dataset.labBase)));
labSelect.addEventListener('change',()=>{renderLab()});
labExtras.addEventListener('change',()=>{labSpreadValue=picked().length?100:0;renderLab()});
$('#labSpread').oninput=e=>{labSpreadValue=Number(e.target.value);renderLab(false)};
$('#labAssemble').onclick=()=>{labSpreadValue=0;renderLab(false)};
$('#labExplode').onclick=()=>{labSpreadValue=100;renderLab(false)};
$('#lab3D').onclick=()=>openStudio(true);
$('#labReset').onclick=()=>{labQtyValue=1;labSpreadValue=0;setLabBase(0);changeLabExtras([]);toast('Stack reset')};
$('#labClear').onclick=()=>changeLabExtras([]);
$('#labSurprise').onclick=()=>{const prev=Number(labSelect.value);setLabBase((prev+1+Math.floor(Math.random()*3))%4);changeLabExtras([0,2]);toast('A new stack to try')};
$('#labQtyDown').onclick=()=>{labQtyValue=Math.max(1,labQtyValue-1);renderLab(false)};
$('#labQtyUp').onclick=()=>{labQtyValue=Math.min(10,labQtyValue+1);renderLab(false)};
labAdd.onclick=()=>{const i=Number(labSelect.value),chosen=picked(),key=i+'-'+chosen.join(','),price=currentLabCost();let row=bag.find(r=>r.key===key);if(row)row.qty+=labQtyValue;else bag.push({key,i,price,qty:labQtyValue,extras:chosen});persistBag();toast(labQtyValue+' × '+products[i].name+' added');openBag()};
renderLab(false);
