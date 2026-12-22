"""Display and share metadata; game commands are generated independently."""
# Key: (full name, sheet icon, quick-bar abbreviation, optional shorter sheet label)
CHECKS = {
    'sta': ('Stamina', '❤️', 'STA'),
    'wpr': ('Willpower', '🧠', 'WPR'),
    'ref': ('Reflexes', '⚡', 'REF'),
    'sense': ('Sense the Unknown', '🔮', 'STU'),
    'agl': ('Agility', '🏃', 'AGL'),
    'dex': ('Dexterity', '✋', 'DEX'),
    'foc': ('Focus', '🎯', 'FOC'),
    'pcn': ('Perception', '👁️', 'PCN'),
    'psy': ('Personality', '🗣️', 'PSY'),
    'str': ('Strength', '💪', 'STR'),
    'cqc': ('Close Quarters Combat', '🥊', 'CQC', 'CQC'),
    'communication': ('Communication', '💬', 'COM'),
    'fieldcraft': ('Fieldcraft', '🧭', 'FLD'),
    'interview': ('Interview', '🎙️', 'INT'),
    'investigation': ('Investigation', '🔎', 'INV'),
    'movement': ('Movement', '👣', 'MOV'),
    'prowess': ('Prowess', '🏋️', 'PRW'),
    'ranged': ('Ranged Weapons', '🎯', 'RNG'),
    'research': ('Research', '📚', 'RSRCH'),
    'surprise': ('Surprise', '❗', 'SUR'),
    'reaction': ('Reaction', '⚡', 'REA'),
    'resolve': ('Resolve', '🛡️', 'RSV'),
    'resistance': ('Resistance', '🛡️', 'RST'),
}
COMMAND_NAMES = {
    'transition': 'Safe Transition', 'recovery': 'Recovery Period',
    'firstaid': 'First Aid', 'comprehensive': 'Comprehensive Aid',
    'counsel': 'Counseling Session', 'scene': 'End Scene',
    'exert': 'Major Injury Exertion', 'between': 'Between Cases',
    'attack': 'Attack Target', 'defend': 'Defend Attack',
    'resist': 'Resist Injury', 'resolve_rank': 'Resolve Trauma',
    'initiative': 'Add Selected Tokens to Initiative',
    'activate': 'Activate Discipline',
}


def identifier(title):
    return '-'.join(title.split())


def check_label(key):
    full, icon, _, *short = CHECKS[key]
    return icon + ' ' + (short[0] if short else full) + (
        ' (general)' if key == 'surprise' else '')


def check_identifier(key):
    full = CHECKS[key][0]
    return identifier(full if key == 'sense' else full + ' Check')


def shared_macros():
    return [
        {
            'name': f'{icon}-{abbr}',
            'label': label,
            'action': '!chill sense selected' if key == 'sense'
                      else f'!chill check selected {key}',
            'visible_to': 'All Players',
            'token_action': False,
        }
        for key, (label, icon, abbr, *_) in CHECKS.items()
    ]
