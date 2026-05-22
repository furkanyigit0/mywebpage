/* ===== EVERYTHING IN app.js ===== */
(function(){
'use strict';

// ---- CURSOR ----
let cx = -200, cy = -200;
let cx2 = -200, cy2 = -200;
document.addEventListener('mousemove', e => {
  cx = e.clientX; cy = e.clientY;
  document.body.style.setProperty('--cx', cx+'px');
  document.body.style.setProperty('--cy', cy+'px');
  setTimeout(()=>{
    cx2=cx; cy2=cy;
    document.body.style.setProperty('--cx2', cx2+'px');
    document.body.style.setProperty('--cy2', cy2+'px');
  }, 60);
});

// ---- PARTICLE FIELD ----
const pc = document.getElementById('particleCanvas');
const pctx = pc.getContext('2d');
let W, H, particles=[], mouse={x:-999,y:-999};

function resizeParticles(){
  W = pc.width = window.innerWidth;
  H = pc.height = window.innerHeight;
}
window.addEventListener('resize', resizeParticles);
resizeParticles();

document.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });

const SHAPES = ['dot','square','tri','diamond'];
const COLORS = [
  'rgba(138,99,210,', 'rgba(164,127,240,', 'rgba(61,214,245,',
  'rgba(29,233,182,', 'rgba(200,150,255,'
];

