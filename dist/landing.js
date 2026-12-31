'use strict';
/* Keep the visual set stationary. The selected product and its accents may change. */
$('#landingMenu').addEventListener('click',()=>{const menuNav=$('.nav [data-go="menu"]');if(menuNav)menuNav.click();else $('#menu').scrollIntoView({behavior:reduced?'instant':'smooth'})});
// Do not fetch hidden per-product studio backplates.
showSet=function(){};
// Give users enough time to see the assembled hero before its automatic ingredient showcase.
if(introPlaying){const oldAutoIngredients=autoIngredients;autoIngredients=function(delay=520){return oldAutoIngredients(delay===850?1750:delay)}}
