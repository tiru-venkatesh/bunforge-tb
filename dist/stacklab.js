'use strict';
/* The Stack Lab: original photographic configurator, continuously adjustable ingredient spacing. */
const lab=$('#builder'),labVisual=$('.builder-visual'),labCopy=$('.builder-copy'),labSelect=$('#baseChoice'),labExtras=$('#extras'),labAdd=$('#customAdd'),labPrice=$('#customPrice');
lab.classList.add('stacklab');
lab.insertAdjacentHTML('afterbegin','<header class="lab-header"><div><p>BUNFORGE / STACK LAB</p><h2>Build your burger<span>.</span></h2></div><span>Choose a base. Add your favourites. Inspect every layer before ordering.</span></header>');
labVisual.insertAdjacentHTML('beforeend','<div class="lab-studio"><div class="lab-studio-head"><div><span>LIVE PREVIEW</span><h3 id="labName">The Original Smash</h3></div><button type="button" id="labReset">Reset</button></div><div class="lab-canvas" id="labCanvas"><div class="lab-backtype" id="labWord">SMASH</div><div class="lab-rim"></div><div class="lab-light"></div><div class="lab-ground"></div><div class="lab-photo" id="labPhoto"><img id="labHero" src="assets/item0.webp" alt="The Original Smash"></div><div id="labLayers" class="lab-layers"></div><div id="labLabels" class="lab-labels" aria-hidden="true"></div><div class="lab-stage-foot"><span id="labLayerCount">8 layers</span><span id="labStageMode">Assembled</span></div></div><div class="lab-studio-controls"><div class="lab-view-toggle"><button id="labAssemble" type="button" aria-pressed="true">Assembled</button><button id="labExplode" type="button" aria-pressed="false">Exploded</button></div><label class="lab-range"><span>Layer separation</span><input id="labSpread" type="range" min="0" max="100" value="0" aria-label="Ingredient layer separation"></label><button id="lab3D" type="button">Orbit in 3D</button></div></div>');
labCopy.querySelector('.eyeline').hidden=true;labCopy.querySelector('h2').hidden=true;labCopy.querySelector('p:not(.eyeline)').hidden=true;
labCopy.querySelector('.field-label').hidden=true;
labCopy.insertAdjacentHTML('afterbegin','<div class="lab-panel-title"><h3>Craft your recipe</h3><button type="button" id="labSurprise">Surprise me</button></div><div class="lab-step"><h4>Choose your base</h4><div class="lab-bases" id="labBases"></div></div><div class="lab-step"><h4>Quick recipes</h4><div class="lab-presets" id="labPresets"><button type="button" data-recipe="classic" aria-pressed="true">Classic</button><button type="button" data-recipe="double" aria-pressed="false">Double up</button><button type="button" data-recipe="heat" aria-pressed="false">Extra heat</button><button type="button" data-recipe="melt" aria-pressed="false">Cheese melt</button></div></div><div class="lab-step lab-addons-head"><h4>Make it extra</h4><span id="labExtraCount">0 selected</span></div>');
$('.lab-instruction').textContent='Tap an ingredient to add or remove it. You can also drag it onto the burger.';
labExtras.insertAdjacentHTML('afterend','<div class="lab-recipe"><div><h4>Your recipe</h4><button id="labClear" type="button">Clear extras</button></div><p id="labRecipeText">Original recipe · no extras</p><div id="labBill"></div></div>');
$('.builder-total').innerHTML='<div class="lab-total-price"><small>YOUR TOTAL</small></div><div class="lab-quantity"><button type="button" id="labQtyDown" aria-label="Decrease stack quantity">−</button><b id="labQty">1</b><button type="button" id="labQtyUp" aria-label="Increase stack quantity">+</button></div>';
$('.lab-total-price').append(labPrice);$('.builder-total').append(labAdd);labAdd.textContent='Add to bag';
const labBaseNames=['Original Smash','Toxic Crunch','After Dark','Melt Deluxe'];
$('#labBases').innerHTML=[0,1,2,3].map(i=>'<button type="button" data-lab-base="'+i+'" aria-pressed="'+(i===0)+'"><img src="'+img(i)+'" alt="" loading="lazy"><b>'+labBaseNames[i]+'</b><span>'+money(products[i].price)+'</span></button>').join('');
let labQtyValue=1,labSpreadValue=0,labLastBase=-1,labNodes=new Map(),labSignature='';
const labLayerHost=$('#labLayers'),labLabelHost=$('#labLabels'),labCanvas=$('#labCanvas');
labCanvas.before($('.lab-studio-controls'));
const naturalName=n=>n===8?'House sauce':layerInfo[n];
const labRecipes={classic:[],double:[1],heat:[2,3],melt:[0,3]};
const labWeights={0:1.8,1:.8,2:.62,3:1.25,4:.55,5:1.14,6:.67,7:1.45,8:.25};
$$('#extras .extra').forEach((el,i)=>{const label=[...el.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());if(label){const b=document.createElement('b');b.textContent=label.textContent.trim();label.replaceWith(b)}const icon=document.createElement('span');icon.className='lab-extra-state';icon.setAttribute('aria-hidden','true');icon.textContent='+';el.append(icon)});
function currentLabCost(){return products[Number(labSelect.value)].price+picked().reduce((s,i)=>s+extras[i].price,0)}
function renderLab(animate=true){
 const base=Number(labSelect.value),p=products[base],chosen=picked(),ls=stackLayers(base,chosen),key=base+':'+chosen.join(',');
 $('#labName').textContent=p.name;$('#labWord').textContent=p.word;$('#labHero').alt=p.name;
 const baseChanged=base!==labLastBase,showLayers=labSpreadValue>0||chosen.length>0,photo=$('#labPhoto');
 if(baseChanged){$('#labHero').src=img(base);labLastBase=base}
 // Exclusive render states: never allow an assembled photo behind ingredient artwork.
 // Cancel the previous entrance animation even if the user switches bases mid-transition.
 if(showLayers){photo.classList.remove('lab-photo-in');photo.getAnimations().forEach(a=>a.cancel())}
 photo.hidden=showLayers;labLayerHost.hidden=!showLayers;
 photo.setAttribute('aria-hidden',String(showLayers));labLayerHost.setAttribute('aria-hidden',String(!showLayers));
 labCanvas.classList.toggle('lab-show-layers',showLayers);labCanvas.classList.toggle('lab-separated',labSpreadValue>30);labCanvas.classList.toggle('lab-labels-on',labSpreadValue>=85);
 if(baseChanged&&!showLayers&&animate&&!reduced){photo.classList.remove('lab-photo-in');void photo.offsetWidth;photo.classList.add('lab-photo-in')}
 labCanvas.style.setProperty('--layer-count',ls.length);labCanvas.style.setProperty('--spread-value',labSpreadValue/100);
 const counts={},newMap=new Map(),labelRows=[];
 const totalWeight=ls.reduce((sum,n)=>sum+labWeights[n],0);
 let consumed=0;
 ls.forEach((n,j)=>{
  const occ=counts[n]=(counts[n]||0)+1,k=base+'-'+n+'-'+occ;
  let el=labNodes.get(k);
  if(!el){el=document.createElement('div');el.className='lab-layer'+(n===8?' lab-sauce-layer':'');if(n!==8){const im=document.createElement('img');im.src=assetLayer(n);im.alt='';if(base===2&&(n===0||n===5))im.className='lab-black-bun';el.append(im)}labLayerHost.append(el);if(animate&&!reduced)el.animate([{opacity:0,translate:'0 -32px'},{opacity:1,translate:'0 0'}],{duration:420,easing:'cubic-bezier(.18,.8,.25,1)'})}
  const weight=labWeights[n],packed=50+35-70*(consumed+weight/2)/totalWeight,open=87-74*j/Math.max(1,ls.length-1);
  consumed+=weight;
  const center=packed+(open-packed)*labSpreadValue/100;
  const ph=70*weight/totalWeight*1.55;
  const oh=Math.min(15,90/ls.length)*(n===0?1.26:n===4?.66:n===8?.44:1);
  const h=ph+(oh-ph)*labSpreadValue/100;
  const w=(n===0?98:n===5?94:n===8?68:n===4?96:92)*(1-labSpreadValue/100*.48);
  el.style.setProperty('--layer-y',center+'%');el.style.setProperty('--layer-h',h+'%');el.style.setProperty('--layer-w',w+'%');el.style.setProperty('--z',j+1);
  newMap.set(k,el);labelRows.push('<div style="--label-y:'+center+'%"><span>'+esc(naturalName(n))+'</span></div>');
 });
 for(const [k,el] of labNodes)if(!newMap.has(k))el.remove();labNodes=newMap;
 if(labSignature!==key+':'+labSpreadValue){labLabelHost.innerHTML=labelRows.join('');labSignature=key+':'+labSpreadValue}
 $('#labLayerCount').textContent=ls.length+' layers'+(chosen.length?' · '+chosen.length+' extra'+(chosen.length===1?'':'s'):'');
 $('#labStageMode').textContent=labSpreadValue>30?'Exploded view':chosen.length?'Custom assembly':'Assembled';$('#labSpread').value=labSpreadValue;$('#labAssemble').setAttribute('aria-pressed',String(labSpreadValue===0));$('#labExplode').setAttribute('aria-pressed',String(labSpreadValue>0));
 $$('[data-lab-base]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.labBase)===base)));
 $('#labExtraCount').textContent=chosen.length+' selected';$$('#extras .extra').forEach((e,i)=>e.querySelector('.lab-extra-state').textContent=chosen.includes(i)?'✓':'+');$$('[data-recipe]').forEach(b=>b.setAttribute('aria-pressed',String(labRecipes[b.dataset.recipe].join(',')===chosen.join(','))));$('#labRecipeText').textContent=chosen.length?chosen.map(j=>extras[j].name).join(' · '):'Original recipe · no extras';
 $('#labBill').innerHTML='<div><span>'+esc(p.name)+'</span><b>'+money(p.price)+'</b></div>'+chosen.map(j=>'<div><span>'+esc(extras[j].name)+'</span><b>+'+money(extras[j].price)+'</b></div>').join('');
 labPrice.textContent=money(currentLabCost()*labQtyValue);$('#labQty').textContent=labQtyValue;$('#labQtyDown').disabled=labQtyValue<=1;$('#labQtyUp').disabled=labQtyValue>=10;
}
function setLabBase(i){labSelect.value=i;labSelect.dispatchEvent(new Event('change',{bubbles:true}))}
function changeLabExtras(values){for(const input of $$('#extras input'))input.checked=values.includes(Number(input.value));customUpdate();refreshAssembly();renderLab()}
$$('[data-lab-base]').forEach(b=>b.onclick=()=>setLabBase(Number(b.dataset.labBase)));
$$('[data-recipe]').forEach(b=>b.onclick=()=>changeLabExtras(labRecipes[b.dataset.recipe]));
labSelect.addEventListener('change',()=>{renderLab()});
labExtras.addEventListener('change',()=>{renderLab()});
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
