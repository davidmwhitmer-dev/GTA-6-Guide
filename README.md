# GTA VI Guide — GitHub Pages migration

This repository is being used to migrate the [existing public GTA VI Guide](https://vice-codes-ps5.greatbrownie1.chatgpt.site/) to GitHub Pages.

## Current migration status

This repository has an import script and deployment workflow. **A complete static snapshot is not confirmed until the workflow succeeds and the site is tested.** Do not retire or redirect the original site prematurely.

## Deploy

1. Change this repository's visibility to **Public** under Settings → General → Danger Zone → Change repository visibility. A public repository is the simplest way to host a public GitHub Pages site.
2. Open Settings → Pages → Build and deployment and choose **GitHub Actions** as the source.
3. Open Actions → **GTA VI Guide — Import and deploy** → Run workflow. It attempts to fetch the existing guide's public assets and entire public secrets feed into `docs/`, commits those files, and deploys them to GitHub Pages.
4. After a successful deployment, open https://davidmwhitmer-dev.github.io/GTA-6-Guide/ and verify all four Home buttons, individual secrets, reveal buttons, map locations, story, cheats, and the Done filter.

The first migration cannot be considered complete until `docs/index.html` and `docs/data/secrets.json` have been committed and the site loads.

## Progress and data compatibility

- **Completed-secret checkmarks** are currently stored independently on each visitor's device. They are not automatically available on the new `github.io` domain. Keep the original site available while people transfer/recreate checkmarks.
- **Secrets updates** cannot use the former site's private write API. GitHub Pages is static; new verified finds must be added to `docs/data/secrets.json` and committed to this repository. The old scheduled task is paused and will not update this repository automatically.
- The export intentionally does not embed private publisher tokens or per-user account records.
- The export fails without publishing if an asset or the complete public secrets list cannot be retrieved. Fix any import errors before sharing the new URL.

## Files

- `scripts/export_site.py` downloads the public app and verifies the secrets list.
- `.github/workflows/pages.yml` runs the export once (if `docs/index.html` is absent) and publishes `docs/` via GitHub Pages.
