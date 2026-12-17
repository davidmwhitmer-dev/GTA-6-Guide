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
- Use **My saves → Save backup** to keep a JSON copy. On another device, import the file and confirm the merge. Unknown IDs are skipped. A backup can include personal leads and source links, so keep it private.
- Supported desktop browsers can also merge additions through a folder you select, including a cloud drive folder. This checks the file while the page is open. Removals and edits can differ between copies. On iPhone, use the backup and import buttons with Files or iCloud Drive.
- Clearing site data, using private browsing, or changing devices can affect access to saved progress.
- Content updates preserve stable secret IDs and do not reset the checklist as part of the update.

If you previously used the [original ChatGPT-hosted site](https://vice-codes-ps5.greatbrownie1.chatgpt.site/), its saved progress belongs to that site's address. The GitHub version supports an optional, player-confirmed transfer of completed secrets and saved cheats. Keep the original site available until anyone who needs their old progress has transferred or recreated it.

## Publishing

The repository is public and the site is published with **GitHub Pages**. GitHub reported a successful deployment in [this workflow run](https://github.com/davidmwhitmer-dev/GTA-6-Guide/actions/runs/47704453306).

The workflow at `.github/workflows/pages.yml` publishes the static `docs/` directory. Changes to the configured app files on `main` trigger a new deployment. Check the [Actions page](https://github.com/davidmwhitmer-dev/GTA-6-Guide/actions) for deployment results.

After app changes, check the four main sections, map navigation, bookmarks, checklist persistence, and offline behavior on a phone.

## Updating the secrets catalog

The published app reads `docs/data/secrets.json` and does not require the old site's private API. The interface derives the total from the catalog. Daily additions automatically appear in the list, map and home screen. IDs are permanent and the routes `new`, `saved`, `payouts`, `routes` and `rumors` are reserved.

The optional `highlights` object can include a short `reward`, a numeric `value` for a documented payout, a documented `chapter` number, `time` clues and boolean `dive` or `repeat` flags. Include only sourced facts. Fees are excluded from the ranking. Earlier entries have companion metadata in `docs/finds.js`. A search area is approximate. Keep `pin.area` set to true unless the marker has been checked. The map uses three different image coordinate systems.

YouTube previews are loaded from the linked source when a player reveals a walkthrough. Source pages and clips need internet access. Maps and catalog are cached after a complete online load.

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

### Field companion

The free companion adds a searchable reference, source-linked answers, all 35 published 100%-checklist requirements, the 55 PS5 trophy names, side-contact checks, and daily character/vehicle challenges alongside the cheat game. Guide counts are separate from in-game completion; no PlayStation or Rockstar account is connected. Screenshot import uses an on-demand browser OCR library (Tesseract.js) and requires explicit review before saving. It supports English text and count rows, not a guaranteed reading of every PS5 screen. Existing browser storage keys and discovery IDs are unchanged. Pin collections can share up to 20 locations by URL. All new progress is local; journal backups merge additions and higher numeric counts. The encyclopedia is an expanding selection with independent external reference links, not a complete inventory.
