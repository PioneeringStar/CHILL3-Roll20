from pathlib import Path
from html import escape
import re
import json
from macro_catalog import (CHECKS, COMMAND_NAMES, check_label, check_identifier,
                           identifier, shared_macros)
p=Path(__file__).parent
attributes={'agl':'Agility','dex':'Dexterity','foc':'Focus','pcn':'Perception','psy':'Personality','str':'Strength'}
skills={'cqc':('Close Quarters Combat','STA',0),'communication':('Communication','PSY',1),'fieldcraft':('Fieldcraft','DEX',0),'interview':('Interview','WPR',0),'investigation':('Investigation','PCN',0),'movement':('Movement','AGL',1),'prowess':('Prowess','STR',1),'ranged':('Ranged Weapons','REF',0),'research':('Research','FOC',0)}
def inp(k,typ='text',value=None,ro=False,extra=''):
    return f'<input type="{typ}" name="attr_{k}"'+(f' value="{value}"' if value is not None else '')+(' readonly' if ro else '')+f' {extra}>'
def btn(key,label='Check'):
    css = ' class="sheet-native-duplicate"' if key in CHECKS else ''
    if key == 'check':
        label = 'Specialization Check'
    return f'<button type="action"{css} name="act_{key}">{label}</button>'

def roll_button(name,label,cmd,legacy=False):
    # Non-BMP emoji are truncated by Roll20's HTML storage unless encoded.
    encoded_label = ''.join(f'&#x{ord(c):x};' if ord(c) > 0xffff else escape(c)
                            for c in label)
    css = ' class="sheet-legacy-roll"' if legacy else ''
    return f'<button type="roll" name="roll_{name}" value="{escape(cmd,quote=True)}"{css}>{encoded_label}</button>'

def command(name,label,cmd):
    if name in CHECKS:
        new_name, visible = check_identifier(name), check_label(name)
    elif name.startswith('attune_'):
        school = name.removeprefix('attune_').title()
        new_name, visible = identifier(f'Use {school} Attunement'), f'Use {school}'
    else:
        new_name, visible = identifier(COMMAND_NAMES[name]), label
    return roll_button(new_name, visible, cmd) + roll_button(name,label,cmd,legacy=True)

def macro(key):
    cmd = f'!chill check @{{character_id}} {key}'
    if key == 'stu':
        # The dedicated Sense command has identical Mod semantics; retain old alias.
        return roll_button(key,'STU Check',cmd,legacy=True)
    return command(key, CHECKS[key][3] if len(CHECKS[key]) > 3 else CHECKS[key][0], cmd)
def select(k,items):return f'<select name="attr_{k}">'+''.join(f'<option value="{v}"'+(' selected' if s else '')+f'>{escape(t)}</option>' for v,t,s in items)+'</select>'
def field(k,label,typ='text',value=None,ro=False):return f'<label>{label}{inp(k,typ,value,ro)}</label>'
def text(k,label):return f'<label>{label}<textarea name="attr_{k}"></textarea></label>'
# The paper-inspired layout is deliberately independent of the worker and Mod.
identity = [('character_name','Envoy'),('player','Player'),('profession','Profession'),
            ('hq','SAVE headquarters'),('nationality','Nationality'),('age','Age'),
            ('height','Height'),('weight','Weight'),('eye_colour','Eye colour'),
            ('hair_colour','Hair colour'),('handedness','Handedness'),('drive','Drive')]
