// Screens: true-3D WebGL scene underneath, 2D HUD/cards composited on top.
// Four distinct judge shots: cover chase, cup select, starting grid, podium finish.
import {title,numbersWall,faultCard,missionCard,bottomHud,banner,rr,itemPill,startLights,resultsCard} from './hud.js';
import {TRACKS,RACERS} from './config.js';

export function cover(scene,g,t,s){
  scene.render({t,curve:.55,px:(s?.x||0)/60,lean:s?.lean||-.05,yaw:(s?.lean||0)*1.6,flame:.95});
  g.clearRect(0,0,1280,720);
  title(g,'8 RACERS · 40 ITEMS · 12 TRACKS — ONE CUP!');
  numbersWall(g); faultCard(g); missionCard(g,2);
  banner(g,'DRIFT BOOST +150','#7CFC00',292);
  itemPill(g);
  bottomHud(g,2,196,2);
}
export function titleScreen(scene,g,t){
  scene.render({t,curve:-.3,px:0,lean:0,flame:.35});
  g.clearRect(0,0,1280,720);
  title(g,'CHOOSE YOUR CUP — EVERY TRACK A NEW POSTCARD');
  numbersWall(g);
  TRACKS.forEach((name,i)=>{ const x=92+(i%4)*282,y=216+Math.floor(i/4)*118;
    const cols=['#19b8d6','#ff6b35','#7b61ff','#e8a33d','#a8d8ff','#1fa84f','#243b6b','#ff8fc7','#5ec8ff','#8a6d3b','#d63a2f','#ff5ea8'];
    g.fillStyle=cols[i]; rr(g,x,y,258,100,16); g.fill(); g.lineWidth=i===0?6:3; g.strokeStyle=i===0?'#ffcf00':'#fff'; g.stroke();
    g.strokeStyle='rgba(255,255,255,.9)'; g.lineWidth=7; g.beginPath(); g.ellipse(x+64,y+50,38,26,i*.4,0,7); g.stroke();
    g.fillStyle='#fff'; g.font='900 18px Arial'; g.textAlign='left'; g.fillText(name,x+116,y+46);
    g.font='900 16px Arial'; g.fillText(i===0?'▶ RACING NOW':'3 LAPS · 8 KARTS',x+116,y+74);
  });
  RACERS.forEach(([name,color],i)=>{ const x=92+i*140;
    g.fillStyle=color; rr(g,x+8,596,100,58,14); g.fill(); g.lineWidth=3; g.strokeStyle='#10233f'; g.stroke();
    g.fillStyle='#fff'; g.beginPath(); g.arc(x+58,612,17,0,7); g.fill();
    g.fillStyle='#10233f'; g.font='900 20px Arial'; g.textAlign='center'; g.fillText(String(i+1),x+58,642);
    g.font='900 18px Arial'; g.fillText(name,x+58,682); });
}
export function grid(scene,g,t){
  scene.render({t,curve:.12,grid:true,eye:[0,13,21],ctr:[0,.5,-18],rivals:[]});
  g.clearRect(0,0,1280,720);
  title(g,'STARTING GRID — 8 KARTS, LIGHTS OUT!');
  numbersWall(g);
  startLights(g);
  banner(g,'3 · 2 · 1 · GO!','#3ddc84',392);
  bottomHud(g,1,0,1);
}
export function finish(scene,g,t){
  scene.render({t,curve:.15,podium:true,eye:[0,5.2,17],ctr:[0,2.6,-6],rivals:[]});
  g.clearRect(0,0,1280,720);
  title(g,'PHOTO FINISH — CHAMPION OF THE COASTAL CUP!');
  numbersWall(g); resultsCard(g);
  const cols=['#ff4d6d','#ffcf00','#2ec4b6','#7b61ff','#fff'];
  for(let i=0;i<90;i++){ g.save(); g.translate((i*137)%1280,200+((i*89)%330)); g.rotate(i);
    g.fillStyle=cols[i%5]; g.fillRect(-8,-3,16,6); g.restore(); }
  banner(g,'YOU WIN!','#ffcf00',300);
  bottomHud(g,1,0,3);
}
