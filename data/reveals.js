(() => {
  const B=window.Bloom;
  B.reveals={
    afifa:[
      ['The Arrival','Afifa watches closely before she makes her move.'],
      ['The Character Reveal','A composed mage with a talent for reading the field.'],
      ['Her Power','Her fan directs a sweep of petal energy.'],
      ['Afifa','Moonlit Shield gives her room to reset.']
    ],
    maliha:[
      ['The Quiet Arrival','Maliha waits for a clear opening.'],
      ['The Character Reveal','A precise duelist who keeps her distance under control.'],
      ['Her Power','Shadow Step lets her change position in an instant.'],
      ['Maliha','Moon Bloom commits her full energy to the strike.']
    ]
  };
  B.revealFrames=()=>Object.entries(B.reveals).flatMap(([id,shots])=>shots.map(([title,text],shot)=>({
    id,title,text,shot,kind:'reveal',chapter:id==='afifa'?'The Moonlight Mage':'The Quiet Revolution',
    role:id==='afifa'?'MAGE / SUPPORT':'DUELIST / CONTROLLER',arena:id==='afifa'?0:2
  })));
  // Optional recordings use tanha-0 and priya-0 in the voice manifest.
  B.rivalReveals={
    tanha:['The Shadow Weaver','Tanha shifts through openings, tracing violet arcs across the field.'],
    priya:['The Solar Flare','Priya gathers radiant energy to hold her ground.']
  };
  B.rivalStoryFrames=id=>{
    const c=B.data.rivals[id],arena=id==='tanha'?1:2;
    return c.story.map(([title,text])=>({id,title,text,chapter:c.title,arena}));
  };
})();
