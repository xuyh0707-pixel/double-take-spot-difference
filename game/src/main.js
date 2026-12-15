'use strict';
/* Double Take — a cozy spot-the-difference picture book.
   Every scene is one hand-drawn-feeling illustration painted in canvas code:
   warm brown outlines, soft pastel fills, contact shadows, paper grain.
   No image assets, no libraries, no network. Original art and names. */
const $ = id => document.getElementById(id);
const L = $('left'), R = $('right');
const W = 640, H = 480;
const INK = '#7a4b3a';
const INK2 = '#5b3a2e';

function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}

/* ---------- painter: one consistent cute illustrated style ---------- */
function P(c){
  c.lineJoin='round';c.lineCap='round';
  const grad=(x0,y0,x1,y1,stops)=>{const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach(([o,col])=>g.addColorStop(o,col));return g;};
  const rgrad=(x,y,r,stops)=>{const g=c.createRadialGradient(x,y,0,x,y,r);stops.forEach(([o,col])=>g.addColorStop(o,col));return g;};
  const path=fn=>{c.beginPath();fn();};
  const fillStroke=(col,lw=3.4,ink=INK)=>{if(col){c.fillStyle=col;c.fill();}if(lw>0){c.strokeStyle=ink;c.lineWidth=lw;c.stroke();}};
  const p={
    c,grad,rgrad,
    shadow:(x,y,rx,ry,a=.17)=>{c.fillStyle=`rgba(101,62,44,${a})`;path(()=>c.ellipse(x,y,rx,ry??rx*.22,0,0,7));c.fill();},
    ell:(x,y,rx,ry,col,lw=3.4,ink=INK)=>{path(()=>c.ellipse(x,y,rx,ry,0,0,7));fillStroke(col,lw,ink);},
    circ:(x,y,r,col,lw=3.4,ink=INK)=>p.ell(x,y,r,r,col,lw,ink),
    blob:(x,y,rx,ry,col,shade,hi='rgba(255,255,255,.45)')=>{
      path(()=>c.ellipse(x,y,rx,ry,0,0,7));c.fillStyle=col;c.fill();
      c.save();c.clip();
      if(shade){c.fillStyle=shade;path(()=>c.ellipse(x+rx*.18,y+ry*.8,rx*.96,ry*.6,0,0,7));c.fill();}
      if(hi){c.fillStyle=hi;path(()=>c.ellipse(x-rx*.38,y-ry*.5,rx*.32,ry*.18,-.5,0,7));c.fill();}
      c.restore();
      path(()=>c.ellipse(x,y,rx,ry,0,0,7));c.strokeStyle=INK;c.lineWidth=3.4;c.stroke();
    },
    rrect:(x,y,w,h,r,col,lw=3.4,ink=INK)=>{path(()=>c.roundRect(x,y,w,h,r));fillStroke(col,lw,ink);},
    rect:(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);},
    poly:(pts,col,lw=3.4,ink=INK)=>{path(()=>pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y)));c.closePath();fillStroke(col,lw,ink);},
    spline:(pts,col,lw=3.4,ink=INK)=>{
      const n=pts.length;path(()=>{
        c.moveTo((pts[0][0]+pts[n-1][0])/2,(pts[0][1]+pts[n-1][1])/2);
        for(let i=0;i<n;i++){const [x,y]=pts[i],[nx,ny]=pts[(i+1)%n];
          c.quadraticCurveTo(x,y,(x+nx)/2,(y+ny)/2);}
        c.closePath();});fillStroke(col,lw,ink);},
    line:(x1,y1,x2,y2,col=INK,w=3.4)=>{c.strokeStyle=col;c.lineWidth=w;path(()=>{c.moveTo(x1,y1);c.lineTo(x2,y2);});c.stroke();},
    curve:(x1,y1,cx,cy,x2,y2,col=INK,w=3.4)=>{c.strokeStyle=col;c.lineWidth=w;path(()=>{c.moveTo(x1,y1);c.quadraticCurveTo(cx,cy,x2,y2);});c.stroke();},
    arc:(x,y,r,a0,a1,col=INK,w=3.4)=>{c.strokeStyle=col;c.lineWidth=w;path(()=>c.arc(x,y,r,a0,a1));c.stroke();},
    ring:(x,y,r,col,w=5)=>{c.strokeStyle=col;c.lineWidth=w;path(()=>c.arc(x,y,r,0,7));c.stroke();},
    text:(t,x,y,size,col=INK2,align='center',weight=800)=>{
      c.fillStyle=col;c.font=`${weight} ${size}px "Comic Sans MS","Chalkboard SE","Segoe UI Rounded",system-ui,sans-serif`;
      c.textAlign=align;c.textBaseline='middle';c.fillText(t,x,y);},
    glow:(x,y,r,col)=>{c.fillStyle=rgrad(x,y,r,[[0,col],[1,'rgba(255,224,150,0)']]);path(()=>c.arc(x,y,r,0,7));c.fill();},
    speckle:(seed,x,y,w,h,n,col,rMin=.8,rMax=2)=>{const r=rng(seed);c.fillStyle=col;
      for(let i=0;i<n;i++){path(()=>c.arc(x+r()*w,y+r()*h,rMin+r()*(rMax-rMin),0,7));c.fill();}},
    paper:(seed=7)=>{
      p.speckle(seed,0,0,W,H,420,'rgba(122,75,58,.05)',.6,1.5);
      p.speckle(seed+3,0,0,W,H,260,'rgba(255,255,255,.10)',.6,1.4);
      c.fillStyle=rgrad(W/2,H/2,470,[[.62,'rgba(90,50,30,0)'],[1,'rgba(90,50,30,.13)']]);
      c.fillRect(0,0,W,H);},
    heart:(x,y,s,col='#ff8fa3')=>{
      path(()=>{c.moveTo(x,y+s*.85);
        c.bezierCurveTo(x-s*1.25,y+s*.05,x-s*.72,y-s*.95,x,y-s*.28);
        c.bezierCurveTo(x+s*.72,y-s*.95,x+s*1.25,y+s*.05,x,y+s*.85);});
      fillStroke(col,2.8);},
    star:(x,y,s,col='#ffd166',rot=-Math.PI/2)=>{
      const pts=[];for(let i=0;i<10;i++){const a=rot+i*Math.PI/5,r=i%2?s*.48:s;
        pts.push([x+Math.cos(a)*r,y+Math.sin(a)*r]);}
      p.poly(pts,col,2.6);},
    flower:(x,y,s,petal='#ffb7c5',core='#ffd166')=>{
      for(let i=0;i<5;i++){const a=i/5*Math.PI*2-Math.PI/2;
        p.ell(x+Math.cos(a)*s*.62,y+Math.sin(a)*s*.62,s*.55,s*.42,petal,2.4);}
      p.circ(x,y,s*.42,core,2.4);},
    leaf:(x,y,s,ang,col='#8fce9b')=>{
      c.save();c.translate(x,y);c.rotate(ang);
      path(()=>{c.moveTo(0,0);c.quadraticCurveTo(s*.7,-s*.75,s*1.5,0);c.quadraticCurveTo(s*.7,s*.75,0,0);});
      fillStroke(col,2.4);p.line(2,0,s*1.32,0,'rgba(70,120,70,.55)',1.8);c.restore();},
    /* flower on a visible stem rooted at (x,rootY): stem, attached leaves, head */
    stemFlower:(x,y,s,petal,rootY,lean=0)=>{
      const mx=x+lean,my=(y+rootY)/2;
      p.curve(x,rootY,mx,my,x,y+s*.7,'#5da873',Math.max(3,s*.34));
      p.leaf(mx-2,my+6,s*.95,Math.PI+.55,'#7fc48f');
      p.leaf(mx+2,my-8,s*.85,-.55,'#8fce9b');
      p.flower(x,y,s,petal);},
    paw:(x,y,s,col='rgba(255,255,255,.85)')=>{
      p.ell(x,y+s*.25,s*.62,s*.5,col,0);
      [[-.72,-.28],[-.26,-.55],[.26,-.55],[.72,-.28]].forEach(([dx,dy])=>
        p.ell(x+dx*s,y+dy*s,s*.26,s*.34,col,0));},
    face:(x,y,s,o={})=>{
      const eye=o.eye||'dot',dx=s*.34,ey=y-s*.08;
      if(eye==='happy'){p.arc(x-dx,ey+s*.1,s*.17,Math.PI*1.08,Math.PI*1.92,INK2,3);
        p.arc(x+dx,ey+s*.1,s*.17,Math.PI*1.08,Math.PI*1.92,INK2,3);}
      else if(eye==='sleepy'){p.arc(x-dx,ey-s*.06,s*.17,Math.PI*.12,Math.PI*.88,INK2,3);
        p.arc(x+dx,ey-s*.06,s*.17,Math.PI*.12,Math.PI*.88,INK2,3);}
      else{[-dx,dx].forEach(d=>{p.ell(x+d,ey,s*.1,s*.15,INK2,0);
        p.circ(x+d-s*.035,ey-s*.055,s*.038,'#fff',0);});}
      if(o.beak){p.poly([[x-s*.16,y+s*.1],[x+s*.16,y+s*.1],[x,y+s*.34]],'#ffb703',2.6);}
      else if(o.mouth==='o'){p.ell(x,y+s*.3,s*.11,s*.14,'#a15c48',2.2);}
      else if(o.mouth==='cat'){p.arc(x-s*.11,y+s*.18,s*.12,Math.PI*.1,Math.PI*.85,INK2,2.6);
        p.arc(x+s*.11,y+s*.18,s*.12,Math.PI*.15,Math.PI*.9,INK2,2.6);}
      else p.arc(x,y+s*.16,s*.2,Math.PI*.18,Math.PI*.82,INK2,3);
      if(o.blush!==false){p.ell(x-s*.58,y+s*.22,s*.2,s*.12,'rgba(255,150,170,.55)',0);
        p.ell(x+s*.58,y+s*.22,s*.2,s*.12,'rgba(255,150,170,.55)',0);}
    },
    bow:(x,y,s,col='#ff8fa3')=>{
      p.ell(x-s*.55,y,s*.58,s*.4,col,2.8);p.ell(x+s*.55,y,s*.58,s*.4,col,2.8);
      p.circ(x,y,s*.3,'#fff1f3',2.8);},
    cloud:(x,y,s,col='#ffffff',shade='rgba(168,200,230,.4)')=>{
      p.spline([[x-54*s,y+10*s],[x-56*s,y-4*s],[x-40*s,y-16*s],[x-30*s,y-30*s],
        [x-8*s,y-36*s],[x+10*s,y-30*s],[x+28*s,y-34*s],[x+46*s,y-20*s],
        [x+56*s,y-2*s],[x+46*s,y+12*s],[x+24*s,y+8*s],[x+8*s,y+16*s],
        [x-14*s,y+10*s],[x-34*s,y+16*s]],col,3);
      p.arc(x-16*s,y+2*s,15*s,Math.PI*.25,Math.PI*.8,shade,4*s);
      p.arc(x+22*s,y+4*s,13*s,Math.PI*.25,Math.PI*.8,shade,4*s);},
  };
  return p;
}
function roundTree(p,x,y,s,leaf='#8fce9b',dark='rgba(90,150,95,.4)',fruit=null){
  p.shadow(x,y+6,54*s,11*s,.16);
  p.poly([[x-10*s,y+4],[x-6*s,y-58*s],[x+7*s,y-58*s],[x+12*s,y+4]],'#b07a52',3.2);
  p.curve(x,y-42*s,x-24*s,y-52*s,x-34*s,y-72*s,'#b07a52',8*s);
  p.curve(x+2*s,y-48*s,x+26*s,y-56*s,x+36*s,y-76*s,'#b07a52',8*s);
  p.blob(x,y-104*s,58*s,50*s,leaf,dark);
  p.blob(x-42*s,y-72*s,36*s,30*s,leaf,dark);
  p.blob(x+42*s,y-74*s,38*s,31*s,leaf,dark);
  p.speckle(x|0,x-70*s,y-150*s,140*s,96*s,26,'rgba(255,255,255,.35)',1,2.4*s);
  if(fruit)fruit.forEach(([dx,dy])=>{p.circ(x+dx*s,y+dy*s,7*s,'#ff8fa3',2.6);
    p.curve(x+dx*s,y+dy*s-6*s,x+dx*s+2*s,y+dy*s-10*s,x+dx*s+4*s,y+dy*s-12*s,'#6db87f',2.4);
    p.leaf(x+dx*s+4*s,y+dy*s-12*s,6*s,-.5);});
}
function bush(p,x,y,s,col='#a8dcb0'){
  p.shadow(x,y+8*s,44*s,9*s,.14);
  p.blob(x,y,42*s,24*s,col,'rgba(90,150,95,.35)');
  p.blob(x-30*s,y+6*s,26*s,17*s,col,'rgba(90,150,95,.3)');
  p.blob(x+30*s,y+6*s,27*s,18*s,col,'rgba(90,150,95,.3)');
}
function stringLights(p,x0,x1,y,sag,cols,t){
  const c=p.c;c.strokeStyle='rgba(122,75,58,.75)';c.lineWidth=2.6;
  c.beginPath();c.moveTo(x0,y);c.quadraticCurveTo((x0+x1)/2,y+sag*2,x1,y);c.stroke();
  const n=Math.floor((x1-x0)/52);
  for(let i=0;i<n;i++){const u=(i+.5)/n,x=x0+(x1-x0)*u,yy=y+4*sag*u*(1-u);
    const tw=.75+.25*Math.sin(t*.004+i*1.7);
    p.glow(x,yy+13,17,`rgba(255,220,150,${.5*tw})`);
    p.line(x,yy,x,yy+7,INK,2.4);
    p.circ(x,yy+14,7.5,cols[i%cols.length],2.6);
    p.circ(x-2.4,yy+11.4,2,'rgba(255,255,255,.85)',0);}
}
function steamHearts(p,x,y,t,phase){
  for(let i=0;i<3;i++){const k=((t*.0004)+phase+i/3)%1;
    p.heart(x+Math.sin(k*7+phase*9)*7,y-k*36,6+k*4,`rgba(255,160,180,${.75*(1-k)})`);}
}


