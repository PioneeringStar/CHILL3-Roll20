const inputKeys=[...Object.keys(Chill3.ATTR),...Object.keys(Chill3.SKILLS).map(k=>k+'_trained'),'sta','wpr','injury','trauma','chill_initialized',...Chill3.extraKeys];
const keys=[...inputKeys,'modifier','check_mode','art_target'];
function recalc(){
  getAttrs(inputKeys,a=>{
    const d=Chill3.derive(a);
    const out={...d,chill_initialized:1};
    if(!Chill3.number(a.chill_initialized)){
      out.sta=d.sta_max;out.wpr=d.wpr_max;
      out.initiative=Chill3.derive({...a,sta:out.sta}).initiative;
    }
    setAttrs(out,{silent:true});
    budgetRecalc(a);
    getSectionIDs('repeating_specialty',ids=>{
      const fields=ids.flatMap(id=>['skill','level'].map(k=>'repeating_specialty_'+id+'_'+k));
      getAttrs(fields,rows=>{
        const scores={};ids.forEach(id=>{
          const p='repeating_specialty_'+id+'_';
          scores[p+'score']=(d[rows[p+'skill']]||0)+(Chill3.SPECIALTY[Chill3.number(rows[p+'level'])]||0);
        });if(ids.length)setAttrs(scores,{silent:true});
      });
    });
  });
}
on('sheet:opened '+inputKeys.filter(k=>k!=='chill_initialized').map(k=>'change:'+k).join(' ')+' change:repeating_specialty:skill change:repeating_specialty:level',recalc);
function rollCheck(a,key,label,level=0,art=false,override,forcedMode){
  const general=(forcedMode||a.check_mode)==='general';
  const target=Chill3.target(a,key,Chill3.number(a.modifier),level,art,override);
  const name=String(label).replace(/[{}@%\[\]\r\n]/g,' ');
  startRoll('&{template:chill3} {{name='+name+'}} {{roll=[[1d100]]}} {{target=[['+target+']]}} {{grade=[[0]]}} {{general=[['+(general?1:0)+']]}}',r=>{
    const g=Chill3.grade(r.results.roll.result,target,general);
    finishRoll(r.rollId,{grade:g});
  });
}
for(const key of Object.keys(Chill3.LABELS)){
  on('clicked:'+key,()=>getAttrs(keys,a=>rollCheck(a,key,Chill3.LABELS[key],0,false,undefined,key==='surprise'?'general':['reaction','resolve','resistance'].includes(key)?'specific':undefined)));
}
on('clicked:repeating_specialty:check',()=>getAttrs([...keys,'repeating_specialty_skill','repeating_specialty_level','repeating_specialty_title'],a=>rollCheck(a,a.repeating_specialty_skill,a.repeating_specialty_title||Chill3.LABELS[a.repeating_specialty_skill],Chill3.number(a.repeating_specialty_level))));

for(const kind of ['injury','trauma']){
  on('clicked:apply_'+kind,()=>getAttrs([...keys,kind+'_incoming'],a=>setAttrs(Chill3.damage(a,Chill3.number(a[kind+'_incoming']),kind,false),{},recalc)));
}
on('clicked:restore',()=>getAttrs(keys,a=>{const d=Chill3.derive(a);setAttrs({sta:d.sta_max,wpr:d.wpr_max},{},recalc);}));

function rows(section,fields,cb){
  getSectionIDs('repeating_'+section,ids=>{
    const names=ids.flatMap(id=>fields.map(k=>'repeating_'+section+'_'+id+'_'+k));
    if(!names.length){cb([]);return;}
    getAttrs(names,a=>cb(ids.map(id=>Object.assign({id},...fields.map(k=>({[k]:a['repeating_'+section+'_'+id+'_'+k]}))))));
  });
}
function budgetRecalc(a){
 rows('specialty',['title','level'],spec=>rows('art',['title','school_key','level'],art=>rows('edge',['title','cp'],edges=>rows('drawback',['title','cp'],drawbacks=>{
   const out=Chill3.points(a,spec,art,edges,drawbacks);
   art.forEach(r=>{if(Chill3.SCHOOLS[r.school_key]&&Chill3.CP[Chill3.number(r.level)])out['repeating_art_'+r.id+'_target']=Chill3.artTarget({...a,modifier:0},r.school_key,Chill3.number(r.level));});
   setAttrs(out,{silent:true});
 }))));
}
on('change:repeating_specialty:title change:repeating_art:title change:repeating_art:school_key change:repeating_art:level change:repeating_edge:title change:repeating_edge:cp change:repeating_drawback:title change:repeating_drawback:cp remove:repeating_specialty remove:repeating_art remove:repeating_edge remove:repeating_drawback',recalc);
on('clicked:apply_shock',()=>getAttrs([...keys,'injury_incoming'],a=>{if(!Chill3.number(a.shock))setAttrs(Chill3.damage(a,Chill3.number(a.injury_incoming),'injury',true),{},recalc);}));
