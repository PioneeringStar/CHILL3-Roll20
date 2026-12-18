# Changelog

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
