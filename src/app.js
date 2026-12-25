(() => {
  const B=window.Bloom, app=document.getElementById('app'), modal=document.getElementById('modal-root');
  const d=B.data, I=B.icon, F=B.flower;
  const state={page:'home',preview:'afifa',selection:'afifa',archive:'characters',item:'afifa',mission:'echo',scene:0,frames:[],timer:null,modal:null,bind:null};
  const nav=[
    ['characters','person','Character Archive','Meet the two leads'],
    ['rivals','atlas','Rival Atlas','Explore the timelines'],
    ['weapons','armory','Armory','Inspect magical focuses'],
    ['spells','spell','Abilities','Equip your spells'],
    ['story','book','Story Archive','Revisit the narrative']
  ];
  const btn=(label,action,cls='secondary',icon='')=>`<button class="btn ${cls}" data-action="${action}">${icon?I(icon,18):''}<span>${label}</span></button>`;
  const art=(id,type='hero')=>B.art[id+'-'+type];
  const petals=()=>`<div class="petals" aria-hidden="true">${Array.from({length:16},(_,i)=>`<i style="--x:${(i*37+9)%100}%;--y:${(i*23+7)%100}%;--delay:-${i*1.3}s;--dur:${12+i%5}s"></i>`).join('')}</div>`;
  const backdrop=(id='afifa',arena=0)=>`<div class="scene-art"><canvas data-arena="${arena}"></canvas>${petals()}<img class="scene-figure" src="${art(id)}" alt=""></div>`;
  function header(){
    return `<header class="topbar"><button class="brand" data-action="home" aria-label="Bloomfall home"><span class="brand-mark">${F}</span><span class="brand-word">BLOOMFALL<small>THE FRACTURED VEIL</small></span></button>
      <div class="top-actions"><span class="edition"><i></i> LOCAL EDITION</span>
      <button class="icon-btn" data-action="sound" aria-label="${B.settings.music?'Mute music':'Enable music'}" title="Toggle music">${I(B.settings.music?'sound':'mute',20)}</button>
      <button class="icon-btn" data-action="settings" aria-label="Settings" title="Settings">${I('settings',21)}</button></div></header>`;
  }
  function footer(){
    return `<footer class="footer"><span> B LO O M F A L L <b>·</b> PROLOGUE BUILD</span><span> ${I('diamond',12)} Progress stays on this device</span></footer>`;
  }
  let mountedPage='';
  function mount(html,cls=''){
    app.innerHTML=header()+`<main class="${cls}">${html}</main>`+footer();
    B.mountArt();
    if(mountedPage!==state.page){window.scrollTo(0,0);mountedPage=state.page;}
  }
  function home(){
    const id=state.preview,c=d.characters[id],other=id==='afifa'?'maliha':'afifa';
    mount(`<section class="home-hero">
      <div class="hero-art"><canvas data-arena="0"></canvas>${petals()}<div class="hero-halo"></div><img class="hero-figure" src="${art(id)}" alt="${c.name} character artwork"></div>
      <div class="hero-copy"><div class="eyebrow"><span class="rule"></span> A CINEMATIC FIGHTING GAME</div>
      <h1>The Fractured<br><em>Veil</em></h1>
      <p>Two lives. Countless timelines. Choose your fighter and uncover the truth behind a world in bloom.</p>
      <div class="hero-actions">${btn('New Game','select','primary','arrow')}${btn('Continue','continue','secondary','play')}${btn('Replay introduction','replay-intro','secondary','play')}</div>
      <div class="hero-note">${I(B.save?'check':'diamond',14)} ${B.save?'Journey saved on this device':'A new journey awaits'}</div></div>
      <div class="hero-caption"><div><small>CHARACTER STUDY</small><strong>${c.name}</strong></div><span class="caption-index">${id==='afifa'?'01':'02'} / 02</span>
      <button class="icon-btn" data-action="preview" aria-label="Preview ${d.characters[other].name}">${I('arrow',18)}</button></div>
    </section>
    <section class="archive-links"><div class="section-heading"><div class="eyebrow"><span class="rule"></span> THE COLLECTION</div><span>Explore the world</span></div>
    <div class="link-grid">${nav.map(([key,icon,title,sub])=>`<button class="link-card" data-action="archive" data-id="${key}"><span class="card-icon">${I(icon,25)}</span><span class="card-copy"><strong>${title}</strong><small>${sub}</small></span><span class="card-arrow">${I('chevron',15)}</span></button>`).join('')}</div></section>`,'home');
  }
  function selection(){
    const id=state.selection,c=d.characters[id];B.audio.mode='selection-'+id;
    mount(`<div class="page-heading selection-heading"><div class="eyebrow"><span class="rule"></span> BLOOMFALL · NEW JOURNEY</div>
      <h1>Choose your fighter</h1></div>
      <div class="fighter-tabs" aria-label="Choose a fighter">${Object.entries(d.characters).map(([key,v],i)=>`<button class="fighter-tab ${key===id?'active':''}" data-action="choose" data-id="${key}" aria-pressed="${key===id}">
        <img src="${art(key,'portrait')}" alt=""><span><small>0${i+1} · ${v.role}</small><strong>${v.name}</strong></span>${key===id?I('check',18):I('chevron',18)}</button>`).join('')}</div>
      <section class="fighter-select ${id}" aria-label="Character selection">
        <div class="fighter-stage"><canvas data-arena="${id==='afifa'?0:2}"></canvas>${petals()}
          <div class="stage-halo"></div><img src="${art(id)}" alt="${c.name} character artwork">
          ${state.selectionOpening?'<div class="selection-mark" aria-hidden="true">'+F+' BLOOMFALL</div>':''}
          <span class="stage-index">${id==='afifa'?'01':'02'} / 02</span></div>
        <div class="fighter-info"><div class="eyebrow">${c.role}</div><h2>${c.name}</h2><em>${c.title}</em>
          <p>${c.description}</p><div class="tags"><span>${c.style}</span><span>${c.weapon}</span></div>
          <div class="ability-preview"><small>ABILITIES</small><span>${c.abilities.join(' · ')}</span></div>
          ${btn('Begin as '+c.name,'begin','primary','arrow')}</div>
      </section>
      <div class="page-actions">${btn('Back','home','secondary','left')}<button class="text-btn" data-action="reveal-start">↺ Watch full introductions</button></div>`,'inner selection-page');
    state.selectionOpening=false;
  }
  function makeFrames(id){
    const rival=id==='afifa'?'maliha':'afifa';
    return [...d.characters[id].story.map(([title,text])=>({id,title,text,chapter:'I · The chosen path',arena:0})),
      ...d.characters[rival].story.map(([title,text])=>({id:rival,title,text,chapter:'II · The other path',arena:2})),
      {id:rival,title:'A fracture opens',text:'Beyond the veil, another version of '+d.characters[rival].name+' waits. The first encounter will decide which history can continue.',chapter:'III · The fractured veil',arena:3}];
  }
  function cinematic(frames,mode){
    B.audio.mode='story';state.frames=frames;state.scene=0;state.cineMode=mode;state.page='cinematic';showFrame();
  }
  function startReveals(){cinematic(B.revealFrames(),'reveal');}
  function revealFrame(f){
    const af=f.id==='afifa',total=state.frames.length;
    const previous=app.querySelector('.trailer'),started=performance.now();
    let ghost=null;
    if(previous&&B.settings.motion){
      ghost=previous.cloneNode(true);ghost.setAttribute('aria-hidden','true');ghost.inert=true;
      const originals=previous.querySelectorAll('canvas');
      ghost.querySelectorAll('canvas').forEach((canvas,i)=>canvas.getContext('2d').drawImage(originals[i],0,0));
      ghost.classList.add('trailer-previous');
    }
    const figure=f.shot===2?`<div class="trailer-stage rig-stage"><canvas class="trailer-rig" width="880" height="800"></canvas><canvas class="trailer-fx" width="880" height="800"></canvas></div>`:
      `<div class="trailer-stage ${f.shot===1?'portrait-stage':'figure-stage'}"><img src="${art(f.id,f.shot===1?'portrait':'hero')}" alt=""></div>`;
    app.innerHTML=`<main class="trailer ${f.id} shot-${f.shot}" aria-label="${d.characters[f.id].name} introduction">
      <div class="trailer-bg"><canvas data-arena="${f.arena}"></canvas></div>
      <div class="trailer-light"></div>${petals()}${figure}
      ${f.shot===1?`<div class="trailer-detail ${f.id}" style="--detail-art:url('${art(f.id)}')"><span>${d.characters[f.id].weapon}</span></div>`:''}
      <div class="trailer-top"><span class="trailer-brand">${F} BLOOMFALL</span><div>
        <button class="skip-btn" data-action="reveal-voice" ${Object.keys(B.voices||{}).length?'':'disabled'}>${Object.keys(B.voices||{}).length?(B.settings.trailerVoice?'Voice on':'Voice off'):'Voice unavailable'}</button>
        <button class="skip-btn" data-action="cine-skip">Skip introductions</button></div></div>
      <div class="trailer-copy"><div class="eyebrow"><span class="rule"></span> CHARACTER ${af?'01':'02'} · ${f.chapter}</div>
      <h1>${f.title}</h1>${f.shot===3?`<div class="trailer-role">${f.role}</div>`:''}
      ${f.shot===2?`<div class="trailer-abilities">${d.characters[f.id].abilities.slice(0,3).join(' · ')}</div>`:''}
      <p class="trailer-subtitle">${f.text}</p>
      <div class="trailer-controls"><span>${String(f.shot+1).padStart(2,'0')} / 04</span>
      <div class="progress-dots">${[0,1,2,3].map(i=>`<i class="${i<=f.shot?'lit':''}"></i>`).join('')}</div>
      ${btn(f.shot===3?(af?'Next character':'Choose fighter'):'Next scene','cine-next','primary','arrow')}
      <button class="text-btn" data-action="reveal-replay">Replay</button>
      ${af?'<button class="text-btn" data-action="reveal-next-character">Next character</button>':''}</div></div>
      <div class="trailer-progress" style="--duration:8s"></div></main>`;
    if(ghost){app.appendChild(ghost);setTimeout(()=>ghost.remove(),650);}
    B.mountArt();
    B.audio.reveal(f.id,f.shot);
    const rig=app.querySelector('.trailer-rig'),fx=app.querySelector('.trailer-fx');
    if(rig){
      const c=rig.getContext('2d'),v=fx.getContext('2d'),start=performance.now();let last=0;
      c.setTransform(2,0,0,2,0,0);v.setTransform(2,0,0,2,0,0);
      const animate=now=>{
        if(!rig.isConnected)return;
        if(now-last>32){
          const t=(now-start)/1000,progress=B.settings.motion?(t%7)/7:.62,p=B.showcaseMotion(f.id,progress,t);
          c.clearRect(0,0,440,400);v.clearRect(0,0,440,400);
          B.drawRig(c,f.id,p,t);B.drawShowcaseFX(v,f.id,p,t);last=now;
        }
        requestAnimationFrame(animate);
      };requestAnimationFrame(animate);
    }
    const scene=state.scene;
    const spoken=B.trailerNarrate(f.id,f.shot,f.text,()=>{
      if(state.page==='cinematic'&&state.cineMode==='reveal'&&state.scene===scene&&B.settings.motion){
        clearTimeout(state.timer);
        const min=f.shot===2?7200:4400;
        state.timer=setTimeout(nextFrame,Math.max(1400,min-(performance.now()-started)));
      }
    });
    state.timer=setTimeout(nextFrame,spoken?12000:4600);
  }
  function showFrame(){
    clearTimeout(state.timer);
    const f=state.frames[state.scene],total=state.frames.length;
    if(f.kind==='reveal'){revealFrame(f);return;}
    if(f.voice){
      B.audio.reveal(f.id,0);
      if(!B.trailerNarrate(f.id,0,f.text,()=>{}))B.narrate(f.title+'. '+f.text);
    }else B.narrate(f.title+'. '+f.text);
    mount(`<section class="cinematic">${safeBackdrop(f)}
      <div class="cine-content"><div class="eyebrow"><span class="rule"></span> ${f.chapter}</div><h1>${f.title}</h1><p>${f.text}</p>
      <div class="cine-controls"><span class="scene-count">${String(state.scene+1).padStart(2,'0')} / ${String(total).padStart(2,'0')}</span>
      <div class="progress-dots">${state.frames.map((_,i)=>`<i class="${i<=state.scene?'lit':''}"></i>`).join('')}</div>
      ${btn(state.scene===total-1?'Finish':'Next','cine-next','primary','arrow')}</div></div>
      <button class="skip-btn" data-action="cine-skip">Skip sequence</button></section>`,'inner cine-wrap');
    if(B.settings.motion) state.timer=setTimeout(nextFrame,16000);
  }
  function nextFrame(){
    if(state.page!=='cinematic') return;
    clearTimeout(state.timer);
    if(state.scene<state.frames.length-1){state.scene++;showFrame();}
    else finishCine();
  }
  function finishCine(){
    clearTimeout(state.timer);B.stopNarration();
    if(state.cineMode==='opening'){
      if(B.save){B.save.introDone=true;B.save.archive=[...new Set([...B.save.archive,'opening'])];B.persist();}
      state.mission='echo';map();
    } else if(state.cineMode==='reveal'){
      state.page='select';selection();
    } else if(state.cineMode==='entrance') startFight();
    else if(state.cineMode==='victory') map();
    else if(state.cineMode==='replay'&&state.replayArchive){state.page='archive';B.audio.mode='menu';archive();}
    else home();
  }
  function showcase(){
    const id=B.save.character,c=d.characters[id];state.page='showcase';B.audio.mode='reveal-'+id;
    app.innerHTML=`<main class="trailer showcase ${id}"><div class="trailer-bg"><canvas data-arena="${id==='afifa'?0:2}"></canvas></div>
      <div class="trailer-light"></div>${petals()}<div class="trailer-stage rig-stage"><canvas class="trailer-rig" width="880" height="800"></canvas><canvas class="trailer-fx" width="880" height="800"></canvas></div>
      <div class="trailer-top"><span class="trailer-brand">${F} BLOOMFALL</span><button class="skip-btn" data-action="showcase-skip">Enter battle ${I('arrow',16)}</button></div>
      <div class="trailer-copy"><div class="eyebrow"><span class="rule"></span> ${c.role}</div><h1>${c.name}</h1><p class="trailer-subtitle">${B.reveals[id][2][1]}</p>
      <div class="trailer-controls">${btn('Enter battle','showcase-skip','primary','arrow')}</div></div></main>`;
    B.mountArt();B.audio.effect(id==='afifa'?'afifa-palette':'maliha-blossom');
    const rig=app.querySelector('.trailer-rig'),fx=app.querySelector('.trailer-fx'),r=rig.getContext('2d'),v=fx.getContext('2d'),start=performance.now();
    r.setTransform(2,0,0,2,0,0);v.setTransform(2,0,0,2,0,0);let last=0;
    const animate=now=>{
      if(!rig.isConnected)return;
      if(now-last>32){const t=(now-start)/1000,p=B.showcaseMotion(id,B.settings.motion?Math.min(1,t/3.6):.62,t);
        r.clearRect(0,0,440,400);v.clearRect(0,0,440,400);B.drawRig(r,id,p,t);B.drawShowcaseFX(v,id,p,t);last=now;}
      requestAnimationFrame(animate);
    };requestAnimationFrame(animate);
    const spoken=B.trailerNarrate(id,2,B.reveals[id][2][1],()=>{
      if(state.page==='showcase'){clearTimeout(state.timer);state.timer=setTimeout(enterShowcaseBattle,Math.max(0,3000-(performance.now()-start)));}
    });
    state.timer=setTimeout(enterShowcaseBattle,spoken?8000:3800);
  }
  function enterShowcaseBattle(){
    if(state.page!=='showcase')return;
    clearTimeout(state.timer);B.stopNarration();startFight();
  }
  function rivalName(key){
    if(!B.save&&['echo','glassEcho'].includes(key))return 'Primary rival';
    return ['echo','glassEcho'].includes(key)?d.characters[B.save?.character==='afifa'?'maliha':'afifa'].name:d.variants[key].identity;
  }
  function currentIndex(){return B.save?B.save.completed.length:0;}
  function map(){
    state.page='map';B.audio.mode='menu';
    const count=currentIndex(),v=d.variants[state.mission]||d.variants.echo;
    const ids=[...d.campaign,'glassEcho','tanhaAsh','priyaNight'];
    const ready=B.unlocked(v);
    mount(`<div class="page-heading"><div class="eyebrow"><span class="rule"></span> CAMPAIGN</div><h1>Timeline atlas</h1><p>${d.characters[B.save.character].name} · ${Math.min(count,3)} of 3 rival victories before the final fracture</p></div>
    <div class="campaign-layout"><div class="mission-list">${ids.map((key,i)=>{
      const q=d.variants[key],done=B.save.completed.includes(key)||B.save.challenges.includes(key),unlocked=B.unlocked(q);
      return `<button class="mission-row ${state.mission===key?'selected':''}" data-action="mission" data-id="${key}">
        <span class="mission-num">${q.challenge?'◇':String(i+1).padStart(2,'0')}</span><span><strong>${q.title}</strong><small>${rivalName(key)} · ${q.challenge?'Challenge':'Chapter '+(i+1)}</small></span>
        ${I(done?'check':unlocked?'chevron':'lock',17)}</button>`;
    }).join('')}</div>
    <section class="detail-panel"><div class="detail-art"><canvas data-arena="${v.arena}"></canvas><span class="art-label">${v.realm}</span></div>
      <div class="detail-copy"><div class="eyebrow">DIFFICULTY ${v.difficulty} · ${v.style}</div><h2>${v.title}</h2><p>${v.description}</p>
      <div class="tags"><span>${rivalName(state.mission)}</span><span>Reward · ${d.weapons[v.reward].name}</span></div>
      ${ready?btn(B.save.completed.includes(state.mission)||B.save.challenges.includes(state.mission)?'Replay encounter':'Enter encounter','enter','primary','arrow'):`<p class="locked-note">${I('lock',16)} Requires ${v.requirement} major victories</p>`}</div></section></div>
    <div class="page-actions">${btn('Main menu','home','secondary','left')}${btn('Equipment','equipment','secondary','armory')}</div>`,'inner');
  }
  function entrance(){
    const id=state.mission,v=d.variants[id],figure=B.rivalFighter(id);
    const frame={id:figure,title:v.title,text:B.rivalReveals[figure]?.[1]||v.description+' '+v.style+'.',
      chapter:rivalName(id)+' · '+v.realm,arena:v.arena,voice:!!B.rivalReveals[figure]};
    const frames=id==='villain'?[
      {id:null,title:'The center of the veil',text:'Three rival histories have settled. At the center of the fracture, their separate memories converge.',chapter:'FINAL CHAPTER',arena:3},
      {id:null,title:'The last threshold',text:'A presence waits beyond the threshold. Every path through the veil has led to this moment.',chapter:'FINAL CHAPTER',arena:3},
      {...frame}
    ]:[frame];
    cinematic(frames,'entrance');
  }
  const safeBackdrop=(f)=>f.id?backdrop(f.id,f.arena):`<div class="scene-art"><canvas data-arena="${f.arena}"></canvas>${petals()}<div class="placeholder-seal">${F}<small>MODEL PENDING</small></div></div>`;
  function archive(){
    const profiles={...d.characters,...d.rivals};
    const tab=state.archive,items=tab==='characters'?Object.keys(profiles):tab==='rivals'?Object.keys(d.variants):tab==='weapons'?Object.keys(d.weapons):tab==='spells'?Object.keys(d.spells):[...Object.keys(profiles),'opening',...[...(B.save?.completed||[]),...(B.save?.challenges||[])].map(k=>'record-'+k)];
    if(!items.includes(state.item)) state.item=items[0];
    const key=state.item;
    let content='';
    if(tab==='characters'){
      const c=profiles[key];content=`<div class="profile-layout"><div class="profile-art"><img src="${art(key)}" alt="${c.name}"></div>
      <div><div class="eyebrow">${c.faction} · ${c.role}</div><h2>${c.name}</h2><em>${c.title}</em><p>${c.description}</p>
      <div class="tags"><span>${c.style}</span><span>${c.weapon}</span></div><h3>Abilities</h3><p>${c.abilities.join(' · ')}</p></div></div>`;
    } else if(tab==='rivals'){
      const v=d.variants[key],fighter=v.fighter;
      content=`<div class="detail-art ${fighter?'rival-archive-art':''}"><canvas data-arena="${v.arena}"></canvas>${fighter?`<img src="${art(fighter)}" alt="${profiles[fighter].name}">`:''}</div>
        <div class="detail-copy"><div class="eyebrow">${rivalName(key)} · ${v.style}</div><h2>${v.title}</h2><p>${v.description}</p><div class="tags"><span>Difficulty ${v.difficulty}</span><span>${v.requirement} victories required</span></div>
        ${fighter?`<p>${profiles[fighter].weapon} · ${profiles[fighter].abilities.join(' · ')}</p>`:!['echo','glassEcho'].includes(key)&&!B.atlases[key]?'<p class="muted">Character artwork pending. Combat uses an abstract placeholder.</p>':''}</div>`;
    } else if(tab==='weapons'||tab==='spells'){
      const v=d[tab][key],unlocked=B.unlocked(v),equipped=B.save&&(tab==='weapons'?B.save.weapon:B.save.spell)===key;
      content=`<div class="inventory-detail"><div class="relic-art">${B.relicArt(items.indexOf(key))}</div>
      <div class="eyebrow">${v.rarity||'Spell'} · ${unlocked?'Unlocked':'Locked'}</div><h2>${tab==='weapons'?B.weaponName(key):v.name}</h2><p>${v.description}</p>
      <div class="tags">${tab==='weapons'?`<span>${v.category}</span><span>${v.origin}</span><span>Speed ${v.speed.toFixed(2)}×</span><span>Reach ${v.reach.toFixed(2)}×</span><span>Power ${v.power.toFixed(2)}×</span>`:`<span>${v.effect}</span><span>${v.cost} energy</span><span>${v.cooldown}s cooldown</span><span>${v.power} power</span>`}</div>
      ${v.lore?'<p>'+v.lore+'</p>':''}
      ${equipped?'<p class="equipped">Equipped</p>':!B.save&&v.requires===0?'<p class="muted">Start a journey to equip this item.</p>':unlocked?btn('Equip','equip','primary','check'):'<p class="locked-note">Requires '+v.requires+' victories</p>'}</div>`;
    } else {
      const record=key.startsWith('record-')?key.slice(7):null;
      content=`<div class="detail-copy"><div class="eyebrow">STORY RECORD</div><h2>${record?d.variants[record].title:key==='opening'?'The Fractured Veil':profiles[key].name+'’s story'}</h2>
      <p>${record?d.victories[record]:key==='opening'?'The opening sequence follows the chosen character, the other path, and the first fracture.':profiles[key].story[0][1]}</p>
      ${btn('View sequence','replay','primary','play')}</div>`;
    }
    mount(`<div class="page-heading"><div class="eyebrow"><span class="rule"></span> COLLECTION</div><h1>${nav.find(n=>n[0]===tab)[2]}</h1></div>
      <div class="tabs">${nav.map(([k,,title])=>`<button class="${k===tab?'active':''}" data-action="archive" data-id="${k}">${title}</button>`).join('')}</div>
      <div class="campaign-layout"><div class="mission-list">${items.map(k=>{
        const v=['story','characters'].includes(tab)?profiles[k]:(tab==='rivals'?d.variants:d[tab])[k],label=k.startsWith('record-')?d.variants[k.slice(7)].title+' · Victory':k==='opening'?'Opening sequence':v.name||v.title;
        return `<button class="mission-row ${k===key?'selected':''}" data-action="item" data-id="${k}"><strong>${label}</strong>${I('chevron',16)}</button>`;
      }).join('')}</div><section class="detail-panel">${content}</section></div>
      <div class="page-actions">${btn(state.fromMap?'Timeline atlas':'Back',state.fromMap?'map':'home','secondary','left')}</div>`,'inner');
  }
  function keyboardHints(){
    return Object.entries(B.settings.keys).map(([k,code])=>`<span><kbd>${B.keyLabel(code)}</kbd> ${d.labels[k]}</span>`).join('');
  }
  function victoryFrames(id){
    const frames=[{id:B.rivalFighter(id)||B.save.character,title:id==='villain'?'A world in bloom':d.variants[id].title,text:d.victories[id]||'The challenge echo settles, leaving its history safe within the atlas.',chapter:id==='villain'?'EPILOGUE':'VICTORY RECORD',arena:d.variants[id].arena}];
    if(id==='villain')frames.push({id:B.save.character==='afifa'?'maliha':'afifa',title:'The path ahead',text:'The other path remains its own story. Somewhere beyond the last gate, two choices can finally meet.',chapter:'EPILOGUE',arena:2});
    return frames;
  }
  async function startFight(){
    clearTimeout(state.timer);closeModal();state.page='fight';B.fightPaused=false;
    const v=d.variants[state.mission],c=d.characters[B.save.character];
    app.innerHTML=`<main class="fight-shell">
      <div class="fight-top"><button class="icon-btn" data-action="pause" aria-label="Pause game">${I('pause',20)}</button>
      <div><small>CAMPAIGN ENCOUNTER${!B.rivalFighter(state.mission)&&!B.atlases[state.mission]?' · MODEL PENDING':''}</small><strong>${v.title}</strong></div><span class="fight-quality" title="${B.settings.quality} graphics">${I('armory',15)} ${B.weaponName(B.save.weapon)}</span></div>
      <div class="arena-frame"><div id="arena-canvas"></div>
      <div class="fight-hud"><div class="hud-side"><strong>${c.name}</strong><div class="bar"><i id="player-hp"></i></div><div class="energy"><i id="player-energy"></i></div></div>
      <span class="hud-center" id="fight-phase">I</span>
      <span class="combat-feedback" id="combat-feedback"></span>
      <div class="hud-side enemy-hud"><strong>${rivalName(state.mission)}</strong><div class="bar"><i id="enemy-hp"></i></div></div></div>
      <div class="ko-overlay" aria-live="assertive" hidden><span></span></div></div>
      <div class="mobile-arena-note"><strong>Landscape view</strong><span>Rotate for a wider arena</span></div>
      <div class="touch-controls" aria-label="Touch fighting controls">
        <div class="joystick" id="joystick" aria-label="Movement joystick"><span class="joy-cross"></span><i class="joy-knob"></i></div>
        <div class="touch-buttons">${[['punch','Punch'],['kick','Kick'],['focus','Weapon'],['block','Block'],['jump','Jump'],['dodge','Dodge'],['special','Special']].map(([key,label])=>`<button data-touch="${key}" class="touch-${key}">${label}</button>`).join('')}</div>
      </div>
      <div class="keyboard-hints">${keyboardHints()}<span><kbd>${B.keyLabel(B.settings.keys.punch)} + ${B.keyLabel(B.settings.keys.kick)}</kbd> Heavy</span></div>
    </main>`;
    attachTouch();
    document.querySelector('.fight-shell').addEventListener('contextmenu',e=>e.preventDefault());
    try {await B.startCombat(state.mission,document.getElementById('arena-canvas'));}
    catch(e){console.error(e);result(false,'The arena could not load. Return to the atlas and try again.');}
  }
  let lastHud=0;
  B.showKO=won=>{
    const el=document.querySelector('.ko-overlay');if(!el)return;
    el.querySelector('span').textContent='K.O.';el.dataset.outcome=won?'win':'loss';el.hidden=false;
    const hp=document.getElementById(won?'enemy-hp':'player-hp');if(hp)hp.style.width='0%';
  };
  B.updateHud=(p,e,time,phase)=>{
    const now=performance.now();if(now-lastHud<65)return;lastHud=now;
    const set=(id,v)=>{const el=document.getElementById(id);if(el)el.style.width=v+'%';};
    set('player-hp',p.hp/p.maxHealth*100);set('enemy-hp',e.hp/e.maxHealth*100);set('player-energy',p.energy);
    const el=document.getElementById('fight-phase');if(el)el.textContent=phase===2?'II':'I';
    const feedback=document.getElementById('combat-feedback');
    if(feedback) feedback.textContent=p.combo>1?p.combo+' HIT COMBO':'';
  };
  function attachTouch(){
    const joy=document.getElementById('joystick'),knob=joy.querySelector('.joy-knob');
    let pointer=null;
    function move(e){
      const r=joy.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;
      const max=r.width*.32,len=Math.hypot(dx,dy)||1,scale=Math.min(1,max/len);
      knob.style.transform=`translate(${dx*scale}px,${dy*scale}px)`;
      const a=[];if(dx>r.width*.12)a.push('right');if(dx<-r.width*.12)a.push('left');if(dy>r.height*.22)a.push('crouch');
      B.input.set('joystick',a);
    }
    joy.addEventListener('pointerdown',e=>{if(pointer!==null)return;pointer=e.pointerId;joy.setPointerCapture(pointer);move(e);e.preventDefault();});
    joy.addEventListener('pointermove',e=>{if(e.pointerId===pointer)move(e);});
    const end=e=>{if(e.pointerId===pointer){pointer=null;B.input.clear('joystick');knob.style.transform='';}};
    joy.addEventListener('pointerup',end);joy.addEventListener('pointercancel',end);joy.addEventListener('lostpointercapture',end);
    document.querySelectorAll('[data-touch]').forEach(el=>{
      const active=new Set();
      el.addEventListener('pointerdown',e=>{e.preventDefault();active.add(e.pointerId);el.setPointerCapture(e.pointerId);B.input.set('touch'+e.pointerId,[el.dataset.touch]);el.classList.add('pressed');});
      const release=e=>{active.delete(e.pointerId);B.input.clear('touch'+e.pointerId);if(!active.size)el.classList.remove('pressed');};
      el.addEventListener('pointerup',release);el.addEventListener('pointercancel',release);el.addEventListener('lostpointercapture',release);
    });
  }
  B.onFightEnd=(id,won)=>{
    if(state.page!=='fight')return;
    if(B.stopCombat){B.stopCombat();B.stopCombat=null;}
    if(won){B.complete(id);B.audio.effect('win');}
    result(won);
  };
  function result(won,message=''){
    state.page='result';
    const v=d.variants[state.mission];
    mount(`<section class="result-panel"><div class="result-mark">${F}</div>
      <div class="eyebrow">${won?'ENCOUNTER COMPLETE':'ENCOUNTER ENDED'}</div><h1>${won?'A fracture mended':'The veil holds'}</h1>
      <p>${message||(won?'The echo settles. A new path opens through the fractured timelines.':'Your journey can continue. Return to the encounter when you are ready.')}</p>
      ${won?`<div class="tags centered"><span>Reward · ${d.weapons[v.reward].name}</span></div>`:''}
      <div class="page-actions centered">${won?btn('Continue story','victory-next','primary','arrow'):btn('Retry','enter','primary','arrow')}
      ${btn('Timeline atlas','map','secondary','atlas')}</div></section>`,'inner');
  }
  function dialog(title,body,kind='dialog'){
    state.bind=null;state.modal=kind;modal.innerHTML=`<div class="modal-shade"><section class="dialog" role="dialog" aria-modal="true" aria-label="${title}">
      <div class="dialog-head"><h2>${title}</h2><button class="icon-btn" data-action="close-modal" aria-label="Close">${I('close',19)}</button></div>${body}</section></div>`;
    modal.querySelector('button')?.focus();
  }
  function closeModal(){
    const was=state.modal;state.modal=null;state.bind=null;modal.innerHTML='';
    if(state.page==='fight'&&was){B.fightPaused=false;B.input.reset();}
    if(state.page==='video-intro'&&was)B.intro.resumeFromSettings();
  }
  function pause(){
    if(state.page!=='fight')return;
    B.fightPaused=true;B.input.reset();
    dialog('Game paused',`<div class="dialog-actions">${btn('Resume','close-modal','primary','play')}
      ${btn('Settings','settings','secondary','settings')}${btn('Leave encounter','leave-fight','secondary','atlas')}</div>`,'pause');
  }
  function settings(){
    if(state.page==='fight'){B.fightPaused=true;B.input.reset();}
    dialog('Settings',`<div class="setting-group"><h3>Audio</h3>
      <label class="range-label">Music <output id="music-value">${Math.round(B.settings.music*100)}%</output><input type="range" min="0" max="100" value="${Math.round(B.settings.music*100)}" data-setting="music"></label>
      ${[['combat','Combat'],['abilities','Abilities'],['ui','Interface'],['voice','Voice narration']].map(([k,label])=>`<label class="range-label">${label} <output id="${k}-value">${Math.round(B.settings[k]*100)}%</output><input type="range" min="0" max="100" value="${Math.round(B.settings[k]*100)}" data-setting="${k}"></label>`).join('')}</div>
      <div class="setting-group"><h3>Display</h3><label class="setting-line">Graphics quality <select data-setting="quality">${['Low','Medium','High'].map(x=>`<option ${x===B.settings.quality?'selected':''}>${x}</option>`).join('')}</select></label>
      <label class="setting-line">Play opening introduction for new players <input type="checkbox" data-setting="introAuto" ${B.settings.introAuto?'checked':''}></label>
      <label class="setting-line">Cinematic motion and auto-advance <input type="checkbox" data-setting="motion" ${B.settings.motion?'checked':''}></label>
      <label class="setting-line">Character introduction voice <input type="checkbox" data-setting="trailerVoice" ${B.settings.trailerVoice?'checked':''}></label>
      ${Object.keys(B.voices||{}).length?'':'<p class="muted">Character voice recordings are not installed. Introductions use subtitles until recordings are added.</p>'}
      ${'speechSynthesis' in window?`<label class="setting-line">Read story aloud <input type="checkbox" data-setting="narration" ${B.settings.narration?'checked':''}></label>`:''}</div>
      <div class="setting-group"><h3>Keyboard controls</h3><p class="muted">Select a key to rebind it.</p><div class="binding-grid">
      ${Object.entries(B.settings.keys).map(([k,code])=>`<button class="binding" data-action="bind" data-id="${k}"><span>${d.labels[k]}</span><kbd>${B.keyLabel(code)}</kbd></button>`).join('')}</div></div>
      <div class="dialog-actions">${btn('Reset progress','reset-confirm','secondary','lock')}</div>`,'settings');
  }
  function confirmDialog(title,text,action,label){
    if(state.page==='fight'){B.fightPaused=true;B.input.reset();}
    dialog(title,`<p>${text}</p><div class="dialog-actions">${btn(label,action,'primary','check')}${btn('Cancel','close-modal','secondary')}</div>`,'confirm');
  }
  function goHome(){
    clearTimeout(state.timer);B.stopNarration();B.intro.stop();
    if(B.stopCombat){B.stopCombat();B.stopCombat=null;}
    closeModal();state.page='home';B.audio.mode='menu';home();
  }
  function continueGame(){
    if(!B.save&&B.hasStoredSave){dialog('Save version unavailable','<p>This journey uses a save version this build cannot open. Its data is preserved until you explicitly start over or reset progress.</p>');return;}
    if(!B.save){dialog('No saved journey','<p>Begin a new game to create a local save.</p><div class="dialog-actions">'+btn('New Game','select','primary','arrow')+'</div>');return;}
    closeModal();
    if(!B.save.introDone){B.audio.mode='story';cinematic(makeFrames(B.save.character),'opening');return;}
    state.mission=d.campaign.find(k=>!B.save.completed.includes(k))||'villain';
    state.page='map';map();
  }
  function begin(){
    closeModal();B.newSave(state.selection);B.save.introDone=true;B.persist();state.mission='echo';showcase();
  }
  function openSelection(){
    state.selection=state.preview;state.selectionOpening=true;state.page='select';selection();
  }
  function openIntro(){
    closeModal();B.stopNarration();state.page='video-intro';
    B.intro.start(openSelection,settings);
  }
  app.addEventListener('click',handle);
  modal.addEventListener('click',handle);
  function handle(e){
    const el=e.target.closest('[data-action]');if(!el)return;
    const action=el.dataset.action,id=el.dataset.id;
    if(action!=='choose')B.audio.effect();
    switch(action){
      case 'home': if(state.page==='fight')confirmDialog('Leave encounter?','Current fight progress will be lost.','confirm-home','Leave');else goHome();break;
      case 'preview': state.preview=state.preview==='afifa'?'maliha':'afifa';home();break;
      case 'select': closeModal();B.stopNarration();if(B.settings.introAuto&&!B.settings.introSeen&&!B.hasStoredSave)openIntro();else openSelection();break;
      case 'replay-intro': openIntro();break;
      case 'reveal-start': startReveals();break;
      case 'reveal-replay': state.scene=state.frames[state.scene].id==='afifa'?0:4;showFrame();break;
      case 'reveal-next-character': state.scene=4;showFrame();break;
      case 'reveal-voice': B.settings.trailerVoice=!B.settings.trailerVoice;B.saveSettings();showFrame();break;
      case 'choose': state.selection=id;B.audio.effect('select-'+id);selection();app.querySelector('[data-action="choose"][data-id="'+id+'"]')?.focus({preventScroll:true});break;
      case 'showcase-skip': enterShowcaseBattle();break;
      case 'begin': if(B.hasStoredSave)confirmDialog('Begin a new journey?','Starting over replaces the current local journey.','confirm-begin','Start new game');else begin();break;
      case 'confirm-begin': begin();break;
      case 'continue': continueGame();break;
      case 'cine-next': nextFrame();break;
      case 'cine-skip': finishCine();break;
      case 'mission': state.mission=id;map();break;
      case 'enter': closeModal();entrance();break;
      case 'map': closeModal();state.page='map';B.audio.mode='menu';map();break;
      case 'equipment': state.archive='weapons';state.item=B.save.weapon;state.page='archive';state.fromMap=true;archive();break;
      case 'archive': closeModal();if(state.page!=='archive')state.fromMap=false;state.page='archive';state.archive=id;state.item='';B.audio.mode='menu';archive();break;
      case 'item': {
        state.item=id;archive();
        const fighter=d.rivals[id]?id:d.variants[id]?.fighter;
        B.audio.mode=fighter?'selection-'+fighter:'menu';
        if(fighter)B.audio.effect('select-'+fighter);
        break;
      }
      case 'equip':
        if(B.save&&B.unlocked(d[state.archive][state.item])){
          B.save[state.archive==='weapons'?'weapon':'spell']=state.item;B.persist();archive();
        }break;
      case 'replay':
        state.replayArchive=true;B.audio.mode='story';
        cinematic(state.item.startsWith('record-')?victoryFrames(state.item.slice(7)):d.rivals[state.item]?B.rivalStoryFrames(state.item):
          makeFrames(state.item==='opening'?(B.save?.character||'afifa'):state.item),'replay');break;
      case 'victory-next':
        {const frames=victoryFrames(state.mission);
        state.mission=d.campaign.find(k=>!B.save.completed.includes(k))||'villain';
        B.audio.mode='story';
        cinematic(frames,'victory');break;}
      case 'settings': settings();break;
      case 'sound': B.settings.music=B.settings.music?0:.35;B.saveSettings();B.audio.volume();if(state.page==='home')home();else {el.innerHTML=I(B.settings.music?'sound':'mute',20);el.setAttribute('aria-label',B.settings.music?'Mute music':'Enable music');}break;
      case 'pause': pause();break;
      case 'close-modal': closeModal();break;
      case 'leave-fight': confirmDialog('Leave encounter?','Current fight progress will be lost.','confirm-home','Leave');break;
      case 'confirm-home': if(B.stopCombat){B.stopCombat();B.stopCombat=null;}closeModal();state.page='map';map();break;
      case 'bind': state.bind=id;el.querySelector('kbd').textContent='Press key';break;
      case 'reset-confirm': confirmDialog('Reset local progress?','This removes your saved journey and unlocks on this device.','reset','Reset progress');break;
      case 'reset': B.reset();goHome();break;
    }
  }
  modal.addEventListener('input',e=>{
    const k=e.target.dataset.setting;if(!k)return;
    if(['music','combat','abilities','ui','voice'].includes(k)){B.settings[k]=Number(e.target.value)/100;const out=document.getElementById(k+'-value');if(out)out.textContent=e.target.value+'%';B.audio.volume();}
    else if(k==='motion')B.settings.motion=e.target.checked;
    else if(k==='narration'){B.settings.narration=e.target.checked;if(!e.target.checked)B.stopNarration();}
    else if(k==='trailerVoice'){B.settings.trailerVoice=e.target.checked;if(!e.target.checked)B.stopNarration();}
    else if(k==='introAuto')B.settings.introAuto=e.target.checked;
    else if(k==='quality')B.settings.quality=e.target.value;
    B.saveSettings();document.body.dataset.quality=B.settings.quality;document.body.classList.toggle('reduced-motion',!B.settings.motion);
  });
  window.addEventListener('keydown',e=>{
    if(state.bind){
      e.preventDefault();const action=state.bind;state.bind=null;
      if(e.code!=='Escape'){
        const old=B.settings.keys[action],conflict=Object.keys(B.settings.keys).find(k=>k!==action&&B.settings.keys[k]===e.code);
        if(conflict)B.settings.keys[conflict]=old;
        B.settings.keys[action]=e.code;B.saveSettings();
      }
      settings();return;
    }
    if(e.code==='Escape'){
      if(state.modal)closeModal();else if(state.page==='fight')pause();
      return;
    }
    if(state.page!=='fight'||state.modal)return;
    const action=Object.keys(B.settings.keys).find(k=>B.settings.keys[k]===e.code);
    if(action){e.preventDefault();B.input.set('key:'+e.code,[action]);}
  });
  window.addEventListener('keyup',e=>B.input.clear('key:'+e.code));
  window.addEventListener('blur',()=>{B.input.reset();if(state.page==='fight'&&!state.modal)pause();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){B.input.reset();if(state.page==='fight'&&!state.modal)pause();}});
  document.body.dataset.quality=B.settings.quality;
  document.body.classList.toggle('reduced-motion',!B.settings.motion);
  home();
})();
