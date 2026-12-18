const N=Chill3.number;
function requireGM(msg){if(!playerIsGM(msg.playerid))throw Error('Chill Master authorization required.');}
function write(c,changes){
  Object.entries(changes).forEach(([name,current])=>{
    let attr=findObjs({_type:'attribute',_characterid:c.id,name})[0];
    if(!attr)attr=createObj('attribute',{characterid:c.id,name,current});
    else if(attr.setWithWorker)attr.setWithWorker({current});else attr.set('current',current);
  });
}
function readFull(c){const a=read(c);Chill3.extraKeys.forEach(k=>a[k]=getAttrByName(c.id,k));return a;}
function targetCharacter(id){let c=getObj('character',id);if(!c)throw Error('Select a represented target.');return c;}
function makeRoll(c,key,level=0,extra=0,base){
  const a=readFull(c),target=Chill3.target(a,key,N(a.modifier)+extra,level,base!==undefined,base),roll=randomInteger(100);
  return {name:c.get('name'),label:Chill3.LABELS[key]||key,roll,target,general:false,character:c.id,grade:Chill3.grade(roll,target)};
}
function pending(s){if(!s.pending)s.pending={};return s.pending;}
function savePending(s,r){s.serial=(s.serial||0)+1;const id=String(s.serial);pending(s)[id]=r;return id;}
function getPending(s,id){const r=pending(s)[id];if(!r)throw Error('No open combat/Resolve result with this ID.');return r;}
function rankMessage(id,r){say('<b>Pending #'+esc(id)+'</b> — '+esc(r.kind==='trauma'?Chill3.TRAUMA[r.rank]:Chill3.INJURY[r.rank])+(r.catastrophic?' · Catastrophic (no Resistance)':'')+' · CM: !chill apply '+esc(id)+' [shock]');}
function validLevel(x){const n=whole(x,0);if(n<0||n>3)throw Error('Invalid specialization level.');return n;}
function artInfo(c,school,level){
  const a=readFull(c);if(!Chill3.SCHOOLS[school]||!N(a['attuned_'+school]))throw Error('Character is not attuned to that school.');
  if(Chill3.derive(a).wpr<=0)throw Error('No Willpower remaining.');
  return a;
}
function spendArcane(c,rowid){
  if(!rowid||!/^[\w-]+$/.test(rowid))throw Error('Supply an unused arcane takeaway row ID.');
  const p='repeating_takeaway_'+rowid+'_';
  if(String(getAttrByName(c.id,p+'kind')||'').toLowerCase()!=='arcane'||!getAttrByName(c.id,p+'title')||N(getAttrByName(c.id,p+'used')))throw Error('Takeaway is not available or arcane.');
  write(c,{[p+'used']:1});
}
function activationPayment(s,c,method,rowid){
  if(method==='takeaway')spendArcane(c,rowid);
  else flip(s.pool,'dark',1);
}
function initiative(msg,s,round){
 requireGM(msg);
 let existing=JSON.parse(Campaign().get('turnorder')||'[]');
 if(!Array.isArray(existing))existing=[];
 const selected=(msg.selected||[]).filter(x=>x._type==='graphic').map(x=>x._id);
 if(!round&&!selected.length)throw Error('Select the combatant tokens on the map.');
 const order=new Map(existing.map(x=>[x.id,x]));
 selected.forEach(id=>{const t=getObj('graphic',id);if(t&&t.get('represents'))order.set(id,{id,pr:0,custom:'',_pageid:t.get('_pageid')});});
 const entries=[];
 const ticked=new Set();
 for(const entry of order.values()){
   const t=getObj('graphic',entry.id),c=t&&getObj('character',t.get('represents'));
   if(!c){entries.push({entry,score:N(entry.pr),ref:-1});continue;}
   const a=readFull(c),d=Chill3.derive(a);
   if(round&&N(a.injury)===5&&!N(a.stabilized)&&!ticked.has(c.id)){a.sta=Math.max(0,d.sta-5);write(c,{sta:a.sta});ticked.add(c.id);}
   const now=Chill3.derive(a);entries.push({entry:{...entry,pr:now.initiative},score:now.initiative,ref:now.ref});
 }
 entries.sort((a,b)=>b.score-a.score||b.ref-a.ref);
 Campaign().set({turnorder:JSON.stringify(entries.map(x=>x.entry)),initiativepage:true});
 say(round?'New round: initiative recalculated; unstabilized Critical Injury STA loss applied.':'Initiative set using adjusted current STA, then REF. Exact ties act together.');
}
function extended(msg,cmd,arg,s){
 const gm=playerIsGM(msg.playerid);
 if(cmd==='weapons'){
  say(Object.entries(Chill3.WEAPONS).map(([k,v])=>esc(k)+' — '+esc(v[0])+' · '+esc(Chill3.INJURY[v[2]])+(v[3]?' · Catastrophic':'')).join('<br>'));return true;
 }
 if(cmd==='initiative'||cmd==='round'){initiative(msg,s,cmd==='round');return true;}
 if(cmd==='attack'){
  const c=findCharacter(msg,arg[0]),t=targetCharacter(arg[1]),w=Chill3.WEAPONS[arg[2]];
  if(!w)throw Error('Unknown abstract weapon profile; use !chill weapons.');
  const a=readFull(c),d=Chill3.derive(a);if(d.sta<=0||N(a.injury)===6)throw Error('Exhausted or lethally injured character cannot attack.');
  const level=validLevel(arg[3]),adj=whole(arg[4],0),base=Math.max(1,Math.min(6,w[2]+adj)),r=makeRoll(c,w[1],level);
  r.label=w[0];card(r);
  const rank=Chill3.attackRank(base,r.grade);
  const result={kind:'injury',attacker:c.id,defender:t.id,rank,grade:r.grade,catastrophic:w[3],defended:false,base};const id=savePending(s,result);s.last[msg.playerid]={...r,pending:id,stage:'attack'};rankMessage(id,result);
  return true;
 }
 if(cmd==='defend'||cmd==='resist'){
  const c=findCharacter(msg,arg[0]),r=getPending(s,arg[1]),a=readFull(c);
  if(r.kind!=='injury'||r.defender!==c.id||r.defended||r.rank===0)throw Error('No eligible pending attack.');
  if(Chill3.derive(a).sta<=0)throw Error('Exhausted: no defense or Resistance.');
  if(cmd==='resist'&&r.catastrophic)throw Error('Catastrophic injury cannot be resisted.');
  const key=cmd==='resist'?'sta':arg[2];
  if(!Chill3.LABELS[key])throw Error('Choose an appropriate defense trait.');
  const roll=makeRoll(c,key,cmd==='resist'?0:validLevel(arg[3]));roll.label=cmd==='resist'?'Resistance':'Defense';card(roll);
  const original=r.rank;r.rank=cmd==='resist'?Chill3.resistRank(original,roll.grade):Chill3.defendRank(original,r.grade,roll.grade);r.defended=true;s.last[msg.playerid]={...roll,pending:arg[1],stage:cmd,base:original};rankMessage(arg[1],r);return true;
 }
 if(cmd==='resolve'){
  const c=findCharacter(msg,arg[0]),base=whole(arg[1],2);
  if(base<1||base>5)throw Error('Invalid Trauma rank.');
  const roll=makeRoll(c,'wpr');roll.label='Resolve';card(roll);const row={kind:'trauma',defender:c.id,rank:Chill3.resolveRank(base,roll.grade)};
  const id=savePending(s,row);s.last[msg.playerid]={...roll,pending:id,stage:'resolve',base};rankMessage(id,row);return true;
 }
 if(cmd==='apply'){
  requireGM(msg);const r=getPending(s,arg[0]),c=targetCharacter(r.defender),a=readFull(c);
  let rank=r.rank;
  if(arg[1]==='reduce'){const n=whole(arg[2],0);if(n<0||n>rank)throw Error('Invalid reduction.');rank-=n;}
  if(arg[1]==='shock'&&(r.kind!=='injury'||rank<2||rank===6||N(a.shock)))throw Error('Shock not available.');
  if(rank)write(c,Chill3.damage(a,rank,r.kind,arg[1]==='shock'));
  delete pending(s)[arg[0]];say(esc(c.get('name'))+' — '+esc((r.kind==='trauma'?Chill3.TRAUMA:Chill3.INJURY)[rank])+' applied.'+(rank===6?' Resolve survival by CM ruling.':''));return true;
 }
 if(cmd==='cancel'){requireGM(msg);getPending(s,arg[0]);delete pending(s)[arg[0]];say('Pending result canceled.');return true;}
 if(cmd==='heal'){
  const c=findCharacter(msg,arg[0]),a=readFull(c),d=Chill3.derive(a),method=arg[1],inj=N(a.injury),tr=N(a.trauma);let change={};
  if(inj===6)throw Error('Resolve Lethal Injury before recovery.');
  if(['transition','recovery'].includes(method))change=Chill3.recovery(a,method);
  else if(method==='scene'){requireGM(msg);change={shock:0,stabilized:0,sensed_scene:0};}
  else if(method==='exert'){if(inj!==4||N(a.stabilized))throw Error('No unstabilized Major Injury.');change={sta:Math.max(0,d.sta-5)};}
  else {
   requireGM(msg);
   if(method==='firstaid'||method==='comprehensive'){
    if(inj>=4)change.stabilized=1;
    if(!N(a.aid_used)&&(inj===2||method==='comprehensive'&&inj>=2&&inj<=4)){change.injury=Chill3.lowerRank(inj,1);change.aid_used=1;}
    if(!Object.keys(change).length)throw Error('No eligible Injury or medical aid already used.');
   }else if(method==='counsel'){
    if(!N(a.trauma_this_case)||N(a.trauma_treated)||tr<2)throw Error('No untreated current-case Trauma.');
    change={trauma:Chill3.lowerRank(tr,1),trauma_treated:1};
   }else if(method==='between'){
    const n=whole(arg[2],0);if(n<1||n>4)throw Error('Choose 1–4 recovery levels.');
    change={injury:Chill3.lowerRank(inj,n+N(a.heal_bonus)),trauma:Chill3.lowerRank(tr,1),aid_used:0,trauma_this_case:0,trauma_treated:0,shock:0,stabilized:0,sensed_scene:0};
   }else if(method==='artheal'||method==='calm'){
    const n=whole(arg[2],1);if(n<1||n>4)throw Error('Choose the approved number of levels.');
    change=method==='artheal'?{injury:Chill3.lowerRank(inj,n+N(a.heal_bonus))}:{trauma:Chill3.lowerRank(tr,n)};
   }else throw Error('Unknown recovery method.');
  }
  write(c,change);say(esc(c.get('name'))+' — '+esc(method)+': '+Object.entries(change).map(([k,v])=>esc(k)+' '+esc(v)).join(', '));return true;
 }
 if(cmd==='sense'){
  const c=findCharacter(msg,arg[0]),a=readFull(c);if(N(a.sensed_scene))throw Error('Already sensed during this scene.');
  if(arg[1]==='token'||arg[1]==='takeaway'){
    activationPayment(s,c,arg[1],arg[2]);write(c,{sensed_scene:1});say(esc(c.get('name'))+' — Sense the Unknown: Low Success.');return true;
  }
  const r=makeRoll(c,'stu');card(r);write(c,{sensed_scene:1,...(r.grade===0?{wpr:Math.max(0,Chill3.derive(a).wpr-10)}:{})});return true;
 }
 if(cmd==='attune'){
  const c=findCharacter(msg,arg[0]),school=arg[1],a=readFull(c);if(!Chill3.SCHOOLS[school]||!N(a['attuned_'+school]))throw Error('Not attuned.');
  if(school!=='sensing')activationPayment(s,c,arg[2],arg[3]);
  if(school==='restorative'){const d=Chill3.derive(a);write(c,{sta:Math.min(d.sta_max,d.sta+10),wpr:Math.min(d.wpr_max,d.wpr+10)});}
  if(school==='sensing'){say('Third Eye is passive: Sense the Unknown is half Perception.');return true;}
  say(esc(c.get('name'))+' — '+esc(school)+' attunement used. Apply the school-specific effect from the rulebook.');return true;
 }
 if(cmd==='art'){
  if(arg[0]==='accept'){
   const p=s.artPending&&s.artPending[msg.playerid];if(!p)throw Error('No pending failed activation.');
   const c=findCharacter(msg,p.character);if(arg[1]==='yes'){const a=readFull(c);write(c,{wpr:Math.max(0,Chill3.derive(a).wpr-Chill3.ART_COST[1])});say('Discipline activates; 20 WPR spent.');}else say('Discipline does not activate.');
   delete s.artPending[msg.playerid];return true;
  }
  const c=findCharacter(msg,arg[0]),school=arg[1],level=validLevel(arg[2]),a=artInfo(c,school,level);
  if(!level)throw Error('Select discipline level.');
  if(s.artPending&&s.artPending[msg.playerid])throw Error('Resolve previous failed activation first: !chill art accept yes|no');
  activationPayment(s,c,arg[3],arg[4]);
  const target=Chill3.artTarget(a,school,level),roll=randomInteger(100),g=Chill3.grade(roll,target);
  card({name:c.get('name'),label:school+' activation',roll,target,general:false});
  if(g===1){if(!s.artPending)s.artPending={};s.artPending[msg.playerid]={character:c.id};say('Failure: !chill art accept yes (20 WPR) or !chill art accept no (no WPR).');}
  else {write(c,{wpr:Math.max(0,Chill3.derive(a).wpr-Chill3.ART_COST[g])});say(g===0?'Botch: discipline fails; 20 WPR lost.':'Discipline activated; '+Chill3.ART_COST[g]+' WPR spent.');}
  say(status());return true;
 }
 return false;
}

function beforeBoost(s,r){
 if(!r.pending)return;
 const p=getPending(s,r.pending);
 if(r.stage==='attack'&&p.defended)throw Error('Attack already defended; boost before defense.');
}
function afterBoost(s,r){
 if(!r.pending)return;
 const p=getPending(s,r.pending),g=Chill3.grade(r.roll,r.target);
 if(r.stage==='attack'){p.grade=g;p.rank=Chill3.attackRank(p.base,g);}
 else if(r.stage==='defend')p.rank=Chill3.defendRank(r.base,p.grade,g);
 else if(r.stage==='resist')p.rank=Chill3.resistRank(r.base,g);
 else if(r.stage==='resolve')p.rank=Chill3.resolveRank(r.base,g);
 rankMessage(r.pending,p);
}