/* ---------- cute cat character (shared by café / park / library) ---------- */
/* Kawaii proportions: head is half the character, features sit low on a
   big forehead, wide glossy eyes, rounded ears, bean body, tail curled
   around the front paws. All original canvas shapes. */
function cuteBow(p,x,y,s,col){
  /* ribbon tails tucked behind the loops */
  p.poly([[x-s*.28,y+s*.28],[x-s*.72,y+s*1.05],[x-s*.18,y+s*.92],[x,y+s*.45]],col,2.8);
  p.poly([[x+s*.28,y+s*.28],[x+s*.72,y+s*1.05],[x+s*.18,y+s*.92],[x,y+s*.45]],col,2.8);
  /* plump loops */
  p.spline([[x,y],[x-s*.55,y-s*.72],[x-s*1.25,y-s*.5],[x-s*1.32,y+s*.18],[x-s*.62,y+s*.55]],col,3);
  p.spline([[x,y],[x+s*.55,y-s*.72],[x+s*1.25,y-s*.5],[x+s*1.32,y+s*.18],[x+s*.62,y+s*.55]],col,3);
  p.arc(x-s*.72,y-s*.05,s*.34,Math.PI*1.15,Math.PI*1.75,'rgba(255,255,255,.65)',3);
  p.arc(x+s*.72,y-s*.05,s*.34,Math.PI*1.25,Math.PI*1.85,'rgba(255,255,255,.65)',3);
  p.circ(x,y,s*.34,'#fff1f3',3);
  p.heart(x,y+s*.02,s*.2,col);
}
function catEar(p,cx,cy,rx,ry,dir,fur,inner='#ffb7c5'){
  const X=d=>cx+dir*d;
  p.spline([[X(rx*.22),cy-ry*.5],[X(rx*.62),cy-ry*1.38],[X(rx*.98),cy-ry*1.02],
            [X(rx*1.0),cy-ry*.3],[X(rx*.6),cy-ry*.32]],fur,3.6);
  p.spline([[X(rx*.46),cy-ry*.56],[X(rx*.66),cy-ry*1.12],[X(rx*.86),cy-ry*.86],
            [X(rx*.84),cy-ry*.44],[X(rx*.62),cy-ry*.4]],inner,2.4);
  /* little ear fluff */
  p.curve(X(rx*.58),cy-ry*.62,X(rx*.72),cy-ry*.72,X(rx*.82),cy-ry*.6,'rgba(255,255,255,.9)',2.6);
}
function catHead(p,cx,cy,rx,ry,fur,shade,o={}){
  catEar(p,cx,cy,rx,ry,-1,fur);catEar(p,cx,cy,rx,ry,1,fur);
  const c=p.c;
  const headPath=()=>{c.beginPath();
    c.moveTo(cx,cy-ry);
    c.bezierCurveTo(cx+rx*.72,cy-ry,cx+rx*1.02,cy-ry*.42,cx+rx,cy+ry*.08);
    c.bezierCurveTo(cx+rx*1.04,cy+ry*.52,cx+rx*.66,cy+ry*.96,cx,cy+ry);
    c.bezierCurveTo(cx-rx*.66,cy+ry*.96,cx-rx*1.04,cy+ry*.52,cx-rx,cy+ry*.08);
    c.bezierCurveTo(cx-rx*1.02,cy-ry*.42,cx-rx*.72,cy-ry,cx,cy-ry);
    c.closePath();};
  headPath();c.fillStyle=fur;c.fill();
  c.save();headPath();c.clip();
  c.fillStyle=shade;c.beginPath();c.ellipse(cx+rx*.2,cy+ry*.86,rx*.98,ry*.58,0,0,7);c.fill();
  c.fillStyle='rgba(255,255,255,.42)';c.beginPath();
  c.ellipse(cx-rx*.4,cy-ry*.58,rx*.34,ry*.2,-.5,0,7);c.fill();
  c.restore();
  headPath();c.strokeStyle=INK;c.lineWidth=3.8;c.stroke();
  /* forehead tabby stripes, soft and short */
  const stripe=o.stripe||'rgba(214,130,70,.62)';
  [-.34,0,.34].forEach((d,i)=>{
    p.curve(cx+d*rx,cy-ry*.9,cx+d*rx*1.05,cy-ry*.76,cx+d*rx,cy-ry*.64,stripe,i===1?4.4:3.8);});
  /* cheek stripes */
  [-1,1].forEach(dir=>{
    p.curve(cx+dir*rx*.97,cy+ry*.12,cx+dir*rx*.82,cy+ry*.16,cx+dir*rx*.7,cy+ry*.14,stripe,3.8);
    p.curve(cx+dir*rx*.94,cy+ry*.38,cx+dir*rx*.8,cy+ry*.4,cx+dir*rx*.7,cy+ry*.36,stripe,3.8);});
  /* cream muzzle */
  p.ell(cx,cy+ry*.52,rx*.42,ry*.3,'#fff6ec',0);
  const ey=cy+ry*.14,dx=rx*.46;
  if(o.sleepy){
    [-dx,dx].forEach(d=>{
      p.arc(cx+d,ey-ry*.1,rx*.17,Math.PI*.14,Math.PI*.86,INK2,4.2);
      p.line(cx+d-rx*.16,ey+ry*.02,cx+d-rx*.23,ey-ry*.05,INK2,3);});
  }else{
    [-dx,dx].forEach(d=>{
      /* glossy almond eye: dark iris, big + small highlights, lashes */
      p.ell(cx+d,ey,rx*.145,ry*.21,'#47291d',0);
      p.ell(cx+d,ey+ry*.07,rx*.1,ry*.12,'#7a4a2b',0);
      p.circ(cx+d-rx*.045,ey-ry*.075,rx*.052,'#ffffff',0);
      p.circ(cx+d+rx*.05,ey+ry*.085,rx*.03,'rgba(255,255,255,.95)',0);
      p.arc(cx+d,ey-ry*.02,rx*.16,Math.PI*1.12,Math.PI*1.88,INK2,3.6);
      const sgn=d<0?-1:1;
      p.line(cx+d+sgn*rx*.13,ey-ry*.13,cx+d+sgn*rx*.21,ey-ry*.2,INK2,3.2);
      p.line(cx+d+sgn*rx*.1,ey-ry*.17,cx+d+sgn*rx*.16,ey-ry*.26,INK2,2.8);});
  }
  /* tiny pink nose + ω mouth */
  p.spline([[cx-rx*.09,cy+ry*.4],[cx+rx*.09,cy+ry*.4],[cx,cy+ry*.55]],'#ff8fa3',2.4);
  p.arc(cx-rx*.1,cy+ry*.52,rx*.1,Math.PI*.08,Math.PI*.88,INK2,3);
  p.arc(cx+rx*.1,cy+ry*.52,rx*.1,Math.PI*.12,Math.PI*.92,INK2,3);
  /* rosy blush with hatch marks */
  [-1,1].forEach(dir=>{
    p.ell(cx+dir*rx*.68,cy+ry*.44,rx*.2,ry*.12,'rgba(255,140,165,.55)',0);
    for(let i=-1;i<2;i++)
      p.line(cx+dir*rx*.68+i*rx*.09-rx*.035,cy+ry*.5,cx+dir*rx*.68+i*rx*.09+rx*.035,cy+ry*.38,
        'rgba(240,110,140,.65)',2.2);});
  /* short whiskers fanning from the cheeks */
  [-1,1].forEach(dir=>{
    p.curve(cx+dir*rx*.72,cy+ry*.34,cx+dir*rx*1.02,cy+ry*.28,cx+dir*rx*1.24,cy+ry*.3,
      'rgba(122,75,58,.55)',2.2);
    p.curve(cx+dir*rx*.74,cy+ry*.52,cx+dir*rx*1.02,cy+ry*.54,cx+dir*rx*1.2,cy+ry*.6,
      'rgba(122,75,58,.55)',2.2);});
}
function sittingCat(p,cx,baseY,s,bowCol,fur='#f9b878',shade='rgba(205,125,62,.3)'){
  /* fluffy tail curled around the front, rooted behind the body */
  p.curve(cx+38*s,baseY-16*s,cx+82*s,baseY-14*s,cx+84*s,baseY-52*s,INK,27*s);
  p.curve(cx+38*s,baseY-16*s,cx+82*s,baseY-14*s,cx+84*s,baseY-52*s,fur,20*s);
  p.curve(cx+72*s,baseY-18*s,cx+80*s,baseY-28*s,cx+82*s,baseY-40*s,'rgba(214,130,70,.8)',6*s);
  p.circ(cx+84*s,baseY-54*s,12*s,'#fff1e0',3.2);
  /* bean body, much smaller than the head */
  p.blob(cx,baseY-40*s,47*s,42*s,fur,shade);
  p.ell(cx,baseY-34*s,27*s,29*s,'#fff6ec',0);
  /* chest fluff */
  p.spline([[cx-16*s,baseY-70*s],[cx-6*s,baseY-58*s],[cx,baseY-68*s],
            [cx+7*s,baseY-58*s],[cx+16*s,baseY-70*s],[cx,baseY-80*s]],'#fff6ec',0);
  /* side feet with toe beans, grounded on the cushion */
  [-1,1].forEach(dir=>{
    p.ell(cx+dir*38*s,baseY-8*s,19*s,11*s,'#fff1e0',3.2);
    p.ell(cx+dir*38*s,baseY-7*s,6.5*s,4.6*s,'#ffb7c5',0);
    [-9,0,9].forEach(d=>p.circ(cx+dir*38*s+d*s,baseY-13*s,2.6*s,'#ffb7c5',0));});
  /* front legs + paws together */
  [-1,1].forEach(dir=>{
    p.rrect(cx+dir*15*s-9*s,baseY-44*s,18*s,38*s,9*s,fur,3.2);
    p.ell(cx+dir*15*s,baseY-8*s,12*s,8*s,'#fff1e0',3);
    p.line(cx+dir*15*s-4*s,baseY-12*s,cx+dir*15*s-4*s,baseY-6*s,INK,2);
    p.line(cx+dir*15*s+4*s,baseY-12*s,cx+dir*15*s+4*s,baseY-6*s,INK,2);});
  /* big head, low-set features */
  catHead(p,cx,baseY-108*s,58*s,50*s,fur,shade);
  if(bowCol)cuteBow(p,cx+50*s,baseY-150*s,18.5*s,bowCol);
}

