# CHILL3-Roll20

**Unofficial character sheet and companion Mod for Chill, Third Edition.**

**Version:** v0.2.0-beta.3 · Public beta · MIT (original project code)

CHILL3-Roll20 provides a game-specific character sheet, native roll buttons,
a shared token pool and optional Mod-assisted workflows on the Roll20 virtual
tabletop. It is intended for players and Chill Masters who already have
access to the third-edition rulebook; it is not a replacement for the game
or an official Roll20 compendium.

## Character sheet preview

The v0.2.0-beta.3 live Roll20 preview shows a blank envoy record with the original handprint artwork, descriptive icon-labelled macro buttons, and 14px text matching the skill labels. No campaign or player data is shown.

![Beta.3 blank CHILL envoy record and check controls](assets/beta3-sheet-preview.jpg)

![Beta.3 current condition and basic abilities with named icon buttons](assets/beta3-abilities.jpg)

![Beta.3 full skills list and native specialization check](assets/beta3-skills.jpg)

### Shared macros in Collections

Select a represented character token, then use any shared check. Players can tick **In Bar** for the compact, character-independent macros they want.

| Shared Collections macros | Remaining shared macros |
| --- | --- |
| ![First thirteen shared macro entries in Collections](assets/beta3-shared-macros-1.jpg) | ![Remaining ten shared macro entries and Quick Bar toggle](assets/beta3-shared-macros-2.jpg) |

A selection of shared Quick Bar buttons:

![Compact shared Strength, Communication, Investigation, and Sense the Unknown Quick Bar buttons](assets/beta3-quick-bar.jpg)

[Download the beta release](https://github.com/PioneeringStar/CHILL3-Roll20/releases/tag/v0.2.0-beta.3) · [Shared macro setup guide](docs/SHARED_MACROS.md)

## What is included

- Editable envoy traits, calculated derived traits, skill checks, skill training
  and specialisation tracking.
- Character-creation point accounting and validation warnings.
- General and Specific percentile checks with outcome grading and dynamic scores.
- Named illustrated sheet roll buttons and 23 shared selected-token macros (emoji + abbreviation), with an optional GM-only setup installer.
- Mod-assisted combat, Injury and Trauma, Shock, Resistance and Resolve.
- Recovery, treatment, Art activation, Willpower and token accounting.
- Shared Light/Dark token pool and Roll20 turn-tracker integration.
- Generic tabletop weapon-class profiles, not real-world weapon specifications.

The vintage handprint theme is inspired by the maintainer's own paper sheet. It uses original decorative artwork, Gothic lettering and traditional ruled input fields; the Third Edition game controls remain intact. The executable game logic
is the same v0.2 beta that was installed and smoke-tested in Roll20; the release
packaging, documentation and portable build tooling are new.

## Getting started

You will need:

- The *Chill, Third Edition* rulebook.
- A Roll20 game whose creator has a subscription supporting custom sheets and
  Mod scripts (currently Pro/Elite as applicable; confirm against the current
  Roll20 plan). Players do not need individual subscriptions to play in that
  creator's configured game.
- A text editor that can open UTF-8 files.

Download or clone the repository, extract it if needed, and follow
[INSTALL.md](INSTALL.md). There is no need to install Python, Node.js or an
npm package just to use the supplied Roll20 files.

| Ready-to-paste file | Destination |
|---|---|
| `sheet.html` | Custom character sheet: HTML Layout |
| `sheet.css` | Custom character sheet: CSS Styling |
| `chill3-mod.js` | Mod Scripts: new script (or replace existing version) |
| `shared-macros-install.js` | Optional separate Mod Script for one-time macro setup |
| `shared-macros.json` | Portable macro catalog (manual setup reference) |

Read the [usage guide](docs/USAGE.md) for commands and recommended workflows.
See [known issues](KNOWN_ISSUES.md) before running a live game.

## Development

The project is dependency-free at build and test time; use Python 3.10+
and Node.js 20+ (tested locally with Python 3.12 and Node.js 24).

```sh
python build.py
node --check chill3-mod.js
node tests.js
node mod_tests.js
node macro_install_tests.js
python layout_tests.py
```

The [shared macro guide](docs/SHARED_MACROS.md) includes automatic and manual setup.

The generated HTML, Mod bundle and macro manifest/installer are checked in so end users can install
without a build step. Do not edit generated files directly; edit the sources
and regenerate both. The GitHub Actions workflow checks syntax, regression
tests and consistency of the generated files. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Status and scope

The standalone rules and mocked Mod tests pass. The v0.2 sheet and Mod were
also loaded in a real Roll20 campaign, including a successful weapon-profile
query and character-creation calculation. The beta.2 layout and beta.3 controls have been verified in the live Roll20 tabletop. All 23 shared macros were created manually and persisted across reload. The optional GM-only shared macro installer has also passed local mocked tests and live Roll20 validation using the published beta.3 files in a separate test campaign (22 December 2026).

### Live shared macro installer validation

| Test | Observed result |
| --- | --- |
| Preview (`!chill-macros preview`) | 23 missing, zero created |
| Install (`!chill-macros install`) | All 23 created, zero failures |
| Repeat install | 23 already present, zero duplicates or failures |
| Conflicting macro name | One conflict reported; the modified command was preserved |
| Final preview after restoring the test macro | All 23 present and matching; zero conflicts |
| Collections visibility | 23 entries with compact emoji/abbreviation names and All Players visibility |
| Selected-token Strength smoke test | Correctly read Strength 50; roll 39, Low Success |

Player visibility was checked in Collections as GM; a separate non-GM session and full multiplayer encounters have not yet been tested.

The worker and gameplay Mod are unchanged from beta.2. Complex maneuvers, individual Art effects and
other GM adjudications are intentionally not fully automated.

This is a **manual-install public beta**, not a submission to the Roll20
community sheet library or 1-Click Mod library. Roll20 has separate
requirements for official community sheet submissions; the creation
accounting module and Mod dependency may need changes before such a
submission. See [Roll20's sheet submission requirements](https://help.roll20.net/hc/en-us/articles/360037773453-Minimum-Requirements-Best-Practices).

## Licence and acknowledgements

The original project code and documentation are offered under the
[MIT licence](LICENSE), subject to the [third-party rights notice and
acknowledgements](NOTICE.md). The underlying game and third-party IP are not
licensed under MIT. No rulebook, game artwork, official character sheet or
campaign data is included.

Feedback and reproducible bug reports are welcome. See
[CONTRIBUTING.md](CONTRIBUTING.md) and the [changelog](CHANGELOG.md).
