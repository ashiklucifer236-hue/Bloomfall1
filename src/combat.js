(() => {
  const B=window.Bloom;
  const sources=new Map(),buffer=new Map();
  B.input={
    set(source, actions){
      const next=new Set(actions),old=sources.get(source);
      for(const a of next)if(!old?.has(a)&&['punch','kick','focus','special','jump','dodge'].includes(a))buffer.set(a,performance.now()+180);
      sources.set(source,next);
    },
    clear(source){sources.delete(source);},
    reset(){sources.clear();buffer.clear();},
    has(action){for(const set of sources.values()) if(set.has(action)) return true; return false;},
    pressed(action){return this.has(action)||(buffer.get(action)||0)>performance.now();},
    consume(action){buffer.delete(action);if(action==='heavy'){buffer.delete('punch');buffer.delete('kick');}}
  };
  const atlasImages={};
  function loadAtlas(id){
    if(!B.atlases[id]||atlasImages[id])return Promise.resolve();
    return new Promise((resolve,reject)=>{
      const img=new Image();img.onload=()=>{atlasImages[id]=img;resolve();};img.onerror=reject;img.src=B.atlases[id].image;
    });
  }
  const moves={
    punch:{startup:.10,active:.10,recovery:.19,reach:63,damage:8},
    kick:{startup:.16,active:.11,recovery:.25,reach:85,damage:12},
    heavy:{startup:.24,active:.12,recovery:.34,reach:88,damage:17},
    focus:{startup:.20,active:.12,recovery:.29,reach:109,damage:15},
    special:{startup:.26,active:.17,recovery:.39,reach:145,damage:27}
  };
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function placeholderTexture(scene,key,color,variant){
    const cv=document.createElement('canvas');cv.width=108;cv.height=220;
    const c=cv.getContext('2d');c.strokeStyle=color;c.lineWidth=1.6;
    // Abstract target markers stand in for the unprovided character models.
    c.translate(54,110);
    const sides=variant.startsWith('tanha')?6:variant.startsWith('priya')?8:4;
    for(const radius of [45,36,24,10]){
      c.beginPath();
      for(let i=0;i<=sides;i++){
        const a=i*Math.PI*2/sides-Math.PI/2+(radius===36?Math.PI/sides:0);
        const x=Math.cos(a)*radius,y=Math.sin(a)*radius;
        if(i)c.lineTo(x,y);else c.moveTo(x,y);
      }
      c.closePath();c.fillStyle='#2a1b35';c.fill();c.stroke();
    }
    c.globalAlpha=.7;c.beginPath();c.arc(0,0,49,0,Math.PI*2);c.stroke();
    c.beginPath();c.moveTo(0,-63);c.lineTo(0,-48);c.moveTo(0,48);c.lineTo(0,63);c.stroke();
    scene.textures.addCanvas(key,cv);
  }
  function splitTexture(scene,key,img){
    const cut=Math.round(img.height*.53);
    for(const [suffix,y,h] of [['upper',0,cut],['lower',cut,img.height-cut]]){
      const cv=document.createElement('canvas');cv.width=img.width;cv.height=h;
      cv.getContext('2d').drawImage(img,0,y,img.width,h,0,0,img.width,h);
      scene.textures.addCanvas(key+'-'+suffix,cv);
    }
  }
  class Fighter {
    constructor(scene,x,key,face,maxHealth,color){
      this.scene=scene;this.x=x;this.face=face;this.maxHealth=maxHealth;this.hp=maxHealth;this.color=color;
      this.energy=100;this.y=0;this.vy=0;this.attack=null;this.dodge=0;this.stun=0;this.block=false;
      this.crouch=false;this.specialCd=0;this.flash=0;this.walk=0;this.lastMove='';this.combo=0;this.comboTimer=0;
      this.slow=0;this.ward=false;
      this.shadow=scene.add.ellipse(x,410,72,13,0x100b1b,.65);
      this.body=scene.add.container(x,410);
      this.rig=scene.rigConfigs[key];
      if(this.rig){
        this.rigTexture=scene.textures.createCanvas(key+'-rig',440,400);
        this.sprite=scene.add.image(0,0,key+'-rig').setOrigin(.5,.9).setScale(218/300);
        this.body.add(this.sprite);
        this.ghostTexture=scene.textures.createCanvas(key+'-ghost',440,400);
        this.ghost=scene.add.image(x,410,key+'-ghost').setOrigin(.5,.9).setScale(218/300).setTint(0xb47fcf).setVisible(false);
        this.rigClock=0;this.ghostTime=0;this.rigPose=null;this.trail=[];this.draw();return;
      }
      this.atlas=scene.animationConfigs[key];
      if(this.atlas){
        this.sprite=scene.add.sprite(0,0,key+'-atlas').setOrigin(.5,1).setScale(218/this.atlas.frameHeight);
        this.body.add(this.sprite);this.sprite.play(key+'-idle');this.key=key;return;
      }
      const tex=scene.textures.get(key+'-upper').getSourceImage();
      const lower=scene.textures.get(key+'-lower').getSourceImage();
      this.scale=218/(tex.height+lower.height);
      const s=this.scale, split=lower.height*s;
      this.lower=scene.add.image(0,0,key+'-lower').setOrigin(.5,1).setScale(s);
      this.upper=scene.add.image(0,-split,key+'-upper').setOrigin(.5,1).setScale(s);
      this.body.add([this.lower,this.upper]);
    }
    act(action,options={}){
      if(this.attack||this.stun>0||this.dodge>0) return false;
      if(action==='dodge'){
        this.dodge=.34;this.block=false;
        if(['maliha','tanha'].includes(this.identity))this.afterimage();
        B.audio.effect(this.identity==='tanha'?'tanha-step':this.identity==='priya'?'priya-guard':this.identity==='maliha'?'maliha-dash':'afifa-fan');return true;
      }
      if(action==='jump' && this.y===0){this.vy=390;this.y=.1;return true;}
      if(!moves[action]) return false;
      if(action==='special' && (this.energy<options.cost||this.specialCd>0)) return false;
      const move={...moves[action]};
      if(action==='focus'&&options.weapon){
        move.startup/=options.weapon.speed;move.recovery/=options.weapon.speed;
        move.reach*=options.weapon.reach;move.damage*=options.weapon.power;
      }
      if(action==='special'&&options.spell){
        move.damage=options.spell.power;move.reach=options.spell.reach;
        move.effect=options.spell.effect;
        if(this.identity==='priya'){move.guardBreak=true;move.radial=true;move.reach=165;}
        if(this.identity==='tanha')move.startup*=.8;
        if(move.effect==='Ward')this.ward=true;
        this.energy-=options.spell.cost;this.specialCd=options.spell.cooldown;
        if(options.spell.effect==='Character bonus'&&this.identity==='afifa')this.hp=Math.min(this.maxHealth,this.hp+6);
        B.audio.effect(this.identity==='tanha'?'tanha-void':this.identity==='priya'?'priya-flare':this.identity==='maliha'?'maliha-moon':options.spell.effect==='Ward'?'afifa-shield':'afifa-palette');
      }
      else if(this.identity==='tanha')B.audio.effect(action==='heavy'||action==='kick'?'tanha-heavy':'tanha-crescent');
      else if(this.identity==='priya')B.audio.effect(action==='focus'||action==='heavy'?'priya-burst':'priya-guard');
      else if(this.rig==='afifa')B.audio.effect(action==='focus'?'afifa-palette':'afifa-fan');
      else if(this.rig==='maliha')B.audio.effect(action==='heavy'?'maliha-dual':action==='kick'?'maliha-heavy':action==='focus'?'maliha-blossom':'maliha-light');
      if(['maliha','tanha'].includes(this.identity)&&(action==='focus'||action==='special'))this.afterimage();
      this.attack={name:action,move,t:0,hit:false};this.block=false;return true;
    }
    update(dt,opponent,controls,options){
      this.walking=false;
      this.stun=Math.max(0,this.stun-dt);this.dodge=Math.max(0,this.dodge-dt);
      this.specialCd=Math.max(0,this.specialCd-dt);this.flash=Math.max(0,this.flash-dt);
      this.slow=Math.max(0,this.slow-dt);
      this.comboTimer=Math.max(0,this.comboTimer-dt);if(!this.comboTimer)this.combo=0;
      this.energy=Math.min(100,this.energy+dt*13);
      if(this.y>0||this.vy>0){
        this.y+=this.vy*dt;this.vy-=930*dt;
        if(this.y<=0){this.y=0;this.vy=0;}
      }
      if(!this.attack && !this.dodge && !this.stun){
        this.face=opponent.x>=this.x?1:-1;
        const wasBlocking=this.block;
        this.block=!!controls.block;this.crouch=!!controls.crouch;
        if(this.block&&!wasBlocking)B.audio.effect(this.identity==='priya'?'priya-guard':this.identity==='tanha'?'tanha-crescent':this.rig==='afifa'?'afifa-shield':'maliha-guard');
        if(!this.block){
          const direction=(controls.right?1:0)-(controls.left?1:0);
          this.walking=!!direction;
          this.x=clamp(this.x+direction*(this.crouch?88:this.identity==='tanha'?220:185)*(this.slow ? .55 : 1)*dt,65,895);
          if(direction) this.walk+=dt*12;
          for(const action of ['dodge','jump','special','focus','heavy','kick','punch']){
            if(this.attack)break;
            const pressed=action==='heavy'?controls.punch&&controls.kick:controls[action];
            if(pressed&&this.act(action,options)){options.onAction?.(action);break;}
          }
        }
      } else {this.block=false;this.crouch=false;}
      if(this.dodge>0) this.x=clamp(this.x-this.face*260*dt,65,895);
      if(this.attack){
        const a=this.attack;a.t+=dt;
        if(a.t>=a.move.startup && a.t<a.move.startup+a.move.active && !a.hit){
          const distance=(opponent.x-this.x)*this.face;
          const inRange=a.move.radial?Math.abs(opponent.x-this.x)<a.move.reach+19:distance>0&&distance<a.move.reach+19;
          if(inRange && Math.abs(this.y-opponent.y)<70 && !(opponent.crouch&&a.name==='punch')){
            a.hit=true;
            this.combo=this.comboTimer&&this.lastMove!==a.name?Math.min(3,this.combo+1):1;
            this.lastMove=a.name;this.comboTimer=.9;
            const hit=opponent.receive(a.move.damage*(this.combo===3?1.12:1),this.face,a.name,this.identity,this.combo===3,a.move.guardBreak);
            if(a.name==='special'&&a.move.effect==='Character bonus'&&this.identity==='maliha'&&!opponent.block)opponent.stun=Math.max(opponent.stun,.38);
            if(a.name==='special'&&a.move.effect==='Slow')opponent.slow=.9;
            if(hit)this.scene.impact(opponent.x,330-opponent.y,this.color,a.name,hit,this.combo===3);
          }
        }
        if(a.t>=a.move.startup+a.move.active+a.move.recovery) this.attack=null;
      }
      this.frameDt=dt;this.draw();
    }
    receive(damage,direction,kind,sourceRig,critical,guardBreak){
      if(this.dodge>0) return false;
      const blocked=this.block && this.face===-direction;
      const broken=blocked&&guardBreak;
      const amount=(broken?damage*.72:blocked?damage*.18:damage)*(this.ward ? .4 : 1);
      this.ward=false;this.hp=Math.max(0,this.hp-amount);
      this.x=clamp(this.x+direction*(blocked?8:19),65,895);
      this.flash=.12;
      if(this.sprite&&this.rig)this.sprite.setTint(blocked?0xffdcac:0xffb5c2);
      if(!blocked||broken){this.stun=broken?.3:kind==='special'?.25:.15;this.attack=null;}
      B.audio.effect(this.hp<=0?'ko':broken?'priya-break':blocked?'block':critical?'critical':kind==='special'&&['afifa','priya'].includes(sourceRig)?'magic-hit':['heavy','kick','focus','special'].includes(kind)?'heavy-hit':'light-hit');
      return {type:broken?'break':blocked?'block':'hit',amount};
    }
    afterimage(){
      if(!this.rigTexture)return;
      const c=this.ghostTexture.getContext();c.clearRect(0,0,440,400);c.drawImage(this.rigTexture.getSourceImage(),0,0);
      this.ghostTexture.refresh();this.ghostTime=.22;
      this.ghost.setTint(this.identity==='tanha'?0xa47be8:0xb47fcf);
      this.ghost.setPosition(this.x,410-this.y).setScale(this.face*218/300,218/300).setVisible(true).setAlpha(.48);
    }
    draw(){
      let lean=0,shift=0;
      if(this.attack){
        const a=this.attack, total=a.move.startup+a.move.active+a.move.recovery;
        const wave=Math.sin(Math.min(1,a.t/total)*Math.PI);
        lean=-.20*wave;shift=9*wave;
      }
      if(this.stun) lean=.18;
      if(this.dodge) lean=.38;
      this.body.setPosition(this.x+shift*this.face,410-this.y);
      this.body.scaleX=this.face;
      if(this.rig){
        const dt=this.frameDt||0,rate=B.settings.quality==='Low'?1/20:1/30;
        this.rigClock+=dt;this.ghostTime=Math.max(0,this.ghostTime-dt);
        this.ghost.setVisible(this.ghostTime>0).setAlpha(this.ghostTime*2);
        if(!this.rigPose||this.rigClock>=rate){
          const target=B.rigPose(this.rig,this,this.scene.elapsed||0);
          this.rigPose=this.rigPose?B.mixRig(this.rigPose,target,Math.min(1,1-Math.exp(-this.rigClock*55))):target;
          const c=this.rigTexture.getContext();c.clearRect(0,0,440,400);
          B.drawRig(c,this.rig,this.rigPose,this.scene.elapsed||0);this.rigTexture.refresh();this.rigClock=0;
        }
        const anchor=B.rigAnchor(this.rig,this.rigPose);
        this.trail.push({x:this.x+anchor.x*this.face,y:410-this.y+anchor.y,t:this.scene.elapsed||0});
        this.trail=this.trail.filter(p=>(this.scene.elapsed||0)-p.t<.15);
        if(this.flash>0)this.sprite.setTint(0xffb5c2);else this.sprite.clearTint();
        this.shadow.setPosition(this.x,410).setScale(1-this.y/700,1);return;
      }
      if(this.atlas){
        const state=this.stun?'hit':this.dodge?'dodge':this.attack?this.attack.name:this.y?'jump':this.block?'block':this.crouch?'crouch':this.walking?'walk':'idle';
        const anim=this.atlas.animations[state]?state:'idle';
        this.sprite.play(this.key+'-'+anim,true);
        if(this.flash>0)this.sprite.setTint(0xffb5c2);else this.sprite.clearTint();
        this.shadow.setPosition(this.x,410).setScale(1-this.y/700,1);
        return;
      }
      this.body.scaleY=this.crouch ? .79 : 1;
      this.upper.rotation=lean+Math.sin(this.walk)*.018;
      this.lower.rotation=this.y>0?-.035:Math.sin(this.walk)*.018;
      this.body.alpha=this.dodge ? .58 : 1;
      if(this.flash>0){this.upper.setTint(0xffb5c2);this.lower.setTint(0xffb5c2);}
      else {this.upper.clearTint();this.lower.clearTint();}
      this.shadow.setPosition(this.x,410).setScale(1-this.y/700,1);
    }
  }
  function drawFightEffects(g,fighters,time,quality){
    g.clear();
    const n=quality==='High'?22:quality==='Medium'?8:0;
    for(let i=0;i<n;i++){
      const x=(i*137+time*(8+i%4*3))%960,y=(i*83+time*5)%390;
      g.fillStyle(0xf3a0b7,.27);g.fillEllipse(x,y,3,1.6);
    }
    for(const f of fighters){
      const x=f.x,y=410-f.y,face=f.face,color=Phaser.Display.Color.HexStringToColor(f.color).color;
      if(f.block||f.ward){
        g.lineStyle(2,color,.72);g.beginPath();
        g.arc(x+face*10,y-105,44,face>0?-1.2:Math.PI-1.2,face>0?1.2:Math.PI+1.2);
        g.strokePath();
      }
      if(f.dodge){
        g.lineStyle(2,color,.45);for(let i=0;i<3;i++)g.lineBetween(x+face*(15+i*8),y-60-i*35,x+face*(35+i*10),y-60-i*35);
      }
      if(f.attack){
        const a=f.attack,progress=a.t/(a.move.startup+a.move.active+a.move.recovery);
        const alpha=Math.sin(progress*Math.PI)*.8;
        const cy=y-(a.name==='kick'?65:112),cx=x+face*32;
        g.lineStyle(a.name==='special'?4:2,color,alpha);
        if(f.rig){
          for(let i=1;i<f.trail.length;i++){
            const p=f.trail[i-1],q=f.trail[i],strength=i/f.trail.length;
            g.lineStyle((f.rig==='maliha'?5:3)*strength,color,alpha*strength);
            g.lineBetween(p.x,p.y,q.x,q.y);
            if(i%3===0){
              g.fillStyle(color,alpha*.8);
              g.fillEllipse(q.x+Math.sin(i*2+time*8)*8,q.y+Math.cos(i*2)*9,4,2);
            }
          }
          if(a.name==='special'&&f.rig==='afifa'){
            g.lineStyle(3,color,alpha);g.beginPath();
            g.arc(x+face*24,y-120,49+progress*18,face>0?-1.4:1.7,face>0?1.4:4.5);g.strokePath();
            for(let i=0;i<7;i++){
              const a=i*2.4+time*2,px=x+Math.cos(a)*55,py=y-120+Math.sin(a)*50;
              g.fillStyle(color,alpha);g.fillEllipse(px,py,6,3);
            }
          }
          if(a.name==='special'&&f.rig==='maliha'){
            g.lineStyle(3,color,alpha);
            for(let i=0;i<8;i++){
              const a=i*Math.PI/4+time,rr=20+progress*38;
              g.lineBetween(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr,cx+Math.cos(a)*(rr+12),cy+Math.sin(a)*(rr+12));
            }
          }
        }else if(a.name==='special'){
          g.strokeEllipse(cx+face*25,cy,30+progress*90,45+progress*50);
          g.strokeEllipse(cx+face*25,cy,16+progress*65,26+progress*36);
        }else{
          g.beginPath();g.arc(cx,cy,a.name==='focus'?41:25,face>0?-1.1:Math.PI-1.1,face>0 ? .9 : Math.PI+.9);g.strokePath();
        }
        if(f.identity==='tanha'){
          g.lineStyle(a.name==='special'?5:3,0xa47be8,alpha);
          g.beginPath();g.arc(cx,cy,48+progress*25,face>0?-1.5:1.65,face>0?1.4:4.6);g.strokePath();
        }
        if(f.identity==='priya'){
          const radius=(a.name==='special'?110:25)*progress+12;
          g.lineStyle(a.name==='special'?4:2,0xf5bd63,alpha);
          const ox=a.name==='special'?x:cx;
          g.strokeCircle(ox,cy,radius);
          if(a.name==='special')g.strokeCircle(ox,cy,radius*.68);
        }
      }
    }
  }
  B.startCombat=async function(id,container){
    const variant=B.data.variants[id], chosen=B.save.character;
    const rival=B.rivalFighter(id);
    const rivalAtlas=['echo','glassEcho'].includes(id)?(B.atlases[rival+'-echo']?rival+'-echo':B.atlases[id]?id:'echo'):
      B.atlases[id]?id:rival||id;
    await Promise.all([loadAtlas(chosen),loadAtlas(rivalAtlas)]);
    if(!container.isConnected) return;
    const weapon=B.data.weapons[B.save.weapon]||B.data.weapons.charm;
    const spell=B.data.spells[B.save.spell]||B.data.spells.bloom;
    let game,ended=false;
    class FightScene extends Phaser.Scene {
      constructor(){super('fight');this.elapsed=0;this.aiWait=.4;this.phase=1;this.blockHold=0;this.freeze=0;this.finishTime=0;}
      create(){
        this.textures.addCanvas('arena',B.arenaTexture(variant.arena));
        this.add.image(480,240,'arena').setDisplaySize(960,480);
        this.animationConfigs={};this.rigConfigs={};
        const addAtlas=(key,atlasId)=>{
          const cfg=B.atlases[atlasId],img=atlasImages[atlasId];
          if(!cfg||!img)return false;
          this.textures.addSpriteSheet(key+'-atlas',img,{frameWidth:cfg.frameWidth,frameHeight:cfg.frameHeight,margin:cfg.margin||0,spacing:cfg.spacing||0});
          this.animationConfigs[key]=cfg;
          for(const [name,frames] of Object.entries(cfg.animations)){
            if(!frames.length)continue;
            this.anims.create({key:key+'-'+name,frames:frames.map(frame=>({key:key+'-atlas',frame})),frameRate:cfg.fps||12,repeat:['idle','walk','block','crouch'].includes(name)?-1:0});
          }
          return true;
        };
        if(!addAtlas('player',chosen))this.rigConfigs.player=chosen;
        if(!addAtlas('rival',rivalAtlas) && rival)this.rigConfigs.rival=rival;
        else if(!this.animationConfigs.rival && !rival){
          placeholderTexture(this,'placeholder',variant.color,id);
          splitTexture(this,'rival',this.textures.get('placeholder').getSourceImage());
        }
        const hp=[105,115,120,150][variant.arena];
        this.player=new Fighter(this,270,'player',1,100,B.data.characters[chosen].color);
        this.player.identity=chosen;
        this.enemy=new Fighter(this,690,'rival',-1,hp,variant.color);
        this.enemy.identity=rival;
        this.fx=this.add.graphics();
      }
      spark(x,y,color,big){
        const g=this.add.graphics();g.setPosition(x,y);g.lineStyle(big?3:2,Phaser.Display.Color.HexStringToColor(color).color,.9);
        const n=big?16:8;
        for(let i=0;i<n;i++){
          const a=i*Math.PI*2/n,r=big?40:21;
          g.lineBetween(Math.cos(a)*6,Math.sin(a)*6,Math.cos(a)*r,Math.sin(a)*r);
        }
        g.strokeCircle(0,0,big?24:11);
        this.tweens.add({targets:g,alpha:0,scale:1.5,duration:230,onComplete:()=>g.destroy()});
      }
      impact(x,y,color,kind,hit,critical){
        const heavy=['kick','focus','heavy','special'].includes(kind),ko=this.player.hp<=0||this.enemy.hp<=0;
        this.freeze=Math.max(this.freeze,ko?.22:hit.type==='block'?.035:critical?.13:heavy?.095:.05);
        this.spark(x,y,hit.type==='block'?'#e4c4a0':color,heavy||critical||ko);
        const label=this.add.text(x,y-28,hit.type==='break'?'Guard break':hit.type==='block'?'Guard':Math.round(hit.amount)+(critical?' CRIT':''),{
          fontFamily:'Georgia, serif',fontSize:heavy||critical?'23px':'17px',color:hit.type==='block'?'#f4d2a4':'#ffe5e5',
          stroke:'#35192c',strokeThickness:4
        }).setOrigin(.5).setDepth(5);
        this.tweens.add({targets:label,y:y-55,alpha:0,duration:520,onComplete:()=>label.destroy()});
        if(B.settings.motion&&B.settings.quality!=='Low'&&(heavy||ko)){
          this.cameras.main.shake(ko?240:135,ko?.008:critical?.006:.003);
        }
      }
      update(_,ms){
        if(ended||B.fightPaused||B.portraitBlocked()) return;
        const dt=Math.min(.04,ms/1000);
        if(this.finishTime>0){
          this.finishTime-=dt;
          if(this.finishTime<=0){ended=true;B.onFightEnd(id,this.enemy.hp<=0);}
          return;
        }
        if(this.freeze>0){this.freeze=Math.max(0,this.freeze-dt);return;}
        this.elapsed+=dt;
        const controls={};Object.keys(B.data.keys).forEach(k=>controls[k]=['left','right','block','crouch'].includes(k)?B.input.has(k):B.input.pressed(k));
        this.player.update(dt,this.enemy,controls,{weapon,spell,cost:spell.cost,onAction:a=>B.input.consume(a)});
        this.aiWait-=dt;
        const dist=this.player.x-this.enemy.x,abs=Math.abs(dist),behavior=variant.behavior;
        let ai={};
        this.blockHold=Math.max(0,this.blockHold-dt);
        if(this.blockHold>0)ai.block=true;
        const ideal=behavior==='tactical'?100:behavior==='defensive'?80:62;
        if(abs>ideal+(behavior==='tactical'?9:18)) ai[dist>0?'right':'left']=true;
        if(abs<ideal-24 && behavior==='tactical') ai[dist>0?'left':'right']=true;
        if(this.aiWait<=0){
          const threat=!!this.player.attack&&abs<125;
          const roll=Math.random();
          if(threat&&behavior==='defensive'&&roll<.65){this.blockHold=.28;ai.block=true;this.aiWait=.38;}
          else if(threat&&roll<.22){ai.dodge=true;this.aiWait=.55;}
          else if(abs<145 && this.enemy.energy>=35 && this.enemy.specialCd<=0 && roll<(this.phase===2?.36:.25)){
            ai.special=true;this.aiWait=.65;
          } else if(abs<110){
            ai[roll<.35?'punch':roll<.7?'kick':'focus']=true;
            this.aiWait=behavior==='aggressive' ? .22 : .4;
          } else this.aiWait=.12;
        }
        const phase=behavior==='boss'&&this.enemy.hp<this.enemy.maxHealth*.5?2:1;
        if(phase!==this.phase){this.phase=phase;this.spark(this.enemy.x,330,variant.color,true);}
        const wasAttacking=!!this.enemy.attack;
        this.enemy.update(dt,this.player,ai,{
          weapon:{speed:phase===2?1.12:1,reach:1,power:behavior==='boss' ? .82 : 1},
          spell:{cost:35,cooldown:4,power:behavior==='boss'?17:22,reach:145},cost:35
        });
        if(behavior==='boss'&&wasAttacking&&!this.enemy.attack){
          this.aiWait=Math.max(this.aiWait,phase===2 ? .24 : .32);
        }
        drawFightEffects(this.fx,[this.player,this.enemy],this.elapsed,B.settings.quality);
        // Keep fighters from occupying the same ground position.
        if(Math.abs(this.player.x-this.enemy.x)<35){
          const sign=this.player.x<this.enemy.x?-1:1;
          this.player.x=clamp(this.player.x+sign*35*dt,65,895);
          this.enemy.x=clamp(this.enemy.x-sign*35*dt,65,895);
        }
        B.updateHud(this.player,this.enemy,this.elapsed,phase);
        if(this.player.hp<=0||this.enemy.hp<=0){
          this.finishTime=1.15;B.input.reset();B.showKO?.(this.enemy.hp<=0);
        }
      }
    }
    B.audio.mode=id==='villain'?'boss':['tanha','priya'].includes(rival)?'fight-'+rival:'fight';B.input.reset();
    game=new Phaser.Game({
      type:Phaser.AUTO,width:960,height:480,parent:container,backgroundColor:'#160f20',
      scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},
      render:{antialias:B.settings.quality!=='Low',powerPreference:'low-power'},
      fps:{target:60,forceSetTimeOut:false},scene:FightScene,
      banner:false,audio:{noAudio:true}
    });
    B.stopCombat=()=>{ended=true;game.destroy(true);for(const key of Object.keys(atlasImages))delete atlasImages[key];B.input.reset();B.audio.mode='menu';B.releaseArt();};
  };
  B.portraitBlocked=()=>false;
})();