/* ---------- scenes ---------- */
const SCENES = [
{ name:'1 · Cozy Café', diffs:[
  {x:578,y:92,r:44,label:'the clock shows a different time'},
  {x:240,y:150,r:44,label:'the pendant lamp is off'},
  {x:338,y:132,r:50,label:'the menu board drawing changed'},
  {x:452,y:196,r:46,label:'the cake lost its cherry'},
  {x:292,y:322,r:44,label:'the teapot changed colour'},
  {x:192,y:300,r:46,label:'the cat’s bow changed colour'},
  {x:572,y:372,r:48,label:'the plant grew an extra flower'},
 ],
 draw(c,d,t){const p=P(c);
  /* wall + floor, one warm room */
  p.rect(0,0,W,352,p.grad(0,0,0,352,[[0,'#fff1dc'],[1,'#ffe3c2']]));
  p.speckle(11,0,0,W,340,70,'rgba(200,150,100,.14)',1,2.2);
  for(let x=32;x<W;x+=64)p.line(x,0,x,352,'rgba(215,170,120,.22)',3);
  p.rect(0,352,W,128,p.grad(0,352,0,H,[[0,'#d9a06b'],[1,'#b57e4c']]));
  for(let x=-30;x<W+60;x+=82)p.line(x,352,x-44,H,'rgba(122,75,58,.35)',3);
  p.line(0,392,W,392,'rgba(122,75,58,.22)',2.6);p.line(0,434,W,434,'rgba(122,75,58,.22)',2.6);
  /* rug under table + cat */
  p.ell(300,448,238,30,'#ffb7c5',3.2);p.ell(300,448,196,22,'#ffd6dd',0);
  p.ell(300,448,140,15,'#fff1f3',0);
  /* arched window, curtains, rooftops outside */
  p.shadow(138,300,104,11,.15);
  p.spline([[52,292],[52,120],[78,52],[138,30],[198,52],[224,120],[224,292]],'#bfe6f5',4);
  p.glow(124,96,54,'rgba(255,226,150,.65)');p.circ(124,96,24,'#ffe29a',3.2);
  p.face(124,96,20,{eye:'happy'});
  p.cloud(176,150,.42);p.cloud(112,204,.4);
  p.poly([[52,292],[52,248],[104,224],[150,248],[150,292]],'#f2a488',3);
  p.poly([[140,292],[140,258],[186,238],[224,258],[224,292]],'#e58a72',3);
  p.rrect(84,262,18,18,4,'#fff6e0',2.6);p.rrect(178,264,16,16,4,'#fff6e0',2.6);
  p.line(138,36,138,292,'#fff8ea',8);p.line(54,168,222,168,'#fff8ea',8);
  p.spline([[42,300],[44,120],[62,48],[92,28],[88,110],[76,200],[82,300]],'#ff9eb5',3.4);
  p.spline([[234,300],[232,120],[214,48],[184,28],[188,110],[200,200],[194,300]],'#ff9eb5',3.4);
  p.curve(64,60,58,160,66,292,'rgba(200,100,130,.5)',3);
  p.curve(212,60,218,160,210,292,'rgba(200,100,130,.5)',3);
  p.curve(80,44,74,150,80,292,'rgba(200,100,130,.4)',2.6);
  p.curve(196,44,202,150,196,292,'rgba(200,100,130,.4)',2.6);
  p.rrect(52,206,36,15,7,'#ffd166',3);p.rrect(188,206,36,15,7,'#ffd166',3);
  p.bow(70,213,10,'#fff1f3');p.bow(206,213,10,'#fff1f3');
  p.rrect(34,292,208,14,7,'#b07a52',3.2);
  /* tiny plant on sill */
  p.poly([[196,292],[202,268],[226,268],[232,292]],'#e58a72',3);
  p.ell(214,269,12,4,'#8a5a44',2.4);
  p.stemFlower(206,250,8,'#ffb7c5',270,-4);p.stemFlower(222,254,7,'#ffd6a5',270,4);
  /* pendant lamp (diff: on/off) */
  p.line(240,0,240,104,INK,3.4);
  if(!d.has(1)){p.glow(240,158,72,'rgba(255,224,150,.75)');}
  p.spline([[210,150],[224,112],[240,104],[256,112],[270,150],[254,159],[226,159]],d.has(1)?'#cdb4db':'#ffd6a5',3.6);
  p.rrect(233,146,14,12,4,'#8a5a44',2.6);p.circ(240,162,11,d.has(1)?'#e8e0f0':'#fff3c4',3);
  p.star(240,132,9,'rgba(255,255,255,.9)');
  /* string lights across the top */
  p.circ(292,18,5,'#b07a52',2.6);p.circ(632,18,5,'#b07a52',2.6);
  stringLights(p,292,632,18,24,['#ffb7c5','#ffe29a','#a8dcb0','#a8dadc'],t);
  /* menu board (diff: cup vs cake drawing) */
  p.rrect(278,80,132,118,14,'rgba(101,62,44,.20)',0);
  p.rrect(272,74,132,118,14,'#8a5a44',4);
  p.rrect(282,84,112,98,10,'#5f7a68',0);
  p.text('MENU',338,104,19,'#fff6e0');
  p.line(300,118,376,118,'rgba(255,246,224,.7)',2.6);
  if(d.has(2)){ /* little cake */
    p.rrect(314,152,48,24,6,'#ffb7c5',3);p.rrect(320,136,36,18,6,'#fff1f3',3);
    p.circ(338,130,7,'#ff5d73',2.6);p.leaf(342,122,6,-.4);
  }else{ /* little cup */
    p.rrect(316,138,42,30,8,'#fff6e0',3);
    p.arc(357,152,11,-1.25,1.25,'#fff6e0',4);
    p.heart(337,153,8,'#ff8fa3');
    p.curve(330,132,326,124,332,116,'rgba(255,246,224,.9)',3);
    p.curve(346,132,342,124,348,116,'rgba(255,246,224,.9)',3);
  }
  p.line(302,176,374,176,'rgba(255,246,224,.55)',3);
  /* shelf with jars + cups, behind counter */
  p.rrect(424,150,124,12,6,'#b07a52',3.2);
  p.poly([[436,162],[448,162],[436,176]],'#8a5a44',2.6);p.poly([[536,162],[524,162],[536,176]],'#8a5a44',2.6);
  [[446,'#ffb7c5'],[482,'#a8dadc'],[518,'#ffe29a']].forEach(([x,col])=>{
    p.rrect(x-15,112,30,38,9,col,3);p.rrect(x-17,104,34,12,6,'#fff6e0',3);
    p.heart(x,132,7,'rgba(255,255,255,.9)');});
  /* counter */
  p.shadow(516,454,118,12,.16);
  p.rrect(420,238,196,212,16,'#f7c8a0',3.6);
  p.rrect(408,222,220,26,13,'#fff6e0',3.6);
  for(let x=446;x<610;x+=38)p.line(x,256,x,438,'rgba(176,122,82,.4)',3);
  p.rrect(420,430,196,20,9,'#e8a07d',3.2);
  p.heart(516,330,17,'#ff8fa3');
  /* cake stand on counter (diff: cherry) */
  p.shadow(452,240,42,7,.18);
  p.line(452,220,452,236,INK,5);p.ell(452,238,32,7,'#f2d5b8',3);
  p.ell(452,219,44,8,'#fff6e0',3.2);
  p.rrect(418,192,68,24,9,'#ffb7c5',3.4);
  p.spline([[418,196],[428,182],[442,194],[454,180],[466,194],[478,184],[486,196]],'#fff1f3',3);
  if(!d.has(3)){p.circ(452,176,9,'#ff5d73',3);p.curve(452,168,456,160,464,158,'#6db87f',3);}
  else p.flower(452,182,8,'#ffd6dd');
  /* jars on counter */
  p.rrect(540,188,32,36,9,'#a8dcb0',3);p.rrect(538,180,36,12,6,'#fff6e0',3);
  p.rrect(582,196,28,28,8,'#ffe29a',3);
  /* clock (diff: time) */
  p.circ(578,92,40,'#fff6e0',4);p.ring(578,92,40,'#ff9eb5',7);
  p.circ(578,50,5,'#b07a52',2.6);
  for(let i=0;i<12;i++){const a=i*Math.PI/6;
    p.circ(578+Math.sin(a)*30,92-Math.cos(a)*30,i%3?2.2:3.6,'#c98a6b',0);}
  const hr=d.has(0)?9:4,mn=d.has(0)?5:0;
  const ha=(hr%12+mn/60)*Math.PI/6,ma=mn*Math.PI/30;
  p.line(578,92,578+Math.sin(ha)*19,92-Math.cos(ha)*19,INK2,6);
  p.line(578,92,578+Math.sin(ma)*27,92-Math.cos(ma)*27,'#ff5d73',4.4);
  p.circ(578,92,5,'#ff8fa3',2.6);
  /* round table with teapot + cups */
  p.shadow(306,430,112,14,.18);
  p.poly([[294,352],[318,352],[328,428],[284,428]],'#b07a52',3.4);
  p.ell(306,432,52,10,'#8a5a44',3.2);
  p.blob(306,344,112,26,'#fff6e0','rgba(220,180,140,.45)');
  /* teapot (diff: colour) */
  const pot=d.has(4)?'#a8dadc':'#ffb7c5';
  p.shadow(292,344,42,7,.16);
  p.blob(292,316,40,30,pot,'rgba(160,90,110,.28)');
  p.spline([[264,318],[240,308],[230,288],[246,288],[262,300],[268,310]],pot,3.2);
  p.arc(326,314,17,-1.25,1.25,INK,7);p.arc(326,314,17,-1.25,1.25,pot,4);
  p.ell(292,288,17,8,'#fff6e0',3);p.circ(292,280,7,'#ff8fa3',2.8);
  p.heart(292,318,11,'rgba(255,255,255,.92)');
  steamHearts(p,250,282,t,.2);
  /* two cups */
  [[226,'#a8dadc'],[372,'#cdb4db']].forEach(([x,col])=>{
    p.shadow(x,346,24,5,.15);
    p.rrect(x-19,318,38,26,9,col,3.2);p.arc(x+17,330,10,-1.25,1.25,INK,4);
    p.ell(x,318,19,5,'#c98a5b',2.6);p.heart(x,332,6.5,'rgba(255,255,255,.92)');});
  /* cookie plate */
  p.shadow(336,358,30,6,.14);p.ell(336,352,30,8,'#fff6e0',3);
  [[324,346],[342,344],[333,338]].forEach(([x,y])=>{p.circ(x,y,10,'#e8b07d',2.8);
    p.circ(x-3,y-2,1.8,'#8a5a44',0);p.circ(x+3.4,y+2,1.8,'#8a5a44',0);});
  /* cute café cat on a cushion (diff: bow colour) */
  p.shadow(142,454,80,13,.18);
  p.blob(142,438,76,22,'#a8dadc','rgba(90,150,170,.35)');
  p.paw(142,438,15,'rgba(255,255,255,.75)');
  sittingCat(p,142,450,1,d.has(5)?'#8fce9b':'#ff8fa3');
  /* floor plant (diff: extra flower) */
  p.shadow(572,458,44,10,.17);
  /* stems first, rooted in the soil, so nothing hovers over the pot */
  p.stemFlower(550,364,13,'#ffb7c5',402,-7);
  p.stemFlower(594,360,13,'#ffd6a5',402,7);
  if(d.has(6))p.stemFlower(572,342,15,'#cdb4db',402,0);
  else{ /* closed bud on its own stem */
    p.curve(572,402,570,380,572,360,'#5da873',5);
    p.leaf(570,384,15,Math.PI+.5,'#7fc48f');p.leaf(572,374,13,-.5,'#8fce9b');
    p.ell(572,350,9,12,'#a8dcb0',3);p.arc(572,346,6,Math.PI*1.1,Math.PI*1.9,'#5da873',2.6);}
  p.poly([[538,458],[546,404],[598,404],[606,458]],'#e58a72',3.6);
  p.rrect(540,394,64,18,8,'#f2a488',3.4);
  p.ell(572,396,27,6,'#8a5a44',2.6); /* soil the stems grow from */
  p.heart(572,434,11,'#fff1f3');
  p.paper(11);
 }},

{ name:'2 · Snowy Street', diffs:[
  {x:96,y:92,r:46,label:'the moon changed shape'},
  {x:484,y:256,r:46,label:'a house window went dark'},
  {x:320,y:330,r:52,label:'the snowman’s scarf changed colour'},
  {x:128,y:352,r:48,label:'the penguin’s hat changed'},
  {x:588,y:206,r:46,label:'the pine tree lost its star'},
  {x:520,y:404,r:48,label:'the gift ribbon changed colour'},
  {x:200,y:232,r:44,label:'the street lamp is off'},
 ],
 draw(c,d,t){const p=P(c);
  /* dusk pastel sky */
  p.rect(0,0,W,H,p.grad(0,0,0,H,[[0,'#8d9fd6'],[.45,'#cdb4db'],[.72,'#ffd6dd'],[1,'#fff1f3']]));
  const sr=rng(41);for(let i=0;i<46;i++)p.circ(sr()*W,sr()*190,1.4+sr()*1.6,'rgba(255,255,255,.85)',0);
  /* moon (diff: crescent vs full with face) */
  p.glow(96,92,76,'rgba(255,240,200,.55)');
  if(d.has(0)){
    p.spline([[118,58],[84,62],[62,92],[84,122],[118,126],[94,104],[90,92],[94,80]],'#fff3c4',3.6);
    p.star(140,124,11,'#ffe29a');p.star(126,60,8,'#ffe29a');
  }else{
    p.blob(96,92,40,40,'#fff3c4','rgba(230,190,110,.4)');
    p.face(96,96,30,{eye:'sleepy'});
    p.circ(76,74,7,'rgba(240,210,150,.8)',0);p.circ(118,112,5,'rgba(240,210,150,.8)',0);
  }
  p.cloud(250,84,.8,'rgba(255,241,243,.92)','rgba(170,160,210,.4)');
  p.cloud(520,64,.66,'rgba(255,241,243,.9)','rgba(170,160,210,.4)');
  /* far snowy hills + tiny houses silhouette layer */
  p.spline([[-20,300],[90,238],[220,272],[350,232],[500,268],[660,240],[660,480],[-20,480]],'#e6def5',0);
  /* main houses */
  const house=(x,y,w,h,wall,roof,winLit)=>{
    p.shadow(x+w/2,y+h+8,w*.58,11,.14);
    p.rrect(x,y,w,h,12,wall,3.6);
    p.spline([[x-14,y+8],[x+w/2,y-52],[x+w+14,y+8],[x+w-6,y+16],[x+6,y+16]],roof,3.6);
    p.spline([[x-14,y+8],[x+w/2,y-52],[x+w+14,y+8],[x+w-16,y+2],[x+w/2,y-38],[x+16,y+2]],'#ffffff',0);
    p.rrect(x+w-34,y-58,20,34,6,'#c98a7a',3.2);
    p.rrect(x+w-38,y-66,28,12,6,'#ffffff',3);
    /* smoke puffs */
    for(let i=0;i<3;i++){const k=((t*.00035)+i/3+x*.001)%1;
      p.circ(x+w-24+k*14,y-70-k*34,8+k*8,`rgba(255,255,255,${.8*(1-k*.7)})`,0);}
    /* door + wreath */
    p.rrect(x+w/2-19,y+h-62,38,62,16,'#a9744f',3.4);
    p.circ(x+w/2+11,y+h-30,3.6,'#ffd166',2.2);
    p.ring(x+w/2,y+h-46,11,'#6db87f',6);p.bow(x+w/2,y+h-35,8,'#ff8fa3');
    /* windows */
    [[x+16,y+26],[x+w-48,y+26]].forEach(([wx,wy],i)=>{
      const lit=winLit(i);
      if(lit)p.glow(wx+16,wy+17,40,'rgba(255,220,150,.7)');
      p.rrect(wx,wy,32,34,9,lit?'#ffe9a8':'#7d86b8',3.2);
      p.line(wx+16,wy+2,wx+16,wy+32,'#fff8ea',4);p.line(wx+2,wy+17,wx+30,wy+17,'#fff8ea',4);
      p.rrect(wx-3,wy+34,38,8,4,'#ffffff',2.6);});
  };
  /* snow ground first: houses, trees and characters stand on it */
  p.spline([[-20,356],[140,330],[330,352],[520,332],[660,354],[660,500],[-20,500]],'#ffffff',0);
  p.speckle(53,0,350,W,130,90,'rgba(180,190,230,.35)',1,2.4);
  house(268,196,150,142,'#ffd6dd','#b388c7',()=>true);
  house(452,214,138,124,'#cde7f0','#7fb3c8',i=>!(d.has(1)&&i===0));
  /* snow drifts piled against house bases + path from the door */
  p.spline([[286,480],[322,404],[344,344],[372,344],[392,404],[420,480]],'#f3e9f7',0);
  p.ell(300,342,52,13,'#ffffff',0);p.ell(398,342,48,12,'#ffffff',0);
  p.ell(478,342,46,12,'#ffffff',0);p.ell(572,342,44,12,'#ffffff',0);
  /* pine trees with snow + ornaments */
  const pine=(x,y,s,starOn)=>{
    p.shadow(x,y+8,44*s,10*s,.15);
    p.rrect(x-8*s,y-30*s,16*s,38*s,5,'#a9744f',3);
    p.ell(x,y+6,38*s,10*s,'#ffffff',0);
    [[0,-118,40],[-6,-84,52],[4,-46,64]].forEach(([dx,dy,w],i)=>{
      p.spline([[x+dx*s-w*s,y+dy*s+34*s],[x+dx*s,y+dy*s-26*s],[x+dx*s+w*s,y+dy*s+34*s],
        [x+dx*s+w*.45*s,y+dy*s+22*s],[x+dx*s,y+dy*s+32*s],[x+dx*s-w*.45*s,y+dy*s+22*s]],
        i%2?'#7fc48f':'#8fce9b',3.4);
      p.ell(x+dx*s-w*.4*s,y+dy*s+16*s,w*.42*s,7*s,'rgba(255,255,255,.9)',0);
      p.ell(x+dx*s+w*.38*s,y+dy*s+18*s,w*.4*s,7*s,'rgba(255,255,255,.9)',0);});
    [[-18,-66,'#ff8fa3'],[14,-84,'#ffd166'],[-6,-38,'#a8dadc'],[22,-48,'#ffb7c5'],[-26,-30,'#ffe29a']]
      .forEach(([dx,dy,col])=>p.circ(x+dx*s,y+dy*s,6*s,col,2.4));
    if(starOn){p.line(x,y-138*s,x,y-150*s,'#a9744f',3.4);p.star(x,y-156*s,15*s,'#ffd166');}
  };
  pine(588,346,.9,!d.has(4));
  pine(56,344,.8,true);
  /* street lamp (diff: on/off) */
  p.shadow(216,356,32,8,.15);
  p.line(216,352,216,238,INK,6);p.ell(216,354,20,8,'#8a6a8f',3.2);
  p.curve(216,246,216,220,194,214,INK,5);
  if(!d.has(6))p.glow(192,238,58,'rgba(255,224,150,.85)');
  p.spline([[172,232],[182,206],[202,206],[212,232],[200,240],[184,240]],'#8a6a8f',3.4);
  p.rrect(186,228,12,10,4,'#8a6a8f',2.6);
  p.circ(192,242,13,d.has(6)?'#cfd4ea':'#fff3c4',3.2);
  /* snowman (diff: scarf colour) */
  p.shadow(320,452,72,13,.16);
  p.blob(320,414,58,42,'#ffffff','rgba(180,190,230,.45)');
  p.blob(320,348,44,38,'#ffffff','rgba(180,190,230,.4)');
  p.blob(320,290,34,32,'#ffffff','rgba(180,190,230,.35)');
  p.circ(320,352,4.6,INK2,0);p.circ(320,372,4.6,INK2,0);
  p.curve(296,342,262,332,240,308,'#a9744f',6);
  p.curve(344,342,378,332,400,308,'#a9744f',6);
  p.line(240,308,228,296,'#a9744f',4);p.line(240,308,252,294,'#a9744f',4);
  p.line(400,308,412,296,'#a9744f',4);p.line(400,308,388,294,'#a9744f',4);
  p.face(320,288,26,{mouth:'o',blush:true});
  p.poly([[324,292],[356,298],[324,305]],'#ff9e5e',2.8);
  /* hat */
  p.ell(320,262,40,10,'#7fb3c8',3.2);
  p.rrect(294,218,52,44,12,'#8fc7dd',3.4);
  p.rrect(294,248,52,14,6,'#ff8fa3',3);
  p.circ(320,214,11,'#ffffff',3);
  /* scarf */
  const scarf=d.has(2)?'#8fce9b':'#ff8fa3';
  p.rrect(284,316,72,20,10,scarf,3.4);
  p.rrect(338,330,22,52,9,scarf,3.4);
  p.line(342,382,342,392,INK,2.6);p.line(350,382,350,392,INK,2.6);p.line(358,382,358,392,INK,2.6);
  p.heart(320,326,8,'rgba(255,255,255,.92)');
  /* penguin (diff: hat) */
  p.shadow(128,452,52,11,.16);
  p.blob(128,402,42,50,'#5d6b9e','rgba(40,45,90,.4)');
  p.ell(128,414,28,36,'#fff6ec',0);
  p.ell(92,400,14,27,'#4d5a8a',3.2);p.ell(164,400,14,27,'#4d5a8a',3.2);
  p.ell(128,380,27,25,'#fff6ec',0);
  p.circ(114,372,7,'#fff6ec',0);p.circ(142,372,7,'#fff6ec',0);
  [-13,13].forEach(d=>{p.ell(128+d,378,5.4,7.4,'#33241e',0);
    p.circ(128+d-1.8,375,2,'#fff',0);p.circ(128+d+2,381,1.3,'#fff',0);});
  p.poly([[119,386],[137,386],[128,397]],'#ffb703',2.8);
  p.ell(104,390,9,5.6,'rgba(255,150,170,.6)',0);
  p.ell(152,390,9,5.6,'rgba(255,150,170,.6)',0);
  p.ell(108,454,16,7,'#ffb703',3);p.ell(148,454,16,7,'#ffb703',3);
  if(d.has(3)){ /* earmuffs */
    p.arc(128,366,34,Math.PI*1.05,Math.PI*1.95,'#ff8fa3',7);
    p.circ(94,372,13,'#ffb7c5',3.2);p.circ(162,372,13,'#ffb7c5',3.2);
    p.heart(94,372,6,'#fff');p.heart(162,372,6,'#fff');
  }else{ /* bobble hat */
    p.spline([[92,364],[98,330],[128,320],[158,330],[164,364],[140,372],[116,372]],'#ff8fa3',3.4);
    p.rrect(90,358,76,15,7,'#fff1f3',3.2);p.circ(128,318,12,'#ffffff',3.2);
  }
  p.rrect(98,398,60,16,8,'#ffd166',3.2);p.rrect(140,410,18,26,8,'#ffd166',3.2);
  p.line(145,436,145,443,INK,2.4);p.line(153,436,153,443,INK,2.4);
  /* sled + gift (diff: ribbon colour) */
  p.shadow(520,452,76,12,.16);
  p.curve(448,448,524,460,588,448,'#c96f5e',7);
  p.arc(594,440,9,Math.PI*.5,Math.PI*1.78,'#c96f5e',7);
  p.line(478,452,478,428,INK,5);p.line(556,452,556,428,INK,5);
  p.rrect(462,416,132,16,8,'#e8a07d',3.4);
  const rib=d.has(5)?'#a8dadc':'#ff5d73';
  p.rrect(486,356,68,62,10,'#cdb4db',3.6);
  p.rect(512,356,16,62,rib);p.line(512,356,512,418,INK,2.6);p.line(528,356,528,418,INK,2.6);
  p.rrect(480,344,80,18,8,'#b388c7',3.4);
  p.bow(520,338,18,rib);
  p.star(500,392,9,'rgba(255,255,255,.9)');p.star(542,402,7,'rgba(255,255,255,.9)');
  /* small gift + snowballs */
  p.shadow(448,448,30,7,.15);
  p.rrect(428,416,40,30,7,'#ffb7c5',3.2);p.rect(443,416,10,30,'#fff1f3');
  p.line(443,416,443,446,INK,2.4);p.line(453,416,453,446,INK,2.4);
  p.bow(448,412,11,'#ff8fa3');
  [[226,448,15],[254,456,11],[612,428,13]].forEach(([x,y,r])=>{p.shadow(x,y+r*.8,r*1.1,5,.13);p.blob(x,y,r,r*.82,'#f7faff','rgba(160,180,225,.55)');});
  /* falling snow, same phase both sides */
  const fr=rng(97);
  for(let i=0;i<80;i++){const bx=fr()*W,by=fr()*H,sp=.02+fr()*.03,r=1.6+fr()*2.6;
    const y=(by+t*sp)%H,x=bx+Math.sin(t*.001+i)*8;
    p.circ(x,y,r,'rgba(255,255,255,.92)',0);}
  p.paper(23);
 }},

{ name:'3 · Sunny Beach', diffs:[
  {x:104,y:92,r:48,label:'the sun is wearing sunglasses'},
  {x:486,y:250,r:48,label:'the boat sail changed colour'},
  {x:252,y:262,r:52,label:'the umbrella changed colour'},
  {x:150,y:364,r:46,label:'the crab’s bow changed colour'},
  {x:392,y:392,r:48,label:'the sandcastle lost its flag'},
  {x:540,y:416,r:46,label:'the bucket pattern changed'},
  {x:470,y:96,r:44,label:'the seagull is wearing a bow'},
 ],
 draw(c,d,t){const p=P(c);
  /* sky */
  p.rect(0,0,W,300,p.grad(0,0,0,300,[[0,'#a8e0f0'],[.7,'#d8f3f7'],[1,'#fff3d6']]));
  /* sun (diff: sunglasses) */
  p.glow(104,92,92,'rgba(255,226,150,.8)');
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2+.2;
    p.line(104+Math.cos(a)*52,92+Math.sin(a)*52,104+Math.cos(a)*66,92+Math.sin(a)*66,'#ffc65e',7);}
  p.blob(104,92,48,48,'#ffe29a','rgba(240,180,80,.4)');
  if(d.has(0)){
    p.rrect(66,78,34,24,10,'#5b3a2e',3);p.rrect(108,78,34,24,10,'#5b3a2e',3);
    p.line(100,86,108,86,INK2,4);
    p.line(74,84,88,96,'rgba(255,255,255,.75)',4);p.line(116,84,130,96,'rgba(255,255,255,.75)',4);
    p.arc(104,108,15,Math.PI*.2,Math.PI*.8,INK2,3.4);
    p.ell(70,112,11,7,'rgba(255,150,170,.6)',0);p.ell(138,112,11,7,'rgba(255,150,170,.6)',0);
  }else p.face(104,96,34,{eye:'happy'});
  p.cloud(300,78,.9);p.cloud(540,140,.7);
  /* seagull (diff: scarf) */
  const gy=104+Math.sin(t*.002)*5;
  p.spline([[424,gy+2],[392,gy-16],[368,gy-18],[396,gy+6],[420,gy+14]],'#eef4f8',3.2);
  p.ell(448,gy,36,23,'#ffffff',3.4);
  p.spline([[428,gy-12],[452,gy-30],[478,gy-26],[466,gy-2],[440,gy+6]],'#e8f1f6',3.2);
  p.arc(448,gy-4,17,Math.PI*.15,Math.PI*.75,'rgba(160,190,210,.8)',3.4);
  p.circ(480,gy-14,17,'#ffffff',3.4);
  p.poly([[494,gy-16],[516,gy-10],[494,gy-4]],'#ffb703',2.8);
  p.ell(482,gy-17,4,5.4,'#47291d',0);p.circ(480.6,gy-19,1.6,'#fff',0);
  p.ell(470,gy-4,8,5,'rgba(255,150,170,.55)',0);
  if(d.has(6))p.bow(474,gy-30,16,'#ff8fa3');
  /* sea with layered waves */
  p.rect(0,238,W,118,p.grad(0,238,0,356,[[0,'#7fd1dd'],[1,'#4fb3c9']]));
  for(let row=0;row<4;row++){const y=258+row*26;
    for(let x=-20;x<W+30;x+=86){const off=Math.sin(t*.0016+row*1.4+x*.01)*7;
      p.arc(x+off,y,26,Math.PI*1.08,Math.PI*1.92,'rgba(255,255,255,.75)',4.4);}}
  p.speckle(61,0,244,W,100,50,'rgba(255,255,255,.5)',1,2.2);
  /* sailboat (diff: sail colour) */
  const bob=Math.sin(t*.0018)*4;const bx=-38,by=18+bob;
  p.shadow(500+bx,326+by,64,9,.16);
  p.line(500+bx,196+by,500+bx,300+by,INK,5);
  const sail=d.has(1)?'#cdb4db':'#ffb7c5';
  p.spline([[506+bx,202+by],[506+bx,292+by],[556+bx,292+by],[528+bx,238+by]],sail,3.6);
  p.spline([[494+bx,214+by],[494+bx,292+by],[456+bx,292+by],[476+bx,246+by]],'#fff6e0',3.6);
  p.heart(524+bx,254+by,11,'rgba(255,255,255,.95)');
  p.poly([[500+bx,196+by],[500+bx,178+by],[524+bx,187+by]],'#ffd166',2.8);
  p.spline([[442+bx,296+by],[558+bx,296+by],[540+bx,326+by],[462+bx,326+by]],'#e58a72',3.6);
  p.rrect(458+bx,294+by,84,11,5,'#fff1f3',3);
  p.arc(482+bx,330+by,17,Math.PI*1.08,Math.PI*1.92,'rgba(255,255,255,.9)',4.2);
  p.arc(524+bx,332+by,17,Math.PI*1.08,Math.PI*1.92,'rgba(255,255,255,.9)',4.2);
  /* sand */
  p.spline([[-20,356],[160,332],[380,350],[660,336],[660,500],[-20,500]],'#ffe3ae',0);
  p.spline([[-20,356],[160,332],[380,350],[660,336],[660,368],[380,382],[160,364],[-20,388]],'#fff3d6',0);
  p.speckle(71,0,360,W,120,110,'rgba(210,160,90,.35)',1,2.4);
  /* palm tree leaning in */
  p.shadow(606,456,58,11,.16);
  p.curve(612,454,596,340,548,252,INK,21);
  p.curve(612,454,596,340,548,252,'#b07a52',15);
  p.ell(610,454,26,9,'#c98a5b',3.2);
  [[-96,-6,2.75],[-72,-44,2.35],[-26,-66,1.95],[30,-62,1.25],[74,-36,.75],[92,2,.3]].forEach(([dx,dy,a])=>{
    p.curve(548,250,548+dx*.62,250+dy-20,548+dx,250+dy+30,'#5da873',6);
    p.leaf(548+dx*.55,250+dy*.55-12,34,a,'#7fc48f');});
  p.circ(536,262,13,'#a9744f',3.2);p.circ(560,266,12,'#b07a52',3.2);
  /* beach umbrella (diff: colour) + towel */
  p.shadow(252,420,112,15,.16);
  p.spline([[150,452],[252,428],[356,452],[330,472],[176,472]],'#a8dadc',3.2);
  for(let i=0;i<4;i++)p.line(196+i*38,444,186+i*38,466,'rgba(255,255,255,.8)',7);
  p.line(252,452,252,262,INK,6);p.ell(252,454,17,6,'#e8c184',2.8);
  const umb=d.has(2)?'#8fce9b':'#ff9eb5';
  p.spline([[140,272],[168,206],[252,182],[336,206],[364,272],[326,254],[290,272],[252,254],[214,272],[178,254]],umb,3.8);
  p.spline([[214,272],[226,214],[252,196],[252,254]],'rgba(255,255,255,.75)',0);
  p.spline([[290,272],[278,214],[252,196],[252,254]],'rgba(255,255,255,.75)',0);
  p.circ(252,182,9,'#ffd166',3);
  /* picnic bits on towel */
  p.shadow(296,458,30,7,.14);
  p.rrect(274,426,44,30,8,'#e8a07d',3.2);p.arc(296,426,17,Math.PI,0,INK,4);
  p.line(274,440,318,440,INK,2.6);p.heart(296,447,7,'rgba(255,255,255,.9)');
  p.shadow(340,458,16,5,.14);
  p.circ(340,444,13,'#ff8fa3',3);p.curve(340,432,342,426,348,423,'#6db87f',3);p.leaf(347,424,8,-.6);
  /* crab (diff: bow colour) */
  p.shadow(150,452,64,12,.16);
  [[-46,428,-86,452],[-50,442,-92,460],[46,428,86,452],[50,442,92,460]].forEach(([dx,y,fx,fy])=>{
    p.curve(150+dx,y,150+dx*1.5,y+8,150+fx,fy,INK,10);
    p.curve(150+dx,y,150+dx*1.5,y+8,150+fx,fy,'#f28b82',6.5);});
  p.blob(150,408,54,40,'#ffa08a','rgba(220,110,90,.4)');
  p.ell(150,424,34,22,'#ffd6c2',0);
  p.line(132,374,126,352,INK,4);p.line(168,374,174,352,INK,4);
  p.circ(126,346,11,'#ffffff',3.2);p.circ(174,346,11,'#ffffff',3.2);
  p.ell(126,348,5.4,6.8,'#47291d',0);p.ell(174,348,5.4,6.8,'#47291d',0);
  p.circ(124.2,345,2.1,'#fff',0);p.circ(172.2,345,2.1,'#fff',0);
  p.circ(128,351,1.3,'#fff',0);p.circ(176,351,1.3,'#fff',0);
  p.arc(150,408,14,Math.PI*.18,Math.PI*.82,INK2,3.4);
  p.ell(116,410,12,7,'rgba(255,120,150,.6)',0);p.ell(184,410,12,7,'rgba(255,120,150,.6)',0);
  /* big claws on arms rooted in the body */
  p.curve(112,396,92,388,86,376,INK,17);p.curve(112,396,92,388,86,376,'#f28b82',11);
  p.curve(188,396,208,388,214,376,INK,17);p.curve(188,396,208,388,214,376,'#f28b82',11);
  p.blob(82,366,27,23,'#f28b82','rgba(220,110,90,.4)');
  p.poly([[64,352],[48,332],[78,340]],'#f28b82',3.2);
  p.arc(70,354,13,Math.PI*.9,Math.PI*1.7,INK,3.4);
  p.blob(218,366,27,23,'#f28b82','rgba(220,110,90,.4)');
  p.poly([[236,352],[252,332],[222,340]],'#f28b82',3.2);
  p.arc(230,354,13,Math.PI*1.3,Math.PI*2.1,INK,3.4);
  p.bow(150,360,22,d.has(3)?'#a8dadc':'#ffd166');
  /* sandcastle (diff: flag) */
  p.shadow(392,456,76,12,.16);
  p.rrect(340,392,104,60,12,'#f2c184',3.6);
  p.rrect(326,362,40,90,10,'#f7cd96',3.6);p.rrect(418,362,40,90,10,'#f7cd96',3.6);
  [326,418].forEach(x=>{for(let i=0;i<3;i++)p.rrect(x+2+i*13,348,10,16,3,'#f7cd96',2.8);});
  for(let i=0;i<4;i++)p.rrect(348+i*24,378,13,16,3,'#f2c184',2.8);
  p.spline([[376,452],[376,414],[392,402],[408,414],[408,452]],'#c98a5b',3.4);
  p.rrect(340,404,18,24,8,'#c98a5b',3);p.rrect(426,404,18,24,8,'#c98a5b',3);
  p.speckle(83,330,356,124,92,36,'rgba(190,140,80,.4)',1,2.2);
  if(!d.has(4)){p.line(392,378,392,338,INK,4);
    p.poly([[392,338],[424,347],[392,358]],'#ff8fa3',3);}
  else p.flower(392,372,10,'#ffb7c5');
  p.star(392,392,9,'#fff3d6');
  /* bucket + spade (diff: pattern) */
  p.shadow(540,458,48,10,.16);
  p.arc(540,400,31,Math.PI*1.02,Math.PI*1.98,INK,4.4);
  p.circ(510,398,5,'#5b9db5',2.6);p.circ(570,398,5,'#5b9db5',2.6);
  p.poly([[508,398],[572,398],[562,456],[518,456]],'#7fd1dd',3.6);
  p.rrect(502,386,76,18,9,'#a8e0f0',3.4);
  p.ell(540,390,30,7,'#ffe3ae',0);
  if(d.has(5)){p.heart(540,428,15,'#ff8fa3');}
  else p.star(540,428,16,'#ffd166');
  p.line(556,398,566,370,'#ff9e5e',7);
  p.spline([[560,372],[574,354],[588,364],[578,384],[562,382]],'#ffd166',3.2);
  /* shells + starfish scattered, overlapping sand edge */
  p.shadow(66,460,22,6,.14);p.star(66,446,17,'#ffb7a5');p.circ(66,446,3,'#e58a72',0);
  [[452,458],[38,406]].forEach(([x,y])=>{
    p.shadow(x,y+10,20,5,.13);
    p.spline([[x-16,y+8],[x-14,y-10],[x,y-16],[x+14,y-10],[x+16,y+8]],'#ffd6dd',3);
    p.line(x,y-14,x,y+7,'rgba(200,120,150,.6)',2.4);
    p.line(x-9,y-9,x-7,y+7,'rgba(200,120,150,.6)',2.4);
    p.line(x+9,y-9,x+7,y+7,'rgba(200,120,150,.6)',2.4);});
  p.paper(31);
 }},

