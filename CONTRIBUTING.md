# Contributing

Bug reports and focused pull requests are welcome. Please keep improvements
small, explain the intended game behavior, and cite a rulebook page reference
or a publicly available source rather than uploading or quoting the book.

## Repository layout

| File | Role |
|---|---|
| engine.js | Shared deterministic rules engine |
| worker.js | Roll20 sheet-worker adapter |
| build.py | Generates sheet HTML and companion Mod |
| sheet.css | Sheet and roll-template styling |
| mod_main.js | Command router and token/check handling |
| mod_extended.js | Combat, healing, Art and turn order |
| sheet.html, chill3-mod.js | Generated deployment files |
| macro_catalog.py | Shared macro and sheet button display metadata |
| macro_install_source.js | Optional setup-only Mod source |
| shared-macros.json, shared-macros-install.js | Generated macro catalog and installer |
| macro_install_tests.js | Mocked installer regression tests |
| tests.js | Deterministic regression tests |
| mod_tests.js | Mocked Roll20 integration tests |

## Development

1. Fork or clone the project.
2. Make changes in a separate branch.
3. Update tests: include a regression case for any behavioral change.
4. Run the build and tests:

   ```sh
   python build.py
   node --check chill3-mod.js
   node tests.js
   node mod_tests.js
   node macro_install_tests.js
   python layout_tests.py
   ```

5. Verify that all rebuilt deployment bundles and the macro manifest are included in the pull request.
6. If the change affects the Roll20 UI, test in a disposable game and describe
   the observed outcome. Keep account details and live campaign data private.
7. Open a pull request explaining the change, rule reference and tests.

Use the existing attribute names where practical so saved sheets remain compatible.
Keep the rules engine deterministic apart from explicit dice-roll boundaries.
Validate inputs and check character control/GM permissions before state changes.
When there is a legitimate rules ambiguity, document the interpretation.

Do not submit the original book, official character sheets, game assets, private
campaign exports, personal data or credentials, or content you do not have
permission to distribute. Contributions of original project code and
documentation are intended to be available under the MIT licence. By submitting
a contribution for inclusion, confirm you have the right to submit it under that
licence. The licence does not extend to third-party game IP.

## Bug reports

Include version, Roll20 sandbox, reproduction steps, expected versus actual
behavior, and minimal anonymised examples. Report a security or rights concern
through an appropriate maintainer contact rather than including sensitive
details in a public issue.
