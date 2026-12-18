(function(){
// CHILL 3e rules engine. Original implementation; rule constants centralized.
const Chill3 = (() => {
  const ATTR = {agl:'Agility',dex:'Dexterity',foc:'Focus',pcn:'Perception',psy:'Personality',str:'Strength'};
  const SKILLS = {
    cqc:['Close Quarters Combat','sta_max',false], communication:['Communication','psy',true],
    fieldcraft:['Fieldcraft','dex',false], interview:['Interview','wpr_max',false],
    investigation:['Investigation','pcn',false], movement:['Movement','agl',true],
    prowess:['Prowess','str',true], ranged:['Ranged Weapons','ref',false], research:['Research','foc',false]
  };
  const RANKS = [0,5,10,20,30,50], SPECIALTY = [0,15,30,50], CP = [0,1,2,4];
  const PHYSICAL=['agl','str','sta','sta_max','cqc','movement','prowess'];
  const PRECISION=['dex','pcn','ref','fieldcraft','investigation','ranged'];
  const MENTAL=['foc','psy','wpr','wpr_max','research','communication','interview'];
  const LABELS={...ATTR,sta:'Stamina',wpr:'Willpower',ref:'Reflexes',stu:'Sense the Unknown',resolve:'Resolve',resistance:'Resistance',surprise:'Surprise',reaction:'Reaction'};
  Object.keys(SKILLS).forEach(k=>LABELS[k]=SKILLS[k][0]);
  const number=(v,f=0)=>v!=='' && v!==null && v!==undefined && Number.isFinite(Number(v)) ? Number(v):f;
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  const avg=(a,b)=>Math.ceil((a+b)/2);
  const rank=(v)=>clamp(Math.floor(number(v)),0,RANKS.length-1);
  const penalty=(v)=>rank(v)>1 ? RANKS[rank(v)]:0;
  function derive(a){
    const d={}; Object.keys(ATTR).forEach(k=>d[k]=number(a[k]));
    d.sta_max=avg(d.agl,d.str); d.wpr_max=avg(d.foc,d.psy);
    d.ref=avg(d.dex,d.pcn); d.stu=Math.ceil(d.pcn/(number(a.attuned_sensing)?2:5));
    d.sta=clamp(number(a.sta,d.sta_max),0,d.sta_max);
    d.wpr=clamp(number(a.wpr,d.wpr_max),0,d.wpr_max);
    d.injury_penalty=penalty(a.injury); d.trauma_penalty=penalty(a.trauma);
    d.initiative=d.sta-(number(a.shock)?0:d.injury_penalty)+number(a.decisive)*15;
    for(const k of Object.keys(SKILLS)){
      const [,base,trained]=SKILLS[k];
      d[k]=number(a[k+'_trained'],trained?1:0) ? d[base]:Math.ceil(d[base]/2);
    }
    return d;
  }
  function target(a,key,extra=0,level=0,art=false,override){
    const d=derive(a);
    key=({resolve:'wpr',resistance:'sta',surprise:'ref',reaction:'ref'})[key]||key;
    const base=override===undefined ? d[key] : number(override);
    if(!Number.isFinite(base)) throw Error('Unknown check: '+key);
    const p=art?0:(number(a.shock)?PRECISION:PHYSICAL).includes(key)?d.injury_penalty:MENTAL.includes(key)?d.trauma_penalty:0;
    return Math.max(0,base+(SPECIALTY[level]||0)-p+number(extra));
  }
  // Rule p.18 omits the exact half boundary; use Low at exactly half (non-doubles).
  function grade(roll,tn,general=false){
    if(!Number.isInteger(roll)||roll<1||roll>100) throw Error('Invalid percentile roll');
    if(roll===100) return general||tn>=100 ? 1:0;
    const doubles=roll%11===0;
    if(general) return roll<=tn?2:1;
    if(roll>tn) return doubles?0:1;
    if(doubles) return 4;
    return roll<tn/2?3:2;
  }
  const outcomes=['Botch','Failure','Low Success','High Success','Colossal Success'];
  function outcome(g,general){return general?(g===2?'Success':'Failure'):outcomes[g];}
  function injuryChange(a,level,kind){
    const r=clamp(Math.floor(number(level)),0,kind==='injury'?6:5);
    const field=kind==='injury'?'sta':'wpr', d=derive(a);
    return {[field]:r===6?0:Math.max(0,d[field]-(RANKS[r]||0)),
      [kind]:Math.max(clamp(Math.floor(number(a[kind])),0,kind==='injury'?6:5),r===6?6:r<=1?0:r)};
  }
  const SCHOOLS={communicative:'psy',incorporeal:'agl',kinetic:'dex',protective:'foc',restorative:'str',sensing:'pcn'};
  const ART_BONUS=[0,0,15,30], ART_COST=[20,20,10,5,0];
  const INJURY=['None','Superficial','Minor','Serious','Major','Critical','Lethal'];
  const TRAUMA=['None','Distressed','Minor','Serious','Major','Traumatized'];
  // Abstract tabletop profiles; no real-world specifications.
  const WEAPONS={unarmed:['Personal weapon','cqc',1,false],melee:['Melee weapon','cqc',2,false],thrown:['Thrown weapon','prowess',2,false],pistol:['Handgun','ranged',3,true],rifle:['Rifle','ranged',3,true],shotgun:['Shotgun','ranged',3,true],smg:['Submachine gun','ranged',3,true],automatic:['Automatic small arms','ranged',3,true],heavy:['Heavy automatic weapon','ranged',4,true]};
  const extraKeys=['shock','decisive','cp_budget','heal_bonus','sta_recovery','wpr_recovery','stabilized','aid_used','trauma_treated','trauma_this_case','sensed_scene',...Object.keys(SCHOOLS).map(k=>'attuned_'+k)];
  function points(a,specialties=[],arts=[],edges=[],drawbacks=[]){
    const attribute=Object.keys(ATTR).reduce((n,k)=>n+number(a[k])/5,0);
    const training=Object.keys(SKILLS).reduce((n,k)=>n+(!SKILLS[k][2]&&number(a[k+'_trained'])?3:0),0);
    const spec=specialties.reduce((n,r)=>n+(r.title?CP[number(r.level)]||0:0),0);
    const schools=Object.keys(SCHOOLS).filter(k=>number(a['attuned_'+k])).length;
    const attunement=schools*(schools+3);
    const art=arts.reduce((n,r)=>n+(r.title?CP[number(r.level)]||0:0),0);
    const edge=edges.reduce((n,r)=>n+(r.title?number(r.cp):0),0);
    const drawback=drawbacks.reduce((n,r)=>n+(r.title?number(r.cp):0),0);
    const spent=attribute+training+spec+attunement+art+edge;
    const invalid=Object.keys(ATTR).some(k=>number(a[k])<20||number(a[k])>80||number(a[k])%5!==0);
    const unattuned=arts.some(r=>r.title&&(!SCHOOLS[r.school_key]||!number(a['attuned_'+r.school_key])));
    const budget=number(a.cp_budget,80);
    return {cp_attributes:attribute,cp_training:training,cp_specialties:spec,cp_attunement:attunement,cp_art:art,cp_edges:edge,cp_drawbacks:drawback,cp_spent:spent,cp_remaining:budget+drawback-spent,cp_warning:[invalid?'Check attribute ranges/increments':'',unattuned?'Discipline without attunement':'',budget+drawback-spent<0?'Over budget':''].filter(Boolean).join('; ')||'Within budget'};
  }
  function artTarget(a,school,level){if(!SCHOOLS[school]||!CP[level])throw Error('Select a valid school and discipline level.');return Math.max(0,number(a[SCHOOLS[school]])+ART_BONUS[level]+number(a.modifier));}
  function attackRank(base,g){return g<2?0:clamp(base+g-2,0,6);}
  function defendRank(base,attack,defense){return defense>=attack?0:Math.max(0,base-Math.max(0,defense-1));}
  function resistRank(base,g){return clamp(base+1-g,0,6);}
  function resolveRank(base,g){return g===4?0:clamp(base+1-g,0,5);}
  function lowerRank(old,levels){return Math.max(0,number(old)-levels)===1?0:Math.max(0,number(old)-levels);}
  function recovery(a,period){const d=derive(a);if(number(a.injury)===6)throw Error('Lethal Injury must be resolved first.');
    const amount=k=>Math.ceil((period==='transition'?10:Math.ceil(d[k+'_max']/2))*number(a[k+'_recovery'],1));
    return {sta:Math.min(d.sta_max,d.sta+amount('sta')),wpr:Math.min(d.wpr_max,d.wpr+amount('wpr'))};
  }
  function damage(a,level,kind,shock=false){
    const out=injuryChange(a,level,kind);
    if(kind==='injury'&&level>=2){
      if(level>number(a.injury)){out.aid_used=0;out.stabilized=0;}
      if(shock&&level<6&&!number(a.shock)){out.shock=1;out.sta=derive(a).sta;}
    }
    if(kind==='trauma'&&level>0){out.trauma_this_case=1;out.trauma_treated=0;}
    return out;
  }
  return {ATTR,SKILLS,LABELS,RANKS,SPECIALTY,CP,number,derive,target,grade,outcome,injuryChange,SCHOOLS,ART_BONUS,ART_COST,INJURY,TRAUMA,WEAPONS,extraKeys,points,artTarget,attackRank,defendRank,resistRank,resolveRank,lowerRank,recovery,damage};
})();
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
// Roll20 Mod companion; persistent token pool + dynamic macro checks.
const SYSTEM='CHILL3', MAX_TOKENS_PER_PARTICIPANT=2, INITIAL_DARK=2, TARGET_PER_TOKEN=10;
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function say(html){sendChat('CHILL',html);}
function error(message){say('<b>CHILL:</b> '+esc(message));}
function store(){
  if(!state[SYSTEM])state[SYSTEM]={pool:null,last:{}};
  return state[SYSTEM];
}
function status(){
  const p=store().pool;if(!p)return 'Token pool not initialized. CM: !chill pool start <participants including CM>';
  return 'Light: '+p.light+' · Dark: '+p.dark+' · Total: '+(p.light+p.dark)+' / '+p.max;
}
function allowed(c,player){const ids=String(c.get('controlledby')||'').split(',');return playerIsGM(player)||ids.includes('all')||ids.includes(player);}
function findCharacter(msg,id){
  if(id==='selected'){
    const selected=(msg.selected||[]).filter(x=>x._type==='graphic');
    if(selected.length!==1)throw Error('Select one represented character token.');
    const tok=getObj('graphic',selected[0]._id);
    id=tok&&tok.get('represents');
  }
  const c=getObj('character',id);
  if(!c||!allowed(c,msg.playerid))throw Error('No accessible character. Select a token or use your sheet.');
  return c;
}
function read(c){
  const keys=[...Object.keys(Chill3.ATTR),...Object.keys(Chill3.SKILLS).map(k=>k+'_trained'),'sta','wpr','injury','trauma','modifier','check_mode'];
  const a={};keys.forEach(k=>a[k]=getAttrByName(c.id,k));return a;
}
function card(r){
  const g=Chill3.grade(r.roll,r.target,r.general), result=Chill3.outcome(g,r.general);
  const reminder=!r.general&&g===0?' • Botch: flip a token as required.':!r.general&&g===4?' • Colossal: flip a token as required.':'';
  say('<div style="border:1px solid #586467;background:#f1eee6;padding:7px;color:#20282b"><b>'+esc(r.name)+' — '+esc(r.label)+'</b><br>Roll: '+r.roll+' · Target: '+r.target+'<br><b>'+esc(result)+'</b>'+esc(reminder)+'</div>');
}
function whole(v,def){const n=v===undefined?def:Number(v);if(!Number.isSafeInteger(n))throw Error('A whole number is required.');return n;}
function flip(p,side,n){
  if(!p)throw Error('Initialize the token pool first.');
  if(n<1)throw Error('Token count must be positive.');
  const from=side==='dark'?'light':'dark';if(p[from]<n)throw Error('Not enough '+from+' tokens.');
  p[from]-=n;p[side]+=n;
}
on('ready',()=>{store();log('CHILL 3e companion ready');});
on('chat:message',msg=>{
  if(msg.type!=='api'||!/^!chill(?:\s|$)/i.test(msg.content))return;
  try {
    const [,cmd,...arg]=msg.content.trim().split(/\s+/), s=store(), gm=playerIsGM(msg.playerid);
    if(cmd==='check'&&arg[1]==='stu'){extended(msg,'sense',[arg[0]],s);return;}
    if(cmd==='check'){
      const c=findCharacter(msg,arg[0]),key=arg[1]; if(!Object.prototype.hasOwnProperty.call(Chill3.LABELS,key))throw Error('Unrecognized trait or skill.');
      const a=readFull(c), general=key==='surprise'||(!['reaction','resolve','resistance'].includes(key)&&(arg[2]||a.check_mode)==='general');
      const target=Chill3.target(a,key,Chill3.number(a.modifier)+whole(arg[3],0));
      const r={name:c.get('name'),label:Chill3.LABELS[key],roll:randomInteger(100),target,general,character:c.id};
      s.last[msg.playerid]=r;card(r);
    } else if(cmd==='boost'){
      const r=s.last[msg.playerid],n=whole(arg[0],1);
      if(!r)throw Error('Roll using a CHILL macro first.');
      findCharacter(msg,r.character);beforeBoost(s,r);flip(s.pool,gm?'light':'dark',n);r.target+=n*TARGET_PER_TOKEN;card(r);afterBoost(s,r);say(status());
    } else if(cmd==='pool'){
      if(arg[0]==='status'||!arg[0]){say(status());return;}
      if(arg[0]==='start'){
        if(!gm)throw Error('Only the CM starts a pool.');
        const n=whole(arg[1],0);if(n<2)throw Error('Enter the participant count including CM (at least two).');
        s.pool={light:n+1-INITIAL_DARK,dark:INITIAL_DARK,max:n*MAX_TOKENS_PER_PARTICIPANT};s.last={};s.pending={};s.artPending={};say(status());
      } else if(arg[0]==='dark'||arg[0]==='light'){
        if(arg[0]==='light'&&!gm)throw Error('Only the CM turns a token light.');
        flip(s.pool,arg[0],whole(arg[1],1));say(status());
      } else if(arg[0]==='add'){
        if(!gm||!s.pool)throw Error('Only the CM can add tokens to an initialized pool.');
        const side=arg[1],n=whole(arg[2],1);if(!['light','dark'].includes(side)||n<1||s.pool.light+s.pool.dark+n>s.pool.max)throw Error('Invalid token addition or pool capacity exceeded.');
        s.pool[side]+=n;say(status());
      } else throw Error('Unknown pool command.');
    } else if(extended(msg,cmd,arg,s))return;
    else say('Commands: !chill check selected &lt;skill&gt; [general|specific] [extra modifier] · !chill boost [count] · !chill pool status · !chill pool start &lt;participants&gt; · !chill pool dark|light [count] · !chill pool add light|dark [count]');
  } catch(e){error(e.message);}
});

})();
