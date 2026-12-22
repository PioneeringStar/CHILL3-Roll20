# Shared Collections macros

The 23 compact macros below are independent of any particular character. They use the existing gameplay Mod, so a player first selects exactly one represented token that they control. The Chill Master may select an NPC token. The check mode and modifiers come from the character sheet.

## Option A — optional setup-only Mod (beta)

1. Back up the game or use a disposable test campaign. Install the main `chill3-mod.js` as described in INSTALL.md.
2. In **Settings → Mod Scripts**, add a separate script called `shared-macros-install.js` and paste the contents of the supplied generated file. Save it.
3. As GM, enter `!chill-macros preview` in chat to list the counts of missing, already installed and conflicting macro names. This does not change the campaign.
4. Enter `!chill-macros install` to create the missing macros, visible to All Players. Existing exact matches are skipped; conflicting names are reported and never modified or removed.
5. Verify the macros in Collections and test with a disposable represented token. If a name conflicts, review it manually rather than replacing another macro. You can disable the installer script after setup; created macros remain in Collections.

The installer is optional and has local mocked tests; the equivalent manual setup was verified in the actual Roll20 tabletop. Installation does not force macros into anyone’s personal Quick Bar or modify any character, token, or gameplay Mod state.

## Option B — manual setup (live-verified)

In the GM’s Collections tab, choose **Add** in Macros. For each entry below, copy the Name and Action exactly (no spaces in the Name), set **Visible To Players → All Players**, leave **Show as Token Action** unchecked, and save. The same list is available in `shared-macros.json` for external tooling; Roll20 has no native JSON import for these entries.

| Name | Check | Action |
|---|---|---|
| ❤️-STA | Stamina | `!chill check selected sta` |
| 🧠-WPR | Willpower | `!chill check selected wpr` |
| ⚡-REF | Reflexes | `!chill check selected ref` |
| 🔮-STU | Sense the Unknown | `!chill sense selected` |
| 🏃-AGL | Agility | `!chill check selected agl` |
| ✋-DEX | Dexterity | `!chill check selected dex` |
| 🎯-FOC | Focus | `!chill check selected foc` |
| 👁️-PCN | Perception | `!chill check selected pcn` |
| 🗣️-PSY | Personality | `!chill check selected psy` |
| 💪-STR | Strength | `!chill check selected str` |
| 🥊-CQC | Close Quarters Combat | `!chill check selected cqc` |
| 💬-COM | Communication | `!chill check selected communication` |
| 🧭-FLD | Fieldcraft | `!chill check selected fieldcraft` |
| 🎙️-INT | Interview | `!chill check selected interview` |
| 🔎-INV | Investigation | `!chill check selected investigation` |
| 👣-MOV | Movement | `!chill check selected movement` |
| 🏋️-PRW | Prowess | `!chill check selected prowess` |
| 🎯-RNG | Ranged Weapons | `!chill check selected ranged` |
| 📚-RSRCH | Research | `!chill check selected research` |
| ❗-SUR | Surprise | `!chill check selected surprise` |
| ⚡-REA | Reaction | `!chill check selected reaction` |
| 🛡️-RSV | Resolve | `!chill check selected resolve` |
| 🛡️-RST | Resistance | `!chill check selected resistance` |

## Players

Open **Collections**, enable **Show macro quick bar?**, and tick **In Bar** for the shared entries you want. Select one represented character token before using a button. Every shared macro uses that token's character data and respects the Mod's character-control checks. No character-specific macro name or per-character duplicate is needed.

The bar is owned by Roll20, not the custom sheet. Its display and local selection settings cannot be set by the sheet; there is no separate tooltip setting. The descriptive sheet roll buttons also remain available if you prefer them. Existing sheet macro names continue to work via hidden aliases.

For a post-roll token boost use `!chill boost 1` according to the rules and CM approval. Start the shared token pool only at the beginning of a new case. See [USAGE.md](USAGE.md).