h=['<div class="sheet-chill3"><div class="sheet-masthead"><div class="sheet-brand"><h1>Chill</h1><span>Third Edition</span><span>Envoy record</span></div><div class="sheet-identity">'+
    ''.join(field(k,l) for k,l in identity)+'</div></div>',
'<div class="sheet-grid sheet-two sheet-points">'+field('cp_remaining','Unspent character points','number',0,True)+field('dp','Development points','number')+'</div>',
 '<section class="sheet-creation"><h2>Character creation budget</h2><div class="sheet-grid sheet-three">'+field('cp_budget','Starting CP','number',80)+''.join(field('cp_'+k,l,'number',0,True) for k,l in [('attributes','Attributes'),('training','Skill training'),('specialties','Specializations'),('attunement','Attunements'),('art','Disciplines'),('edges','Edges'),('drawbacks','Drawback refund'),('spent','Total spent')])+field('cp_warning','Validation','text','',True)+'</div><p>Enter 20–80 in multiples of five; creation totals are separate from advancement DP.</p></section>',
'<section class="sheet-checks"><h2>Check controls</h2><div class="sheet-grid sheet-three"><label>Check type'+select('check_mode',[('specific','Specific / opposed',True),('general','General',False)])+'</label>'+field('modifier','Situational modifier','number',0)+'<div><strong>Live rolls</strong><p>Named red buttons use the Mod and can be dragged to the Macro Quick Bar. Specialization checks use the native roller.</p></div></div><p>Modifiers change the target, not the dice. Opposed results are compared by the Chill Master.</p></section>',
'<section class="sheet-attributes"><h2>Basic abilities</h2><div class="sheet-traitgrid">']
for k,l in attributes.items():h.append('<div class="sheet-tile">'+field(k,l+' · '+k.upper(),'number',0)+btn(k)+macro(k)+'</div>')
h+=['</div></section><section class="sheet-pools"><h2>Current condition</h2><div class="sheet-grid sheet-two">']
for k,l in [('sta','Stamina'),('wpr','Willpower')]:
    h.append('<div class="sheet-tile">'+field(k,l+' / current','number')+field(k+'_max','Maximum','number',0,True)+btn(k)+macro(k)+'</div>')
for k,l in [('ref','Reflexes'),('stu','Sense the Unknown')]:
    h.append('<div class="sheet-tile">'+field(k,l,'number',0,True)+(command('sense','Sense','!chill sense @{character_id}') if k=='stu' else btn(k))+macro(k)+'</div>')
h+=['</div><p>'+btn('restore','Refill STA & WPR to maximum')+' (use at character creation or with CM approval)</p></section><section class="sheet-condition"><h2>Injury, trauma & recovery</h2><div class="sheet-grid sheet-two">']
for kind,levels in [('injury',['None','Superficial','Minor','Serious','Major','Critical','Lethal']),('trauma',['None','Distressed','Minor','Serious','Major','Traumatized'])]:
    h.append(f'<div class="sheet-tile"><h3>{kind.title()}</h3><label>Highest marked rank'+select(kind,[(i,t,i==0) for i,t in enumerate(levels) if i!=1])+'</label>'+field(kind+'_penalty','Penalty magnitude','number',0,True)+'<label>Incoming rank'+select(kind+'_incoming',[(i,t,i==0) for i,t in enumerate(levels)])+'</label>'+btn('apply_'+kind,'Apply final rank')+'<p>Applies pool loss and highest marked rank. Choose final rank after all defenses / adjustments.</p></div>')
