window.Bloom = window.Bloom || {};
Bloom.data = {
  characters: {
    afifa: {
      name: 'Afifa', title: 'The Rosy Rebellion', role: 'Support / Mage',
      style: 'Graceful · Balanced', color: '#ed7891', faction: 'The Crimson Bloom',
      description: 'A gentle heart and a sharp mind. Afifa turns the quiet strength of her enchanted fan into a storm of petals.',
      weapon: 'Blooming Charm', abilities: ['Petal Palette', 'Blooming Charm', 'Moonlit Shield', 'Serenity'],
      story: [
        ['The garden behind the walls', 'Afifa grew up among the glass gardens of the Crimson Bloom. Everyone praised her for being agreeable. Few noticed how closely she listened.'],
        ['A promise in crimson', 'When the garden gates closed to the people outside, she chose to cross them. Her enchanted fan carried a small piece of the garden into a world that needed hope.'],
        ['The strength to choose', 'Her petals can mend a wound or scatter an opponent’s balance. Yet every time she speaks up, she wonders whether kindness can survive the cost of change.']
      ]
    },
    maliha: {
      name: 'Maliha', title: 'The Quiet Revolution', role: 'Duelist / Controller',
      style: 'Precise · Tactical', color: '#b58cc4', faction: 'The Ember Collective',
      description: 'An observant protector who moves with deliberate precision, shaping the battlefield with bursts of blossom energy.',
      weapon: 'Blossom Blade', abilities: ['Blossom Strike', 'Shadow Step', 'Petal Barrier', 'Moon Bloom'],
      story: [
        ['The city that forgot her', 'Maliha learned the alleys of the Ember district by listening. In a city that expected her to disappear, silence became a way to understand what others missed.'],
        ['A different kind of defiance', 'When the district began to fracture, she stood between her neighbors and the spreading rifts. Her blossom relic answered the resolve she had kept hidden.'],
        ['What silence protects', 'Maliha fights with measured bursts and sudden steps. She wants a city where no one must be invisible to be safe, even if speaking changes the life she knows.']
      ]
    }
  },
  // Archive profiles stay separate from the two selectable leads.
  rivals: {
    tanha: {
      name:'Tanha', title:'The Shadow Weaver', role:'Assassin / Controller',
      style:'Fast · Evasive', color:'#a78ad9', faction:'The Ember Collective',
      weapon:'Void Crescents', abilities:['Shadow Step','Crescent Veil','Void Spiral'],
      description:'A shadow-weaver who uses quick changes of position to control the field.',
      story:[
        ['The shadow survey','Tanha charts fractures from the Ash Observatory, keeping her maps close until a visitor earns her trust.'],
        ['A path through the veil','Her crescent relics leave violet trails as she moves between openings. She tests each traveler before sharing a route.']
      ]
    },
    priya: {
      name:'Priya', title:'The Solar Flare', role:'Support / Controller',
      style:'Radiant · Area control', color:'#f2b45f', faction:'Spirited Determined',
      weapon:'Solar Catalyst', abilities:['Solar Burst','Eclipse Guard','Flare Ring'],
      description:'An eclipse catalyst who uses radiant energy to hold space and break an opponent’s guard.',
      story:[
        ['The solar archive','Priya protects the archive of discarded histories, preserving the ones that might otherwise disappear.'],
        ['The eclipse catalyst','Her golden relics gather light into wide bursts. She guards the archive until its histories can safely be shared.']
      ]
    }
  },
  variants: {
    echo: {
      identity: 'Primary rival', title: 'The Glass Garden Echo', realm: 'Glass Garden', arena: 0,
      description: 'A timeline where the garden remained sealed. Its guardian believes the fragile peace must be preserved.',
      style: 'Defensive / counter', difficulty: 'I', behavior: 'defensive', color: '#ef8ba7',
      reward: 'glass', requirement: 0
    },
    tanha: {
      identity: 'Tanha', fighter:'tanha', title: 'The Ash Observatory', realm: 'Ash Observatory', arena: 1,
      description: 'Tanha charts the fractures from an observatory above the ash fields. She tests every visitor before sharing her maps.',
      style: 'Aggressive / pressure', difficulty: 'II', behavior: 'aggressive', color: '#a78ad9',
      reward: 'ember', requirement: 1
    },
    priya: {
      identity: 'Priya', fighter:'priya', title: 'The Violet Archive', realm: 'Violet Archive', arena: 2,
      description: 'Priya guards an archive of discarded histories. She moves between echoes, unwilling to let another timeline vanish.',
      style: 'Tactical / distance', difficulty: 'III', behavior: 'tactical', color: '#f2b45f',
      reward: 'violet', requirement: 2
    },
    villain: {
      identity: 'Final Villain', title: 'The Last Fracture', realm: 'The Last Fracture', arena: 3,
      description: 'A presence at the center of the fractured veil. The final character model awaits its supplied artwork.',
      style: 'Multi-phase / boss', difficulty: 'IV', behavior: 'boss', color: '#e6b6dd',
      reward: 'dawn', requirement: 3
    },
    glassEcho: {
      identity: 'Primary rival', title: 'The Unsealed Echo', realm: 'Glass Garden', arena: 0,
      description: 'In this branch the gates opened early. The echo uses rapid movement to keep the garden’s paths clear.',
      style: 'Mobile / pressure', difficulty: 'II', behavior: 'aggressive', color: '#e7a6bd',
      reward: 'glass', requirement: 1, challenge: true
    },
    tanhaAsh: {
      identity: 'Tanha', fighter:'tanha', title: 'The Cinder Survey', realm: 'Ash Observatory', arena: 1,
      description: 'A surveyor from a branch where the observatory fell. She protects the last map from a distance.',
      style: 'Tactical / distance', difficulty: 'III', behavior: 'tactical', color: '#a78ad9',
      reward: 'ember', requirement: 2, challenge: true
    },
    priyaNight: {
      identity: 'Priya', fighter:'priya', title: 'The Night Index', realm: 'Violet Archive', arena: 2,
      description: 'An archivist who learned to hold the line while the night rearranges the shelves around her.',
      style: 'Defensive / counter', difficulty: 'IV', behavior: 'defensive', color: '#f2b45f',
      reward: 'violet', requirement: 3, challenge: true
    }
  },
  campaign: ['echo', 'tanha', 'priya', 'villain'],
  victories: {
    echo:'The garden gates open in the reflection. The first echo leaves a fragment of glass and a question about the histories beyond it.',
    tanha:'The observatory map reveals a route through the ash fields. One of its stars points toward the Violet Archive.',
    priya:'The archive releases the last missing history. Three rival echoes have settled, and the center of the veil is within reach.',
    tanhaAsh:'The cinder survey preserves a second route through the fallen observatory.',
    priyaNight:'The Night Index settles, keeping its remaining histories safe in the archive.',
    glassEcho:'The unsealed garden remains open to travelers crossing the veil.',
    villain:'The final fracture closes. Across the veil, the lives that once seemed incompatible can begin to shape a shared future.'
  },
  weapons: {
    charm: {name: 'Blooming Charm', rarity: 'Common', description: 'A balanced magical focus with dependable reach.', origin:'Crimson Bloom', category:'Balanced focus', lore:'A garden charm that carried a fragment of the first bloom beyond the gates.', speed: 1, reach: 1, power: 1, requires: 0},
    glass: {name: 'Glass Reverie', rarity: 'Rare', description: 'A quick, light focus for precise follow-ups.', origin:'Glass Garden', category:'Quick focus', lore:'Its glass petals remember the moment the garden gates opened.', speed: 1.22, reach: .92, power: .94, requires: 1},
    ember: {name: 'Ember Canticle', rarity: 'Epic', description: 'A slower focus that carries more force.', origin:'Ash Observatory', category:'Power focus', lore:'The observatory’s keepers tuned this relic to the pulse of falling ash.', speed: .88, reach: 1.08, power: 1.14, requires: 2},
    violet: {name: 'Violet Index', rarity: 'Epic', description: 'A long-reaching focus with measured timing.', origin:'Violet Archive', category:'Reach focus', lore:'A luminous index that points toward histories missing from the shelves.', speed: .94, reach: 1.23, power: .98, requires: 3},
    dawn: {name: 'First Dawn', rarity: 'Legendary', description: 'A versatile focus recovered from the final fracture.', origin:'The Last Fracture', category:'Versatile focus', lore:'A quiet light that appeared when the last fracture settled.', speed: 1.08, reach: 1.12, power: 1.08, requires: 4}
  },
  spells: {
    bloom: {name: 'Blooming Pulse', description: 'A close-range burst. Afifa recovers a little health and Maliha briefly staggers the rival on a hit.', lore: 'A gift from the first garden.', effect:'Character bonus', cost: 35, cooldown: 3.5, power: 27, reach: 145, requires: 0},
    echo: {name: 'Echo Pulse', description: 'A wider burst that briefly slows the rival.', lore: 'A resonance recovered from the glass timeline.', effect:'Slow', cost: 45, cooldown: 4.5, power: 32, reach: 195, requires: 1},
    ember: {name: 'Ember Ring', description: 'A powerful short-range pulse that wards the next incoming hit.', lore: 'The observatory’s stored light.', effect:'Ward', cost: 40, cooldown: 4, power: 38, reach: 125, requires: 2}
  },
  arenas: [
    {name: 'Glass Garden', sky: ['#180e24','#75334d','#e18989'], moon: '#f3a4ae', far: '#52334d', near: '#261c32', accent: '#e8a1a6'},
    {name: 'Ash Observatory', sky: ['#1c1420','#803d37','#e3a077'], moon: '#f4b588', far: '#623744', near: '#30212b', accent: '#e99c78'},
    {name: 'Violet Archive', sky: ['#100e29','#493465','#a276b2'], moon: '#c2a7eb', far: '#393154', near: '#201d36', accent: '#bb9ee5'},
    {name: 'The Last Fracture', sky: ['#100e20','#603454','#cb829f'], moon: '#eab5d2', far: '#49304b', near: '#23182d', accent: '#e6b6dd'}
  ],
  keys: {left:'KeyA',right:'KeyD',jump:'KeyW',crouch:'KeyS',punch:'KeyJ',kick:'KeyK',focus:'KeyL',block:'KeyI',special:'KeyU',dodge:'Space'},
  labels: {left:'Move left',right:'Move right',jump:'Jump',crouch:'Crouch',punch:'Punch',kick:'Kick',focus:'Weapon attack',block:'Block',special:'Special',dodge:'Dodge'}
};