class Particle {
  constructor(){
    this.x = Math.random()*W;
    this.y = Math.random()*H;
    this.vx = (Math.random()-0.5)*0.4;
    this.vy = (Math.random()-0.5)*0.4;
    this.size = Math.random()*2.5+0.8;
    this.shape = SHAPES[Math.floor(Math.random()*SHAPES.length)];
    this.color = COLORS[Math.floor(Math.random()*COLORS.length)];
    this.alpha = Math.random()*0.5+0.1;
    this.baseAlpha = this.alpha;
    this.pulse = Math.random()*Math.PI*2;
  }
  update(){
    const dx = mouse.x - this.x;
    const dy = mouse.y - this.y;
    const dist = Math.sqrt(dx*dx+dy*dy)+1;
    const force = Math.min(60/dist, 1.2);
    const dir = dist < 120 ? -1 : (dist < 260 ? 0.3 : 0);
    this.vx += dx/dist * force * dir * 0.018;
    this.vy += dy/dist * force * dir * 0.018;
    this.vx *= 0.97; this.vy *= 0.97;
    this.x += this.vx; this.y += this.vy;
    this.pulse += 0.025;
    this.alpha = this.baseAlpha + Math.sin(this.pulse)*0.08;
    if(this.x<-10) this.x=W+10;
    if(this.x>W+10) this.x=-10;
    if(this.y<-10) this.y=H+10;
    if(this.y>H+10) this.y=-10;
  }
  draw(ctx){
    ctx.save();
    ctx.globalAlpha = Math.max(0,Math.min(1,this.alpha));
    ctx.fillStyle = this.color+'1)';
    ctx.strokeStyle = this.color+'0.6)';
    ctx.lineWidth = 0.5;
    ctx.translate(this.x, this.y);
    const s = this.size;
    if(this.shape==='dot'){
      ctx.beginPath(); ctx.arc(0,0,s,0,Math.PI*2); ctx.fill();
    } else if(this.shape==='square'){
      ctx.fillRect(-s,-s,s*2,s*2);
    } else if(this.shape==='tri'){
      ctx.beginPath(); ctx.moveTo(0,-s); ctx.lineTo(s,s); ctx.lineTo(-s,s); ctx.closePath(); ctx.fill();
    } else {
      ctx.beginPath(); ctx.moveTo(0,-s*1.2); ctx.lineTo(s*0.8,0); ctx.lineTo(0,s*1.2); ctx.lineTo(-s*0.8,0); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
}

// Spawn particles
for(let i=0;i<200;i++) particles.push(new Particle());

// Distortion lines connecting nearby particles
function drawConnections(ctx){
  for(let i=0;i<particles.length;i++){
    for(let j=i+1;j<particles.length;j++){
      const p1=particles[i], p2=particles[j];
      const dx=p1.x-p2.x, dy=p1.y-p2.y;
      const d=Math.sqrt(dx*dx+dy*dy);
      if(d<90){
        ctx.save();
        ctx.globalAlpha=(1-d/90)*0.12;
        ctx.strokeStyle='rgba(138,99,210,1)';
        ctx.lineWidth=0.6;
        ctx.beginPath(); ctx.moveTo(p1.x,p1.y); ctx.lineTo(p2.x,p2.y); ctx.stroke();
        ctx.restore();
      }
    }
  }
}

function animParticles(){
  pctx.clearRect(0,0,W,H);
  drawConnections(pctx);
  particles.forEach(p=>{ p.update(); p.draw(pctx); });
  requestAnimationFrame(animParticles);
}
animParticles();

// ---- RETRO HERO CANVAS ----
const rc = document.getElementById('retroCanvas');
if(rc){
  const rctx = rc.getContext('2d');
  let RW, RH;
  const eyeTrail = [];
  let eyeX = 0.5, eyeY = 0.5; // normalized
  let targetEyeX = 0.5, targetEyeY = 0.5;
  let floatT = 0;
  let dataStreams = [];

  function resizeRetro(){
    RW = rc.width = rc.offsetWidth * window.devicePixelRatio;
    RH = rc.height = rc.offsetHeight * window.devicePixelRatio;
    rctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    initStreams();
  }

  function initStreams(){
    dataStreams = [];
    const W0 = rc.offsetWidth, H0 = rc.offsetHeight;
    for(let i=0;i<16;i++){
      dataStreams.push({
        x: Math.random()*W0,
        y: Math.random()*H0,
        len: Math.floor(Math.random()*12+4),
        speed: Math.random()*1.2+0.4,
        chars: [],
        alpha: Math.random()*0.5+0.1,
        color: Math.random()<0.6 ? '#8a63d2' : '#3dd6f5'
      });
    }
  }

  function updateEye(){
    const rect = rc.getBoundingClientRect();
    const relX = (mouse.x - rect.left) / rect.width;
    const relY = (mouse.y - rect.top) / rect.height;
    targetEyeX = Math.max(0.2, Math.min(0.8, relX));
    targetEyeY = Math.max(0.2, Math.min(0.8, relY));
    eyeX += (targetEyeX - eyeX)*0.06;
    eyeY += (targetEyeY - eyeY)*0.06;
  }

  function drawRetro(){
    const W0 = rc.offsetWidth, H0 = rc.offsetHeight;
    rctx.clearRect(0,0,W0,H0);
    floatT += 0.012;

    // Background
    const bgGrad = rctx.createRadialGradient(W0*0.55,H0*0.45,10,W0*0.55,H0*0.45,W0*0.7);
    bgGrad.addColorStop(0,'rgba(20,10,40,0.95)');
    bgGrad.addColorStop(1,'rgba(8,10,18,0.98)');
    rctx.fillStyle = bgGrad;
    rctx.beginPath();
    rctx.roundRect(0,0,W0,H0,16);
    rctx.fill();

    // Purple scanlines grid
    rctx.save();
    rctx.globalAlpha=0.07;
    rctx.strokeStyle='#8a63d2';
    rctx.lineWidth=1;
    for(let x=0;x<W0;x+=24){
      rctx.beginPath();rctx.moveTo(x,0);rctx.lineTo(x,H0);rctx.stroke();
    }
    for(let y=0;y<H0;y+=24){
      rctx.beginPath();rctx.moveTo(0,y);rctx.lineTo(W0,y);rctx.stroke();
    }
    rctx.restore();

    // Floating offset
    const floatOffX = Math.sin(floatT)*6;
    const floatOffY = Math.cos(floatT*0.7)*5;

    // --- RETRO MONITOR ---
    const monX = W0*0.42+floatOffX;
    const monY = H0*0.18+floatOffY;
    const monW = W0*0.52, monH = H0*0.5;
    rctx.save();
    rctx.shadowColor='rgba(138,99,210,0.8)';
    rctx.shadowBlur=24;
    // Monitor outer
    rctx.strokeStyle='rgba(138,99,210,0.7)';
    rctx.lineWidth=2;
    rctx.fillStyle='rgba(10,8,28,0.9)';
    rctx.beginPath();
    rctx.roundRect(monX,monY,monW,monH,8);
    rctx.fill(); rctx.stroke();
    rctx.shadowBlur=0;

    // Monitor screen (inner)
    rctx.fillStyle='rgba(18,10,40,0.95)';
    rctx.beginPath();
    rctx.roundRect(monX+8,monY+8,monW-16,monH-24,4);
    rctx.fill();

    // Scanlines on monitor
    rctx.save();
    rctx.beginPath();
    rctx.roundRect(monX+8,monY+8,monW-16,monH-24,4);
    rctx.clip();
    rctx.globalAlpha=0.08;
    rctx.fillStyle='#000';
    for(let sy=monY+8;sy<monY+monH;sy+=3){
      rctx.fillRect(monX+8,sy,monW-16,1.5);
    }
    rctx.restore();

    // EYE drawing inside monitor
    const eyeCX = monX + monW*0.5 + (eyeX-0.5)*monW*0.3;
    const eyeCY = monY + monH*0.42 + (eyeY-0.5)*monH*0.25;
    const eyeRX = monW*0.28, eyeRY = monH*0.2;

    // Eye outline glow
    rctx.save();
    rctx.shadowColor='rgba(220,200,255,0.9)';
    rctx.shadowBlur=20;
    rctx.strokeStyle='rgba(230,220,255,0.95)';
    rctx.lineWidth=2.5;
    rctx.beginPath();
    rctx.ellipse(eyeCX, eyeCY, eyeRX, eyeRY, 0, 0, Math.PI*2);
    rctx.stroke();
    rctx.restore();

    // Eye fill gradient
    const eyeGrad = rctx.createRadialGradient(eyeCX,eyeCY,2,eyeCX,eyeCY,eyeRX);
    eyeGrad.addColorStop(0,'rgba(60,30,80,1)');
    eyeGrad.addColorStop(0.6,'rgba(20,10,40,0.9)');
    eyeGrad.addColorStop(1,'rgba(8,5,20,0.5)');
    rctx.fillStyle=eyeGrad;
    rctx.beginPath();
    rctx.ellipse(eyeCX,eyeCY,eyeRX,eyeRY,0,0,Math.PI*2);
    rctx.fill();

    // Pupil tracking mouse
    const pupilOffX = (eyeX-0.5)*eyeRX*0.5;
    const pupilOffY = (eyeY-0.5)*eyeRY*0.5;
    const pupilX = eyeCX+pupilOffX;
    const pupilY = eyeCY+pupilOffY;
    const pupilGrad = rctx.createRadialGradient(pupilX,pupilY,0,pupilX,pupilY,eyeRX*0.35);
    pupilGrad.addColorStop(0,'rgba(164,127,240,1)');
    pupilGrad.addColorStop(0.4,'rgba(100,60,180,0.8)');
    pupilGrad.addColorStop(1,'rgba(30,15,60,0)');
    rctx.save();
    rctx.shadowColor='rgba(164,127,240,1)';
    rctx.shadowBlur=18;
    rctx.fillStyle=pupilGrad;
    rctx.beginPath();
    rctx.ellipse(pupilX,pupilY,eyeRX*0.32,eyeRY*0.38,0,0,Math.PI*2);
    rctx.fill();
    rctx.restore();

    // Pixelated iris rings
    for(let ring=0;ring<3;ring++){
      rctx.save();
      rctx.globalAlpha=0.15-ring*0.04;
      rctx.strokeStyle=['#a47ff0','#3dd6f5','#1de9b6'][ring];
      rctx.lineWidth=1;
      rctx.setLineDash([4,8]);
      rctx.beginPath();
      rctx.ellipse(eyeCX,eyeCY,eyeRX*(0.65+ring*0.12),eyeRY*(0.65+ring*0.12),0,0,Math.PI*2);
      rctx.stroke();
      rctx.restore();
    }

    // Eye pixel trails
    eyeTrail.push({x:pupilX, y:pupilY, t:1});
    while(eyeTrail.length>14) eyeTrail.shift();
    eyeTrail.forEach((pt,i)=>{
      rctx.save();
      rctx.globalAlpha = (i/eyeTrail.length)*0.3;
      rctx.fillStyle='rgba(164,127,240,0.8)';
      const ts = (i/eyeTrail.length)*4;
      rctx.fillRect(pt.x-ts/2, pt.y-ts/2, ts, ts);
      rctx.restore();
    });

    rctx.restore(); // monitor shadow restore

    // --- KEYBOARD ---
    const kbX = W0*0.28+floatOffX*0.7;
    const kbY = H0*0.60+floatOffY*0.5;
    const kbW = W0*0.52, kbH = H0*0.22;
    drawKeyboard(rctx, kbX, kbY, kbW, kbH, floatT);

    // --- FLOATING 3D SHAPES ---
    drawOrb(rctx, W0*0.2+Math.sin(floatT+1)*8, H0*0.25+Math.cos(floatT*0.6)*6, 36, '#3dd6f5', '#a47ff0');
    drawOrb(rctx, W0*0.88+Math.sin(floatT+2)*7, H0*0.32+Math.cos(floatT)*8, 28, '#1de9b6', '#3dd6f5');
    drawOrb(rctx, W0*0.82+Math.sin(floatT*0.8)*6, H0*0.72+Math.cos(floatT+1)*5, 20, '#a47ff0', '#8a63d2');

    // Data stream columns
    drawDataStreams(rctx, W0, H0);

    // Border overlay
    const borderGrad = rctx.createLinearGradient(0,0,W0,H0);
    borderGrad.addColorStop(0,'rgba(138,99,210,0.4)');
    borderGrad.addColorStop(1,'rgba(61,214,245,0.1)');
    rctx.strokeStyle=borderGrad;
    rctx.lineWidth=1.5;
    rctx.beginPath();
    rctx.roundRect(1,1,W0-2,H0-2,16);
    rctx.stroke();

    updateEye();
    requestAnimationFrame(drawRetro);
  }

  function drawKeyboard(ctx, x, y, w, h, t){
    ctx.save();
    ctx.shadowColor='rgba(138,99,210,0.5)';
    ctx.shadowBlur=16;
    ctx.strokeStyle='rgba(138,99,210,0.8)';
    ctx.fillStyle='rgba(14,8,34,0.9)';
    ctx.lineWidth=1.5;
    ctx.beginPath();
    ctx.roundRect(x,y,w,h,6);
    ctx.fill(); ctx.stroke();
    ctx.shadowBlur=0;
    // Keys grid
    const rows=3, cols=10;
    const kw=(w-20)/cols, kh=(h-16)/rows;
    const activeKey = Math.floor((Math.sin(t*3)+1)*cols*rows/2)%(cols*rows);
    for(let r=0;r<rows;r++){
      for(let c=0;c<cols;c++){
        const idx=r*cols+c;
        const kx=x+10+c*kw+2, ky=y+8+r*kh+2;
        const isActive=idx===activeKey;
        ctx.fillStyle=isActive?'rgba(138,99,210,0.6)':'rgba(30,20,60,0.8)';
        ctx.strokeStyle=isActive?'rgba(164,127,240,0.9)':'rgba(100,80,160,0.3)';
        ctx.lineWidth=0.8;
        ctx.beginPath();
        ctx.roundRect(kx,ky,kw-4,kh-4,3);
        ctx.fill(); ctx.stroke();
        if(isActive){
          ctx.save();
          ctx.shadowColor='rgba(164,127,240,1)';
          ctx.shadowBlur=10;
          ctx.strokeStyle='rgba(164,127,240,0.8)';
          ctx.lineWidth=0.8;
          ctx.beginPath();
          ctx.roundRect(kx,ky,kw-4,kh-4,3);
          ctx.stroke();
          ctx.restore();
        }
      }
    }
    // Iridescent overlay
    const ird=ctx.createLinearGradient(x,y,x+w,y+h);
    ird.addColorStop(0,'rgba(138,99,210,0.06)');
    ird.addColorStop(0.5,'rgba(61,214,245,0.04)');
    ird.addColorStop(1,'rgba(29,233,182,0.06)');
    ctx.fillStyle=ird;
    ctx.beginPath(); ctx.roundRect(x,y,w,h,6); ctx.fill();
    ctx.restore();
  }

  function drawOrb(ctx,x,y,r,c1,c2){
    ctx.save();
    ctx.shadowColor=c1;
    ctx.shadowBlur=20;
    const g=ctx.createRadialGradient(x-r*0.3,y-r*0.3,r*0.1,x,y,r);
    g.addColorStop(0,'rgba(255,255,255,0.15)');
    g.addColorStop(0.3,c1.replace(')',',0.5)'));
    g.addColorStop(0.7,c2.replace(')',',0.4)'));
    g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g;
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
    // Pixel highlight
    ctx.globalAlpha=0.6;
    ctx.fillStyle='rgba(255,255,255,0.4)';
    ctx.fillRect(x-r*0.25,y-r*0.35,r*0.12,r*0.12);
    ctx.restore();
  }

  function drawDataStreams(ctx, W0, H0){
    dataStreams.forEach(s=>{
      ctx.save();
      ctx.globalAlpha=s.alpha*0.7;
      ctx.fillStyle=s.color;
      ctx.font=`${Math.floor(9)}px 'JetBrains Mono',monospace`;
      s.y+=s.speed;
      if(s.y>H0+s.len*12) s.y=-s.len*12;
      const chars='01アイウエオ#%&@$<>';
      for(let i=0;i<s.len;i++){
        const alpha=(i/s.len);
        ctx.globalAlpha=s.alpha*alpha*0.6;
        ctx.fillText(chars[Math.floor(Math.random()*chars.length)], s.x, s.y+i*12);
      }
      ctx.restore();
    });
  }

  resizeRetro();
  window.addEventListener('resize', resizeRetro);
  drawRetro();
}

// ---- PROJECT CANVASES ----
const projCanvases = document.querySelectorAll('.proj-canvas');
const projThemes = [
  { bg:'#0a0520', colors:['#8a63d2','#a47ff0','#5a3fa0','#3dd6f5'] },
  { bg:'#051020', colors:['#3dd6f5','#1de9b6','#0080aa','#a47ff0'] },
  { bg:'#020e0a', colors:['#1de9b6','#3dd6f5','#a47ff0','#8a63d2'] },
  { bg:'#100520', colors:['#a47ff0','#8a63d2','#3dd6f5','#1de9b6'] }
];

projCanvases.forEach((canvas,idx)=>{
  const ctx=canvas.getContext('2d');
  const theme=projThemes[idx]||projThemes[0];
  let t=idx*1.5;
  const nodes=[];
  for(let i=0;i<18;i++){
    nodes.push({
      x:Math.random(),y:Math.random(),
      vx:(Math.random()-0.5)*0.004,vy:(Math.random()-0.5)*0.004,
      r:Math.random()*4+2,
      color:theme.colors[Math.floor(Math.random()*theme.colors.length)],
      shape:Math.random()<0.5?'sq':'dot'
    });
  }

  function drawProj(){
    const W=canvas.offsetWidth, H=canvas.offsetHeight;
    if(canvas.width!==W*devicePixelRatio){
      canvas.width=W*devicePixelRatio;
      canvas.height=H*devicePixelRatio;
      ctx.scale(devicePixelRatio,devicePixelRatio);
    }
    ctx.fillStyle=theme.bg;
    ctx.fillRect(0,0,W,H);
    // Grid
    ctx.save();
    ctx.globalAlpha=0.08;
    ctx.strokeStyle=theme.colors[0];
    ctx.lineWidth=0.5;
    for(let x=0;x<W;x+=20){ ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke(); }
    for(let y=0;y<H;y+=20){ ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke(); }
    ctx.restore();
    t+=0.018;
    // Draw connections
    for(let i=0;i<nodes.length;i++){
      for(let j=i+1;j<nodes.length;j++){
        const a=nodes[i],b=nodes[j];
        const dx=(a.x-b.x)*W, dy=(a.y-b.y)*H;
        const d=Math.sqrt(dx*dx+dy*dy);
        if(d<80){
          ctx.save();
          ctx.globalAlpha=(1-d/80)*0.25;
          ctx.strokeStyle=theme.colors[0];
          ctx.lineWidth=0.7;
          ctx.beginPath();ctx.moveTo(a.x*W,a.y*H);ctx.lineTo(b.x*W,b.y*H);ctx.stroke();
          ctx.restore();
        }
      }
    }
    // Draw nodes
    nodes.forEach(n=>{
      n.x+=n.vx; n.y+=n.vy;
      if(n.x<0||n.x>1) n.vx*=-1;
      if(n.y<0||n.y>1) n.vy*=-1;
      ctx.save();
      ctx.shadowColor=n.color;
      ctx.shadowBlur=8;
      ctx.fillStyle=n.color;
      ctx.globalAlpha=0.8;
      if(n.shape==='sq'){
        ctx.fillRect(n.x*W-n.r,n.y*H-n.r,n.r*2,n.r*2);
      } else {
        ctx.beginPath();ctx.arc(n.x*W,n.y*H,n.r,0,Math.PI*2);ctx.fill();
      }
      ctx.restore();
    });
    // Wave overlay
    ctx.save();
    ctx.globalAlpha=0.12;
    ctx.strokeStyle=theme.colors[1];
    ctx.lineWidth=1.2;
    ctx.beginPath();
    for(let x=0;x<W;x+=2){
      const y=H*0.5+Math.sin(x*0.04+t)*H*0.15+Math.sin(x*0.02+t*1.3)*H*0.08;
      x===0?ctx.moveTo(x,y):ctx.lineTo(x,y);
    }
    ctx.stroke();
    ctx.restore();
    // Iridescent gradient
    const ird=ctx.createLinearGradient(0,0,W,H);
    ird.addColorStop(0,theme.colors[0]+'22');
    ird.addColorStop(0.5,theme.colors[1]+'11');
    ird.addColorStop(1,theme.colors[2]+'22');
    ctx.fillStyle=ird; ctx.fillRect(0,0,W,H);

    requestAnimationFrame(drawProj);
  }
  drawProj();
});

// ---- NAV ACTIVE STATE ON SCROLL ----
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.nav-links a');
const io = new IntersectionObserver(entries=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      navLinks.forEach(a=>a.classList.remove('active'));
      const id=e.target.id;
      const active=document.querySelector(`.nav-links a[href="#${id}"]`);
      if(active) active.classList.add('active');
    }
  });
},{threshold:0.4});
sections.forEach(s=>io.observe(s));

