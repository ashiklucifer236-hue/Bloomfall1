(() => {
  const B=window.Bloom,root=document.getElementById('intro-root'),clips=B.introClips;
  let session=null,generation=0;
  const $=(s)=>root.querySelector(s);
  function stop(){
    const s=session;if(!s)return;
    session=null;generation++;
    clearInterval(s.watchdog);clearTimeout(s.waitTimer);clearTimeout(s.controlsTimer);clearTimeout(s.noticeTimer);
    s.prefetch?.controller.abort();
    if(s.prefetch?.url)URL.revokeObjectURL(s.prefetch.url);
    const v=s.video;
    v.onplaying=v.onended=v.onerror=v.onwaiting=v.onstalled=v.ontimeupdate=v.onprogress=null;
    v.pause();v.removeAttribute('src');v.load();
    if(s.currentUrl)URL.revokeObjectURL(s.currentUrl);
    B.audio.detachIntroVideo();
    if(document.fullscreenElement===root)document.exitFullscreen?.().catch(()=>{});
    root.onclick=root.onkeydown=root.onpointerdown=root.onpointermove=root.onfocusin=null;
    root.innerHTML='';document.body.classList.remove('intro-active');
    document.getElementById('app').inert=false;
  }
  function finish(){
    const s=session;if(!s)return;
    const complete=s.complete;
    B.settings.introSeen=true;B.saveSettings();stop();complete();
  }
  function status(message,kind=''){
    const el=$('.intro-status');if(!el)return;
    el.textContent=message;el.dataset.kind=kind;el.hidden=!message;
  }
  function fullscreenNotice(s){
    if(session!==s)return;
    status('Full screen is unavailable in this browser.','notice');
    clearTimeout(s.noticeTimer);
    s.noticeTimer=setTimeout(()=>{if(session===s&&$('.intro-status').dataset.kind==='notice')status('');},2500);
  }
  function controls(){
    const s=session;if(!s)return;
    const pause=$('[data-intro=pause]'),mute=$('[data-intro=mute]');
    pause.textContent=['paused','blocked'].includes(s.phase)?'Resume':'Pause';
    mute.textContent=s.muted?'Unmute':'Mute';
    mute.setAttribute('aria-pressed',String(s.muted));
  }
  function showControls(){
    const s=session;if(!s)return;
    clearTimeout(s.controlsTimer);
    const player=$('.intro-player'),toggle=$('[data-intro=controls]');
    if(player.classList.contains('controls-quiet')){
      player.classList.remove('controls-quiet');toggle.textContent='Hide controls';toggle.setAttribute('aria-expanded','true');
    }
    if(s.phase==='playing')s.controlsTimer=setTimeout(()=>{
      if(session!==s||s.phase!=='playing'||root.querySelector(':focus-visible'))return;
      hideControls();
    },3500);
  }
  function hideControls(){
    if(!session)return;
    clearTimeout(session.controlsTimer);
    $('.intro-player').classList.add('controls-quiet');
    const toggle=$('[data-intro=controls]');toggle.textContent='Show controls';toggle.setAttribute('aria-expanded','false');
  }
  function progress(){
    const s=session;if(!s)return;
    const total=clips.reduce((a,c)=>a+c.duration,0);
    const elapsed=clips.slice(0,s.index).reduce((a,c)=>a+c.duration,0)+Math.min(clips[s.index].duration,s.video.currentTime||0);
    $('.intro-progress i').style.width=(elapsed/total*100)+'%';
    $('.intro-progress').setAttribute('aria-valuenow',String(Math.round(elapsed/total*100)));
  }
  function prefetch(index){
    const s=session;if(!s||index>=clips.length||s.prefetch||!/^https?:$/.test(location.protocol))return;
    const controller=new AbortController(),p={index,controller,url:null};s.prefetch=p;
    const poster=new Image();poster.src=clips[index].poster;p.poster=poster;
    fetch(clips[index].src,{signal:controller.signal}).then(r=>{
      if(!r.ok)throw Error('Preload failed');
      if(Number(r.headers.get('content-length'))>8*1024*1024)throw Error('Preload too large');
      return r.blob();
    }).then(blob=>{
      if(session!==s||s.prefetch!==p||controller.signal.aborted||blob.size>8*1024*1024)return;
      p.url=URL.createObjectURL(blob.type==='video/mp4'?blob:new Blob([blob],{type:'video/mp4'}));
    }).catch(()=>{});
  }
  function fail(message='This clip could not be played.'){
    const s=session;if(!s||s.phase==='error')return;
    s.phase='error';s.video.pause();B.audio.setIntroState(true,s.muted);
    $('.intro-stage').classList.remove('has-frame');status(message,'error');showControls();
    $('.intro-recovery').hidden=false;controls();
  }
  function play(){
    const s=session;if(!s)return;
    s.phase='loading';s.lastProgress=performance.now();s.videoMark=-1;s.bufferMark=-1;
    $('.intro-recovery').hidden=true;status('');controls();
    B.audio.setIntroState(clips[s.index].audio||s.muted,s.muted);
    const serial=s.serial;
    // Called directly from the initiating button handler for the first clip.
    const promise=s.video.play();
    if(promise)promise.catch(e=>{
      if(session!==s||s.serial!==serial||['paused','error'].includes(s.phase))return;
      if(e.name==='NotAllowedError'){
        s.phase='blocked';B.audio.setIntroState(true,s.muted);
        status('Tap Resume to allow playback.','blocked');controls();showControls();
      }else if(e.name!=='AbortError')fail();
    });
    s.waitTimer=setTimeout(()=>{if(session===s&&s.phase==='loading')status('Loading clip…','loading');},500);
  }
  function load(index){
    const s=session;if(!s)return;
    if(index>=clips.length){finish();return;}
    const previous=s.currentUrl,p=s.prefetch;
    let url=null;
    if(p&&p.index===index&&p.url){url=p.url;p.url=null;}
    if(p){p.controller.abort();if(p.url)URL.revokeObjectURL(p.url);s.prefetch=null;}
    s.index=index;s.serial++;s.currentUrl=url;s.phase='loading';
    const clip=clips[index],stage=$('.intro-stage');
    stage.className='intro-stage '+clip.id;
    stage.style.setProperty('--ratio',clip.width/clip.height);
    stage.classList.remove('has-frame');
    $('.intro-poster').src=clip.poster;
    $('.intro-name').textContent=clip.name;$('.intro-title').textContent=clip.title;
    $('.intro-count').textContent='Character '+(index+1)+' / '+clips.length;
    $('.intro-live').textContent=clip.name+' — '+clip.title;
    s.video.setAttribute('aria-label',clip.name+' introduction video');
    s.video.src=url||clip.src;s.video.load();
    if(previous)URL.revokeObjectURL(previous);
    B.audio.mode='intro-'+clip.id;progress();play();
  }
  function pause(){
    const s=session;if(!s)return;
    s.phase='paused';s.video.pause();B.audio.setIntroState(true,s.muted);
    status('Paused','paused');controls();
  }
  function togglePause(){
    const s=session;if(!s)return;
    if(['paused','blocked'].includes(s.phase))play();
    else if(s.phase!=='error')pause();
  }
  function start(complete,openSettings){
    if(session)stop();
    const id=++generation;
    root.innerHTML=`<section class="intro-player" role="dialog" aria-modal="true" aria-label="Bloomfall character introduction">
      <header class="intro-header"><span class="intro-brand">${B.flower} BLOOMFALL</span><span class="intro-count"></span></header>
      <div class="intro-stage-wrap"><div class="intro-stage"><img class="intro-poster" alt=""><video playsinline webkit-playsinline preload="auto"></video>
        <div class="intro-nameplate" aria-hidden="true"><strong class="intro-name"></strong><span class="intro-title"></span></div>
        <div class="intro-message"><p class="intro-status" role="status" hidden></p>
          <div class="intro-recovery" hidden><button data-intro="retry">Retry</button><button data-intro="continue">Continue to selection</button></div></div>
      </div></div>
      <div class="intro-live sr-only" aria-live="polite"></div>
      <footer class="intro-footer"><div class="intro-progress" role="progressbar" aria-label="Introduction progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>
        <div class="intro-controls"><button data-intro="pause">Pause</button><button data-intro="mute" aria-pressed="false">Mute</button>
          <button data-intro="replay">Replay</button><button data-intro="settings">Settings</button>
          <button data-intro="fullscreen" hidden>Full screen</button><button data-intro="controls" aria-expanded="true">Hide controls</button>
          <button class="intro-skip" data-intro="skip">Skip introduction</button></div></footer>
    </section>`;
    const video=$('video');
    const s=session={id,complete,openSettings,video,index:0,serial:0,phase:'loading',muted:false,
      prefetch:null,currentUrl:null,backgroundResume:false,settingsResume:false,lastProgress:performance.now()};
    window.scrollTo(0,0);
    document.body.classList.add('intro-active');document.getElementById('app').inert=true;
    B.audio.attachIntroVideo(video);
    video.onplaying=()=>{
      if(session!==s||['paused','error'].includes(s.phase))return;
      s.phase='playing';s.lastProgress=performance.now();clearTimeout(s.waitTimer);
      B.audio.updateIntroVolume();
      $('.intro-stage').classList.add('has-frame');status('');controls();showControls();prefetch(s.index+1);
    };
    video.onended=()=>{if(session===s&&video.ended&&s.phase==='playing')load(s.index+1);};
    video.onerror=()=>{if(session===s&&video.error&&!['paused','error'].includes(s.phase))fail();};
    video.onwaiting=video.onstalled=()=>{
      if(session!==s||!['playing','loading'].includes(s.phase))return;
      clearTimeout(s.waitTimer);s.waitTimer=setTimeout(()=>{
        if(session===s&&video.readyState<3&&['playing','loading'].includes(s.phase))status('Buffering…','loading');
      },500);
    };
    video.ontimeupdate=()=>{if(session===s){progress();if(s.phase==='playing'&&video.readyState>=3&&$('.intro-status').dataset.kind!=='notice')status('');}};
    video.onprogress=()=>{};
    s.watchdog=setInterval(()=>{
      if(session!==s||document.hidden||!['loading','playing'].includes(s.phase))return;
      const time=video.currentTime||0,buffer=video.buffered.length?video.buffered.end(video.buffered.length-1):0;
      if(time!==s.videoMark||buffer!==s.bufferMark){s.videoMark=time;s.bufferMark=buffer;s.lastProgress=performance.now();}
      else if(performance.now()-s.lastProgress>15000)fail('Playback stopped responding.');
    },1000);
    const fullscreen=$('[data-intro=fullscreen]');
    fullscreen.hidden=!(document.fullscreenEnabled&&root.requestFullscreen);
    root.onpointerdown=e=>{
      if(session===s&&(e.target.closest('.intro-stage')||!$('.intro-player').classList.contains('controls-quiet'))&&
        !e.target.closest('[data-intro=controls]'))showControls();
    };
    root.onpointermove=e=>{
      if(session===s&&e.pointerType==='mouse'&&(e.target.closest('.intro-stage')||!$('.intro-player').classList.contains('controls-quiet')))showControls();
    };
    root.onfocusin=e=>{
      if(session===s&&e.target.matches(':focus-visible')&&!e.target.matches('[data-intro=controls]')&&
        !$('.intro-player').classList.contains('controls-quiet'))showControls();
    };
    root.onclick=e=>{
      const action=e.target.closest('[data-intro]')?.dataset.intro;if(!action||session!==s)return;
      if(action==='skip'||action==='continue')finish();
      else if(action==='controls'){
        if($('.intro-player').classList.contains('controls-quiet'))showControls();else hideControls();
      }
      else if(action==='pause')togglePause();
      else if(action==='mute'){
        s.muted=!s.muted;B.audio.setIntroState(clips[s.index].audio||s.muted||s.phase!=='playing',s.muted);controls();
      }else if(action==='replay'){s.video.pause();load(0);}
      else if(action==='retry')load(s.index);
      else if(action==='settings'){
        s.settingsResume=['playing','loading'].includes(s.phase);pause();
        if(document.fullscreenElement===root){
          document.exitFullscreen().then(()=>{if(session===s)openSettings();}).catch(()=>{
            if(session!==s)return;
            if(s.settingsResume){s.settingsResume=false;play();}
            fullscreenNotice(s);
          });
        }else openSettings();
      }else if(action==='fullscreen'){
        if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>fullscreenNotice(s));
        else root.requestFullscreen?.().catch(()=>fullscreenNotice(s));
      }
    };
    root.onkeydown=e=>{
      if(e.key==='Escape'&&!document.fullscreenElement){e.preventDefault();finish();return;}
      if(e.key==='Tab'){
        const list=[...root.querySelectorAll('button')].filter(b=>!b.hidden&&b.getClientRects().length);
        if(!list.length)return;
        if(e.shiftKey&&document.activeElement===list[0]){e.preventDefault();list.at(-1).focus();}
        else if(!e.shiftKey&&document.activeElement===list.at(-1)){e.preventDefault();list[0].focus();}
      }
    };
    $('[data-intro=pause]').focus({preventScroll:true});
    load(0);
  }
  document.addEventListener('visibilitychange',()=>{
    const s=session;if(!s)return;
    if(document.hidden){
      s.backgroundResume=['playing','loading'].includes(s.phase);
      if(s.backgroundResume)pause();
    }else if(s.backgroundResume){
      s.backgroundResume=false;play();
    }
  });
  document.addEventListener('fullscreenchange',()=>{
    const button=$('[data-intro=fullscreen]');
    if(button)button.textContent=document.fullscreenElement===root?'Exit full screen':'Full screen';
  });
  B.intro={
    start,stop,get active(){return !!session;},
    resumeFromSettings(){
      const s=session;if(!s)return;
      if(s.settingsResume){
        s.settingsResume=false;
        if(document.hidden)s.backgroundResume=true;else play();
      }
    }
  };
})();
