# Usage guide

This guide describes the software controls, not the complete rules of the
game. Use the third-edition book for actual character creation options,
eligibility, outcome interpretation and game-master adjudication.

## Character and check controls

Populate the sheet's six attributes, skill training and specialisations from
your rulebook. Set the CM-approved starting budget; the sheet shows the total,
remaining points and validation warnings as you edit. Record Edge costs
and Drawback refunds in the new repeating rows for automated accounting.
Select the appropriate recovery settings and the Decisive modifier if applicable.
A free-text notes field is not counted in the budget. DP remains a separate
record rather than a transactional advancement system.

Set the situational modifier and check type before rolling. Use the named red Mod buttons for ordinary and opposed checks, including token boosts; specialization checks retain a native sheet button. For compact character-independent controls, use the [23 shared macros](SHARED_MACROS.md). Select exactly one represented token you control before using a shared macro.

## Shared token pool

| Command | Effect |
|---|---|
| `!chill pool start N` | CM starts a new case with N participants, including CM. Resets pending results. |
| `!chill pool status` | Show the shared pool. |
| `!chill pool dark 1` | Flip a token dark. |
| `!chill pool light 1` | CM flips a token light. |
| `!chill pool add dark 1` | CM adds a token. |
| `!chill boost 1` | Increase the most recent eligible Mod check target by spending a token, without rerolling. |

Replace N or the count with the actual permitted amount. Mandatory token flips
after outcomes are **manual**. For a GM acting on behalf of an envoy, use
manual adjudication where the automatic flip direction would be inappropriate.

## Combat workflow

Set the weapon profile, situational modifier, relevant trained specialisation
tier, and any CM-approved rank adjustment. Use **Attack target** on the sheet
or the chat command, select the represented target token, and note the pending
result ID. The target may use an eligible Defense or Resistance; eligibility
is determined by the Chill Master. Catastrophic attacks disallow Resistance.

Use commands directly or create corresponding Roll20 macros:

```text
!chill weapons
!chill attack selected @{target|character_id} pistol 0 0
!chill defend selected 1 movement 0
!chill resist selected 1
!chill resolve selected 3
!chill boost 1
!chill apply 1
!chill apply 1 shock
!chill apply 1 reduce 1
!chill cancel 1
```

These are independent examples, not a script to execute in sequence. Replace
the pending ID, skill, weapon profile, specialisation tier and CM-approved
rank/reduction arguments as applicable. Never approve the same outcome twice.
A reduction requires the GM to account for any token/takeaway separately.
Only the CM can commit or cancel pending outcomes. The Mod rejects
unauthorised character access and invalid combat commands.

Profile keys are `unarmed`, `melee`, `thrown`, `pistol`, `rifle`,
`shotgun`, `smg`, `automatic` and `heavy`. These are generic in-game
classes only. Range, cover, ammunition, specific firing modes, unusual
attacks and multiple-target effects are not simulated.

## Turn tracker

Select combatants' linked tokens and run `!chill initiative` as CM, or use
the sheet button. This adds selected tokens to the Turn Tracker and sorts
eligible entries using the effective Stamina and Reflexes data from their
character sheets. Handle simultaneous turns and delayed/interrupt actions
by CM adjudication.

Advance individual turns with Roll20. At the start of the next round, run
`!chill round` **once only**. The script refreshes order and applies any
applicable unstabilised critical-injury loss. It does not advance rounds
automatically; repeated invocation may apply additional loss.

## Healing and Trauma

Use the patient's recovery buttons when the CM approves the corresponding
transition, recovery, aid, counseling, scene change or between-case recovery.
The software updates current pools and relevant conditions from the patient's
sheet. Treatment eligibility, medical assistance, duration and supplies
remain subject to the book. The End Scene control also resets Sense usage and
temporary flags.

The CM may use these commands to apply approved successful Art healing:

```text
!chill heal selected artheal 1
!chill heal selected calm 1
```

Replace the final number with the approved rank change. Apply other
special effects or unusual exceptions through the GM's normal adjudication.

## Art

Select only attunements the envoy has purchased, add discipline rows and
select their appropriate school and level. The discipline target is
calculated from the sheet. Use Activate to pay the applicable token cost
and roll, and let the software handle the generic Willpower cost.

After an activation Failure, decide whether to activate using:

```text
!chill art accept yes
!chill art accept no
```

The optional takeaway commands require the unused Arcane takeaway row ID:

```text
!chill art selected restorative 1 takeaway ROWID
!chill attune selected restorative takeaway ROWID
!chill sense selected takeaway ROWID
!chill sense selected token
```

Replace ROWID with the relevant row identifier. The software does not model
every individual discipline's target, duration, conditions or narrative
effects: the CM applies those effects using the book.

## Rulebook navigation

For the third edition, consult the Envoy creation and traits chapter for
character building, The Art chapter for disciplines, Game Systems for
checks and recovery, and The Chill Master chapter for additional combat
guidance. Page references in the current source comments correspond to
the 2015 edition.