{ name:'4 · Spring Park', diffs:[
  {x:496,y:112,r:48,label:'the kite changed colour'},
  {x:118,y:196,r:48,label:'the tree grew extra apples'},
  {x:360,y:348,r:44,label:'the bunny’s flower changed colour'},
  {x:540,y:338,r:46,label:'the duck is wearing a hat'},
  {x:196,y:428,r:46,label:'the picnic cake lost its strawberry'},
  {x:452,y:222,r:44,label:'the birdhouse bird changed colour'},
  {x:88,y:330,r:46,label:'the balloon changed colour'},
 ],
 draw(c,d,t){const p=P(c);
  /* sky */
  p.rect(0,0,W,320,p.grad(0,0,0,320,[[0,'#b8e6f5'],[.75,'#e2f6ec'],[1,'#fff6e0']]));
  p.glow(576,70,72,'rgba(255,226,150,.75)');
  p.blob(576,70,36,36,'#ffe29a','rgba(240,180,80,.4)');
  p.face(576,74,25,{eye:'happy'});
  p.cloud(150,72,.85);p.cloud(392,54,.62);
  /* distant tree line */
  [[30,308,.62],[560,304,.72],[626,310,.58]].forEach(([x,y,s])=>
    roundTree(p,x,y,s,'#b5e3ba'));
  /* grass */
  p.spline([[-20,306],[170,284],[420,300],[660,288],[660,500],[-20,500]],'#b8e6b0',0);
  p.spline([[-20,386],[200,362],[460,380],[660,366],[660,500],[-20,500]],'#9fdc9a',0);
  p.speckle(101,0,320,W,160,120,'rgba(90,160,95,.35)',1,2.4);
  /* winding path */
  p.spline([[238,480],[292,420],[300,372],[286,330],[322,330],[330,376],[348,424],[398,480]],'#ffe9c4',0);
  [[306,448],[322,408],[312,366]].forEach(([x,y])=>p.ell(x,y,17,7,'#f2d5a0',0));
  /* big apple tree (diff: extra apples) */
  const apples=[[-38,-118],[22,-132],[-58,-76],[48,-84],[2,-66]];
  roundTree(p,118,318,1.18,'#8fce9b','rgba(90,150,95,.4)',apples);
  if(d.has(1))[[-16,-96],[62,-112],[-70,-104]].forEach(([dx,dy])=>{
    p.circ(118+dx*1.18,318+dy*1.18,8.4,'#ff8fa3',2.8);
    p.leaf(118+dx*1.18+4,318+dy*1.18-9,7,-.5);});
  /* swing hanging from a branch of the apple tree */
  p.curve(150,252,206,224,252,230,INK,15);
  p.curve(150,252,206,224,252,230,'#b07a52',10);
  p.leaf(238,222,16,-.7);p.leaf(214,216,14,-1.4);p.circ(228,232,7,'#ff8fa3',2.6);
  p.line(190,236,190,320,INK,3.4);p.line(242,233,242,320,INK,3.4);
  p.circ(190,236,4.6,'#8a5a44',2.4);p.circ(242,233,4.6,'#8a5a44',2.4);
  p.shadow(216,356,42,8,.13);
  p.rrect(176,318,80,12,6,'#e8a07d',3.2);
  /* same cute cat, mini size, paws gripping the swing ropes */
  p.curve(232,322,250,320,252,304,INK,11);
  p.curve(232,322,250,320,252,304,'#f9b878',7);
  p.circ(252,302,5.6,'#fff1e0',2.6);
  p.blob(216,310,20,16,'#fff6ec','rgba(220,190,160,.4)');
  p.ell(216,314,11,10,'#ffffff',0);
  p.ell(203,326,9,5.4,'#fff1e0',2.6);p.ell(229,326,9,5.4,'#fff1e0',2.6);
  catHead(p,216,286,27,23,'#fff6ec','rgba(220,190,160,.35)',
    {stripe:'rgba(232,160,90,.9)'});
  p.circ(190,312,6.4,'#fff1e0',2.8);p.circ(242,312,6.4,'#fff1e0',2.8);
  p.ell(190,312,2.6,2,'#ffb7c5',0);p.ell(242,312,2.6,2,'#ffb7c5',0);
  /* kite (diff: colour) */
  const kx=496+Math.sin(t*.0016)*9,ky=112+Math.cos(t*.0021)*7;
  p.curve(366,402,452,300,kx,ky+40,'rgba(122,75,58,.65)',2.4);
  const kite=d.has(0)?'#a8dadc':'#ff9eb5';
  p.poly([[kx,ky-42],[kx+34,ky],[kx,ky+46],[kx-34,ky]],kite,3.6);
  p.poly([[kx,ky-42],[kx+34,ky],[kx,ky]],'rgba(255,255,255,.55)',0);
  p.poly([[kx,ky+46],[kx-34,ky],[kx,ky]],'rgba(255,255,255,.35)',0);
  p.line(kx,ky-42,kx,ky+46,INK,2.6);p.line(kx-34,ky,kx+34,ky,INK,2.6);
  p.face(kx,ky+2,17,{eye:'happy'});
  p.curve(kx,ky+46,kx+34,ky+92,kx+44,ky+148,'rgba(122,75,58,.6)',2.4);
  for(let i=0;i<4;i++){const u=i/3,bx=kx+8+u*34+Math.sin(t*.004+i)*4,by=ky+58+u*82;
    p.poly([[bx-11,by],[bx+11,by+4],[bx,by+15]],['#ffd166','#8fce9b','#cdb4db','#ffb7c5'][i],2.6);
    p.circ(bx,by+4,3.4,'#fff6e0',2.2);}
  /* birdhouse on post (diff: bird colour) */
  p.shadow(452,364,38,9,.15);
  p.rrect(446,262,12,100,5,'#b07a52',3.2);
  p.line(452,330,428,362,INK,5);p.line(452,330,476,362,INK,5);
  p.ell(452,364,24,7,'#c98a5b',2.8);
  p.rrect(420,196,64,70,12,'#ffd6a5',3.6);
  p.spline([[412,202],[452,166],[492,202],[476,208],[428,208]],'#e58a72',3.6);
  p.circ(452,226,17,'#8a5a44',3.4);
  const birdCol=d.has(5)?'#cdb4db':'#7fd1dd';
  p.blob(452,230,13,12,birdCol,'rgba(90,90,160,.3)');
  p.poly([[463,228],[476,232],[463,237]],'#ffb703',2.4);
  p.circ(456,226,2.8,INK2,0);p.ell(448,234,5,3.4,'rgba(255,150,170,.65)',0);
  p.rrect(436,252,32,9,4,'#b07a52',2.8);
  p.heart(452,196,7,'#ff8fa3');
  /* pond with duck (diff: hat) */
  p.shadow(512,428,108,15,.14);
  p.blob(512,408,112,44,'#a8e0f0','rgba(90,170,200,.4)');
  p.ell(512,400,86,30,'rgba(255,255,255,.35)',0);
  for(let i=0;i<3;i++)p.arc(452+i*52+Math.sin(t*.002+i)*5,424,20,Math.PI*1.1,Math.PI*1.9,'rgba(255,255,255,.85)',3.6);
  [[424,388],[612,416]].forEach(([x,y])=>{
    p.ell(x,y,22,10,'#8fce9b',3);
    p.curve(x+4,y-2,x+4,y-8,x+4,y-12,'#5da873',3);p.flower(x+4,y-16,9,'#ffb7c5');});
  const dy2=Math.sin(t*.0024)*3;
  p.shadow(512,404+dy2,44,8,.14);
  p.blob(512,376+dy2,42,30,'#fff3b0','rgba(230,190,90,.4)');
  p.spline([[476,368+dy2],[458,352+dy2],[466,376+dy2],[480,384+dy2]],'#ffe29a',3.2);
  p.blob(544,352+dy2,24,22,'#fff3b0','rgba(230,190,90,.35)');
  p.ell(568,358+dy2,13,8,'#ffb703',3);
  p.ell(550,348+dy2,4.6,6.2,'#47291d',0);p.circ(548.4,345.6+dy2,1.9,'#fff',0);
  p.circ(552,351+dy2,1.2,'#fff',0);
  p.ell(536,360+dy2,8,5,'rgba(255,150,170,.6)',0);
  p.arc(506,378+dy2,20,Math.PI*.15,Math.PI*.8,'#e8c96a',4);
  if(d.has(3)){p.ell(544,332+dy2,26,8,'#ff8fa3',3.2);
    p.rrect(528,306+dy2,32,28,9,'#ffb7c5',3.4);p.flower(562,314+dy2,8,'#fff1f3');}
  else p.bow(536,330+dy2,13,'#ff8fa3');
  /* reeds */
  [[404,420],[420,428],[612,420]].forEach(([x,y])=>{
    p.curve(x,y,x-6,y-34,x-12,y-52,'#6db87f',5);
    p.curve(x+8,y,x+12,y-30,x+18,y-46,'#8fce9b',5);
    p.rrect(x-16.5,y-70,9,20,4,'#b07a52',2.6);});
  /* picnic blanket + cake (diff: strawberry) */
  p.shadow(196,456,104,14,.16);
  p.spline([[104,458],[196,430],[290,458],[262,472],[130,472]],'#ffb7c5',3.4);
  for(let i=0;i<4;i++)p.line(140+i*36,447,128+i*36,466,'rgba(255,255,255,.85)',8);
  p.shadow(196,456,44,8,.13);p.ell(196,450,42,10,'#fff6e0',3.2);
  p.rrect(166,420,60,32,10,'#fff1f3',3.4);
  p.spline([[166,424],[178,410],[190,422],[202,408],[214,422],[226,412],[226,424]],'#ffb7c5',3);
  if(!d.has(4)){p.heart(196,408,11,'#ff5d73');p.leaf(202,396,7,-.4);}
  else p.flower(196,410,9,'#ffd6dd');
  p.shadow(267,460,24,6,.13);
  p.rrect(252,432,30,24,7,'#a8dadc',3);p.arc(280,443,9,-1.25,1.25,INK,3.6);
  p.ell(267,432,15,4.4,'#c98a5b',2.4);
  p.shadow(140,460,16,5,.13);
  p.circ(140,446,12,'#ff8fa3',3);p.curve(140,435,142,430,147,427,'#6db87f',2.8);p.leaf(146,428,7,-.5);
  p.shadow(162,464,14,5,.13);p.circ(162,452,10,'#ffd166',3);
  /* bunny (diff: flower colour) */
  p.shadow(330,458,58,12,.16);
  p.blob(330,414,44,42,'#fff6ec','rgba(220,190,170,.45)');
  p.ell(330,428,26,26,'#ffffff',0);
  p.ell(312,330,13,42,'#fff6ec',3.4);p.ell(312,334,7,32,'#ffc9d4',0);
  p.ell(350,332,13,40,'#fff6ec',3.4);p.ell(350,336,7,30,'#ffc9d4',0);
  p.blob(330,372,38,34,'#fffaf2','rgba(220,190,170,.35)');
  [-15,15].forEach(d=>{p.ell(330+d,374,6.4,9,'#47291d',0);
    p.circ(330+d-2.2,370,2.5,'#fff',0);p.circ(330+d+2.4,378,1.5,'#fff',0);});
  p.ell(330,386,5.6,4.2,'#ff8fa3',2.2);
  p.arc(330,388,8,Math.PI*.2,Math.PI*.8,INK2,2.8);
  p.rrect(325,394,10,9,3,'#ffffff',2.4);p.line(330,394,330,403,INK,2);
  p.ell(306,388,11,6.6,'rgba(255,150,170,.55)',0);
  p.ell(354,388,11,6.6,'rgba(255,150,170,.55)',0);
  p.flower(362,344,14,d.has(2)?'#cdb4db':'#ffb7c5');
  p.ell(302,452,18,10,'#fff6ec',3.2);p.ell(358,452,18,10,'#fff6ec',3.2);
  p.ell(298,414,13,23,'#fff6ec',3.2);p.ell(362,414,13,23,'#fff6ec',3.2);
  p.circ(330,404,7,'#ffb7c5',2.6);
  /* balloon tied to bench (diff: colour) */
  p.shadow(88,460,70,11,.16);
  p.rrect(34,404,108,14,7,'#e8a07d',3.4);
  p.rrect(34,376,108,13,6,'#f2b98f',3.2);
  p.line(48,418,48,452,INK,6);p.line(128,418,128,452,INK,6);
  p.line(48,389,48,404,INK,5);p.line(128,389,128,404,INK,5);
  p.curve(128,404,118,374,94,356,'rgba(122,75,58,.7)',2.4);p.circ(128,404,5,'#ff8fa3',2.4);
  const bal=d.has(6)?'#8fce9b':'#ff8fa3';
  p.blob(88,316,38,44,bal,'rgba(160,80,110,.3)');
  p.poly([[80,358],[96,358],[88,372]],bal,3);
  p.face(88,320,24,{eye:'happy'});
  /* flowers + butterflies */
  const fr=rng(113);
  for(let i=0;i<40;i++){const x=20+fr()*600,y=372+fr()*92;
    if(Math.abs(x-330)<78&&y>392)continue;                 /* bunny */
    if(x>392&&y>356)continue;                              /* pond */
    if(x>92&&x<302&&y>358)continue;                        /* blanket */
    if(x<156&&y>368)continue;                              /* bench */
    if(Math.abs(x-312)<34)continue;                        /* path */
    p.stemFlower(x,y,6+fr()*3.6,['#ffb7c5','#ffd6a5','#cdb4db','#ffffff'][i%4],y+15,fr()*6-3);}
  for(let i=0;i<3;i++){const bx=240+i*150+Math.sin(t*.0013+i*2.2)*26,
      by=210+Math.cos(t*.0017+i*1.6)*20,fl=Math.abs(Math.sin(t*.012+i*2))*.7+.3;
    p.ell(bx-9*fl,by,10*fl,7,['#ffb7c5','#cdb4db','#ffd6a5'][i],2.4);
    p.ell(bx+9*fl,by,10*fl,7,['#ffb7c5','#cdb4db','#ffd6a5'][i],2.4);
    p.ell(bx,by+2,3.4,8,INK2,0);}
  bush(p,624,318,.65);bush(p,40,356,.8);
  p.paper(43);
 }},

