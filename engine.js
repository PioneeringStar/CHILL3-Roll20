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
