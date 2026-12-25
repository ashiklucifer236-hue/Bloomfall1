(() => {
  const B=window.Bloom;
  const clamp=v=>Math.max(0,Math.min(1,v));
  class Soundscape {
    constructor(){
      this.ctx=null;this._mode='menu';this.step=0;this.timer=null;
      this.active=0;this.last=new Map();this.shot=-1;this.ducked=false;
    }
    get mode(){return this._mode;}
    set mode(value){
      if(value===this._mode)return;
      this._mode=value;this.step=0;this.shot=-1;
      if(!this.ctx)return;
      const old=this.layer,t=this.ctx.currentTime;
      this.layer=this.ctx.createGain();this.layer.gain.setValueAtTime(0,t);
      this.layer.gain.linearRampToValueAtTime(1,t+.45);this.layer.connect(this.buses.music);
      if(old){
        old.gain.cancelScheduledValues(t);old.gain.setTargetAtTime(0,t,.12);
        setTimeout(()=>old.disconnect(),1300);
      }
      this.tick();
    }
    unlock(){
      try{
        const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
        if(!this.ctx){
          const c=this.ctx=new AC();
          this.master=c.createGain();this.master.gain.value=.72;
          this.limit=c.createDynamicsCompressor();
          this.limit.threshold.value=-18;this.limit.knee.value=18;
          this.limit.ratio.value=5;this.limit.attack.value=.003;this.limit.release.value=.18;
          this.master.connect(this.limit);this.limit.connect(c.destination);
          this.buses={};
          for(const k of ['music','combat','abilities','ui','voice']){
            this.buses[k]=c.createGain();this.buses[k].connect(this.master);
          }
          this.layer=c.createGain();this.layer.connect(this.buses.music);
          this.noise=c.createBuffer(1,Math.ceil(c.sampleRate*.7),c.sampleRate);
          const d=this.noise.getChannelData(0);
          for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
          this.volume();
        }
        if(this.ctx.state!=='running'&&this.ctx.state!=='closed')this.ctx.resume().then(()=>this.tick()).catch(()=>{});
        if(!this.timer)this.timer=setInterval(()=>this.tick(),340);
      }catch{}
    }
    volume(){
      if(!this.ctx)return;
      const t=this.ctx.currentTime;
      for(const k of ['music','combat','abilities','ui','voice']){
        const level=clamp(B.settings[k])*(k==='music'?.23:k==='voice'?1:.65)*(k==='music'&&this.ducked?.35:1)*(k==='music'&&this.introExclusive?0:1);
        this.buses[k].gain.setTargetAtTime(level,t,.035);
      }
      this.updateIntroVolume();
    }
    attachIntroVideo(video){
      this.introVideo=video;
      // Local file URLs can be treated as opaque origins by Web Audio.
      if(this.ctx&&this.master&&location.protocol!=='file:'){
        try{
          this.introSource=this.ctx.createMediaElementSource(video);
          this.introGain=this.ctx.createGain();this.introGain.gain.value=0;
          this.introSource.connect(this.introGain);this.introGain.connect(this.master);
        }catch{}
      }
      this.updateIntroVolume();
    }
    setIntroState(exclusive,muted){
      this.introExclusive=exclusive;this.introMuted=muted;this.volume();
    }
    updateIntroVolume(){
      if(!this.introVideo)return;
      const level=this.introExclusive&&!this.introMuted?clamp(B.settings.music):0;
      if(this.introGain&&this.ctx){
        const gain=this.introGain.gain,t=this.ctx.currentTime;
        gain.cancelScheduledValues(t);gain.setTargetAtTime(level,t,.035);
        const remaining=this.introVideo.duration-this.introVideo.currentTime;
        if(level&&!this.introVideo.paused&&Number.isFinite(remaining)&&remaining>.25){
          gain.setValueAtTime(level,t+remaining-.18);
          gain.linearRampToValueAtTime(0,t+remaining);
        }
      }
      else{
        this.introVideo.muted=this.introMuted||!B.settings.music;
        try{this.introVideo.volume=clamp(B.settings.music);}catch{}
      }
    }
    detachIntroVideo(){
      this.introSource?.disconnect();this.introGain?.disconnect();
      this.introSource=null;this.introGain=null;this.introVideo=null;
      this.introExclusive=false;this.introMuted=false;this.volume();
    }
    duck(on){this.ducked=on;this.volume();}
    tone(bus,f,end,dur,level,type='sine',delay=0){
      const c=this.ctx;if(!c||c.state!=='running')return;
      const t=c.currentTime+.006+delay,o=c.createOscillator(),g=c.createGain();
      o.type=type;o.frequency.setValueAtTime(Math.max(20,f),t);
      o.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+dur);
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,level),t+Math.min(.018,dur*.18));
      g.gain.exponentialRampToValueAtTime(.0001,t+dur);
      o.connect(g);g.connect(bus);o.start(t);o.stop(t+dur+.01);
      o.onended=()=>{o.disconnect();g.disconnect();};
    }
    sweep(bus,from,to,dur,level,type='bandpass',delay=0){
      const c=this.ctx;if(!c||c.state!=='running')return;
      const t=c.currentTime+.006+delay,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
      s.buffer=this.noise;f.type=type;f.Q.value=.8;
      f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+dur);
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(level,t+Math.min(.025,dur*.2));
      g.gain.exponentialRampToValueAtTime(.0001,t+dur);
      s.connect(f);f.connect(g);g.connect(bus);s.start(t,Math.random()*.05,dur);
      s.onended=()=>{s.disconnect();f.disconnect();g.disconnect();};
    }
    effect(kind='click'){
      const c=this.ctx;if(!c||c.state!=='running'||document.hidden)return;
      const ui=['click','select-afifa','select-maliha','select-tanha','select-priya'].includes(kind);
      const hit=['hit','light-hit','heavy-hit','magic-hit','critical','block','ko','afifa-fan','maliha-light','maliha-heavy','maliha-dual','maliha-dash','maliha-guard','tanha-crescent','tanha-heavy','tanha-step','priya-break'].includes(kind);
      const category=ui?'ui':hit?'combat':'abilities',bus=this.buses[category];
      const now=c.currentTime,previous=this.last.get(kind)??-10;
      if(now-previous<(ui?.035:.055))return;
      this.last.set(kind,now);
      const p=.94+Math.random()*.12;
      const tone=(f,e,d,l,t='sine',delay=0)=>this.tone(bus,f*p,e*p,d,l,t,delay);
      const sweep=(f,e,d,l,t='bandpass',delay=0)=>this.sweep(bus,f,e,d,l,t,delay);
      switch(kind){
        case 'click': tone(650,510,.075,.11);break;
        case 'select-afifa': tone(740,990,.24,.13);tone(1100,1320,.28,.06,'sine',.04);sweep(3300,1600,.12,.07);break;
        case 'select-maliha': sweep(2800,500,.16,.15);tone(240,110,.2,.16,'triangle');break;
        case 'select-tanha': sweep(4600,480,.2,.16);tone(190,85,.24,.13,'triangle');break;
        case 'select-priya': tone(440,660,.26,.13,'triangle');tone(880,990,.3,.07,'sine',.04);break;
        case 'tanha-crescent': sweep(5200,700,.12,.2);tone(250,130,.14,.09);break;
        case 'tanha-heavy': sweep(3900,340,.23,.23);tone(140,42,.25,.22,'triangle');break;
        case 'tanha-step': sweep(2500,190,.18,.2);tone(160,55,.2,.14);break;
        case 'tanha-void': sweep(4200,280,.32,.24);tone(170,36,.35,.25,'triangle');break;
        case 'priya-guard': tone(410,620,.22,.14,'triangle');sweep(1000,2500,.18,.09);break;
        case 'priya-burst': sweep(2700,700,.18,.22);tone(220,80,.2,.2,'triangle');break;
        case 'priya-flare': case 'priya-break': sweep(3600,360,.4,.26);tone(150,32,.45,.32,'triangle');tone(660,330,.3,.1,'sine',.04);break;
        case 'afifa-fan': sweep(3800,1200,.14,.19);tone(490,390,.11,.055);break;
        case 'afifa-palette': sweep(1800,5100,.24,.13);tone(820,1080,.2,.1);tone(1170,1480,.22,.065,'sine',.05);break;
        case 'afifa-shield': sweep(900,2400,.38,.12);tone(270,530,.42,.16);tone(800,1060,.35,.07,'sine',.06);break;
        case 'maliha-light': sweep(6200,900,.105,.23);tone(410,180,.085,.08,'triangle');break;
        case 'maliha-heavy': sweep(3200,450,.25,.24);tone(160,48,.25,.25,'triangle');break;
        case 'maliha-dual': sweep(5400,850,.13,.21);sweep(4700,650,.16,.19,'bandpass',.1);break;
        case 'maliha-blossom': sweep(5800,700,.17,.22);tone(860,1200,.22,.09,'sine',.05);break;
        case 'maliha-dash': sweep(2100,220,.18,.2);tone(175,60,.2,.13);sweep(500,1500,.12,.08,'bandpass',.09);break;
        case 'maliha-guard': sweep(3800,1500,.1,.12);tone(390,260,.11,.09,'triangle');break;
        case 'maliha-moon': sweep(1300,330,.4,.23);tone(120,32,.46,.3,'triangle');tone(570,240,.3,.12,'sine',.06);break;
        case 'light-hit': case 'hit': sweep(4300,900,.09,.22);tone(170,72,.12,.22,'triangle');break;
        case 'heavy-hit': sweep(2500,460,.18,.3);tone(125,35,.27,.36,'triangle');break;
        case 'magic-hit': sweep(5200,1100,.23,.23);tone(680,240,.23,.13);tone(940,480,.2,.08,'sine',.025);break;
        case 'critical': sweep(6000,700,.2,.28);tone(210,40,.3,.33,'triangle');tone(920,440,.2,.1,'sine',.02);break;
        case 'block': sweep(5100,1900,.12,.2);tone(690,390,.16,.17,'triangle');break;
        case 'ko': sweep(2600,220,.46,.3);tone(110,28,.65,.45,'triangle');tone(370,120,.44,.16,'sine',.04);break;
        case 'win': tone(523,523,.32,.13);tone(784,784,.4,.1,'sine',.12);break;
        default: sweep(1800,450,.15,.12);tone(230,120,.17,.12,'triangle');
      }
    }
    reveal(id,shot){
      this.mode='reveal-'+id;
      if(this.shot!==shot){this.shot=shot;this.effect(({afifa:'afifa-palette',maliha:'maliha-blossom',tanha:'tanha-void',priya:'priya-flare'})[id]||'click');}
    }
    tick(){
      if(!this.ctx||this.ctx.state!=='running'||document.hidden||!this.layer||!B.settings.music)return;
      const af=this.mode.includes('afifa'),ma=this.mode.includes('maliha');
      const chords=this.mode.includes('tanha')?[[98,116.54,146.83],[92.5,110,138.59],[87.31,103.83,130.81],[98,138.59,164.81]]:
        this.mode.includes('priya')?[[164.81,207.65,246.94],[146.83,185,220],[130.81,164.81,196],[146.83,185,246.94]]:
        af?[[146.83,174.61,220],[130.81,155.56,196],[116.54,146.83,174.61],[130.81,164.81,196]]:
        ma||this.mode==='boss'?[[110,130.81,164.81],[103.83,123.47,155.56],[98,116.54,146.83],[110,155.56,196]]:
        [[130.81,164.81,196],[146.83,174.61,220],[116.54,146.83,174.61],[130.81,155.56,196]];
      const n=this.step++,ch=chords[Math.floor(n/8)%4],b=this.layer;
      const f=ch[[0,2,1,2,0,1,2,1][n%8]]*(af?2:1);
      this.tone(b,f,f,af?.95:.55,.11,af?'sine':'triangle');
      if(n%4===0){this.tone(b,ch[0]/2,ch[0]/2,1.3,.15,'sine');for(const p of ch)this.tone(b,p,p,1.5,.035,'triangle');}
      if((ma||this.mode==='fight'||this.mode==='boss')&&n%2===0)this.sweep(b,430,120,.1,.09,'lowpass');
      if(n%4===0)this.sweep(b,650,360,.62,.025,'lowpass');
    }
  }
  B.audio=new Soundscape();
  let voiceAudio=null,voiceNode=null,token=0;
  B.stopNarration=()=>{
    token++;if(voiceAudio){voiceAudio.pause();voiceAudio=null;}if(voiceNode){voiceNode.disconnect();voiceNode=null;}
    if('speechSynthesis' in window)window.speechSynthesis.cancel();
    B.audio.duck(false);
  };
  B.trailerNarrate=(id,shot,text,done)=>{
    B.stopNarration();const n=token,src=B.voices?.[id+'-'+shot];
    if(!B.settings.trailerVoice||!src)return false;
    let finished=false;
    const finish=()=>{if(n!==token||finished)return;finished=true;if(voiceNode){voiceNode.disconnect();voiceNode=null;}voiceAudio=null;B.audio.duck(false);done();};
    voiceAudio=new Audio(src);
    if(B.audio.ctx&&B.audio.buses){
      try{voiceNode=B.audio.ctx.createMediaElementSource(voiceAudio);voiceNode.connect(B.audio.buses.voice);}
      catch{voiceAudio.volume=clamp(B.settings.voice);}
    }else voiceAudio.volume=clamp(B.settings.voice);
    voiceAudio.onended=finish;voiceAudio.onerror=finish;
    voiceAudio.play().then(()=>{if(n===token)B.audio.duck(true);}).catch(finish);
    return true;
  };
  B.narrate=text=>{
    B.stopNarration();
    if(B.settings.narration&&'speechSynthesis' in window){
      const s=new SpeechSynthesisUtterance(text);s.rate=.95;s.volume=clamp(B.settings.voice);
      window.speechSynthesis.speak(s);
    }
  };
  document.addEventListener('pointerdown',()=>B.audio.unlock(),true);
  document.addEventListener('keydown',()=>B.audio.unlock(),true);
  document.addEventListener('visibilitychange',()=>{
    const c=B.audio.ctx;if(!c)return;
    if(document.hidden&&c.state==='running')c.suspend().catch(()=>{});
    else if(!document.hidden&&c.state!=='running'&&c.state!=='closed')c.resume().then(()=>B.audio.tick()).catch(()=>{});
  });
})();
