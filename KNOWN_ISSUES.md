# Known limitations and beta status

The package is ready for manual installation and testing, **not a guarantee
of complete or official implementation of every third-edition rule**.

| Area | Limitation |
|---|---|
| Validation | Creation-accounting checks are advisory; Edge/Drawback options, costs and selected specialisations must be checked by the GM/players. Existing free-text notes are not counted. |
| Advancement | DP transactions, retraining and all advancement constraints are not automated. |
| Combat | Complex maneuvers, multiple-target effects, special attacks, ammo and firing-mode tracking, range/cover, escalating damage and lethal survival require GM adjudication. |
| Defense | The CM decides eligibility; the Mod does not fully track every action, delay or interrupt. |
| Art | Generic score, activation, token and Willpower handling is implemented. Individual discipline effects are not a fully automated catalog. |
| Recovery | Qualified assistance, eligibility, timing and exceptional treatment must be confirmed by the CM. |
| Tokens | Mandatory result flips are manual. Pool start resets pending results; do not restart a case during unresolved combat. |
| Initiative | The CM must advance turns, manage ties, interruptions and delays, and invoke the round command only once per new round. |
| Roll20 | Tested against the legacy custom sheet editor with modern sanitisation and Mod sandbox v1.5. Other sandboxes, mobile layouts and future platform changes have not been verified. |
| Macro bar | Shared macro visibility is campaign-wide, but each player chooses their own In Bar settings. Dragged sheet buttons include a character-name prefix; Roll20 does not provide separate custom hover tooltips. |
| Macro installer | Optional installer has been tested with local mocks, not live Roll20. Use a disposable game for the first run; the documented manual Collections setup has been verified live. |
| Testing | Native sheet rendering/checks and selected live Mod outputs were smoke-tested; complete live multiplayer, fully populated characters and full-length campaign play are untested. |

The exact-half threshold for non-double Specific rolls is treated as Low
Success by this implementation. This is a documented interpretation, not a
claim of an official erratum. Review it with your table.

Only install into a backed-up or disposable campaign during beta evaluation.
Restore earlier code and campaign state together if an upgrade fails.
