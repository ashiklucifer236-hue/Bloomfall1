(() => {
  const B=window.Bloom, cache=new Map();
  function random(seed) {
    return () => { seed=(seed*1664525+1013904223)>>>0; return seed/4294967296; };
  }
  function path(c,pts,fill,stroke) {
    c.beginPath(); pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y)); c.closePath();
    if(fill){c.fillStyle=fill;c.fill();} if(stroke){c.strokeStyle=stroke;c.stroke();}
  }
  function temple(c,x,y,s,color,light) {
    c.save();c.translate(x,y);c.scale(s,s);
    c.fillStyle=color;
    c.fillRect(-42,-76,84,76); c.fillRect(-30,-128,60,55); c.fillRect(-19,-171,38,43);
    for(const [top,w,h] of [[-74,62,20],[-125,48,18],[-168,33,17]]) {
      path(c,[[-w,top+4],[-w+10,top+1],[-w*.56,top-9],[0,top-h],[w*.56,top-9],[w-10,top+1],[w,top+4],[w-6,top+9],[-w+6,top+9]],color);
      c.strokeStyle=light;c.lineWidth=1;c.beginPath();c.moveTo(-w,top+4);c.quadraticCurveTo(0,top+14,w,top+4);c.stroke();
    }
    path(c,[[-5,-181],[0,-198],[5,-181],[0,-176]],color);
    c.fillStyle=light;
    for(let i=-2;i<=2;i++){c.globalAlpha=.48;c.fillRect(i*14-2,-53,4,22);}
    c.globalAlpha=1;c.restore();
  }
  function observatory(c,x,y,p){
    c.save();c.translate(x,y);c.fillStyle=p.near;c.strokeStyle=p.accent+'90';c.lineWidth=1.5;
    path(c,[[-84,0],[-75,-52],[-52,-60],[52,-60],[75,-52],[84,0]],p.near,p.accent+'50');
    c.beginPath();c.arc(0,-59,55,Math.PI,0);c.lineTo(55,-55);c.lineTo(-55,-55);c.closePath();c.fillStyle=p.near;c.fill();c.stroke();
    for(const dx of [-30,0,30]){
      c.beginPath();c.ellipse(0,-59,Math.abs(dx)+4,54,0,Math.PI,Math.PI*2);c.stroke();
    }
    c.save();c.translate(22,-111);c.rotate(-.42);
    for(const radius of [20,26]){c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.stroke();}
    c.beginPath();c.moveTo(-31,0);c.lineTo(31,0);c.moveTo(0,-31);c.lineTo(0,31);c.stroke();c.restore();
    for(let i=-3;i<=3;i++){c.fillStyle=p.accent+'65';c.fillRect(i*17-3,-39,6,17);}
    c.restore();
  }
  function archiveTowers(c,p){
    for(const [x,h,w] of [[175,155,58],[265,106,42],[790,175,65],[875,122,46]]){
      c.save();c.translate(x,390);
      path(c,[[-w,0],[-w,-h+12],[0,-h-18],[w,-h+12],[w,0]],p.near,p.accent+'55');
      c.strokeStyle=p.accent+'65';c.lineWidth=1;
      for(let y=-h+23;y<-12;y+=16){
        c.strokeRect(-w+8,y,w*2-16,10);
        for(let j=0;j<5;j++){const xx=-w+13+j*(w*2-26)/5;c.beginPath();c.moveTo(xx,y+2);c.lineTo(xx,y+8);c.stroke();}
      }
      path(c,[[-8,-h-17],[0,-h-31],[8,-h-17],[0,-h-8]],p.accent+'80');
      c.restore();
    }
  }
  function fractureGate(c,p){
    c.save();c.translate(500,365);c.strokeStyle=p.accent+'80';c.lineWidth=1.5;
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      for(const pts of [
        [[53,0],[72,-100],[105,-133],[93,-53],[78,0]],
        [[78,-114],[104,-172],[137,-188],[117,-138]],
        [[111,-198],[134,-229],[148,-223],[139,-192]],
        [[89,-62],[116,-94],[133,-92],[111,-48]]
      ])path(c,pts,p.near,p.accent+'80');
      c.restore();
    }
    for(let r=44;r<65;r+=10){c.beginPath();c.ellipse(0,-100,r*.55,r*1.25,0,0,Math.PI*2);c.stroke();}
    c.restore();
  }
  B.paintArena=(canvas,index=0,hero=false)=>{
    const c=canvas.getContext('2d'), W=1000,H=600, p=B.data.arenas[index]||B.data.arenas[0], r=random(843+index*127);
    canvas.width=hero?1100:1000;canvas.height=hero?660:600;
    c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    const sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,p.sky[0]);sky.addColorStop(.53,p.sky[1]);sky.addColorStop(.82,p.sky[2]);sky.addColorStop(1,p.near);
    c.fillStyle=sky;c.fillRect(0,0,W,H);
    const mx=hero?515:[680,260,510,500][index],my=hero?205:180,rad=hero?143:[105,82,95,120][index];
    let glow=c.createRadialGradient(mx,my,rad*.25,mx,my,rad*2.15);
    glow.addColorStop(0,p.moon+'a0');glow.addColorStop(.48,p.moon+'35');glow.addColorStop(1,p.moon+'00');
    c.fillStyle=glow;c.fillRect(0,0,W,H);
    for(let i=0;i<180;i++){
      const x=r()*W,y=r()*330;
      c.fillStyle='rgba(255,220,222,'+(.12+r()*.5)+')';c.beginPath();c.arc(x,y,r()*1.3+.25,0,Math.PI*2);c.fill();
    }
    c.save();c.beginPath();c.arc(mx,my,rad,0,Math.PI*2);c.clip();
    const moon=c.createLinearGradient(mx-rad,my-rad,mx+rad,my+rad);moon.addColorStop(0,'#ffe0cf');moon.addColorStop(.45,p.moon);moon.addColorStop(1,p.sky[1]);
    c.fillStyle=moon;c.fillRect(mx-rad,my-rad,rad*2,rad*2);
    for(let i=0;i<1250;i++){
      c.fillStyle=r()>.5?'rgba(255,225,210,.09)':'rgba(102,49,72,.10)';
      c.beginPath();c.ellipse(mx-rad+r()*rad*2,my-rad+r()*rad*2,1+r()*9,.4+r()*2,r()*.4,0,Math.PI*2);c.fill();
    }
    c.restore();
    c.save();c.strokeStyle=p.accent;c.lineWidth=.9;c.globalAlpha=.52;
    for(const off of [7,13,23]){c.beginPath();c.arc(mx,my,rad+off,0,Math.PI*2);c.stroke();}
    for(let i=0;i<96;i++){
      const a=i*Math.PI/48,rr=rad+17;
      c.beginPath();c.moveTo(mx+Math.cos(a)*rr,my+Math.sin(a)*rr);c.lineTo(mx+Math.cos(a)*(rr+(i%4===0?6:2)),my+Math.sin(a)*(rr+(i%4===0?6:2)));c.stroke();
    }
    c.restore();
    for(let layer=0;layer<3;layer++){
      const base=320+layer*36, pts=[[-20,H],[-20,base]];
      let y=base;
      for(let x=-10;x<=W+20;x+=12+r()*19){
        y=base-24-r()*(55-layer*10)+Math.sin(x*.012+layer)*20;
        pts.push([x,y]);
      }
      pts.push([W+30,H]);path(c,pts,[p.far,p.near,'#211925'][layer]);
      c.strokeStyle=layer===0?p.accent+'60':p.accent+'30';c.lineWidth=1;c.stroke();
      if(layer===0){
        c.save();c.globalAlpha=.19;c.strokeStyle=p.accent;
        for(let j=0;j<24;j++){
          const x=r()*W,yy=base-10-r()*35;
          c.beginPath();c.moveTo(x,yy);c.lineTo(x+24,yy+35);c.lineTo(x+17,yy+49);c.stroke();
        }c.restore();
      }
    }
    if(index===0){
      temple(c,hero?275:160,386,hero?1.04:.95,p.near,p.accent+'90');
      temple(c,hero?840:850,397,.74,p.near,p.accent+'70');
    } else if(index===1){
      observatory(c,650,390,p);observatory(c,180,385,p);
    } else if(index===2) archiveTowers(c,p);
    else fractureGate(c,p);
    // Distant clouds and drifting haze.
    for(let i=0;i<19;i++){
      const y=270+r()*120,x=r()*W;
      const fog=c.createRadialGradient(x,y,0,x,y,90);
      fog.addColorStop(0,p.accent+'20');fog.addColorStop(1,p.accent+'00');
      c.save();c.translate(x,y);c.scale(2,.12);c.translate(-x,-y);c.fillStyle=fog;c.fillRect(x-90,y-90,180,180);c.restore();
    }
    const floor=c.createLinearGradient(0,385,0,H);floor.addColorStop(0,p.near);floor.addColorStop(1,'#100e18');
    c.fillStyle=floor;c.fillRect(0,390,W,210);
    c.strokeStyle=p.accent+'32';c.lineWidth=1;
    for(let i=-8;i<19;i++){c.beginPath();c.moveTo(500+(i-5)*14,390);c.lineTo((i-5)*106,600);c.stroke();}
    for(const y of [395,402,414,431,455,489,536,592]){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();}
    c.fillStyle=p.accent+'8a';c.fillRect(0,389,W,2);
    for(let i=0;i<120;i++){
      const x=r()*W,y=394+r()*206;c.fillStyle=p.accent+'24';c.fillRect(x,y,2+r()*19,1);
    }
    // Framing columns and hanging blossoms.
    for(const side of [0,1]){
      c.save();if(side){c.translate(W,0);c.scale(-1,1);}
      const col=c.createLinearGradient(0,0,48,0);col.addColorStop(0,'#120f19');col.addColorStop(.75,p.near);col.addColorStop(1,'#16121b');
      c.fillStyle=col;c.fillRect(0,0,37,428);c.fillRect(0,14,58,13);c.fillRect(0,408,52,17);
      c.strokeStyle=p.accent+'40';c.strokeRect(7,30,21,368);
      c.strokeStyle='#241522';c.lineWidth=7;c.beginPath();c.moveTo(0,35);c.quadraticCurveTo(62,19,135,65);c.stroke();
      for(let i=0;i<36;i++){
        const x=r()*136,y=24+x*.25+(r()-.5)*37;
        c.fillStyle=r()>.5?p.accent+'a0':p.sky[1];c.beginPath();c.ellipse(x,y,2+r()*6,2+r()*3,r()*3,0,Math.PI*2);c.fill();
      }
      c.restore();
    }
    for(let i=0;i<75;i++){
      const x=r()*W,y=r()*530;
      c.fillStyle=p.accent+(r()>.5?'9a':'58');c.beginPath();c.ellipse(x,y,1+r()*3,1+r()*1.5,r()*3,0,Math.PI*2);c.fill();
    }
  };
  B.arenaTexture=index=>{
    if(!cache.has(index)){const canvas=document.createElement('canvas');B.paintArena(canvas,index);cache.set(index,canvas);}
    return cache.get(index);
  };
  B.releaseArt=()=>cache.clear();
  B.mountArt=()=>{
    document.querySelectorAll('canvas[data-arena]').forEach(canvas=>B.paintArena(canvas,Number(canvas.dataset.arena),true));
  };
})();