h+=['</div><div class="sheet-grid sheet-two">'+field('initiative','Initiative · adjusted STA','number',0,True)+field('status','Condition / stabilization')+'</div><div class="sheet-actions">']
for k,l in [('surprise','Surprise (general)'),('reaction','Reaction'),('resolve','Resolve'),('resistance','Resistance')]:h.append('<div>'+btn(k,l)+macro(k)+'</div>')
h+=[ '</div><div class="sheet-grid sheet-three"><label>Decisive Edge'+select('decisive',[(0,'None',True),(1,'+15 initiative',False),(2,'+30 initiative',False)])+'</label><label>STA recovery'+select('sta_recovery',[(1,'Normal',True),(2,'Tough as Nails',False),(.5,'Worse for Wear',False)])+'</label><label>WPR recovery'+select('wpr_recovery',[(1,'Normal',True),(2,'Peace of Mind',False),(.5,'Burned Out',False)])+'</label><label>Improved Healing <input type="checkbox" name="attr_heal_bonus" value="1"></label><label>Shock <input type="checkbox" name="attr_shock" value="1"></label><label>Stabilized <input type="checkbox" name="attr_stabilized" value="1"></label></div>'+btn('apply_shock','Apply incoming Injury using Shock')+'<h3>Recovery & treatment</h3><div class="sheet-actions">'+''.join(command(k,l,'!chill heal @{character_id} '+k) for k,l in [('transition','Safe transition'),('recovery','Recovery period'),('firstaid','First aid'),('comprehensive','Comprehensive aid'),('counsel','Counseling'),('scene','End scene'),('exert','Major injury exertion')])+command('between','Between cases','!chill heal @{character_id} between ?{Elapsed time|1 day to 1 week,1|1 week to 2 months,2|2 to 6 months,3|6 months to 1 year,4}')+'</div><p>Medical aid and counseling require CM authorization and qualified assistance. Recovery buttons change current pools.</p></section><section class="sheet-skills"><h2>Skills</h2><div class="sheet-skillrow sheet-head"><span>Skill</span><span>Base</span><span>Trained</span><span>Score</span><span>Roll</span></div>']
for k,(l,b,t) in skills.items():h.append(f'<div class="sheet-skillrow"><strong>{l}</strong><span>{b}</span>'+select(k+'_trained',[(0,'No',not t),(1,'Yes',bool(t))])+inp(k,'number',0,True)+'<div>'+btn(k)+macro(k)+'</div></div>')
h+=['</section><section class="sheet-specialties"><h2>Specializations</h2><fieldset class="repeating_specialty"><div class="sheet-repeat">'+field('title','Name')+'<label>Skill'+select('skill',[(k,l,i==0) for i,(k,(l,b,t)) in enumerate(skills.items())])+'</label><label>Level'+select('level',[(1,'Beginner',True),(2,'Expert',False),(3,'Master',False)])+'</label>'+field('score','Score','number',0,True)+btn('check')+'</div></fieldset></section>',
 '<section class="sheet-art"><h2>The Art</h2><div class="sheet-grid sheet-three">'+''.join('<label>'+k.title()+' <input type="checkbox" name="attr_attuned_'+k+'" value="1"></label>'+command('attune_'+k,'Use attunement','!chill attune @{character_id} '+k) for k in ['communicative','incorporeal','kinetic','protective','restorative','sensing'])+'</div><p>Each activation consumes a light token and calculates WPR loss from the result. Arcane takeaways may substitute via chat. Discipline effects remain subject to CM adjudication.</p><fieldset class="repeating_art"><div class="sheet-grid sheet-three">'+field('title','Discipline')+'<label>School'+select('school_key',[('', 'Choose school',True)]+[(k,k.title(),False) for k in ['communicative','incorporeal','kinetic','protective','restorative','sensing']])+'</label><label>Level'+select('level',[(1,'Beginner',True),(2,'Expert',False),(3,'Master',False)])+'</label>'+field('target','Calculated score','number',0,True)+command('activate','Activate','!chill art @{character_id} @{school_key} @{level} token')+'</div>'+text('notes','Effects / activation notes')+'</fieldset></section>',
'<section class="sheet-combat"><h2>Combat</h2><div class="sheet-grid sheet-three"><label>Weapon profile'+select('weapon_profile',[(k,l,k=='pistol') for k,l in [('unarmed','Personal weapon'),('melee','Melee weapon'),('thrown','Thrown weapon'),('pistol','Handgun'),('rifle','Rifle'),('shotgun','Shotgun'),('smg','Submachine gun'),('automatic','Automatic small arms'),('heavy','Heavy automatic weapon')]])+'</label><label>Specialization'+select('combat_level',[(0,'None',True),(1,'Beginner',False),(2,'Expert',False),(3,'Master',False)])+'</label>'+field('combat_rank_adjust','CM rank adjustment','number',0)+'</div>'+command('attack','Attack target','!chill attack @{character_id} @{target|character_id} @{weapon_profile} @{combat_level} @{combat_rank_adjust}')+command('defend','Defend','!chill defend @{character_id} ?{Attack ID} ?{Defense skill|Movement,movement|CQC,cqc|Prowess,prowess|Reflexes,ref} ?{Specialization level|None,0|Beginner,1|Expert,2|Master,3}')+command('resist','Resist injury','!chill resist @{character_id} ?{Attack ID}')+command('resolve_rank','Resolve trauma','!chill resolve @{character_id} ?{Trauma rank|Minor,2|Serious,3|Major,4|Traumatized,5}')+command('initiative','Add selected tokens to initiative','!chill initiative')+'<p>CM sets situational target modifiers and any rank adjustments; attack results await CM confirmation. Select tokens for initiative.</p></section>',
'<section class="sheet-equipment"><h2>Equipment & weapons</h2><fieldset class="repeating_gear"><div class="sheet-grid sheet-three">'+field('title','Item')+field('rank','Injury rank / protection')+field('range','Range / uses')+'</div>'+text('notes','Notes')+'</fieldset></section>',
'<section class="sheet-edges"><h2>Edges, Drawbacks & takeaways</h2><div class="sheet-grid sheet-two">'+text('edges','Legacy edge notes')+text('drawbacks','Legacy drawback notes')+'</div><h3>Edges (CP accounting)</h3><fieldset class="repeating_edge"><div class="sheet-grid sheet-two">'+field('title','Edge')+field('cp','Cost','number',1)+'</div></fieldset><h3>Drawbacks (CP refund)</h3><fieldset class="repeating_drawback"><div class="sheet-grid sheet-two">'+field('title','Drawback')+field('cp','Refund','number',1)+'</div></fieldset><fieldset class="repeating_takeaway"><div class="sheet-grid sheet-three">'+field('title','Takeaway')+field('kind','Type')+'<label>Used <input type="checkbox" name="attr_used" value="1"></label></div></fieldset>'+text('history','Envoy history')+text('notes','Case notes / languages')+'</section></div>',
'<rolltemplate class="sheet-rolltemplate-chill3"><div class="sheet-card"><h3>{{name}}</h3><div>Roll {{roll}} · Target {{target}}</div>']
for i,l in enumerate(['Botch · turn a token','Failure','Low Success','High Success','Colossal Success · turn a token']):
    h.append('{{#rollTotal() computed::grade '+str(i)+'}}<strong>'+ ('{{#rollTotal() general 1}}Success{{/rollTotal() general 1}}{{#rollTotal() general 0}}Low Success{{/rollTotal() general 0}}' if i==2 else l)+'</strong>{{/rollTotal() computed::grade '+str(i)+'}}')
