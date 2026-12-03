# GTA VI Guide

The GitHub copy of the [public GTA VI Guide](https://vice-codes-ps5.greatbrownie1.chatgpt.site/) is in this repository.

## Migration status — December 3, 2026

- **Imported:** 109 complete Secrets records to `docs/data/secrets.json`.
- **Imported:** 28 public site assets to `docs/`, including the Home, Guide, Cheats, Secrets, and Map code and visual assets.
- **Repaired:** a static-export path rewrite that affected several cheat-category expressions, full-screen map navigation, and the PWA manifest. Removed an injected Cloudflare challenge script.
- **Checked:** all eight primary JavaScript data/app files parse without syntax errors.
- **Not yet deployed:** the first GitHub Actions run imported and committed the files, but deployment stopped at `actions/configure-pages` because GitHub Pages isn't enabled for this repository. Live browser testing is still required.

## One-time steps to publish

1. The repository is currently **private**. If using GitHub Free, go to **Settings → General → Danger Zone → Change repository visibility → Public**. GitHub Pro and eligible plans can host Pages from private repositories, but the published website remains public.
2. Go to **Settings → Pages → Build and deployment → Source → GitHub Actions**.
3. Go to **Actions → GTA VI Guide - Import and deploy → Run workflow**, or rerun the latest failed workflow.
4. After GitHub reports a successful deployment, test the following in Safari: https://davidmwhitmer-dev.github.io/GTA-6-Guide/

The deployment workflow is at `.github/workflows/pages.yml`. It uses the already-imported `docs/` content on subsequent runs.

## What is and isn't included

The site keeps its four navigation buttons and current secrets catalog. Each visitor's **Done** selections remain stored in that person's browser on that particular site. Because the GitHub domain differs from the old ChatGPT domain, previously checked-off secrets **do not automatically transfer**.

GitHub Pages only serves static files. It doesn't provide the old site's private `/api/secrets` write endpoint or account-based checklist API. The GitHub copy instead reads `docs/data/secrets.json` and uses the guest/device checklist fallback. **The old daily discovery task is paused.** New verified finds must be committed to the JSON data file or managed by a new GitHub-targeted update workflow.

**Don't remove the original site yet.** Keep it available until the Pages version is deployed and browser-tested, and until anyone who needs their previous checkmarks has transferred/recreated them.

## Structure

- `docs/` — static GitHub Pages app and full exported secrets catalog
- `scripts/export_site.py` — source importer for one-time migration, failing if required assets or full catalog are unavailable
- `.github/workflows/pages.yml` — GitHub Actions import/deployment workflow
