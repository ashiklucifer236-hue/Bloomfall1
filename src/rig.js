/* Articulated character drawings. Coordinates are in a 440 × 400 drawing space.
   Each limb, garment, hair layer and magical prop has its own transform. */
(() => {
  const B=window.Bloom, TAU=Math.PI*2;
  const base={
    torso:0,head:0,legs:[-.22,-.08,.29,.08],arms:[-.3,1.12,.5,1.15],
    prop:0,prop2:0,cloth:0,spread:0
  };
  const pose=(over)=>({...base,...over});
  const P={
    afifa:{
      idle:pose({torso:.06,head:-.06,arms:[-.32,1.15,.48,1.35],prop:-.25}),
      wind:pose({torso:-.19,head:.16,legs:[-.35,-.12,.42,.12],arms:[-.55,.9,-.62,-.96],prop:-1.15,cloth:-.28,spread:.6}),
      cast:pose({torso:.34,head:-.17,legs:[-.47,-.14,.6,.13],arms:[-.85,.65,1.48,1.62],prop:.55,cloth:.42,spread:1}),
      skill:pose({torso:-.1,head:-.18,legs:[-.18,-.04,.21,.04],arms:[-.65,.7,2.67,2.91],prop:-.35,cloth:.2,spread:.8}),
      recover:pose({torso:.12,head:-.12,arms:[-.35,1.05,.52,1.05],prop:.12,cloth:.12}),
      punch:pose({torso:.17,head:-.1,arms:[-.35,1.1,1.35,1.55],prop:.15}),
      kick:pose({torso:-.3,head:.1,legs:[-.13,-.03,1.05,1.12],arms:[-.65,.9,.6,1.2],prop:-.3,cloth:.45}),
      block:pose({torso:-.12,head:.1,arms:[.38,1.7,.9,2.1],prop:-.4}),
      dodge:pose({torso:-.4,head:.16,legs:[-.53,-.28,.48,.31],arms:[-.75,.7,.2,1.15],prop:-.3,cloth:-.6}),
      crouch:pose({torso:.17,head:-.11,legs:[-.78,.65,.77,-.45],arms:[-.4,1.2,.55,1.25]}),
      hit:pose({torso:-.32,head:.21,arms:[-.65,.85,.28,1.25],cloth:.4}),
      jump:pose({torso:.08,head:-.12,legs:[-.65,-.6,.45,-.5],arms:[-.5,.9,1.4,1.8],prop:.4})
    },
    maliha:{
      idle:pose({torso:.17,head:-.12,legs:[-.43,-.13,.46,.16],arms:[-.46,1.05,.55,1.16],prop:.2,prop2:-.15,cloth:-.2}),
      wind:pose({torso:.48,head:-.28,legs:[-.95,-.38,.58,.03],arms:[-.95,.5,-.12,.38],prop:-.7,prop2:-.8,cloth:-1,spread:1}),
      cast:pose({torso:.36,head:-.18,legs:[-.61,-.22,.7,.18],arms:[-.48,.98,1.65,2.05],prop:.12,prop2:.35,cloth:-.65,spread:1}),
      skill:pose({torso:.26,head:-.2,legs:[-.73,-.27,.69,.18],arms:[1.17,1.72,1.64,1.8],prop:.8,prop2:-.55,cloth:-.8,spread:1}),
      recover:pose({torso:.28,head:-.12,legs:[-.61,-.22,.55,.09],arms:[-.35,1.05,.61,1.1],prop:.2,prop2:-.15,cloth:-.45}),
      punch:pose({torso:.31,head:-.16,arms:[-.65,.9,1.45,1.58],prop:.35,prop2:-.4}),
      kick:pose({torso:-.18,head:.05,legs:[-.25,-.06,1.17,1.31],arms:[-.7,.9,.55,1.3],cloth:-.8}),
      block:pose({torso:.06,head:-.08,arms:[.46,1.9,.72,2.05],prop:-.35,prop2:-.4}),
      dodge:pose({torso:.65,head:-.36,legs:[-.92,-.46,.65,.09],arms:[-.9,.48,-.35,.55],prop:-.8,prop2:-.7,cloth:-1}),
      crouch:pose({torso:.35,head:-.22,legs:[-.95,.55,.84,-.42],arms:[-.48,1.05,.55,1.16],cloth:-.3}),
      hit:pose({torso:-.28,head:.2,arms:[-.68,.8,.32,1.2],cloth:.5}),
      jump:pose({torso:.32,head:-.2,legs:[-.72,-.64,.65,-.35],arms:[-.7,.7,1.3,1.6],cloth:-.8})
    }
  };
  P.tanha={...P.maliha,
    idle:pose({torso:.22,head:-.2,legs:[-.52,-.16,.48,.12],arms:[-.55,.8,.63,1.25],prop:.3,prop2:-.5,cloth:-.7}),
    wind:pose({torso:.59,head:-.3,legs:[-1.02,-.45,.65,.08],arms:[-1.05,.4,-.18,.48],prop:-.8,prop2:-.9,cloth:-1,spread:1}),
    cast:pose({torso:.48,head:-.22,legs:[-.78,-.29,.85,.24],arms:[-.8,.65,1.55,1.85],prop:.25,prop2:-.5,cloth:-1,spread:1}),
    skill:pose({torso:.36,head:-.25,legs:[-.94,-.42,.74,.21],arms:[1.15,1.6,1.8,2.05],prop:.9,prop2:-.8,cloth:-1,spread:1})
  };
  P.priya={...P.afifa,
    idle:pose({torso:.08,head:-.08,legs:[-.32,-.1,.38,.13],arms:[-.35,.9,.55,1.18],cloth:.15}),
    wind:pose({torso:-.25,head:.12,legs:[-.48,-.17,.55,.18],arms:[-.72,.62,-.52,.85],cloth:-.3,spread:.7}),
    cast:pose({torso:.31,head:-.15,legs:[-.55,-.17,.68,.2],arms:[-.55,.83,1.55,1.72],cloth:.45,spread:1}),
    skill:pose({torso:-.13,head:-.19,legs:[-.37,-.12,.46,.15],arms:[2.2,2.5,2.62,2.95],cloth:.3,spread:1})
  };
  function mix(a,b,t){
    const out={};for(const k of Object.keys(base)){
      out[k]=Array.isArray(a[k])?a[k].map((v,i)=>v+(b[k][i]-v)*t):a[k]+(b[k]-a[k])*t;
    }return out;
  }
  B.mixRig=mix;
  const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
  B.rigPose=(id,state,time=0)=>{
    const p=P[id]||P.afifa;
    if(state.attack){
      const a=state.attack, m=a.move, t=a.t;
      const target=a.name==='special'||a.name==='heavy'?p.skill:a.name==='kick'?p.kick:a.name==='punch'?p.punch:p.cast;
      if(t<m.startup)return mix(p.idle,p.wind,smooth(t/m.startup));
      if(t<m.startup+m.active)return mix(p.wind,target,smooth((t-m.startup)/m.active*2.5));
      const r=(t-m.startup-m.active)/m.recovery;
      return r<.36?mix(target,p.recover,smooth(r/.36)):mix(p.recover,p.idle,smooth((r-.36)/.64));
    }
    const s=state.stun?'hit':state.dodge?'dodge':state.y?'jump':state.block?'block':state.crouch?'crouch':'idle';
    const out=mix(p[s]||p.idle,p[s]||p.idle,0);
    if(state.walking&&s==='idle'){
      const w=Math.sin(time*(['maliha','tanha'].includes(id)?13:9));
      out.legs=[-.22-w*.42,-.08+Math.max(0,w)*.22,.29+w*.42,.08-Math.max(0,-w)*.22];
      out.torso+=.08;out.cloth+=w*.2;
    }
    out.torso+=Math.sin(time*2.3)*(id==='afifa'?.018:.012);
    out.head+=Math.sin(time*1.7)*.012;return out;
  };
  B.showcasePose=(id,index,time=0)=>{
    const p=P[id],key=['idle','wind','cast','skill','recover'];
    const i=Math.min(4,Math.max(0,index)),out=mix(p[key[i]],p[key[i]],0);
    out.torso+=Math.sin(time*2)*.015;return out;
  };
  B.showcaseMotion=(id,progress,time=0)=>{
    const p=Math.max(0,Math.min(3.999,progress*4)),i=Math.floor(p),f=smooth(p-i);
    return mix(B.showcasePose(id,i,time),B.showcasePose(id,i+1,time),f);
  };
  B.drawShowcaseFX=(c,id,p,t)=>{
    const a=B.rigAnchor(id,p),x=220+a.x/(218/300),y=360+a.y/(218/300);
    c.save();c.globalCompositeOperation='screen';
    const af=id==='afifa',col=af?'#fa8fae':'#e777aa';
    for(let i=0;i<24;i++){
      const q=(i/24+t*.12)%1,angle=i*.91+t*(af?1.4:2.3);
      const px=x+Math.cos(angle)*q*93,py=y+Math.sin(angle)*q*58;
      c.globalAlpha=(1-q)*.8;c.save();c.translate(px,py);c.rotate(angle);
      ellipse(c,0,0,4,1.7,col);c.restore();
    }
    c.globalAlpha=.7;c.strokeStyle=col;c.lineWidth=af?3:4;
    c.beginPath();
    if(af)c.ellipse(x-10,y,58,37,-.25,-1.9,1.7);
    else c.ellipse(x-24,y,76,18,-.6,-1.8,1.4);
    c.stroke();
    if(af){
      for(let i=0;i<3;i++){
        c.save();c.translate(x-40+i*35,y-35+Math.sin(t*3+i)*9);c.rotate(Math.sin(t+i)*.35);
        for(const s of [-1,1]){c.save();c.scale(s,1);ellipse(c,3,-2,3,6,col);c.restore();}c.restore();
      }
    }
    c.restore();
  };
  function path(c,fill,stroke,fn){
    c.beginPath();fn(c);c.closePath();
    if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}
  }
  function line(c,color,width,fn){
    c.beginPath();fn(c);c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function ellipse(c,x,y,rx,ry,color,stroke){
    path(c,color,stroke,g=>g.ellipse(x,y,rx,ry,0,0,TAU));
  }
  function grad(c,x,y,x2,y2,stops){
    const g=c.createLinearGradient(x,y,x2,y2);
    stops.forEach(([n,col])=>g.addColorStop(n,col));return g;
  }
  function flower(c,x,y,r,col){
    c.save();c.translate(x,y);
    for(let i=0;i<5;i++){
      c.rotate(TAU/5);
      path(c,col,null,g=>{g.moveTo(0,0);g.quadraticCurveTo(-r*.75,-r*.7,0,-r);g.quadraticCurveTo(r*.75,-r*.7,0,0);});
    }
    ellipse(c,0,0,r*.16,r*.16,'#f4cf9b');c.restore();
  }
  function point(x,y,len,a){return {x:x+Math.sin(a)*len,y:y+Math.cos(a)*len};}
  B.rigAnchor=(id,p)=>{
    const r=point(-9,0,76,p.legs[0]),f=point(9,0,76,p.legs[2]);
    const rf=point(r.x,r.y,68,p.legs[1]),ff=point(f.x,f.y,68,p.legs[3]);
    const root=-Math.max(rf.y,ff.y)-6;
    const elbow=point(16,-68,43,p.arms[2]),hand=point(elbow.x,elbow.y,37,p.arms[3]);
    const length=id==='priya'?15:id==='tanha'?58:id==='afifa'?32:82;
    const tip={x:hand.x+Math.sin(p.prop)*length,y:hand.y-Math.cos(p.prop)*length};
    const a=p.torso,scale=218/300;
    return {x:(tip.x*Math.cos(a)-tip.y*Math.sin(a))*scale,y:(root+tip.x*Math.sin(a)+tip.y*Math.cos(a))*scale};
  };
  function joint(c,x,y,a,fn){c.save();c.translate(x,y);c.rotate(-a);fn();c.restore();}
  function hair(c,id,p,t,front=false){
    const af=id==='afifa', sway=p.cloth*18+Math.sin(t*2.1)*3;
    if(front){
      for(const side of [-1,1]){
        c.save();c.scale(side,1);
        if(side>0){c.restore();continue;}
        path(c,grad(c,0,-140,25,-72,[[0,'#241726'],[.48,'#392333'],[1,'#160f1c']]),'#20121e',g=>{
          g.moveTo(13,-143);g.bezierCurveTo(28,-137,25,-114,22,-97);
          g.quadraticCurveTo(21+sway*.3,-80,27+sway*.3,-61);
          g.quadraticCurveTo(15,-69,15,-96);g.quadraticCurveTo(20,-123,13,-143);
        });c.restore();
      }return;
    }
    const end=af?-12:-5;
    path(c,grad(c,-36,-142,31,-30,[[0,'#201521'],[.28,'#392438'],[.57,'#251a29'],[1,'#17121c']]),'#1a111c',g=>{
      g.moveTo(-17,-132);g.bezierCurveTo(-38,-108,-26,-76,-46+sway,-50);
      g.quadraticCurveTo(-27+sway,-55,-25+sway,end);
      g.quadraticCurveTo(-12+sway,end-7,-9+sway,end+7);
      g.quadraticCurveTo(5+sway,end-6,14+sway,end+2);
      g.bezierCurveTo(29+sway,-62,18,-87,21,-120);
      g.quadraticCurveTo(25,-145,2,-149);g.quadraticCurveTo(-13,-147,-17,-132);
    });
    for(let i=0;i<7;i++){
      const x=-17+i*5;
      line(c,i%2?'#684052':'#4d3042',.85,g=>{
        g.moveTo(x,-133+Math.abs(x)*.2);g.bezierCurveTo(x-10,-100,x+sway-8,-72,x+sway,end-2-i*2);
      });
    }
  }
  function head(c,id,p){
    c.save();c.translate(1,-106);c.rotate(p.head);c.translate(-1,106);
    path(c,grad(c,-7,-110,11,-85,[[0,'#b57874'],[.55,'#e8ad94'],[1,'#cf8e80']]),'#8b5359',g=>{
      g.moveTo(-5,-112);g.quadraticCurveTo(-4,-96,-9,-88);g.quadraticCurveTo(2,-82,13,-88);g.quadraticCurveTo(7,-100,10,-114);
    });
    path(c,grad(c,-18,-139,21,-107,id==='priya'?[[0,'#dfab7d'],[.65,'#b87953'],[1,'#84503d']]:[[0,'#ffe0bb'],[.65,'#e9b59f'],[1,'#b97875']]),'#533441',g=>{
      g.moveTo(-16,-131);g.quadraticCurveTo(-13,-148,5,-146);g.quadraticCurveTo(24,-145,23,-125);
      g.lineTo(25,-119);g.lineTo(21,-116);g.quadraticCurveTo(17,-104,7,-103);
      g.quadraticCurveTo(-6,-105,-12,-116);g.quadraticCurveTo(-22,-116,-16,-126);
    });
    ellipse(c,-13,-120,3.5,5,'#d99b89','#875465');
    line(c,'#583545',1.3,g=>{g.moveTo(2,-128);g.quadraticCurveTo(9,id==='afifa'?-132:-130,17,-128);});
    path(c,'#fff1dc','#4b2838',g=>{g.moveTo(3,-123);g.quadraticCurveTo(10,id==='afifa'?-129:-127,18,-124);g.quadraticCurveTo(11,-120,4,-122);});
    ellipse(c,12,-124,2.6,3.8,'#6a3549');ellipse(c,13,-126,.9,1,'#fff1d5');
    ellipse(c,5,-116,4.5,1.5,'#d88c87');
    line(c,'#3d2332',1.7,g=>{g.moveTo(2,-124);g.quadraticCurveTo(10,-130,18,-125);g.lineTo(20,-126);});
    line(c,'#a9696b',.9,g=>{g.moveTo(19,-120);g.lineTo(20,-116);g.lineTo(17,-115);});
    line(c,'#a34f61',1.4,g=>{g.moveTo(11,-111);g.quadraticCurveTo(15,-109,19,-112);});
    path(c,grad(c,-20,-150,18,-116,[[0,'#543548'],[.34,'#2b1c2a'],[1,'#17131d']]),'#21131f',g=>{
      g.moveTo(-19,-122);g.quadraticCurveTo(-27,-148,-7,-151);g.quadraticCurveTo(16,-159,24,-141);
      g.quadraticCurveTo(29,-133,21,-127);g.quadraticCurveTo(12,-131,7,-139);
      g.quadraticCurveTo(1,-128,-10,-121);g.lineTo(-13,-112);g.quadraticCurveTo(-20,-112,-19,-122);
    });
    line(c,'#805365',1,g=>{g.moveTo(-18,-137);g.quadraticCurveTo(-6,-151,12,-145);});
    line(c,'#674353',.8,g=>{g.moveTo(-13,-133);g.quadraticCurveTo(-4,-145,5,-146);});
    line(c,'#936478',.65,g=>{g.moveTo(-20,-134);g.quadraticCurveTo(-15,-146,-5,-148);});
    if(id==='maliha'){
      line(c,'#845769',1,g=>{g.moveTo(-20,-133);g.quadraticCurveTo(-9,-155,11,-149);});
      line(c,'#342031',1.2,g=>{g.moveTo(10,-140);g.quadraticCurveTo(17,-135,20,-132);});
    }
    if(id==='afifa'){
      for(let i=0;i<3;i++)flower(c,-14+i*3,-139-i*3,3.4,'#ed91a9');
      line(c,'#ebc7ab',.9,g=>{g.moveTo(-13,-116);g.lineTo(-13,-109);});
      ellipse(c,-13,-107,2,3,'#f1b6b5');
    } else {
      ellipse(c,-11,-121,1.5,2,'#d6a9b2');
    }c.restore();
  }
  function leg(c,id,hip,a,b,t,front){
    const af=id==='afifa', L=76, S=68, knee=point(hip.x,hip.y,L,a),foot=point(knee.x,knee.y,S,b);
    const dark=front?'#211725':'#171421';
    joint(c,hip.x,hip.y,a,()=>{
      const fill=af?'#8d2744':grad(c,-18,0,18,0,[[0,'#171724'],[.4,'#3c3442'],[.7,'#272431'],[1,'#171722']]);
      path(c,fill,dark,g=>{g.moveTo(-13,-5);g.quadraticCurveTo(-19,32,-13,L+5);g.lineTo(13,L+5);g.quadraticCurveTo(19,32,12,-5);});
      if(!af)line(c,'#5b4955',1.2,g=>{g.moveTo(8,9);g.lineTo(10,40);g.lineTo(5,68);});
    });
    joint(c,knee.x,knee.y,b,()=>{
      if(!af){
        path(c,grad(c,-18,0,18,0,[[0,'#1c1926'],[.5,'#393340'],[1,'#171722']]),'#211925',g=>{
          g.moveTo(-13,-4);g.lineTo(-18,48);g.lineTo(-12,59);g.lineTo(15,59);g.lineTo(18,45);g.lineTo(12,-4);
        });
        line(c,'#65505d',1,g=>{g.moveTo(-9,12);g.lineTo(6,21);g.lineTo(-5,34);});
      } else {
        path(c,'#e5b0a0','#693b48',g=>{g.moveTo(-8,0);g.lineTo(-7,S);g.lineTo(7,S);g.lineTo(9,0);});
      }
    });
    c.save();c.translate(foot.x,foot.y);c.rotate(-b*.18);
    path(c,af?'#bd7d79':'#25202b','#191522',g=>{g.moveTo(-8,-8);g.lineTo(7,-8);g.quadraticCurveTo(10,-2,19,1);g.lineTo(20,6);g.lineTo(-10,6);});
    if(af)line(c,'#f4c7aa',2,g=>{g.moveTo(0,-6);g.lineTo(9,3);});
    else {
      line(c,'#ad8994',2,g=>{g.moveTo(-8,4);g.lineTo(19,4);});
      line(c,'#79616b',1,g=>{g.moveTo(0,-5);g.lineTo(9,-1);});
    }c.restore();return foot;
  }
  function skirt(c,p,t,front){
    const sway=p.cloth*16+Math.sin(t*2)*2, w=front?1:.9;
    c.save();c.scale(w,1);
    path(c,grad(c,-35,0,32,137,front?[[0,'#bc405c'],[.35,'#a42d4e'],[.7,'#821d3d'],[1,'#ba4160']]:[[0,'#81203d'],[.55,'#641b36'],[1,'#922747']]),'#571c36',g=>{
      g.moveTo(-20,-6);g.quadraticCurveTo(-31,48,-53+sway,119);
      g.quadraticCurveTo(-35+sway,140,-12+sway,136);g.quadraticCurveTo(10+sway,146,49+sway,126);
      g.quadraticCurveTo(23,56,19,-6);
    });
    for(let i=0;i<6;i++){
      const x=-16+i*6, end=-43+i*17+sway;
      line(c,i%2?'#dc6274':'#72213c',1.3,g=>{g.moveTo(x,3);g.quadraticCurveTo(x*1.8+sway*.4,68,end,130);});
    }
    for(const [x,y,r] of [[-20,88,5],[16,104,7],[3,68,4],[-7,115,5]]){
      flower(c,x+sway*y/130,y,r,'#e77988');
    }c.restore();
  }
  function jacket(c,p,t){
    const sw=p.cloth*18+Math.sin(t*2)*2;
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      path(c,grad(c,0,-30,30,70,[[0,'#35303b'],[.5,'#26222e'],[1,'#171722']]),'#17131e',g=>{
        g.moveTo(7,-30);g.quadraticCurveTo(23,-25,23,-9);g.lineTo(32+sw,55);
        g.quadraticCurveTo(21+sw,49,15+sw,65);g.quadraticCurveTo(8,30,2,0);
      });
      for(let i=0;i<3;i++)flower(c,15+sw*.4+i*2,6+i*15,4,'#af7787');
      c.restore();
    }
  }
  function fan(c,angle,spread){
    c.save();c.rotate(angle);
    line(c,'#d9ad80',2,g=>{g.moveTo(0,4);g.lineTo(0,-9);});
    const span=2.58*(.6+.4*spread),start=-Math.PI/2-span/2,end=-Math.PI/2+span/2;
    path(c,grad(c,-28,-34,24,-3,[[0,'#f8a6b8'],[.5,'#e66c98'],[1,'#a53d69']]),'#eac18c',g=>{
      g.moveTo(0,-5);g.arc(0,-5,32,start,end);g.lineTo(0,-5);
    });
    for(let i=0;i<8;i++){
      const a=start+i*(span/7);
      line(c,'#f6c19b',.85,g=>{g.moveTo(0,-5);g.lineTo(Math.cos(a)*31,-5+Math.sin(a)*31);});
    }
    flower(c,0,-19,4,'#ffb5c2');c.restore();
  }
  function blade(c,angle,back){
    c.save();c.rotate(angle);
    // A stylized, luminous blossom relic, drawn in its own hand space.
    line(c,'#bd8290',3,g=>{g.moveTo(0,7);g.lineTo(0,-8);});
    path(c,grad(c,-5,-8,8,-64,[[0,'#a64a83'],[.35,'#f090b4'],[.65,'#ffe0e2'],[1,'#d269a6']]),'#ef9abc',g=>{
      g.moveTo(-3,-7);g.quadraticCurveTo(-8,-42,2,-82);g.quadraticCurveTo(13,-43,4,-8);
    });
    line(c,'#ffe4e0',1,g=>{g.moveTo(1,-10);g.quadraticCurveTo(5,-43,2,-78);});
    line(c,'#a67479',2,g=>{g.moveTo(-8,-8);g.lineTo(8,-8);});
    if(!back)flower(c,0,-8,3,'#f6a5bd');c.restore();
  }
  function arm(c,id,shoulder,upper,fore,prop,t,front,spread){
    const af=id==='afifa', L=43,S=37,elbow=point(shoulder.x,shoulder.y,L,upper),hand=point(elbow.x,elbow.y,S,fore);
    joint(c,shoulder.x,shoulder.y,upper,()=>{
      path(c,af?grad(c,-12,0,12,42,[[0,'#d64b65'],[.5,'#a92b4b'],[1,'#761e3c']]):grad(c,-11,0,12,42,[[0,'#4b3a47'],[.5,'#292430'],[1,'#191722']]),af?'#77243e':'#17141d',g=>{
        g.moveTo(-9,-3);g.quadraticCurveTo(-13,17,-10,L+2);g.lineTo(10,L+2);g.quadraticCurveTo(13,13,9,-3);
      });
      if(!af){
        flower(c,2,18,5,'#c28b9d');flower(c,-5,31,3,'#b47b90');
        line(c,'#8e6879',.8,g=>{g.moveTo(6,2);g.quadraticCurveTo(9,18,7,37);});
      }
    });
    joint(c,elbow.x,elbow.y,fore,()=>{
      if(af){
        path(c,grad(c,-15,0,16,36,[[0,'#c34360'],[.6,'#9b2849'],[1,'#e05d72']]),'#792440',g=>{
          g.moveTo(-10,-4);g.quadraticCurveTo(-16,12,-22,38);g.quadraticCurveTo(-4,44,19,34);g.quadraticCurveTo(12,17,9,-4);
        });
        line(c,'#e66d79',1,g=>{g.moveTo(-15,29);g.quadraticCurveTo(0,35,15,29);});
        flower(c,-11,26,3.5,'#e78692');
      } else {
        path(c,'#302936','#191522',g=>{g.moveTo(-9,-4);g.lineTo(-10,26);g.lineTo(-7,35);g.lineTo(8,35);g.lineTo(9,-4);});
        flower(c,1,15,4,'#b47e92');
        line(c,'#76606e',1,g=>{g.moveTo(-8,28);g.lineTo(8,28);});
      }
    });
    c.save();c.translate(hand.x,hand.y);
    c.rotate(prop);
    if(af&&front)fan(c,0,spread);
    if(!af)blade(c,front?.2:-.9,!front);
    ellipse(c,0,1,5.5,7,'#e9b29b','#714752');
    line(c,'#ac706d',.8,g=>{g.moveTo(1,-3);g.lineTo(4,1);});
    c.restore();
  }
  B.drawRig=(c,id,p,t=0)=>{
    if(id==='tanha'||id==='priya'){drawRivalRig(c,id,p,t);return;}
    const af=id==='afifa', hipRear={x:-9,y:0},hipFront={x:9,y:0};
    const rearFoot=point(...Object.values(point(hipRear.x,hipRear.y,76,p.legs[0])),68,p.legs[1]);
    const frontFoot=point(...Object.values(point(hipFront.x,hipFront.y,76,p.legs[2])),68,p.legs[3]);
    const rootY=360-Math.max(rearFoot.y,frontFoot.y)-6;
    c.save();c.translate(220,rootY);c.lineJoin='round';c.lineCap='round';c.lineWidth=1.5;
    if(af)skirt(c,p,t,false);else jacket(c,p,t);
    leg(c,id,hipRear,p.legs[0],p.legs[1],t,false);
    leg(c,id,hipFront,p.legs[2],p.legs[3],t,true);
    if(af)skirt(c,p,t,true);
    c.save();c.rotate(p.torso);
    c.save();c.translate(0,10);hair(c,id,p,t);c.restore();
    arm(c,id,{x:-15,y:-70},p.arms[0],p.arms[1],p.prop2,t,false,p.spread);
    const bodyFill=af?grad(c,-22,-76,22,0,[[0,'#e16b73'],[.4,'#b23852'],[1,'#83233f']]):grad(c,-21,-76,23,0,[[0,'#4b3c49'],[.4,'#282530'],[1,'#171723']]);
    path(c,bodyFill,af?'#79223b':'#1b1721',g=>{
      g.moveTo(-17,-75);g.quadraticCurveTo(-25,-65,-19,-46);g.lineTo(-15,-20);
      g.lineTo(-20,0);g.quadraticCurveTo(0,9,20,0);g.lineTo(16,-25);g.lineTo(21,-58);
      g.quadraticCurveTo(23,-72,10,-78);g.lineTo(-5,-80);
    });
    if(af){
      line(c,'#efaaa0',2,g=>{g.moveTo(-8,-78);g.lineTo(5,-55);g.lineTo(17,-76);});
      path(c,'#75223b','#d38a7d',g=>{g.moveTo(-16,-25);g.quadraticCurveTo(0,-19,17,-25);g.lineTo(18,-15);g.quadraticCurveTo(0,-9,-17,-16);});
      flower(c,2,-18,4,'#e98e98');
      for(let i=0;i<8;i++)ellipse(c,-9+i*2.7,-77+Math.sin(i/7*Math.PI)*6,1.6,1.6,'#f5d4b8');
      line(c,'#eb8c8c',1,g=>{g.moveTo(-12,-64);g.quadraticCurveTo(-4,-52,-5,-34);});
      path(c,'#9c2c4b','#e28b7f',g=>{g.moveTo(4,-17);g.quadraticCurveTo(20,-6,15,18);g.quadraticCurveTo(8,4,0,-12);});
      line(c,'#f1a09b',1,g=>{g.moveTo(8,-11);g.quadraticCurveTo(17,0,15,11);});
    }else{
      path(c,'#171721','#786073',g=>{g.moveTo(-9,-78);g.lineTo(2,-56);g.lineTo(13,-77);g.lineTo(13,-34);g.quadraticCurveTo(0,-30,-14,-34);});
      path(c,grad(c,-13,-34,15,-24,[[0,'#b87e77'],[.5,'#e4aa91'],[1,'#b57c77']]),'#664452',g=>{
        g.moveTo(-13,-34);g.quadraticCurveTo(0,-30,13,-34);g.lineTo(15,-23);g.lineTo(-15,-23);
      });
      for(const s of [-1,1]){
        c.save();c.scale(s,1);
        path(c,grad(c,5,-78,23,-15,[[0,'#493847'],[.5,'#2b2634'],[1,'#191923']]),'#66505d',g=>{
          g.moveTo(10,-78);g.lineTo(21,-68);g.lineTo(18,-14);g.lineTo(7,-17);g.lineTo(12,-43);g.lineTo(6,-62);
        });
        flower(c,15,-59,4,'#bb8294');flower(c,14,-40,3,'#a56c83');c.restore();
      }
      path(c,'#3c2d39','#1b1823',g=>{g.moveTo(-16,-23);g.lineTo(18,-23);g.lineTo(19,-15);g.lineTo(-17,-15);});
      ellipse(c,3,-19,4,3,'#ad8990');flower(c,-13,-60,5,'#b47c92');
    }
    c.save();c.translate(0,10);head(c,id,p);hair(c,id,p,t,true);c.restore();
    arm(c,id,{x:16,y:-68},p.arms[2],p.arms[3],p.prop,t,true,p.spread);
    c.restore();c.restore();
  };
  // Shared joints with distinct costume layers and luminous relic effects.
  function drawRivalRig(c,id,p,t){
    const solar=id==='priya',edge=solar?'#eab566':'#a783db',dark=solar?'#39271f':'#211a35';
    const rear=point(...Object.values(point(-9,0,76,p.legs[0])),68,p.legs[1]);
    const front=point(...Object.values(point(9,0,76,p.legs[2])),68,p.legs[3]);
    c.save();c.translate(220,360-Math.max(rear.y,front.y)-6);c.lineJoin='round';c.lineCap='round';
    const sash=()=>{
      const sw=p.cloth*15+Math.sin(t*2)*3;
      path(c,solar?'#9f512b':'#563582',edge,g=>{
        g.moveTo(-15,-8);g.quadraticCurveTo(-32,28,-44+sw,80);
        g.lineTo(-22+sw,70);g.lineTo(-14+sw,87);g.quadraticCurveTo(0,34,12,-5);
      });
    };
    sash();leg(c,'maliha',{x:-9,y:0},p.legs[0],p.legs[1],t,false);
    leg(c,'maliha',{x:9,y:0},p.legs[2],p.legs[3],t,true);
    if(solar){
      for(const x of [-12,12])path(c,'#a96836',edge,g=>{g.moveTo(x-7,3);g.lineTo(x+8,3);g.lineTo(x+11,47);g.lineTo(x-8,55);});
    }
    c.save();c.rotate(p.torso);
    c.save();c.translate(0,10);hair(c,id,p,t);c.restore();
    if(id==='tanha'){
      for(let i=0;i<8;i++){
        ellipse(c,-17-Math.sin(i*.9)*3+p.cloth*i*.65,-115+i*8,4,6,i%2?'#352446':'#48305b',edge);
      }
    }else{
      ellipse(c,-8,-143,11,6,'#b87839',edge);
      path(c,'#392622',edge,g=>{g.moveTo(-13,-143);g.quadraticCurveTo(-35,-152,-31,-119);g.quadraticCurveTo(-18,-128,-15,-139);});
    }
    function armR(shoulder,upper,fore,prop,frontArm){
      const elbow=point(shoulder.x,shoulder.y,43,upper),hand=point(elbow.x,elbow.y,37,fore);
      joint(c,shoulder.x,shoulder.y,upper,()=>{
        path(c,solar?'#a96530':'#44305f',dark,g=>{g.moveTo(-10,-4);g.quadraticCurveTo(-14,17,-9,44);g.lineTo(10,44);g.quadraticCurveTo(14,14,9,-4);});
        if(solar)ellipse(c,0,3,12,9,'#c58a44',edge);
        else line(c,edge,1,g=>{g.moveTo(-8,8);g.lineTo(6,18);g.lineTo(-6,29);});
      });
      joint(c,elbow.x,elbow.y,fore,()=>{
        path(c,solar?'#bb803d':'#302440',edge,g=>{g.moveTo(-9,-3);g.lineTo(-11,28);g.lineTo(-7,37);g.lineTo(9,37);g.lineTo(9,-3);});
        line(c,edge,1.5,g=>{g.moveTo(-8,22);g.lineTo(8,27);});
      });
      c.save();c.translate(hand.x,hand.y);c.rotate(prop);
      if(solar){
        ellipse(c,0,0,9,11,'#c88739','#ffe4a0');
        ellipse(c,0,-3,4,5,'#ffe09a');
      }else{
        path(c,'#9d71d4','#e0c9ff',g=>{g.moveTo(0,3);g.quadraticCurveTo(-22,-22,-6,-58);g.quadraticCurveTo(-7,-34,11,-17);g.quadraticCurveTo(14,-5,0,3);});
        line(c,'#e5d5ff',1,g=>{g.moveTo(1,-2);g.quadraticCurveTo(-11,-24,-6,-52);});
      }
      ellipse(c,0,2,5,6,solar?'#a96e49':'#d5a18e',dark);c.restore();
    }
    armR({x:-15,y:-70},p.arms[0],p.arms[1],p.prop2,false);
    path(c,grad(c,-20,-76,20,0,solar?[[0,'#c58838'],[.5,'#9c4e28'],[1,'#603523']]:[[0,'#5d457c'],[.5,'#38284f'],[1,'#261c37']]),dark,g=>{
      g.moveTo(-17,-75);g.lineTo(-21,-53);g.lineTo(-15,-20);g.lineTo(-20,0);g.quadraticCurveTo(0,8,20,0);g.lineTo(15,-26);g.lineTo(21,-59);g.lineTo(11,-78);g.lineTo(-5,-80);
    });
    line(c,edge,3,g=>{g.moveTo(-9,-77);g.lineTo(solar?15:-2,solar?-24:-53);g.lineTo(15,-74);});
    path(c,solar?'#92502d':'#493366',edge,g=>{g.moveTo(-17,-24);g.lineTo(17,-24);g.lineTo(19,-15);g.lineTo(-18,-15);});
    if(solar)path(c,'#d18c39',edge,g=>{g.moveTo(-5,-16);g.lineTo(11,-14);g.lineTo(20,43);g.lineTo(0,29);});
    else flower(c,2,-19,5,edge);
    c.save();c.translate(0,10);head(c,id,p);hair(c,id,p,t,true);c.restore();
    armR({x:16,y:-68},p.arms[2],p.arms[3],p.prop,true);
    c.restore();c.restore();
  }
})();
