// Standalone optional installer. Catalog is injected by build.py.
const CHILL_SHARED_DEFS = /*__CATALOG__*/ [];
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
