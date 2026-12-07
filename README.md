# GTA VI Guide

## Open and share the app

**[Open the GTA VI Guide](https://davidmwhitmer-dev.github.io/GTA-6-Guide/)**

Share this website link with friends:

https://davidmwhitmer-dev.github.io/GTA-6-Guide/

The published app runs without a GitHub or ChatGPT account. Each visitor can use the Guide, Cheats, Secrets, and Map sections and keep their own completed secrets and saved cheats on their device.

## Save it on your phone

Open the website in your phone's browser and use its **Add to Home Screen** option to create a shortcut. Use the same browser or installed shortcut consistently for your saved progress.

## Personal progress

- Completed secrets and saved cheats are stored locally for each browser and site.
- Friends using their own devices have independent checklists.
- Progress does not automatically sync between devices or browsers.
- Clearing site data, using private browsing, or changing devices can affect access to saved progress.
- Content updates preserve stable secret IDs and do not reset the checklist as part of the update.

If you previously used the [original ChatGPT-hosted site](https://vice-codes-ps5.greatbrownie1.chatgpt.site/), its saved progress belongs to that site's address. The GitHub version supports an optional, player-confirmed transfer of completed secrets and saved cheats. Keep the original site available until anyone who needs their old progress has transferred or recreated it.

## Publishing

The repository is public and the site is published with **GitHub Pages**. GitHub reported a successful deployment in [this workflow run](https://github.com/davidmwhitmer-dev/GTA-6-Guide/actions/runs/47704453306).

The workflow at `.github/workflows/pages.yml` publishes the static `docs/` directory. Changes to the configured app files on `main` trigger a new deployment. Check the [Actions page](https://github.com/davidmwhitmer-dev/GTA-6-Guide/actions) for deployment results.

After app changes, check the four main sections, map navigation, bookmarks, checklist persistence, and offline behavior on a phone.

## Updating the secrets catalog

The published app reads `docs/data/secrets.json` and does not require the old site's private API. At this documentation update, the catalog contains **120 records**.

To append sourced finds:

```bash
python3 scripts/update-secrets.py append verified-finds.json
python3 scripts/update-secrets.py verify verified-finds.json
```

Review and commit the catalog changes to publish them. Preserve existing IDs so content updates stay separate from each visitor's saved completion state.

## Repository structure

- `docs/` — static app, visual assets, offline cache, and secrets catalog
- `scripts/update-secrets.py` — validate the catalog and append sourced finds
- `scripts/export_site.py` — importer retained for the original migration
- `.github/workflows/pages.yml` — GitHub Pages deployment workflow