{ name:'5 · Quiet Library', diffs:[
  {x:150,y:128,r:48,label:'the arched window shows daytime'},
  {x:470,y:300,r:50,label:'the owl is wearing glasses'},
  {x:322,y:432,r:48,label:'the sleeping cat’s cushion changed pattern'},
  {x:566,y:150,r:46,label:'the poster changed from moon to sun'},
  {x:62,y:330,r:48,label:'the reading lamp is off'},
  {x:420,y:420,r:46,label:'the top book changed colour'},
  {x:252,y:196,r:44,label:'the globe changed colour'},
 ],
 draw(c,d,t){const p=P(c);
  /* warm wall + floor */
  p.rect(0,0,W,368,p.grad(0,0,0,368,[[0,'#f7e3c8'],[1,'#eed3ae']]));
  p.speckle(127,0,0,W,360,70,'rgba(190,140,90,.14)',1,2.2);
  /* polka dots on wall */
  const wr=rng(131);for(let i=0;i<34;i++)p.circ(wr()*W,wr()*330,3.4,'rgba(255,183,197,.4)',0);
  p.rect(0,368,W,112,p.grad(0,368,0,H,[[0,'#c98f5f'],[1,'#a06a3e']]));
  for(let x=-30;x<W+60;x+=82)p.line(x,368,x-44,H,'rgba(122,75,58,.35)',3);
  /* big oval rug */
  p.ell(320,450,252,30,'#cdb4db',3.2);p.ell(320,450,206,22,'#e2d4f0',0);
  p.paw(320,450,17,'rgba(255,255,255,.8)');
  /* arched window (diff: night vs day) */
  p.shadow(150,268,92,10,.15);
  p.spline([[76,258],[76,118],[104,52],[150,36],[196,52],[224,118],[224,258]],'#8a5a44',4);
  if(d.has(0)){
    p.spline([[88,250],[88,122],[112,64],[150,50],[188,64],[212,122],[212,250]],'#bfe6f5',0);
    p.circ(122,102,22,'#ffe29a',3);p.face(122,105,17,{eye:'happy'});
    p.cloud(178,128,.44);p.cloud(118,196,.38);
    p.poly([[88,250],[88,222],[132,204],[168,222],[168,250]],'#a8dcb0',3);
    p.poly([[160,250],[160,230],[192,216],[212,230],[212,250]],'#8fce9b',3);
  }else{
    p.spline([[88,250],[88,122],[112,64],[150,50],[188,64],[212,122],[212,250]],'#5d6b9e',0);
    const sr=rng(139);for(let i=0;i<30;i++)p.circ(96+sr()*108,60+sr()*180,1.6,'rgba(255,255,255,.92)',0);
    p.circ(168,104,26,'#fff3c4',3.2);p.circ(182,94,22,'#5d6b9e',0);
    p.star(116,150,10,'#ffe29a');p.star(196,186,8,'#ffe29a');
    p.poly([[88,250],[88,228],[136,210],[176,228],[176,250]],'#4d5a8a',3);
    p.poly([[164,250],[164,234],[196,222],[212,234],[212,250]],'#42507e',3);
  }
  p.line(150,44,150,256,'#fff8ea',7);p.line(80,158,220,158,'#fff8ea',7);
  p.rrect(68,254,164,14,7,'#a9744f',3.4);
  /* plant on sill */
  p.poly([[192,254],[197,234],[219,234],[224,254]],'#e58a72',3);
  p.ell(208,235,11,3.6,'#8a5a44',2.2);
  p.stemFlower(202,218,7.6,'#ffb7c5',236,-3);p.stemFlower(215,222,6.6,'#ffd6a5',236,3);
  /* globe on a little side table (diff: colour) */
  p.shadow(252,452,54,11,.16);
  p.poly([[240,272],[264,272],[272,444],[232,444]],'#b07a52',3.4);
  p.ell(252,448,46,10,'#8a5a44',3.2);
  p.blob(252,268,54,13,'#e8a07d','rgba(180,110,70,.35)');
  p.shadow(252,262,44,8,.15);
  p.line(252,234,252,254,INK,5);p.ell(252,258,34,8,'#a9744f',3.2);
  p.arc(252,196,43,Math.PI*.68,Math.PI*1.66,INK,4.4);
  p.line(252,153,252,160,INK,4.4);p.circ(252,150,4.6,'#a9744f',2.4);
  const sea=d.has(6)?'#cdb4db':'#7fd1dd';
  p.blob(252,196,40,40,sea,'rgba(80,90,160,.3)');
  p.spline([[226,178],[244,164],[258,176],[248,192],[230,192]],'#8fce9b',2.8);
  p.spline([[258,206],[278,200],[284,216],[268,228],[256,220]],'#a8dcb0',2.8);
  p.spline([[232,214],[246,210],[248,224],[234,228]],'#ffd6a5',2.8);
  p.face(252,198,20,{eye:'happy',blush:true});
  /* bookshelf right, three shelves of rounded books */
  p.shadow(520,456,118,12,.16);
  p.rrect(414,64,212,388,16,'#a9744f',4);
  p.rrect(426,76,188,364,10,'#8a5a44',0);
  const bookCols=['#ffb7c5','#a8dadc','#ffe29a','#a8dcb0','#cdb4db','#ffd6a5','#ff9eb5'];
  const shelf=(y,seed)=>{
    const r=rng(seed);let x=434;
    while(x<596){const w=17+r()*13,h=52+r()*26,col=bookCols[Math.floor(r()*bookCols.length)];
      p.rrect(x,y-h,w,h,6,col,2.8);
      p.line(x+3,y-h+11,x+w-3,y-h+11,'rgba(255,255,255,.75)',3);
      if(r()>.62)p.heart(x+w/2,y-h*.42,5.4,'rgba(255,255,255,.9)');
      x+=w+3.4;}
    p.rrect(426,y,188,11,5,'#c98f5f',3);};
  shelf(168,149);shelf(262,151);
  /* bottom shelf: plant + stacked books + clock, all standing on the board */
  p.rrect(426,428,188,11,5,'#c98f5f',3);
  p.stemFlower(534,394,8.6,'#ffb7c5',408,-4);p.stemFlower(548,398,7.6,'#ffd6a5',408,4);
  p.poly([[526,428],[531,406],[555,406],[560,428]],'#e58a72',3.2);
  p.ell(543,408,13,4.2,'#8a5a44',2.4);
  p.circ(586,404,24,'#fff6e0',3.6);p.ring(586,404,24,'#ff9eb5',5.4);
  p.line(586,404,586,390,INK2,4.4);p.line(586,404,598,410,'#ff5d73',3.6);
  p.circ(586,404,3.6,'#ff8fa3',2.2);
  /* poster on shelf side wall (diff: moon vs sun) — hung left of shelf top */
  p.line(540,76,552,104,'rgba(122,75,58,.7)',2.6);p.line(592,76,580,104,'rgba(122,75,58,.7)',2.6);
  p.circ(566,76,5,'#ff8fa3',2.6);
  p.rrect(528,108,84,104,12,'rgba(101,62,44,.20)',0);
  p.rrect(524,104,84,104,12,'#fff6e0',3.6);
  p.rrect(520,100,22,10,4,'rgba(255,214,165,.9)',2.2);p.rrect(590,100,22,10,4,'rgba(255,214,165,.9)',2.2);
  if(d.has(3)){
    p.rrect(532,112,68,70,9,'#bfe6f5',0);
    p.circ(566,146,21,'#ffe29a',3);p.face(566,149,16,{eye:'happy'});
    p.cloud(546,168,.34);p.cloud(588,170,.3);
    p.text('HELLO',566,196,15,'#c96f5e');
  }else{
    p.rrect(532,112,68,70,9,'#5d6b9e',0);
    const sr=rng(157);for(let i=0;i<16;i++)p.circ(538+sr()*56,118+sr()*58,1.5,'rgba(255,255,255,.92)',0);
    p.circ(566,146,20,'#fff3c4',3);p.circ(577,138,16,'#5d6b9e',0);
    p.star(546,168,8,'#ffe29a');
    p.text('DREAM',566,196,15,'#5d6b9e');
  }
  /* owl on a stack of books (diff: glasses) */
  p.shadow(470,432,58,10,.16);
  p.rrect(424,406,92,22,8,'#a8dcb0',3.4);
  p.rrect(428,386,84,21,8,'#a8dadc',3.4);
  p.rrect(432,366,76,21,8,'#ffe29a',3.4);
  p.rrect(436,348,68,19,8,'#ffb7c5',3.4);
  p.heart(470,417,8,'rgba(255,255,255,.92)');
  p.blob(470,302,42,46,'#c9a0dc','rgba(130,90,170,.4)');
  p.ell(470,318,27,30,'#f3e8fb',0);
  p.arc(452,318,13,Math.PI*.2,Math.PI*.95,'rgba(150,110,190,.65)',3.4);
  p.arc(488,318,13,Math.PI*.05,Math.PI*.8,'rgba(150,110,190,.65)',3.4);
  p.poly([[438,268],[444,244],[460,260]],'#c9a0dc',3.4);
  p.poly([[502,268],[496,244],[480,260]],'#c9a0dc',3.4);
  p.circ(454,292,15,'#ffffff',3);p.circ(486,292,15,'#ffffff',3);
  p.circ(454,294,6,INK2,0);p.circ(486,294,6,INK2,0);
  p.circ(456,291,2.2,'#fff',0);p.circ(488,291,2.2,'#fff',0);
  p.line(442,284,436,278,INK2,3);p.line(498,284,504,278,INK2,3);
  p.poly([[462,304],[478,304],[470,316]],'#ffb703',2.8);
  p.ell(438,308,9,6,'rgba(255,150,170,.6)',0);p.ell(502,308,9,6,'rgba(255,150,170,.6)',0);
  if(d.has(1)){
    p.ring(454,292,19,'#ff5d73',4.4);p.ring(486,292,19,'#ff5d73',4.4);
    p.line(473,290,467,290,'#ff5d73',4.4);
    p.line(435,288,428,282,'#ff5d73',4);p.line(505,288,512,282,'#ff5d73',4);
  }else p.bow(470,262,15,'#ffd166');
  p.ell(452,350,12,6,'#ffb703',2.8);p.ell(488,350,12,6,'#ffb703',2.8);
  /* reading armchair + lamp (diff: lamp on/off) */
  p.shadow(150,448,96,14,.17);
  p.blob(150,364,72,68,'#ff9eb5','rgba(200,100,130,.38)');
  p.blob(150,352,52,48,'#ffb7c5','rgba(200,100,130,.28)');
  p.blob(88,398,30,44,'#ffb7c5','rgba(200,100,130,.32)');
  p.blob(212,398,30,44,'#ffb7c5','rgba(200,100,130,.32)');
  p.blob(150,420,56,30,'#ffd6dd','rgba(200,120,150,.3)');
  p.paw(150,352,16,'rgba(255,255,255,.65)');
  p.line(108,442,102,464,INK,7);p.line(192,442,198,464,INK,7);
  p.ell(102,465,13,5,'#8a5a44',2.6);p.ell(198,465,13,5,'#8a5a44',2.6);
  /* open book on chair */
  p.spline([[112,420],[138,408],[150,418],[150,442],[130,434],[112,440]],'#fffaf0',3.2);
  p.spline([[188,420],[162,408],[150,418],[150,442],[170,434],[188,440]],'#fffaf0',3.2);
  p.line(120,424,142,418,'rgba(160,120,90,.6)',2.4);p.line(158,418,180,424,'rgba(160,120,90,.6)',2.4);
  p.heart(150,430,6,'#ff8fa3');
  /* floor lamp beside chair */
  p.shadow(58,464,34,8,.15);
  p.line(58,460,58,352,INK,6);p.ell(58,463,29,8,'#8a6a8f',3.2);
  if(!d.has(4))p.glow(58,324,72,'rgba(255,224,150,.85)');
  p.spline([[26,336],[36,294],[58,286],[80,294],[90,336],[74,344],[42,344]],d.has(4)?'#cdb4db':'#ffd6a5',3.6);
  p.rrect(51,334,14,11,4,'#8a6a8f',2.6);
  p.circ(58,350,10,d.has(4)?'#e8e0f0':'#fff3c4',3);
  p.star(58,316,10,'rgba(255,255,255,.9)');
  /* sleeping cat on cushion (diff: cushion pattern) */
  p.shadow(322,452,74,13,.17);
  p.blob(322,436,72,24,'#a8dadc','rgba(90,150,170,.35)');
  if(d.has(2)){[-58,-30,30,58].forEach(dx=>p.star(322+dx,438,9,'rgba(255,255,255,.9)'));}
  else{[-58,-30,30,58].forEach(dx=>p.paw(322+dx,438,11,'rgba(255,255,255,.85)'));}
  /* curled-up loaf body, tail wrapped around the front */
  p.blob(330,406,56,31,'#f9b878','rgba(205,125,62,.32)');
  p.arc(306,394,13,Math.PI*1.12,Math.PI*1.72,'rgba(214,130,70,.85)',4.4);
  p.arc(344,392,13,Math.PI*1.12,Math.PI*1.72,'rgba(214,130,70,.85)',4.4);
  p.curve(378,424,404,420,406,398,INK,18);
  p.curve(378,424,404,420,406,398,'#f9b878',12);
  p.curve(394,424,400,416,403,406,'rgba(214,130,70,.85)',5);
  p.circ(406,396,9.6,'#fff1e0',3);
  /* big sleepy head resting on the cushion */
  catHead(p,282,400,38,33,'#f9c08a','rgba(205,125,62,.28)',{sleepy:true});
  /* front paw stretched out with toe beans */
  p.ell(330,434,20,10,'#fff1e0',3.2);
  p.ell(338,434,6.4,4.4,'#ffb7c5',0);
  [-8,0,8].forEach(d=>p.circ(338+d,429,2.5,'#ffb7c5',0));
  /* floating Zzz, same phase both sides */
  for(let i=0;i<3;i++){const k=((t*.00032)+i/3)%1;
    c.save();c.globalAlpha=.85*(1-k);
    p.text('z',252-k*16,368-k*44,17+k*13,'#8a6a8f');c.restore();}
  /* floor book stack (diff: top book colour) + teacup */
  p.shadow(420,458,58,11,.16);
  p.rrect(378,434,84,22,8,'#8fce9b',3.4);
  p.rrect(386,414,70,21,8,d.has(5)?'#ff9eb5':'#7fd1dd',3.4);
  p.heart(421,424,7.6,'rgba(255,255,255,.92)');
  p.rrect(394,396,54,19,7,'#ffe29a',3.2);
  p.shadow(512,458,38,8,.15);p.ell(512,456,36,8,'#fff6e0',3);
  p.rrect(488,424,48,30,10,'#ffb7c5',3.4);p.arc(534,438,11,-1.25,1.25,INK,4.4);
  p.ell(512,424,24,6,'#c98a5b',2.8);p.heart(512,440,8,'rgba(255,255,255,.92)');
  steamHearts(p,512,414,t,.55);
  /* dust motes in warm light */
  for(let i=0;i<14;i++){const x=90+((i*71+t*.006*(1+i%3))%460),
      y=230+Math.sin(t*.0011+i*1.9)*52+(i%4)*26;
    p.circ(x,y,2.2,`rgba(255,226,150,${.35+.45*Math.abs(Math.sin(t*.0016+i))})`,0);}
  p.paper(53);
 }},
];

