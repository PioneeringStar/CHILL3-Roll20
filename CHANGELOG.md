# Changelog

## v0.2.0-beta.3 — compact shared macros

- Named red roll buttons with relevant icons and descriptive Quick Bar identifiers; previous identifiers remain as hidden aliases.
- Hide 22 redundant native checks and the duplicate Sense the Unknown macro; retain the distinct specialization check.
- Match red button text to the 14px skill labels.
- Add a portable catalog of 23 shared, character-independent emoji-abbreviation checks for Collections, plus optional GM-only installer and manual setup instructions.
- Installer previews without writes, preserves conflicting names, and is idempotent; local mocked tests cover permissions and repeat installation. The macros themselves were created manually and verified after live Roll20 reload; the installer has not been exercised in live Roll20.
- Rules engine, worker, gameplay Mod and existing character attributes are unchanged.

## v0.2.0-beta.2 — vintage handprint theme

- Paper-style sheet with original burgundy handprint artwork, Gothic lettering and ruled form fields.
- Reordered everyday checks, current condition and abilities ahead of detailed workflows; added optional descriptive character fields.
- Kept all existing named controls, roll expressions, worker code and Mod logic unchanged.
- Updated roll-card colours to match; tested the visual layout in the Roll20 sheet editor.

## v0.2.0-beta.1 — public release candidate

**Packaging-only revision of the v0.2 runtime.**

- MIT licence and third-party rights notice.
- Public-facing README, clean installation and upgrade guide, usage guide,
  contributor guidance, known issues and release checklist.
- Campaign-specific references removed from user-facing documentation.
- Portable UTF-8 build script generates both deployable bundles.
- Regression workflow runs source syntax checks, local deterministic tests,
  mocked Roll20 tests and a generated-artifact consistency check.
- Installation does not require a build or any package manager.
- No change to the deployed rules engine, sheet HTML, CSS or Mod logic.

### v0.2 — campaign beta

- CP accounting for attributes, skills, specialisations, attunements,
  disciplines, Edges and Drawbacks.
- Pending combat results, defensive/Resistance checks and CM approval.
- Injury, Trauma, Shock, recovery and treatment workflows.
- Art activation and shared token-pool integration.
- Generic weapon profiles, including automatic small arms.
- Current-stat initiative and round handling.
- Expanded regression tests and mocked Roll20 integration checks.

### v0.1 — initial private prototype

- Custom character sheet, derived values, skills, roll buttons and macros.
- Specific and General check grading and token-pool companion Mod.
- Initial local tests and real Roll20 smoke test.
