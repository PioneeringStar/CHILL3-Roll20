(function(){
// Standalone optional installer. Catalog is injected by build.py.
const CHILL_SHARED_DEFS = [
  {
    "name": "\u2764\ufe0f-STA",
    "label": "Stamina",
    "action": "!chill check selected sta",
    "visible_to": "All Players",
    "token_action": false
  },
  {
    "name": "\ud83e\udde0-WPR",
    "label": "Willpower",
    "action": "!chill check selected wpr",
    "visible_to": "All Players",
    "token_action": false
  },
  {
    "name": "\u26a1-REF",
    "label": "Reflexes",
    "action": "!chill check selected ref",
    "visible_to": "All Players",
    "token_action": false
  },
  {
    "name": "\ud83d\udd2e-STU",
    "label": "Sense the Unknown",
    "action": "!chill sense selected",
    "visible_to": "All Players",
    "token_action": false
  },
  {
    "name": "\ud83c\udfc3-AGL",
    "label": "Agility",
    "action": "!chill check selected agl",
    "visible_to": "All Players",
    "token_action": false
  },
  {
    "name": "\u270b-DEX",
    "label": "Dexterity",
    "action": "!chill check selected dex",
    "visible_to": "All Players",
    "token_action": false
  },
  {
    "name": "\ud83c\udfaf-FOC",
    "label": "Focus",
    "action": "!chill check selected foc",
    "visible_to": "All Players",
    "token_action": false
  },
  {
    "name": "\ud83d\udc41\ufe0f-PCN",
    "label": "Perception",
    "action": "!chill check selected pcn",
    "visible_to": "All Players",
    "token_action": false
  },
  {
    "name": "\ud83d\udde3\ufe0f-PSY",
    "label": "Personality",
    "action": "!chill check selected psy",
    "visible_to": "All Players",
    "token_action": false
  },
  {
    "name": "\ud83d\udcaa-STR",
    "label": "Strength",
    "action": "!chill check selected str",
    "visible_to": "All Players",
    "token_action": false
  },
  {
    "name": "\ud83e\udd4a-CQC",
    "label": "Close Quarters Combat",
    "action": "!chill check selected cqc",
    "visible_to": "All Players",
    "token_action": false
  },
  {
    "name": "\ud83d\udcac-COM",
    "label": "Communication",
    "action": "!chill check selected communication",
    "visible_to": "All Players",
    "token_action": false
  },
  {
    "name": "\ud83e\udded-FLD",
    "label": "Fieldcraft",
    "action": "!chill check selected fieldcraft",
    "visible_to": "All Players",
    "token_action": false
  },
  {
    "name": "\ud83c\udf99\ufe0f-INT",
    "label": "Interview",
    "action": "!chill check selected interview",
    "visible_to": "All Players",
    "token_action": false
  },
  {
    "name": "\ud83d\udd0e-INV",
    "label": "Investigation",
    "action": "!chill check selected investigation",
    "visible_to": "All Players",
    "token_action": false
  },
  {
    "name": "\ud83d\udc63-MOV",
    "label": "Movement",
    "action": "!chill check selected movement",
    "visible_to": "All Players",
    "token_action": false
  },
  {
    "name": "\ud83c\udfcb\ufe0f-PRW",
    "label": "Prowess",
    "action": "!chill check selected prowess",
    "visible_to": "All Players",
    "token_action": false
  },
  {
    "name": "\ud83c\udfaf-RNG",
    "label": "Ranged Weapons",
    "action": "!chill check selected ranged",
    "visible_to": "All Players",
    "token_action": false
  },
  {
    "name": "\ud83d\udcda-RSRCH",
    "label": "Research",
    "action": "!chill check selected research",
    "visible_to": "All Players",
    "token_action": false
  },
  {
    "name": "\u2757-SUR",
    "label": "Surprise",
    "action": "!chill check selected surprise",
    "visible_to": "All Players",
    "token_action": false
  },
  {
    "name": "\u26a1-REA",
    "label": "Reaction",
    "action": "!chill check selected reaction",
    "visible_to": "All Players",
    "token_action": false
  },
  {
    "name": "\ud83d\udee1\ufe0f-RSV",
    "label": "Resolve",
    "action": "!chill check selected resolve",
    "visible_to": "All Players",
    "token_action": false
  },
  {
    "name": "\ud83d\udee1\ufe0f-RST",
    "label": "Resistance",
    "action": "!chill check selected resistance",
    "visible_to": "All Players",
    "token_action": false
  }
];
on('chat:message', msg => {
  if (msg.type !== 'api' || !/^!chill-macros(?:\s|$)/.test(msg.content)) return;
  if (!playerIsGM(msg.playerid)) return;
  const mode = msg.content.trim().split(/\s+/)[1] || 'preview';
  const say = text => sendChat('CHILL Macro Installer', '/w gm ' + text);
  if (!['preview', 'install'].includes(mode)) {
    say('Usage: !chill-macros preview or !chill-macros install');
    return;
  }
  const existing = findObjs({_type: 'macro'});
  let missing = 0, installed = 0, matched = 0, conflicts = [], errors = [];
  for (const def of CHILL_SHARED_DEFS) {
    const found = existing.filter(m => String(m.get('name')).toLowerCase() === def.name.toLowerCase());
    if (found.length) {
      if (found.length === 1 && found[0].get('action') === def.action &&
          String(found[0].get('visibleto')).split(',').includes('all') &&
          !found[0].get('istokenaction')) matched++;
      else conflicts.push(def.name);
      continue;
    }
    missing++;
    if (mode === 'install') {
      try {
        const macro = createObj('macro', {
          _playerid: msg.playerid, name: def.name, action: def.action,
          visibleto: 'all', istokenaction: false
        });
        if (!macro) throw Error('createObj returned no object');
        installed++;
      } catch (e) {
        errors.push(def.name);
        log('CHILL Macro Installer: ' + def.name + ': ' + String(e));
      }
    }
  }
  say((mode === 'preview' ? 'Preview: ' : 'Install: ') +
    matched + ' already present; ' + missing + ' missing; ' +
    installed + ' created; ' + conflicts.length + ' conflicting names left unchanged; ' +
    errors.length + ' creation failures.' +
    (conflicts.length ? ' Conflicts: ' + conflicts.join(', ') + '.' : '') +
    (errors.length ? ' Failures: ' + errors.join(', ') + '.' : '') +
    ' Players select In Bar for desired macros and select a represented token before rolling.');
});

})();
