const assert=require('assert'),vm=require('vm'),fs=require('fs');
const state={},listeners={},chat=[],characters={},attributes={},graphics={},campaign={turnorder:'[]'};
function obj(id,values){return {id,get:k=>values[k],set:(k,v)=>typeof k==='object'?Object.assign(values,k):values[k]=v,setWithWorker:o=>Object.assign(values,o)};}
for (const id of ['a','b']){characters[id]=obj(id,{name:id,controlledby:id});attributes[id]={};for(const [name,current] of Object.entries({agl:50,dex:50,foc:50,pcn:50,psy:50,str:50,sta:50,wpr:50,ranged_trained:1,attuned_restorative:1}))attributes[id][name]=obj(id+name,{current});graphics[id]=obj(id,{represents:id,_pageid:'page'});}
let dice=10;
const context={state,on:(n,f)=>listeners[n]=f,sendChat:(n,m)=>chat.push(m),log:()=>{},getObj:(t,id)=>t==='character'?characters[id]:graphics[id],getAttrByName:(id,k)=>attributes[id]?.[k]?.get('current'),findObjs:q=>[attributes[q._characterid]?.[q.name]].filter(Boolean),createObj:(t,o)=>attributes[o.characterid][o.name]=obj(o.characterid+o.name,{current:o.current}),playerIsGM:id=>id==='gm',randomInteger:()=>dice,Campaign:()=>obj('campaign',campaign)};
vm.runInNewContext(fs.readFileSync(__dirname+'/chill3-mod.js','utf8'),context);listeners.ready();
const command=(playerid,content,selected)=>listeners['chat:message']({type:'api',playerid,content:'!chill '+content,selected});
command('gm','pool start 5');assert.equal(state.CHILL3.pool.light,4);
command('a','attack a b pistol 0 0');assert.equal(state.CHILL3.pending['1'].rank,4);
command('b','resist b 1');assert.match(chat.at(-1),/Catastrophic/);
command('gm','apply 1');assert.equal(attributes.b.sta.get('current'),20);assert.equal(attributes.b.injury.get('current'),4);
command('gm','heal b firstaid');assert.equal(attributes.b.stabilized.get('current'),1);
command('gm','heal b comprehensive');assert.equal(attributes.b.injury.get('current'),3);
command('a','art a restorative 1 token');assert.equal(attributes.a.wpr.get('current'),45);assert.equal(state.CHILL3.pool.light,3);
command('a','attune a restorative');assert.equal(attributes.a.wpr.get('current'),50);assert.equal(state.CHILL3.pool.light,2);
command('gm','initiative',[{_type:'graphic',_id:'a'},{_type:'graphic',_id:'b'}]);assert.equal(JSON.parse(campaign.turnorder)[0].id,'a');
command('b','heal a recovery');assert.match(chat.at(-1),/No accessible character/);
console.log('Mod integration mocks passed: permissions, attack, catastrophic rejection, apply, healing, Art, pool, initiative.');