/* ---------- game state ---------- */
let scene=0, found=new Map(), mistakes=0, score=0, hints=3, seconds=0,
    timer=null, playing=false, started=false, sound=true, streak=0, bestStreak=0;
let particles=[], floaters=[], wrongMarks=[], hintMark=null, confetti=[], hover=null;
let audio=null;
function tone(freq,dur=.14,type='sine',gain=.11,delay=0,slideTo=null){
  if(!sound)return;
  try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();
    if(audio.state==='suspended')audio.resume();
    const t0=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();
    o.type=type;o.frequency.setValueAtTime(freq,t0);
    if(slideTo)o.frequency.exponentialRampToValueAtTime(slideTo,t0+dur);
    g.gain.setValueAtTime(gain,t0);g.gain.exponentialRampToValueAtTime(.001,t0+dur);
    o.connect(g).connect(audio.destination);o.start(t0);o.stop(t0+dur+.02);}catch(e){}
}
const sfx={
  find:(s)=>{tone(620+s*45,.13,'sine',.12);tone(930+s*55,.17,'sine',.10,.07);tone(1240+s*60,.2,'triangle',.07,.14);},
  wrong:()=>tone(190,.22,'square',.055,0,120),
  hint:()=>{tone(1046,.16,'sine',.1);tone(1318,.2,'sine',.08,.1);},
  click:()=>tone(520,.06,'triangle',.06),
  win:()=>{[523,659,784,1046,1318].forEach((f,i)=>tone(f,.26,'triangle',.11,i*.11));},
  fanfare:()=>{[523,659,784,1046,784,1046,1318,1568].forEach((f,i)=>tone(f,.32,'triangle',.12,i*.13));},
};
const fmt=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
const easeOutBack=x=>{const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);};

