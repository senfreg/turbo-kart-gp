import {drawTrack} from './track.js';
import {drawKart,rr} from './kart.js';
import {title,numbersWall,faultCard,missionCard,bottomHud,banner} from './hud.js';
import {TRACKS,RACERS} from './config.js';

export function cover(g,t,s){
  drawTrack(g,t,.55);
  title(g,'DRIFT · BOOST · OVERTAKE — 12 TRACKS, 8 RACERS, ONE CUP!');
  numbersWall(g); faultCard(g); missionCard(g,2);
  drawKart(g,640+(s?.x||0),548,1.18,'#ffcf00',{num:'7',lean:s?.lean||-.05,flame:.75});
  banner(g,'DRIFT BOOST +150','#7CFC00');
  bottomHud(g,2,186,2);
}
export function titleScreen(g,t){
  drawTrack(g,t,-.3);
  title(g,'CHOOSE YOUR CUP — EVERY TRACK A NEW POSTCARD');
  numbersWall(g);
  // track grid
  TRACKS.forEach((name,i)=>{ const x=92+(i%4)*282,y=216+Math.floor(i/4)*118;
    const cols=['#19b8d6','#ff6b35','#7b61ff','#e8a33d','#a8d8ff','#1fa84f','#243b6b','#ff8fc7','#5ec8ff','#8a6d3b','#d63a2f','#ff5ea8'];
    g.fillStyle=cols[i]; rr(g,x,y,258,100,16); g.fill(); g.lineWidth=i===0?6:3; g.strokeStyle=i===0?'#ffcf00':'#fff'; g.stroke();
    g.strokeStyle='rgba(255,255,255,.9)'; g.lineWidth=7; g.beginPath(); g.ellipse(x+64,y+50,38,26,i*.4,0,7); g.stroke();
    g.fillStyle='#fff'; g.font='900 18px Arial'; g.textAlign='left'; g.fillText(name,x+116,y+46);
    g.font='900 16px Arial'; g.fillText(i===0?'▶ RACING NOW':'3 LAPS · 8 KARTS',x+116,y+74);
  });
  // racer strip
  RACERS.forEach(([name,color],i)=>{ const x=92+i*140; drawKart(g,x+58,640,.34,color,{num:String(i+1)}); g.fillStyle='#10233f'; g.font='900 18px Arial'; g.textAlign='center'; g.fillText(name,x+58,706); });
}
export function drift(g,t,s){
  drawTrack(g,t,-.85);
  title(g,'HOLD THE DRIFT — RELEASE FOR TURBO!');
  numbersWall(g); faultCard(g); missionCard(g,3);
  // smoke
  for(let i=0;i<16;i++){ g.fillStyle=`rgba(255,255,255,${.55-i*.03})`; g.beginPath(); g.arc(430-i*18,650-i*4,16+i*3.2,0,7); g.fill(); }
  drawKart(g,660,540,1.32,'#ffcf00',{num:'7',lean:-.22,flame:1});
  banner(g,'TURBO ×3  +300','#ff9e00');
  bottomHud(g,3,201,2);
}
export function finish(g,t){
  drawTrack(g,t,.15);
  title(g,'PHOTO FINISH — CHAMPION OF THE COASTAL CUP!');
  numbersWall(g);
  // confetti
  const cols=['#ff4d6d','#ffcf00','#2ec4b6','#7b61ff','#fff'];
  for(let i=0;i<90;i++){ g.save(); g.translate((i*137)%1280,200+((i*89)%330)); g.rotate(i); g.fillStyle=cols[i%5]; g.fillRect(-8,-3,16,6); g.restore(); }
  // podium
  const pod=[[640,470,190,'1','#ffcf00'],[408,512,140,'2','#cfd8e3'],[872,512,140,'3','#e09a5a']];
  for(const [x,y,h,n,c] of pod){ g.fillStyle=c; rr(g,x-105,y,210,h,14); g.fill(); g.lineWidth=4; g.strokeStyle='#10233f'; g.stroke();
    g.fillStyle='#10233f'; g.font='900 64px Arial'; g.textAlign='center'; g.fillText(n,x,y+78); }
  drawKart(g,640,398,.92,'#ffcf00',{num:'7',flame:.4});
  drawKart(g,408,452,.62,'#ff4d6d',{num:'3',suit:'#8a1c3a'});
  drawKart(g,872,452,.62,'#2ec4b6',{num:'5',suit:'#0f5f58'});
  banner(g,'🏆 YOU WIN!  1:24.6','#ffcf00');
  bottomHud(g,1,0,3);
}
