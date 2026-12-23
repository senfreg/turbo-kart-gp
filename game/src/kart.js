// Big readable kart body: chassis, seat, driver helmet, wheels, spoiler, exhaust.
export function drawKart(g,x,y,s,color,opts={}){
  const lean=opts.lean||0, flame=opts.flame||0;
  g.save(); g.translate(x,y); g.rotate(lean); g.scale(s,s);
  // shadow
  g.fillStyle='rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0,58,150,26,0,0,7); g.fill();
  if(flame){ for(const dx of[-52,52]){ const gr=g.createLinearGradient(0,40,0,150); gr.addColorStop(0,'#fff3b0'); gr.addColorStop(.4,'#ff9e00'); gr.addColorStop(1,'rgba(255,60,0,0)'); g.fillStyle=gr; g.beginPath(); g.moveTo(dx-24,42); g.lineTo(dx+24,42); g.lineTo(dx,42+90*flame); g.closePath(); g.fill(); } }
  // rear wheels
  for(const dx of[-118,118]){ g.fillStyle='#15151c'; rr(g,dx-42,-6,84,76,22); g.fill(); g.fillStyle='#3a3f4a'; rr(g,dx-28,6,56,52,16); g.fill(); g.fillStyle='#e8edf5'; g.beginPath(); g.arc(dx,32,17,0,7); g.fill(); g.fillStyle='#222'; g.beginPath(); g.arc(dx,32,7,0,7); g.fill(); }
  // chassis body
  const bg=g.createLinearGradient(0,-70,0,60); bg.addColorStop(0,'#ffffff'); bg.addColorStop(.25,color); bg.addColorStop(1,shade(color,-45));
  g.fillStyle=bg; g.beginPath(); g.moveTo(-128,44); g.quadraticCurveTo(-132,-28,-70,-48); g.lineTo(70,-48); g.quadraticCurveTo(132,-28,128,44); g.quadraticCurveTo(60,66,0,66); g.quadraticCurveTo(-60,66,-128,44); g.fill();
  g.lineWidth=5; g.strokeStyle='rgba(10,20,40,.55)'; g.stroke();
  // nose stripe + number
  g.fillStyle='#ffffff'; rr(g,-30,-48,60,96,14); g.fill();
  g.fillStyle='#10233f'; g.font='900 44px Arial'; g.textAlign='center'; g.fillText(opts.num||'7',0,22);
  // side pods
  g.fillStyle=shade(color,-25); rr(g,-126,-2,52,42,14); g.fill(); rr(g,74,-2,52,42,14); g.fill();
  // seat + driver
  g.fillStyle='#1b2a44'; rr(g,-52,-96,104,72,22); g.fill();
  g.fillStyle=opts.suit||'#1e6fd9'; rr(g,-42,-92,84,62,20); g.fill();
  // arms to wheel
  g.strokeStyle=opts.suit||'#1e6fd9'; g.lineWidth=24; g.lineCap='round';
  g.beginPath(); g.moveTo(-38,-70); g.lineTo(-58,-28); g.moveTo(38,-70); g.lineTo(58,-28); g.stroke();
  g.fillStyle='#fff'; g.beginPath(); g.arc(-58,-28,15,0,7); g.arc(58,-28,15,0,7); g.fill();
  // steering wheel
  g.strokeStyle='#141a26'; g.lineWidth=13; g.beginPath(); g.arc(0,-24,46,0,7); g.stroke();
  g.lineWidth=9; g.beginPath(); g.moveTo(-46,-24); g.lineTo(46,-24); g.moveTo(0,-24); g.lineTo(0,18); g.stroke();
  // helmet big
  const hg=g.createRadialGradient(-18,-150,8,0,-128,62); hg.addColorStop(0,'#ffffff'); hg.addColorStop(.35,color); hg.addColorStop(1,shade(color,-40));
  g.fillStyle=hg; g.beginPath(); g.arc(0,-128,56,0,7); g.fill(); g.lineWidth=5; g.strokeStyle='rgba(10,20,40,.5)'; g.stroke();
  g.fillStyle='#10233f'; rr(g,-46,-142,92,34,16); g.fill();
  g.fillStyle='rgba(140,220,255,.9)'; rr(g,-38,-136,52,12,6); g.fill();
  g.fillStyle='#fff'; rr(g,-10,-184,20,44,8); g.fill();
  // spoiler
  g.fillStyle='#141a26'; rr(g,-104,-78,16,44,6); g.fill(); rr(g,88,-78,16,44,6); g.fill();
  g.fillStyle=color; rr(g,-138,-96,276,30,12); g.fill(); g.lineWidth=4; g.strokeStyle='rgba(10,20,40,.5)'; g.stroke();
  g.fillStyle='#fff'; g.font='900 19px Arial'; g.fillText('TURBO',0,-74);
  // exhausts
  g.fillStyle='#9aa7ba'; rr(g,-66,38,28,20,7); g.fill(); rr(g,38,38,28,20,7); g.fill();
  g.restore();
}
export function rr(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r);}
export function shade(hex,amt){const n=parseInt(hex.slice(1),16);let r=(n>>16)+amt,gg=((n>>8)&255)+amt,b=(n&255)+amt;r=Math.max(0,Math.min(255,r));gg=Math.max(0,Math.min(255,gg));b=Math.max(0,Math.min(255,b));return `rgb(${r},${gg},${b})`;}
