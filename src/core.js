(() => {
  const B = window.Bloom;
  const paths = {
    arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
    chevron:'<path d="m9 5 7 7-7 7"/>',
    left:'<path d="m15 5-7 7 7 7"/>',
    settings:'<path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/><path d="m9 3-.8 2.2-2 .9L4 5.5 2.5 8l1.6 1.8v2.4L2.5 14 4 16.5l2.2-.6 2 .9L9 19h3l.8 2h2.4l.8-2 2-.9 2.2.6 1.5-2.5-1.6-1.8v-2.4L22 10l-1.5-2.5-2.2.6-2-.9L15.5 5h-2.4l-.8-2Z" transform="translate(1 -1) scale(.94)"/>',
    sound:'<path d="M3 9h4l5-4v14l-5-4H3Zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    mute:'<path d="M3 9h4l5-4v14l-5-4H3Zm13 0 6 6m0-6-6 6"/>',
    person:'<path d="M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 21v-2c0-4 3-6 8-6s8 2 8 6v2Z"/>',
    atlas:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Zm6-3v15m6-12v15"/>',
    armory:'<path d="M12 2 4 8l2 9 6 5 6-5 2-9Zm0 4v12m-5-9 5 3 5-3"/>',
    spell:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z"/>',
    book:'<path d="M12 6c-3-3-7-3-10-2v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-3-1-7-1-10 2Zm0 0v15"/>',
    lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
    play:'<path d="m8 4 12 8-12 8Z"/>',
    close:'<path d="m5 5 14 14M19 5 5 19"/>',
    pause:'<path d="M8 5v14m8-14v14"/>',
    check:'<path d="m4 12 5 5L20 6"/>',
    diamond:'<path d="m12 2 9 10-9 10-9-10Z"/>'
  };
  B.icon = (name, size=22) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || ''}</svg>`;
  B.flower = `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><g stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M32 4c-8 10-11 18 0 28 11-10 8-18 0-28Z"/><path d="M32 60c-8-10-11-18 0-28 11 10 8 18 0 28Z"/><path d="M4 32c10-8 18-11 28 0-10 11-18 8-28 0Z"/><path d="M60 32c-10-8-18-11-28 0 10 11 18 8 28 0Z"/><path d="M11 11c13 1 21 5 21 21-16 0-20-8-21-21Zm42 42c-13-1-21-5-21-21 16 0 20 8 21 21ZM53 11c-1 13-5 21-21 21 0-16 8-20 21-21ZM11 53c1-13 5-21 21-21 0 16-8 20-21 21Z"/></g><circle cx="32" cy="32" r="3" fill="currentColor"/></svg>`;
  B.relicArt=(index)=>{
    const colors=['#e99ab3','#a8bde8','#eea176','#b49aec','#f0cc95'],color=colors[index%colors.length],n=5+index;
    const petals=Array.from({length:n},(_,i)=>`<path transform="rotate(${i*360/n} 80 58)" d="M80 58 68 34 80 13 92 34Z" fill="${color}" fill-opacity=".23" stroke="${color}" stroke-width="1.2"/><path transform="rotate(${i*360/n} 80 58)" d="M80 58V13" stroke="${color}" stroke-opacity=".6"/>`).join('');
    return `<svg viewBox="0 0 160 116" aria-hidden="true"><g fill="none" stroke="${color}"><circle cx="80" cy="58" r="48" stroke-opacity=".45"/><circle cx="80" cy="58" r="53" stroke-opacity=".2" stroke-dasharray="2 4"/>${petals}<path d="m80 48 9 10-9 10-9-10Z" fill="${color}"/><path d="M15 58h12m106 0h12" stroke-opacity=".5"/></g></svg>`;
  };
  const key = 'bloomfall.save';
  const settingsKey = 'bloomfall.settings';
  const defaults = () => ({version:1, character:null, completed:[], challenges:[], weapon:'charm', spell:'bloom', archive:[], achievements:[]});
  const settingsDefaults = () => ({version:2, music:.35, sfx:.6, combat:.65, abilities:.65, ui:.45, voice:.8, quality:'Medium', keys:{...B.data.keys}, motion:!matchMedia('(prefers-reduced-motion: reduce)').matches, narration:false, trailerVoice:true, introAuto:true, introSeen:false});
  function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }
  function write(k,v) { try { localStorage.setItem(k,JSON.stringify(v)); return true; } catch { return false; } }
  const saved = read(key);
  // Unknown future versions are left untouched until the user starts a new game.
  B.hasStoredSave=!!saved;
  B.save = saved && saved.version === 1 ? {...defaults(),...saved} : null;
  const oldSettings=read(settingsKey)||{};
  B.settings = {...settingsDefaults(), ...oldSettings, version:2};
  if(oldSettings.version===1){for(const k of ['combat','abilities','ui']) B.settings[k]=oldSettings.sfx??B.settings[k];}
  B.settings.keys = {...B.data.keys,...B.settings.keys};
  B.newSave = character => { B.save = {...defaults(),character}; return B.persist(); };
  B.persist = () => {
    const ok=B.save?write(key,B.save):false;
    if(ok)B.hasStoredSave=true;
    return ok;
  };
  B.saveSettings = () => write(settingsKey,B.settings);
  B.reset = () => { B.save = null;B.hasStoredSave=false; try { localStorage.removeItem(key); } catch {} };
  B.keyLabel = code => code === 'Space' ? 'Space' : code.replace(/^Key|^Digit|^Arrow/,'');
  B.profile = id => B.data.characters[id] || B.data.rivals?.[id];
  B.rivalFighter = id => B.data.variants[id]?.fighter ||
    (['echo','glassEcho'].includes(id) ? (B.save?.character==='maliha'?'afifa':'maliha') : null);
  B.weaponName = key => key==='charm'&&B.save?.character==='maliha'?'Blossom Blade':B.data.weapons[key].name;
  B.unlocked = item => (B.save?.completed.length || 0) >= (item.requires ?? item.requirement ?? 0);
  B.complete = id => {
    if (!B.save) return;
    const v = B.data.variants[id];
    const list = v.challenge ? B.save.challenges : B.save.completed;
    if (!list.includes(id)) list.push(id);
    if (!B.save.achievements.includes('first-light')) B.save.achievements.push('first-light');
    if(B.save.completed.length>=3&&!B.save.achievements.includes('three-timelines'))B.save.achievements.push('three-timelines');
    if(id==='villain'&&!B.save.achievements.includes('veil-mended'))B.save.achievements.push('veil-mended');
    B.persist();
  };
})();
