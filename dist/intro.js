'use strict';
const introRoot=document.documentElement,introOverlay=$('#brandIntro'),introTarget=$('.nav>.logo');
let introPlaying=false,introDelay=0,introFailSafe=0,introDockTimer=0;
function finishOpening({expand=true}={}){clearTimeout(introDelay);clearTimeout(introFailSafe);clearTimeout(introDockTimer);introPlaying=false;introRoot.classList.remove('intro-active','intro-docking');introOverlay.hidden=true;$('#app').inert=false;if(expand&&!reduced&&scene===0&&!changing&&window.scrollY<180&&!document.querySelector('dialog[open]')){clearIngredientTimers();autoIngredients(850)}}
function dockOpening(){if(!introPlaying)return;introRoot.classList.add('intro-docking');introDockTimer=setTimeout(()=>finishOpening(),870)}
function playOpening(){if(introPlaying||reduced)return;clearIngredientTimers();if(exploded)setExploded(false);introPlaying=true;introOverlay.hidden=false;introRoot.classList.remove('intro-active','intro-docking');void introOverlay.offsetWidth;introRoot.classList.add('intro-active');$('#app').inert=true;introDelay=setTimeout(dockOpening,2850);introFailSafe=setTimeout(()=>finishOpening(),4100)}
$('#skipIntro').onclick=()=>finishOpening();
document.addEventListener('keydown',e=>{if(introPlaying&&e.key==='Escape'){e.preventDefault();finishOpening()}});
$('#replayIntro').onclick=()=>{if(reduced){introTarget.scrollIntoView({block:'start'});return}window.scrollTo({top:0,behavior:'instant'});if(scene!==0&&!changing){paint(0)}playOpening()};
if(introRoot.classList.contains('intro-active')&&!reduced)playOpening();else finishOpening({expand:false});
