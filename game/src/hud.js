export function rr(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r);}
export function title(g,sub){
  g.textAlign='center';
  g.font='900 64px Arial'; g.lineWidth=12; g.strokeStyle='#10233f'; g.strokeText('TURBO KART GRAND PRIX',640,74);
  g.fillStyle='#ffcf00'; g.fillText('TURBO KART GRAND PRIX',640,74);
  g.font='900 27px Arial'; g.lineWidth=7; g.strokeText(sub,640,112); g.fillStyle='#fff'; g.fillText(sub,640,112);
}
export function numbersWall(g){
  const items=[['12','TRACKS'],['96','TURNS'],['8','RACERS'],['40','ITEMS'],['3','LAPS'],['200','KM/H']];
  items.forEach(([n,l],i)=>{ const x=318+i*108; g.fillStyle='rgba(10,28,52,.88)'; rr(g,x,126,98,64,14); g.fill(); g.lineWidth=3; g.strokeStyle='#ffcf00'; g.stroke();
    g.fillStyle='#ffcf00'; g.font='900 32px Arial'; g.textAlign='center'; g.fillText(n,x+49,160);
    g.fillStyle='#fff'; g.font='900 15px Arial'; g.fillText(l,x+49,182); });
}
export function faultCard(g){
  card(g,22,214,252,196,'⚠ FAULT / DECISION','#ff3b30');
  g.textAlign='left'; g.fillStyle='#fff'; g.font='900 22px Arial';
  g.fillText('TIRE WEAR  68%',42,282); bar(g,42,294,212,.68,'#ff9e00');
  g.fillText('ENGINE HEAT 41%',42,340); bar(g,42,352,212,.41,'#2ec4b6');
  g.fillStyle='#ffe45e'; g.font='900 20px Arial'; g.fillText('PIT NOW  or  PUSH?',42,398);
}
export function missionCard(g,pos=2){
  card(g,1006,214,252,196,'🏁 RACE MISSION','#2ec4b6');
  g.textAlign='left'; g.fillStyle='#fff'; g.font='900 20px Arial';
  g.fillText('COASTAL GP · LAP 2/3',1024,282);
  g.fillText('DRIFT BOOST ×6',1024,320); bar(g,1024,332,212,.66,'#ffcf00');
  g.fillStyle='#ffe45e'; g.fillText(`OVERTAKE MIA → P${pos-1}`,1024,392);
}
function card(g,x,y,w,h,head,color){
  g.fillStyle='rgba(10,28,52,.90)'; rr(g,x,y,w,h,18); g.fill(); g.lineWidth=4; g.strokeStyle=color; g.stroke();
  g.fillStyle=color; rr(g,x,y,w,42,18); g.fill(); g.fillRect(x,y+24,w,18);
  g.fillStyle='#10233f'; g.font='900 20px Arial'; g.textAlign='center'; g.fillText(head,x+w/2,y+29);
}
function bar(g,x,y,w,p,color){ g.fillStyle='rgba(255,255,255,.25)'; rr(g,x,y,w,14,7); g.fill(); g.fillStyle=color; rr(g,x,y,w*p,14,7); g.fill(); }
export function bottomHud(g,pos,speed,lap){
  const items=[[`${pos}`,'POSITION / 8'],[`${lap}/3`,'LAP'],[`${speed}`,'KM/H'],['1:24.6','BEST LAP']];
  items.forEach(([n,l],i)=>{ const x=252+i*196; g.fillStyle='rgba(10,28,52,.92)'; rr(g,x,622,182,84,16); g.fill(); g.lineWidth=3; g.strokeStyle='#ffcf00'; g.stroke();
    g.fillStyle='#fff'; g.font='900 42px Arial'; g.textAlign='center'; g.fillText(n,x+91,668);
    g.fillStyle='#ffcf00'; g.font='900 16px Arial'; g.fillText(l,x+91,694); });
  // minimap
  g.fillStyle='rgba(10,28,52,.9)'; rr(g,22,540,170,166,16); g.fill(); g.strokeStyle='#fff'; g.lineWidth=3; g.stroke();
  g.strokeStyle='#ffe45e'; g.lineWidth=9; g.beginPath(); g.ellipse(107,622,58,46,.4,0,7); g.stroke();
  g.fillStyle='#ff3b30'; g.beginPath(); g.arc(150,596,10,0,7); g.fill();
  g.fillStyle='#fff'; g.font='900 15px Arial'; g.textAlign='center'; g.fillText('TRACK MAP',107,566);
}
export function banner(g,text,color='#ffcf00'){
  g.font='900 72px Arial'; g.textAlign='center'; g.lineWidth=14; g.strokeStyle='#10233f'; g.strokeText(text,640,300);
  g.fillStyle=color; g.fillText(text,640,300);
}
