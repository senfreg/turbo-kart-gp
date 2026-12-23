import {drawKart,rr} from './kart.js';
// Bright coastal circuit with depth: sky, sea, mountains, palms, curving road to horizon.
export function drawTrack(g,t,curve=0){
  const sky=g.createLinearGradient(0,0,0,430); sky.addColorStop(0,'#2fa8ff'); sky.addColorStop(.65,'#8fd8ff'); sky.addColorStop(1,'#dff6ff');
  g.fillStyle=sky; g.fillRect(0,0,1280,720);
  // sun + clouds
  g.fillStyle='#fff3a6'; g.beginPath(); g.arc(1120,92,52,0,7); g.fill();
  g.fillStyle='rgba(255,255,255,.95)';
  for(const [x,y,s] of [[180,84,1],[430,58,.7],[760,96,.9],[980,52,.6]]){ g.beginPath(); g.ellipse(x+Math.sin(t*.2+x)*8,y,86*s,28*s,0,0,7); g.ellipse(x+52*s,y+8,62*s,22*s,0,0,7); g.fill(); }
  // mountains
  g.fillStyle='#5b8fd6'; poly(g,[[0,330],[210,170],[390,330]]); poly(g,[[300,330],[560,140],[800,330]]);
  g.fillStyle='#7fb2e8'; poly(g,[[720,330],[980,180],[1280,330]]);
  g.fillStyle='#fff'; poly(g,[[520,178],[560,140],[602,178],[578,168],[560,184],[542,168]]);
  // sea right, grass base
  g.fillStyle='#19b8d6'; g.fillRect(880,318,400,150);
  g.fillStyle='rgba(255,255,255,.7)'; for(let i=0;i<7;i++) g.fillRect(920+i*48,340+((i*37)%90),34,5);
  g.fillStyle='#37c24d'; g.fillRect(0,330,1280,390);
  g.fillStyle='#2da843'; for(let i=0;i<12;i++) g.fillRect(0,360+i*32,1280,14);
  // road segments far to near, centre drifts with curve for depth
  for(let i=24;i>=0;i--){
    const p=i/24, p2=(i+1)/24;
    const y1=720-Math.pow(p,1.7)*392, y2=720-Math.pow(p2,1.7)*392;
    const w1=40+Math.pow(1-p,2.1)*620, w2=40+Math.pow(1-p2,2.1)*620;
    const c1=640+curve*Math.pow(p,2)*330+Math.sin(p*5+t*.4)*18*p;
    const c2=640+curve*Math.pow(p2,2)*330+Math.sin(p2*5+t*.4)*18*p2;
    // rumble
    g.fillStyle=i%2?'#ff3b30':'#ffffff'; quad(g,c1-w1*1.14,y1,c1+w1*1.14,y1,c2+w2*1.14,y2,c2-w2*1.14,y2);
    g.fillStyle=i%2?'#4a5568':'#556377'; quad(g,c1-w1,y1,c1+w1,y1,c2+w2,y2,c2-w2,y2);
    if(i%2===0){ g.fillStyle='#ffe45e'; quad(g,c1-w1*.035,y1,c1+w1*.035,y1,c2+w2*.035,y2,c2-w2*.035,y2); }
  }
  // start gantry far
  g.fillStyle='#10233f'; g.fillRect(470,238,18,104); g.fillRect(792,238,18,104);
  g.fillStyle='#ffcf00'; rr(g,448,206,384,52,14); g.fill(); g.lineWidth=5; g.strokeStyle='#10233f'; g.stroke();
  g.fillStyle='#10233f'; g.font='900 34px Arial'; g.textAlign='center'; g.fillText('★ TURBO GP ★',640,242);
  for(let i=0;i<12;i++){ g.fillStyle=i%2?'#10233f':'#fff'; g.fillRect(448+i*32,258,32,14); }
  // palms + flags sides
  for(const [x,y,s] of [[96,470,1.15],[190,392,.8],[1140,452,1.1],[1030,386,.75],[60,600,1.5],[1210,590,1.45]]) palm(g,x,y,s);
  for(let i=0;i<6;i++){ const x=250+i*160,y=342; g.fillStyle='#10233f'; g.fillRect(x,y,5,44); g.fillStyle=['#ff4d6d','#ffcf00','#2ec4b6'][i%3]; poly(g,[[x+5,y],[x+48,y+11],[x+5,y+24]]); }
  // item boxes glowing
  for(const [x,y,s] of [[470,470,1],[820,430,.8],[640,382,.55]]){
    g.save(); g.translate(x,y+Math.sin(t*3+x)*6); g.rotate(Math.sin(t*2+x)*.12); g.scale(s,s);
    g.shadowColor='#ffe45e'; g.shadowBlur=26; g.fillStyle='rgba(255,220,60,.92)'; rr(g,-34,-34,68,68,14); g.fill();
    g.shadowBlur=0; g.lineWidth=5; g.strokeStyle='#fff'; g.stroke();
    g.fillStyle='#10233f'; g.font='900 46px Arial'; g.textAlign='center'; g.fillText('?',0,17); g.restore();
  }
  // rival karts ahead, smaller with depth
  drawKart(g,430,452,.42,'#ff4d6d',{num:'3',suit:'#8a1c3a'});
  drawKart(g,856,438,.38,'#2ec4b6',{num:'5',suit:'#0f5f58'});
  drawKart(g,648,392,.26,'#7b61ff',{num:'2',suit:'#3a2a8a'});
}
function poly(g,pts){g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(const p of pts.slice(1))g.lineTo(p[0],p[1]);g.closePath();g.fill();}
function quad(g,x1,y1,x2,y2,x3,y3,x4,y4){poly(g,[[x1,y1],[x2,y2],[x3,y3],[x4,y4]]);}
function palm(g,x,y,s){g.save();g.translate(x,y);g.scale(s,s);g.strokeStyle='#8a5a2b';g.lineWidth=13;g.lineCap='round';g.beginPath();g.moveTo(0,70);g.quadraticCurveTo(10,0,26,-62);g.stroke();g.strokeStyle='#1fa84f';g.lineWidth=11;for(let i=0;i<6;i++){const a=-2.7+i*.55;g.beginPath();g.moveTo(26,-62);g.quadraticCurveTo(26+Math.cos(a)*58,-62+Math.sin(a)*42-16,26+Math.cos(a)*92,-62+Math.sin(a)*58+22);g.stroke();}g.fillStyle='#7a4a21';g.beginPath();g.arc(18,-56,9,0,7);g.arc(34,-54,9,0,7);g.fill();g.restore();}
