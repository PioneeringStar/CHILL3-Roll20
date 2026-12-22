# Installing CHILL3-Roll20

## 1. Download

Download the release ZIP from GitHub (or use Code → Download ZIP) and
extract it. Open the files with a plain-text editor, not a word processor
or browser preview. Use UTF-8 encoding. You do **not** upload the entire
ZIP to Roll20.

If installing into an existing campaign, back up the campaign first.
Prefer a new private test game for your first install. Players cannot
install the custom sheet or Mod independently of the game creator.

## 2. Install the custom sheet

1. From your game's details page, choose **Settings → Game Settings**.
2. Under **Character Sheet Template**, select **Custom**.
3. Open the **HTML Layout** tab. Copy all of `sheet.html` into it.
4. Open **CSS Styling**. Copy all of `sheet.css` into it.
5. The sheet was tested with Legacy Sanitization unchecked. Use the Preview
   tab to check the layout.
6. Click **Save Changes**. Reload the tabletop if it was already open.

The HTML contains the sheet workers and roll template. Do not paste
`engine.js`, `worker.js` or the Mod bundle into the HTML editor separately.

## 3. Install the companion Mod

1. Return to game details, then choose **Settings → Mod Scripts**.
2. Choose **New Mod Script**, name it `chill3-mod.js`.
3. Copy the entire generated `chill3-mod.js` file into the editor.
4. Save the script and wait for the sandbox to start. The Mod output
   console should report `CHILL 3e companion ready`. Sandbox v1.5 was used
   for the live smoke test.
5. Launch or reload the game. In text chat, run:

   ```text
   !chill weapons
   !chill pool status
   ```

   The first command should list the generic weapon profiles; the second
   should explain that a pool has not been started (or show existing counts).

The visible red ability/skill buttons require the Mod. Specialization checks use the native roller; older native checks are retained but hidden. Do not install `engine.js`, `mod_extended.js` or `mod_main.js` as
separate Mod scripts. They are build sources, not independent install files.

## 4. Shared macros (optional, recommended)

Follow the [shared macro setup guide](docs/SHARED_MACROS.md) to install the 23 emoji-abbreviation selected-token checks. The optional installer runs only on an explicit GM command and does not replace existing macros. Manual entry in Collections is also supported. Players choose **In Bar** themselves.

## 5. First-use smoke test

In a disposable test game, create a character with the custom sheet, then
enter the traits and other choices from the rulebook. Confirm the derived
values, creation budget and validation warnings update. During creation,
use the refill button to initialise the character's current pools.

Create a second test character if desired and associate their tokens with
the correct character records. The Mod requires represented tokens for
selected-token and target commands. Assign control to the intended players
through Roll20's normal character permissions.

Start a token pool only when ready for a new case:

```text
!chill pool start N
```

Replace N with the total number of participants including the CM. The command
resets pending case results. Test a native specialization check, a Mod check, an initiative
calculation and an attack/defense using disposable characters. Review the
usage guide and known issues before applying results in a real campaign.

## 6. Upgrading from v0.1 or earlier copies

Back up first. Replace the three generated files using the above instructions
and reload. Replace the existing Mod rather than installing a duplicate.
The v0.2 sheet retains existing attribute names and legacy notes. For upgrades from beta.2, the beta.3 gameplay Mod is unchanged; replace HTML/CSS and optionally install shared macros. Previous roll identifiers remain callable as hidden aliases. Existing
Art records may need the new school and level fields configured; manually
transfer free-text Edge and Drawback notes into costed rows. Recheck the
character's creation total and recovery settings after upgrading.

The Mod may retain its persistent state across restarts; do not clear the
token pool in the middle of play. Roll back by restoring your earlier sheet,
CSS and Mod together or using the campaign backup. A source rollback is not
a guaranteed reversal of character or campaign state changed by gameplay.

## Troubleshooting

- **No Custom option / Mod editor:** Check the game creator's subscription.
- **No chat output:** Check that only one CHILL Mod is enabled, and inspect
  the Mod output console for syntax or runtime errors.
- **No target or access error:** Link a token to the relevant character and
  verify control permissions.
- **Unexpected values:** Check that all source fields are populated and that
  the HTML and Mod are the same release.
- **No pool:** Use the start command only at the beginning of a case.
- **Missing controls:** Reload the game after saving the sheet or Mod.

Roll20's own documentation:
- [Custom sheet development](https://help.roll20.net/hc/en-us/articles/360037773413-Intro-to-Sheet-Development)
- [Mod scripts](https://help.roll20.net/hc/en-us/articles/360037256714-Introduction-to-Mod-Scripts)
- [Script editor](https://help.roll20.net/hc/en-us/articles/360037772773-Mod-Scripts-Advanced-Use-Guide)
