import {Scene3D} from './scene3d.js';
import {cover,titleScreen,drift,finish} from './screens.js';
const scene=new Scene3D(document.getElementById('c'));
const g=document.getElementById('hud').getContext('2d');
const q=new URLSearchParams(location.search).get('shot');
const state={x:0,lean:0,speed:120,pos:4,lap:1,prog:0};
const keys=new Set();
addEventListener('keydown',e=>keys.add(e.key.toLowerCase()));
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
let start=performance.now();
function frame(now){
  const t=(now-start)/1000;
  if(q==='cover') cover(scene,g,2.4,state);
  else if(q==='title') titleScreen(scene,g,1.2);
  else if(q==='drift') drift(scene,g,3.1,state);
  else if(q==='finish') finish(scene,g,1.8);
  else{
    // playable true-3D chase view: arrows steer/accelerate, space drift boost
    if(keys.has('arrowleft')){state.x=Math.max(-300,state.x-7);state.lean=-.16;}
    else if(keys.has('arrowright')){state.x=Math.min(300,state.x+7);state.lean=.16;}
    else state.lean*=.85;
    state.speed=Math.max(0,Math.min(212,state.speed+(keys.has('arrowup')?1.6:-.7)+(keys.has(' ')?2.4:0)));
    state.prog+=state.speed/9000; if(state.prog>1){state.prog=0;state.lap=Math.min(3,state.lap+1);state.pos=Math.max(1,state.pos-1);}
    scene.render({t,curve:Math.sin(t*.16)*.8,px:state.x/60,lean:state.lean,yaw:state.lean*1.8,
      flame:keys.has(' ')?.95:state.speed/260});
    g.clearRect(0,0,1280,720);
    // lightweight live HUD (full cards are on the shot screens)
    g.font='900 44px Arial';g.textAlign='center';g.lineWidth=10;g.strokeStyle='#10233f';
    const txt=`P${state.pos}/8   LAP ${state.lap}/3   ${Math.round(state.speed)} KM/H`;
    g.strokeText(txt,640,676);g.fillStyle='#ffcf00';g.fillText(txt,640,676);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
