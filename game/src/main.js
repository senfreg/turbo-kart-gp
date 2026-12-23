import {cover,titleScreen,drift,finish} from './screens.js';
const g=document.getElementById('c').getContext('2d');
const q=new URLSearchParams(location.search).get('shot');
const state={x:0,lean:0,speed:120,pos:4,lap:1,prog:0};
const keys=new Set();
addEventListener('keydown',e=>keys.add(e.key.toLowerCase()));
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
let start=performance.now();
function frame(now){
  const t=(now-start)/1000;
  if(q==='cover') cover(g,2.4,state);
  else if(q==='title') titleScreen(g,1.2);
  else if(q==='drift') drift(g,3.1,state);
  else if(q==='finish') finish(g,1.8);
  else{
    // playable: arrows steer/accelerate, space drift boost
    if(keys.has('arrowleft')){state.x=Math.max(-260,state.x-7);state.lean=-.14;}
    else if(keys.has('arrowright')){state.x=Math.min(260,state.x+7);state.lean=.14;}
    else state.lean*=.85;
    state.speed=Math.max(0,Math.min(212,state.speed+(keys.has('arrowup')?1.6:-.7)+(keys.has(' ')?2.4:0)));
    state.prog+=state.speed/9000; if(state.prog>1){state.prog=0;state.lap=Math.min(3,state.lap+1);state.pos=Math.max(1,state.pos-1);}
    cover(g,t,state);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
