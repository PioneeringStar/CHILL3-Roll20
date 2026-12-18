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