// ---- SCROLL-REVEAL for milestone cards ----
const revealItems = document.querySelectorAll('.milestone-card, .project-card');
revealItems.forEach(el=>{
  el.style.opacity='0';
  el.style.transform+=' translateY(30px)';
});
const revealObs = new IntersectionObserver(entries=>{
  entries.forEach((e,i)=>{
    if(e.isIntersecting){
      setTimeout(()=>{
        e.target.style.transition='opacity 0.7s ease, transform 0.7s cubic-bezier(.23,1,.32,1)';
        e.target.style.opacity='1';
        e.target.style.transform=e.target.style.transform.replace('translateY(30px)','translateY(0)');
      }, i*80);
      revealObs.unobserve(e.target);
    }
  });
},{threshold:0.1});
revealItems.forEach(el=>revealObs.observe(el));

// ---- CONTACT FORM ----
const form = document.getElementById('contactForm');
if(form){
  form.addEventListener('submit', e=>{
    e.preventDefault();
    const btn=document.getElementById('sendBtn');
    btn.textContent='Message sent ✓';
    btn.style.background='#1de9b6';
    btn.style.color='#000';
    setTimeout(()=>{
      btn.innerHTML='Send Message <span>›</span>';
      btn.style.background=''; btn.style.color='';
      form.reset();
    },3000);
  });
}

// ---- SCROLL INDICATOR FADE ----
const si = document.getElementById('scrollIndicator');
window.addEventListener('scroll',()=>{
  if(si) si.style.opacity = window.scrollY > 200 ? '0' : '1';
});

})();