/* ---------- rendering (animated) ---------- */
function drawMarkers(c,t){
  const p=P(c),sc=SCENES[scene];
  found.forEach((at,i)=>{
    const d=sc.diffs[i],age=Math.min(1,(t-at)/420),k=Math.max(0,easeOutBack(age));
    const r=Math.max(.1,d.r*.64*k*(1+Math.sin(t*.004+i)*0.018));
    /* cute double ring: white halo, mint ring, dashed pink inner ring */
    p.ring(d.x,d.y,r+7,'rgba(255,255,255,.92)',4);
    p.ring(d.x,d.y,r,'#3ecf9a',6.5);
    c.save();c.setLineDash([7,7]);c.lineDashOffset=-t*.02;
    p.ring(d.x,d.y,Math.max(3,r-8),'rgba(255,143,163,.95)',3.4);c.restore();
    /* star badge */
    const bx=d.x+r*.74,by=d.y-r*.74;
    p.circ(bx,by,14*k,'#ffd166',3);
    p.star(bx,by,8.6*k,'#fff6e0');
  });
  wrongMarks=wrongMarks.filter(m=>t-m.at<620);
  wrongMarks.forEach(m=>{
    const a=1-(t-m.at)/620,s=14*(0.7+0.3*Math.min(1,(t-m.at)/140));
    p.circ(m.x,m.y,s+11,`rgba(255,255,255,${a*.9})`,0);
    p.line(m.x-s,m.y-s,m.x+s,m.y+s,`rgba(240,90,115,${a})`,6.5);
    p.line(m.x+s,m.y-s,m.x-s,m.y+s,`rgba(240,90,115,${a})`,6.5);
  });
  if(hintMark&&t-hintMark.at<2600){
    const d=SCENES[scene].diffs[hintMark.i],ph=((t-hintMark.at)%650)/650;
    p.ring(d.x,d.y,d.r*(.45+ph*.55),`rgba(255,183,3,${1-ph})`,6);
    c.save();c.setLineDash([8,7]);c.lineDashOffset=t*.03;
    p.ring(d.x,d.y,d.r*.62,'rgba(255,183,3,.98)',4.4);c.restore();
    p.star(d.x,d.y-d.r*.62-17,13,'#ffd166');
  }
  particles=particles.filter(pt=>t-pt.at<900);
  particles.forEach(pt=>{
    const age=(t-pt.at)/1000;
    const x=pt.x+pt.vx*age,y=pt.y+pt.vy*age+150*age*age;
    if(pt.star){c.save();c.globalAlpha=Math.max(0,1-age*1.15);
      p.star(x,y,pt.r*1.7,pt.col);c.restore();}
    else p.circ(x,y,pt.r*(1-age*.7),pt.col.replace('A',String(Math.max(0,1-age*1.15))),0);
  });
  floaters=floaters.filter(f=>t-f.at<1250);
  floaters.forEach(f=>{
    const age=(t-f.at)/1250;
    c.save();c.globalAlpha=Math.max(0,1-age*age);
    p.text(f.text,f.x,f.y-age*52,26,'#ffffff');
    p.text(f.text,f.x,f.y-age*52-1.6,26,f.col);
    c.restore();
  });
  confetti=confetti.filter(cf=>t-cf.at<3400);
  confetti.forEach(cf=>{
    const age=(t-cf.at)/1000;
    const x=cf.x+Math.sin(age*3.2+cf.ph)*26+cf.vx*age, y=cf.y+cf.vy*age+60*age*age;
    c.save();c.translate(x,y);c.rotate(cf.ph+age*cf.spin);
    if(cf.heart)p.heart(0,0,8,cf.col);else p.rrect(-6,-3.4,12,6.8,3,cf.col,0);
    c.restore();
  });
  if(hover&&playing){
    p.ring(hover.x,hover.y,16,'rgba(255,255,255,.9)',3.4);
    p.ring(hover.x,hover.y,16,'rgba(255,143,163,.75)',1.8);
    p.paw(hover.x,hover.y,8,'rgba(255,143,163,.9)');
  }
}
function render(t){
  requestAnimationFrame(render);
  const sc=SCENES[scene];
  sc.draw(L.getContext('2d'),new Set(),t);
  sc.draw(R.getContext('2d'),new Set(sc.diffs.map((_,i)=>i)),t);
  drawMarkers(L.getContext('2d'),t);
  drawMarkers(R.getContext('2d'),t);
}
function burst(x,y){
  const cols=['rgba(62,207,154,A)','rgba(255,209,102,A)','rgba(255,143,163,A)','rgba(127,209,221,A)','rgba(255,255,255,A)'];
  for(let i=0;i<30;i++){const a=Math.random()*Math.PI*2,sp=55+Math.random()*150;
    particles.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-70,r:2.4+Math.random()*3.6,
      col:i%4===0?'#ffd166':cols[i%cols.length],star:i%4===0,at:performance.now()});}
}
function launchConfetti(){
  const cols=['#ff8fa3','#ffd166','#3ecf9a','#7fd1dd','#cdb4db','#ffb7c5'];
  for(let i=0;i<130;i++)confetti.push({x:Math.random()*W,y:-30-Math.random()*190,
    vx:(Math.random()-.5)*46,vy:105+Math.random()*105,ph:Math.random()*7,
    spin:2+Math.random()*5,col:cols[i%cols.length],heart:i%3===0,at:performance.now()});
}