h+=['</div></rolltemplate><script type="text/worker">\n'+(p/'engine.js').read_text(encoding='utf-8')+'\n'+(p/'worker.js').read_text(encoding='utf-8')+'\n</script>']
# Keep the HTML reading and keyboard order in sync with the paper layout.
html = '\n'.join(h)
section_pattern = re.compile(r'<section class="sheet-([^"]+)">.*?</section>', re.S)
sections = {match.group(1): match.group(0) for match in section_pattern.finditer(html)}
section_order = ('checks', 'pools', 'attributes', 'skills', 'specialties',
                 'condition', 'equipment', 'combat', 'art', 'edges', 'creation')
assert set(sections) == set(section_order) and len(sections) == len(section_order)
first = section_pattern.search(html)
last = list(section_pattern.finditer(html))[-1]
# Roll20 strips semantic section/header tags, so use ordinary div wrappers.
ordered = '\n'.join(sections[key] for key in section_order)
ordered = ordered.replace('<section class="', '<div class="sheet-section ').replace('</section>', '</div>')
html = html[:first.start()] + ordered + html[last.end():]
(p/'sheet.html').write_text(html, encoding='utf-8', newline='\n')
mod_sources = ('engine.js', 'mod_extended.js', 'mod_main.js')
mod_code = '(function(){\n' + ''.join((p / name).read_text(encoding='utf-8') for name in mod_sources) + '\n})();\n'
(p/'chill3-mod.js').write_text(mod_code, encoding='utf-8', newline='\n')

# Portable, campaign-independent manifest: install through Roll20 Collections.
(p/'shared-macros.json').write_text(json.dumps(shared_macros(), ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
# Optional setup-only Mod; avoid loading it into the gameplay bundle.
installer = (p/'macro_install_source.js').read_text(encoding='utf-8')
installer = installer.replace('/*__CATALOG__*/ []', json.dumps(shared_macros(), ensure_ascii=True, indent=2))
(p/'shared-macros-install.js').write_text('(function(){\n'+installer+'\n})();\n', encoding='utf-8', newline='\n')
