const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const expected = JSON.parse(fs.readFileSync('shared-macros.json', 'utf8'));
const objects = [];
const messages = [];
let handler;
const object = props => ({get: k => props[k]});
vm.runInNewContext(fs.readFileSync('shared-macros-install.js','utf8'), {
  on: (event, callback) => {assert.equal(event, 'chat:message'); handler = callback},
  playerIsGM: id => id === 'gm',
  sendChat: (_, text) => messages.push(text),
  findObjs: () => objects,
  createObj: (type, props) => {
    assert.equal(type, 'macro'); assert.equal(props._playerid, 'gm');
    const created = object(props); objects.push(created); return created;
  },
  log: () => {},
});
const call = (content, playerid='gm') => handler({type:'api',content,playerid});
assert.equal(expected.length, 23);
assert.equal(new Set(expected.map(d => d.name)).size, expected.length);
call('!chill-macros install','player'); assert.equal(objects.length, 0);
call('!chill-macros preview'); assert.equal(objects.length, 0);
const conflict = expected[0];
objects.push(object({name: conflict.name, action: 'custom', visibleto: '', istokenaction:true}));
call('!chill-macros install');
assert.equal(objects.length, expected.length);
assert.equal(objects[0].get('action'), 'custom');
for(const def of expected.slice(1)) {
  const m = objects.find(o => o.get('name') === def.name);
  assert.ok(m); assert.equal(m.get('action'), def.action);
  assert.equal(m.get('visibleto'),'all'); assert.equal(m.get('istokenaction'),false);
}
assert.match(messages.at(-1), /1 conflicting names/);
call('!chill-macros install'); assert.equal(objects.length, expected.length);
assert.match(messages.at(-1), /0 created/);
console.log('Shared macro catalog/installer tests passed: 23 entries, GM-only, dry run, creation, collision preservation, idempotence.');
