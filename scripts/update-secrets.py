#!/usr/bin/env python3
"""Validate the GitHub Pages catalog or append a batch of verified GTA VI secrets."""
import argparse
import datetime
import json
import os
from pathlib import Path
import re
import sys
import unicodedata
from urllib.parse import parse_qs, urlsplit

CATALOG = Path(__file__).resolve().parents[1] / "docs" / "data" / "secrets.json"
CATEGORIES = {"Cash", "Jewelry", "Drugs", "Cars", "Collectibles", "Encounters"}
SHEETS = {"leonida", "atlas", "vice"}
# These ten original walkthroughs were bundled before per-entry citations were recorded.
BUNDLED = {
    "belville-house", "movie-garage", "trinity-apartments", "parrot-stash", "painted-egg",
    "rescue-dog", "marbelle-hotel", "ufo-road", "tenebrae-lux", "merman",
}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def text_field(value, name):
    require(isinstance(value, str) and value.strip(), f"Missing {name}")
    return value


def https_url(value):
    url = urlsplit(text_field(value, "URL"))
    require(url.scheme == "https" and url.hostname and url.username is None and url.password is None,
            "Expected an HTTPS URL with no embedded credentials")
    return url


def validate(record, existing=False):
    require(isinstance(record, dict), "Expected a secret object")
    secret_id = text_field(record.get("id"), "id")
    require(re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", secret_id) and len(secret_id) <= 100
            and secret_id not in {"new", "saved", "payouts", "routes", "rumors"}, f"Invalid secret ID: {secret_id}")
    for field in ("title", "area", "location"):
        text_field(record.get(field), field)
    categories = record.get("categories")
    require(isinstance(categories, list) and categories and
            all(isinstance(item, str) and item in CATEGORIES for item in categories),
            f"{secret_id}: unknown or missing categories")
    steps = record.get("steps")
    require(isinstance(steps, list) and steps, f"{secret_id}: missing walkthrough")
    for step in steps:
        text_field(step, "walkthrough step")
    sources = record.get("sources")
    require(isinstance(sources, list) and (sources or (existing and secret_id in BUNDLED)),
            f"{secret_id}: a source is required")
    for source in sources:
        require(isinstance(source, dict), f"{secret_id}: invalid source")
        text_field(source.get("name"), "source name")
        https_url(source.get("url"))
    pin = record.get("pin")
    require(isinstance(pin, dict), f"{secret_id}: missing map pin")
    text_field(pin.get("label"), "map label")
    require("area" not in pin or isinstance(pin["area"], bool), f"{secret_id}: invalid area flag")
    if "external" in pin:
        url = https_url(pin["external"])
        poi = parse_qs(url.query).get("poi", [])
        require(url.netloc == "gta6info.app" and url.path == "/map" and len(poi) == 1 and
                re.fullmatch(r"[0-9]{1,6},[0-9]{1,6}", poi[0]) and
                not any(k in pin for k in ("sheet", "x", "y")), f"{secret_id}: invalid map POI")
    else:
        require(isinstance(pin.get("sheet"), str) and pin["sheet"] in SHEETS,
                f"{secret_id}: unknown map sheet")
        for axis in ("x", "y"):
            require(type(pin.get(axis)) in (float, int) and 0 <= pin[axis] <= 100,
                    f"{secret_id}: {axis} must be a percentage")
    if "highlights" in record:
        info = record["highlights"]
        require(isinstance(info, dict) and set(info) <= {"reward", "time", "value", "chapter", "dive", "repeat"},
                f"{secret_id}: invalid highlights")
        for field in ("reward", "time"):
            if field in info:
                text_field(info[field], field)
        for field in ("value", "chapter"):
            if field in info:
                require(type(info[field]) is int and info[field] > 0, f"{secret_id}: invalid {field}")
        if "value" in info:
            require("reward" in info, f"{secret_id}: provide payout context in reward")
        for field in ("dive", "repeat"):
            if field in info:
                require(isinstance(info[field], bool), f"{secret_id}: invalid {field}")
    if "added" in record:
        day = text_field(record["added"], "publication date")
        require(datetime.date.fromisoformat(day).isoformat() == day,
                f"{secret_id}: expected YYYY-MM-DD")
    return secret_id


def place_key(record):
    value = unicodedata.normalize("NFKC", record["title"] + " " + record["area"]).casefold()
    return " ".join(re.findall(r"[^\W_]+", value))


def load_json(path):
    with path.open(encoding="utf-8") as stream:
        return json.load(stream)


def process(path, batches, append):
    catalog = load_json(path)
    require(isinstance(catalog, dict) and isinstance(catalog.get("secrets"), list),
            "Catalog must contain a secrets array")
    rows = catalog["secrets"]
    require(type(catalog.get("total")) is int and catalog["total"] == len(rows),
            "Catalog total does not match the number of entries")
    by_id, places = {}, set()
    for row in rows:
        secret_id = validate(row, existing=True)
        place = place_key(row)
        require(secret_id not in by_id and place not in places, f"Duplicate entry: {secret_id}")
        by_id[secret_id] = row
        places.add(place)

    added, unchanged = [], []
    for filename in batches:
        records = load_json(filename)
        require(isinstance(records, list), f"{filename}: expected a JSON array")
        for item in records:
            require(isinstance(item, dict) and isinstance(item.get("id"), str),
                    f"{filename}: expected a secret with a stable ID")
            previous = by_id.get(item["id"])
            secret_id = validate(item, existing=previous is not None)
            if previous is not None:
                # An undated input can be retried any day without changing its first publication.
                comparable = dict(previous)
                if "added" not in item:
                    comparable.pop("added", None)
                require(item == comparable, f"{secret_id}: conflicts with the existing record")
                unchanged.append(secret_id)
                continue
            require(append, f"{secret_id}: absent from the published catalog")
            place = place_key(item)
            require(place not in places, f"{secret_id}: title and area already exist")
            item.setdefault("added", datetime.datetime.now(datetime.timezone.utc).date().isoformat())
            by_id[secret_id] = item
            places.add(place)
            rows.append(item)
            added.append(secret_id)
    catalog["total"] = len(rows)
    return catalog, {"added": added, "unchanged": unchanged, "total": len(rows)}


def run(args):
    if args.action == "verify":
        _, result = process(args.catalog, args.batches, append=False)
        return result
    require(args.batches, "append requires at least one batch file")
    # Take the lock before reading so concurrent appenders cannot overwrite another batch.
    lock = args.catalog.with_name(args.catalog.name + ".lock")
    stream = lock.open("x", encoding="utf-8", newline="\n")
    replaced = False
    try:
        with stream:
            catalog, result = process(args.catalog, args.batches, append=True)
            if result["added"]:
                json.dump(catalog, stream, ensure_ascii=False, indent=2, allow_nan=False)
                stream.write("\n")
                stream.flush()
                os.fsync(stream.fileno())
        if result["added"]:
            os.replace(lock, args.catalog)
            replaced = True
    finally:
        if not replaced:
            lock.unlink()
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["verify", "append"])
    parser.add_argument("batches", nargs="*", type=Path,
                        help="JSON arrays of records to compare or add")
    parser.add_argument("--catalog", type=Path, default=CATALOG,
                        help="catalog path (default: docs/data/secrets.json)")
    args = parser.parse_args()
    try:
        print(json.dumps(run(args), ensure_ascii=False))
    except (OSError, ValueError) as error:
        sys.exit(str(error))


if __name__ == "__main__":
    main()
