'use strict';
/* Brand opening is skippable, replayable, silent, and does not interrupt deep links. */
const introRoot=document.documentElement,introOverlay=$('#brandIntro'),introLockup=$('#introLockup'),introTarget=$('.nav>.logo');
let introPlaying=false,introTransition=null,introDelay=0,introFailSafe=0;
function finishOpening({expand=true}={}){clearTimeout(introDelay);clearTimeout(introFailSafe);if(introTransition){introTransition.cancel();introTransition=null}introPlaying=false;introRoot.classList.remove('intro-active','intro-docking');introOverlay.hidden=true;$('#app').inert=false;introLockup.style.transform='';if(expand&&!reduced&&scene===0&&!changing&&window.scrollY<180&&!document.querySelector('dialog[open]')){clearIngredientTimers();autoIngredients(850)}}
function dockOpening(){if(!introPlaying)return;const from=introLockup.getBoundingClientRect(),to=introTarget.getBoundingClientRect();if(!from.width||!to.width){finishOpening();return}const ratio=to.width/from.width;const dx=to.left-from.left,dy=to.top-from.top;introRoot.classList.add('intro-docking');introTransition=introLockup.animate([{transform:'translate(0px,0px) scale(1)',opacity:1},{transform:'translate('+dx+'px,'+dy+'px) scale('+ratio+')',opacity:1}],{duration:850,easing:'cubic-bezier(.4,0,.22,1)',fill:'forwards'});introTransition.onfinish=()=>finishOpening()}
function playOpening(){if(introPlaying||reduced)return;clearIngredientTimers();if(exploded)setExploded(false);introPlaying=true;introOverlay.hidden=false;introRoot.classList.remove('intro-active','intro-docking');void introOverlay.offsetWidth;introRoot.classList.add('intro-active');$('#app').inert=true;introDelay=setTimeout(dockOpening,1770);introFailSafe=setTimeout(()=>finishOpening(),4000)}
$('#skipIntro').onclick=()=>finishOpening();
document.addEventListener('keydown',e=>{if(introPlaying&&e.key==='Escape'){e.preventDefault();finishOpening()}});
$('#replayIntro').onclick=()=>{if(reduced){introTarget.scrollIntoView({block:'start'});return}window.scrollTo({top:0,behavior:'instant'});if(scene!==0&&!changing){paint(0)}playOpening()};
if(introRoot.classList.contains('intro-active')&&!reduced)playOpening();else finishOpening({expand:false});
