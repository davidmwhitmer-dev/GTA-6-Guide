# GTA VI Guide

The GitHub copy of the [public GTA VI Guide](https://vice-codes-ps5.greatbrownie1.chatgpt.site/) is in this repository.

## Migration status — December 3, 2026

- **Imported:** 109 complete Secrets records to `docs/data/secrets.json`.
- **Imported:** 28 public site assets to `docs/`, including the Home, Guide, Cheats, Secrets, and Map code and visual assets.
- **Repaired:** a static-export path rewrite that affected several cheat-category expressions, full-screen map navigation, and the PWA manifest. Removed an injected Cloudflare challenge script.
- **Checked:** the guide, cheat bookmarks, map, device-local secret checklist, 109-record catalog, and offline cache work under a GitHub Pages project path. The published app reads the repository’s own data and uses no ChatGPT API.
- **Not yet deployed:** the first GitHub Actions run imported and committed the files, but deployment stopped at `actions/configure-pages` because GitHub Pages isn't enabled for this repository. Live browser testing is still required.

## One-time steps to publish

1. The repository is currently **private**. If using GitHub Free, go to **Settings → General → Danger Zone → Change repository visibility → Public**. GitHub Pro and eligible plans can host Pages from private repositories, but the published website remains public.
2. Go to **Settings → Pages → Build and deployment → Source → GitHub Actions**.
3. Go to **Actions → GTA VI Guide - Import and deploy → Run workflow**, or rerun the latest failed workflow.
4. After GitHub reports a successful deployment, test the following in Safari: https://davidmwhitmer-dev.github.io/GTA-6-Guide/

The deployment workflow is at `.github/workflows/pages.yml`. It uses the already-imported `docs/` content on subsequent runs.

## What is and isn't included

The site keeps its four navigation buttons and current secrets catalog. Each visitor's **Done** selections remain stored in that person's browser on that particular site. Because the GitHub domain differs from the old ChatGPT domain, existing saves stay at their original address. The GitHub version accepts an optional, player-confirmed transfer of completed secrets and saved cheats.

GitHub Pages only serves static files. It doesn't provide the old site's private `/api/secrets` write endpoint or account-based checklist API. The GitHub copy instead reads `docs/data/secrets.json` and uses the guest/device checklist fallback. **The old daily discovery task is paused.** To add sourced finds, run `python3 scripts/update-secrets.py append verified-finds.json`, verify with `python3 scripts/update-secrets.py verify verified-finds.json`, and commit `docs/data/secrets.json`. Existing IDs remain stable.

**Don't remove the original site yet.** Keep it available until the Pages version is deployed and browser-tested, and until anyone who needs their previous checkmarks has transferred/recreated them.

## Structure

- `docs/` — static GitHub Pages app and full exported secrets catalog
- `scripts/update-secrets.py` — validate the full catalog and append new sourced finds
- `scripts/export_site.py` — source importer for one-time migration, failing if required assets or full catalog are unavailable
- `.github/workflows/pages.yml` — GitHub Actions import/deployment workflow
