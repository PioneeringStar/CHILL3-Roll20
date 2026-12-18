# Maintainer release checklist

The v0.2.0-beta.1 archive is prepared for a new GitHub repository. It does not
create or publish a repository automatically.

## Before publishing

- [ ] Review the original-code MIT licence and confirm the copyright holder
  wording. The supplied neutral notice uses "CHILL3-Roll20 contributors" to
  avoid including a personal name without permission.
- [ ] Verify third-party rights and any permission requirements. The historical
  book credits are identified in NOTICE.md; no endorsement is claimed, and
  current ownership has not been verified.
- [ ] Review the repository for campaign/private data, copyrighted assets,
  credentials or non-public book content. Do not add the book PDF.
- [ ] Run the build and regression tests. Add anonymised screenshots only
  if desired and if they show no private campaign or player information.
- [ ] Label the release **pre-release/beta**, and explain that multiplayer
  encounter testing is still outstanding.

## Create a new GitHub repository

Extract the archive. Use the inner CHILL3-Roll20 directory as the repository
root (the directory containing README.md and LICENSE), including hidden files.

On GitHub create an empty repository named `CHILL3-Roll20`; choose public
visibility only when ready. Do not initialise it with an additional README,
licence or gitignore, as the package already has these.

In a terminal opened in the extracted repository directory:

```sh
git init -b main
git add .
git commit -m "Prepare CHILL3-Roll20 v0.2 public beta"
git remote add origin YOUR-REPOSITORY-URL
git push -u origin main
git tag -a v0.2.0-beta.1 -m "Public beta"
git push origin v0.2.0-beta.1
```

Replace YOUR-REPOSITORY-URL with the URL GitHub shows for your new repository.
The commands do not require a token or credential in the source files.
Use GitHub's standard authentication for push.

On GitHub, create a release from the tag `v0.2.0-beta.1`. Use the title
"CHILL3-Roll20 v0.2.0-beta.1 — public beta", mark it as a pre-release, and paste
the release notes from CHANGELOG.md. You can attach the distribution ZIP or
let GitHub generate a source archive from the tag. Check the Actions tab to
verify CI succeeds after publishing. Enable Issues if you want feedback.

This package is not built for the official Roll20 community sheet registry.
Submitting to that registry would be a separate project, subject to its
current contribution and intellectual-property requirements.
