import {Scene3D} from './scene3d.js';
import {cover,titleScreen,grid,finish} from './screens.js';
const scene=new Scene3D(document.getElementById('c'));
const g=document.getElementById('hud').getContext('2d');
const q=new URLSearchParams(location.search).get('shot');
// playable state: position, lap, tire wear / engine heat fault decision, item roulette
const state={x:0,lean:0,speed:120,pos:4,lap:1,prog:0,wear:20,heat:30,item:null,boost:0,pit:0};
const ITEMS=['TURBO x3','BANANA','SHELL','STAR','MUSHROOM'];
const keys=new Set();
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys.add(k);
  if(k==='i'&&!state.item)state.item=ITEMS[Math.floor(Math.random()*ITEMS.length)]; // item roulette
  if(k==='f'&&state.item){state.boost=state.item.includes('TURBO')||state.item.includes('MUSHROOM')?2.2:1.2;state.item=null;}
  if(k==='p'&&state.pit<=0){state.pit=2.5;state.wear=5;state.heat=20;} // pit now…
});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
let start=performance.now(),last=start;
function frame(now){
  const t=(now-start)/1000,dt=Math.min(.05,(now-last)/1000);last=now;
  if(q==='cover') cover(scene,g,2.4,state);
  else if(q==='title') titleScreen(scene,g,1.2);
  else if(q==='grid') grid(scene,g,1.6);
  else if(q==='finish') finish(scene,g,1.8);
  else{
    // arrows steer/accelerate, Space drift boost, I item roulette, F use item, P pit stop
    if(keys.has('arrowleft')){state.x=Math.max(-300,state.x-7);state.lean=-.16;}
    else if(keys.has('arrowright')){state.x=Math.min(300,state.x+7);state.lean=.16;}
    else state.lean*=.85;
    state.wear=Math.min(100,state.wear+dt*(keys.has(' ')?2.2:.7));   // …or push on worn tires
    state.heat=Math.min(100,state.heat+dt*(state.speed>180?1.6:-1.2));
    state.pit=Math.max(0,state.pit-dt); state.boost=Math.max(0,state.boost-dt);
    const cap=(state.wear>80?150:212)+(state.boost>0?38:0);
    state.speed=Math.max(0,Math.min(cap,state.speed+(keys.has('arrowup')?1.6:-.7)
      +(keys.has(' ')?2.4:0)+(state.boost>0?2:0)-(state.pit>0?3.5:0)));
    state.prog+=state.speed/9000;
    if(state.prog>1){state.prog=0;state.lap=Math.min(3,state.lap+1);
      state.pos=Math.max(1,state.pos-(state.wear<80?1:0));}
    scene.render({t,curve:Math.sin(t*.16)*.8,px:state.x/60,lean:state.lean,yaw:state.lean*1.8,
      flame:keys.has(' ')||state.boost>0?.95:state.speed/260});
    g.clearRect(0,0,1280,720);
    g.font='900 44px Arial';g.textAlign='center';g.lineWidth=10;g.strokeStyle='#10233f';
    const txt=`P${state.pos}/8   LAP ${state.lap}/3   ${Math.round(state.speed)} KM/H`;
    g.strokeText(txt,640,640);g.fillStyle='#ffcf00';g.fillText(txt,640,640);
    g.font='900 26px Arial';
    const sub=`TIRE ${Math.round(state.wear)}%  HEAT ${Math.round(state.heat)}%  `
      +(state.pit>0?'PIT STOP...':state.item?`ITEM ${state.item} [F]`:'[I] ITEM ROULETTE · [P] PIT');
    g.strokeText(sub,640,688);g.fillStyle='#fff';g.fillText(sub,640,688);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