/* ---------- HUD ---------- */
function hud(popRemain=false){
  const sc=SCENES[scene],remain=sc.diffs.length-found.size;
  $('sceneName').textContent=sc.name;
  $('found').textContent=`${found.size} / ${sc.diffs.length}`;
  $('remain').textContent=remain;
  $('time').textContent=fmt(seconds);$('score').textContent=score;
  $('mistakes').textContent=mistakes;$('hints').textContent=hints;
  $('combo').textContent=streak>1?`🔥 ×${streak}`:'—';
  $('comboBox').classList.toggle('hot',streak>=3);
  $('hintBtn').disabled=hints<=0||!playing;
  $('progress').style.width=(found.size/sc.diffs.length*100)+'%';
  $('pips').innerHTML=sc.diffs.map((_,i)=>`<i class="${found.has(i)?'got':''}"></i>`).join('');
  $('dots').innerHTML=SCENES.map((s,i)=>`<i title="${s.name}" class="${i<scene?'on':i===scene?'cur':''}"></i>`).join('');
  if(popRemain){const el=document.querySelector('.remain');
    el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');}
}
function msg(t){$('msg').innerHTML=t;}

function startScene(i,keepScore=true){
  scene=i;found=new Map();mistakes=0;streak=0;seconds=0;playing=started;
  particles=[];floaters=[];wrongMarks=[];hintMark=null;
  if(!keepScore){score=0;hints=3;bestStreak=0;}
  $('overlay').classList.add('hidden');
  const boards=$('boards');boards.classList.add('enter');
  requestAnimationFrame(()=>requestAnimationFrame(()=>boards.classList.remove('enter')));
  hud();
  msg(`<b>${SCENES[i].name}</b> — <b>${SCENES[i].diffs.length} differences</b> are hiding. Click either picture.`);
  clearInterval(timer);
  timer=setInterval(()=>{if(playing){seconds++;$('time').textContent=fmt(seconds);}},1000);
}
function starsFor(){
  if(mistakes===0&&seconds<=120)return 3;
  if(mistakes<=3&&seconds<=240)return 2;
  return 1;
}
function finishScene(){
  playing=false;clearInterval(timer);launchConfetti();
  const bonus=Math.max(0,300-seconds*2)+hints*25,stars=starsFor();
  score+=bonus;hud();
  const last=scene===SCENES.length-1;
  if(last)sfx.fanfare();else sfx.win();
  $('ovTitle').textContent=last?'🏆 Eagle Eye!':'Scene complete! 🎉';
  $('ovStars').innerHTML='★'.repeat(stars)+`<span class="dim">${'★'.repeat(3-stars)}</span>`;
  $('ovText').innerHTML=last
    ?`You found all <b>35 differences</b> across 5 scenes.<br>Final score <b>${score}</b> · best streak <b>×${Math.max(bestStreak,streak)}</b>.<br>${score>=2700?'Rank: <b>Eagle Eye</b> — nothing escapes you.':score>=2100?'Rank: <b>Sharp Observer</b> — nearly flawless.':'Rank: <b>Keen Looker</b> — play again to beat it!'}`
    :`All 7 found in <b>${fmt(seconds)}</b> with ${mistakes} mistake${mistakes===1?'':'s'}.<br>Time &amp; hint bonus <b>+${bonus}</b> · Score <b>${score}</b> · <b>${SCENES.length-scene-1}</b> scene${SCENES.length-scene-1===1?'':'s'} to go.`;
  $('ovBtn').textContent=last?'Play again ↻':'Next scene →';
  setTimeout(()=>$('overlay').classList.remove('hidden'),650);
}
function handleClick(cv,ev){
  if(!playing)return;
  const r=cv.getBoundingClientRect();
  const x=(ev.clientX-r.left)*W/r.width, y=(ev.clientY-r.top)*H/r.height;
  const sc=SCENES[scene],now=performance.now();
  const hit=sc.diffs.findIndex((d,i)=>!found.has(i)&&Math.hypot(x-d.x,y-d.y)<=d.r);
  if(hit>=0){
    found.set(hit,now);streak++;bestStreak=Math.max(bestStreak,streak);
    const pts=100+Math.min(60,(streak-1)*12);score+=pts;
    sfx.find(streak);burst(sc.diffs[hit].x,sc.diffs[hit].y);
    floaters.push({x:sc.diffs[hit].x,y:sc.diffs[hit].y-18,text:`+${pts}`,col:'#2fae82',at:now});
    hud(true);
    const remain=sc.diffs.length-found.size;
    msg(remain===0?`✔ Last one — ${sc.diffs[hit].label}!`
      :`✔ Found it — ${sc.diffs[hit].label}. <b>+${pts}</b>${streak>2?` · 🔥 streak ×${streak}`:''} · <b>${remain} still hiding</b>.`);
    if(remain===0)setTimeout(finishScene,520);
  }else{
    mistakes++;streak=0;seconds+=5;score=Math.max(0,score-25);
    wrongMarks.push({x,y,at:now});sfx.wrong();hud();
    floaters.push({x,y:y-14,text:'+5s',col:'#f05a73',at:now});
    msg('✘ Not there — <b>+5 seconds</b>, −25 points, streak broken. Look again…');
    cv.animate([{transform:'translateX(0)'},{transform:'translateX(-7px)'},{transform:'translateX(7px)'},{transform:'translateX(-4px)'},{transform:'translateX(0)'}],{duration:260});
  }
}
[L,R].forEach(cv=>{
  cv.addEventListener('click',e=>handleClick(cv,e));
  cv.addEventListener('mousemove',e=>{
    const r=cv.getBoundingClientRect();
    hover={x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height,cv};
  });
  cv.addEventListener('mouseleave',()=>{if(hover&&hover.cv===cv)hover=null;});
});
function hint(){
  if(!playing||hints<=0)return;
  const sc=SCENES[scene];
  const left=sc.diffs.map((d,i)=>i).filter(i=>!found.has(i));
  if(!left.length)return;
  const i=left[Math.floor(Math.random()*left.length)],d=sc.diffs[i];
  hints--;score=Math.max(0,score-50);streak=0;
  hintMark={i,at:performance.now()};sfx.hint();hud();
  msg(`💡 Hint: look near the <b>${d.y<H/3?'top':d.y>2*H/3?'bottom':'middle'}</b> <b>${d.x<W/3?'left':d.x>2*W/3?'right':'centre'}</b> — watch the golden pulse. (−50)`);
}
$('hintBtn').onclick=hint;
$('restartBtn').onclick=()=>{sfx.click();startScene(scene,true);};
function toggleSound(){sound=!sound;$('soundBtn').textContent=sound?'🔊 Sound on':'🔇 Sound off';if(sound)sfx.click();}
$('soundBtn').onclick=toggleSound;
$('ovBtn').onclick=()=>{sfx.click();confetti=[];
  if(scene===SCENES.length-1)startScene(0,false);else startScene(scene+1,true);};
$('playBtn').onclick=()=>{
  started=true;playing=true;sfx.win();
  $('startOverlay').classList.add('hidden');
  startScene(scene,false);
};
document.addEventListener('keydown',e=>{
  if(!started&&(e.key==='Enter'||e.key===' ')){$('playBtn').click();return;}
  if(e.key==='h'||e.key==='H')hint();
  if(e.key==='r'||e.key==='R')startScene(scene,true);
  if(e.key==='m'||e.key==='M')toggleSound();
});
const startAt=Math.min(SCENES.length-1,Math.max(0,parseInt(new URLSearchParams(location.search).get('scene')||'0',10)||0));
scene=startAt;hud();
msg('Press <b>Start spotting</b> — then click a difference on either picture.');
requestAnimationFrame(render);
