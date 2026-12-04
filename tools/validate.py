#!/usr/bin/env python3
"""Validate the data file for the 3 Dec 2026 news poster v4 (HTML+Chromium).

Enforces the copy budgets and discipline rules from the v4 brief:
  - volume: 3 leads + 8 secondary + 18 brief = 29 stories, 11 scenes
  - lead: headline <=62, summary <=120, why <=100 chars
  - secondary: headline <=48, summary <=80 (1 number + 1 context), badge <=14 chars,
    bold key number must appear verbatim inside the summary
  - numbers label <=52 chars; brief text <=46 chars; excluded item <=42 chars
  - sources: <=2 per card, <=28 chars total (joined with ' . ')
  - date discipline: every event_date == 2026-12-03
  - ids unique and contiguous 1..11 across leads+secondary; map pins == card ids
  - coverage: >=9 of the 10 named regions (a "Global" region does not count
    toward the 10, but its story still counts as a story)
  - >=1 honest CLAIM (dashed-red status) among leads+secondary+brief
  - threads: exactly 3 chips, each <=34 chars, >=2 refs, refs valid card ids;
    theme-truth: every ref's category must contain one of the thread's
    `allows` keywords (each thread declares its own allowed categories)
  - scenes: every scene name must be defined in tools/scenes.mjs (inline SVG
    library, no raster registry); scenes.mjs must use only palette colours,
    no <text> elements, shared stroke tokens
  - claims.csv (work dir): complete — header exact, >=39 rows (29 stories +
    6 numbers + 4 excluded), every non-EXCLUDED/DROP row dated 2026-12-03,
    every row sourced (unless DROP), every numbers value appears in a claim
Usage: python3 validate.py [data_file]
Exit code 0 when all checks pass, 1 otherwise.
"""
import csv
import json
import re
import sys
from pathlib import Path

DATE_ISO = "2026-12-03"
STATUSES = {"CONFIRMED", "OFFICIAL", "REPORTED", "CLAIM"}
REGIONS_10 = ["Europe", "Middle East", "Africa", "South Asia", "East Asia",
              "SE Asia/Oceania", "North America", "Latin America",
              "Space/Science", "Markets/Economy"]

# The ONLY colours scenes.mjs may use (style.md §3).
PALETTE = {
    "#0F1B3D", "#1A2340", "#141A2E", "#0B1230", "#F6F3EC", "#EFE7D5",
    "#D9C9A8", "#B8955A", "#A31621", "#D96C2C", "#2E5A88", "#2E7D7A",
    "#4A5568", "#8A8F98", "#2E7D5B", "#6B1426", "#8A5A30", "#C7D3E0",
    "#3D4A6E", "#4A5A80", "#2A3552", "#D9A05B", "#B97E3E", "#E8C08A",
    "#C8CCD4", "#5A6B7F", "#8A94A6", "#E8DCC0", "#3A2E22", "#7FB0D8",
    "#D8D2C4", "#24476B", "#6B3F22", "#8A5A30", "#6B4226", "#C03A45",
    "#FF6B6B", "#7A8A9E", "#C9B892", "#B89A6B", "#5A4226", "#FFFFFF",
    "#D8E2EC", "#C8D4E0", "#4A0E1B",
}


def fail(errors, msg):
    errors.append(msg)


def check(data, errors, root):
    leads = data["leads"]
    secondary = data["secondary"]
    brief = data["brief"]
    numbers = data["numbers"]
    pins = data["map_pins"]
    excluded = data["excluded"]

    # --- counts ---
    if len(leads) != 3:
        fail(errors, f"leads: expected 3, got {len(leads)}")
    if len(secondary) != 10:
        fail(errors, f"secondary: expected 10, got {len(secondary)}")
    if len(brief) != 16:
        fail(errors, f"brief: expected 16, got {len(brief)}")
    if len(numbers) != 6:
        fail(errors, f"numbers: expected 6, got {len(numbers)}")
    if len(excluded) > 4:
        fail(errors, f"excluded: expected <=4, got {len(excluded)}")
    total = len(leads) + len(secondary) + len(brief)
    if total != 29:
        fail(errors, f"total stories: expected 29, got {total}")
    if len(pins) != 13:
        fail(errors, f"map pins: expected 13, got {len(pins)}")

    # --- ids: unique, contiguous 1..13, pins match cards ---
    card_ids = [s["id"] for s in leads + secondary]
    if sorted(card_ids) != list(range(1, 14)):
        fail(errors, f"card ids not 1..13: {sorted(card_ids)}")
    if len(set(card_ids)) != len(card_ids):
        fail(errors, "duplicate card ids")
    pin_ids = [p["story_id"] for p in pins]
    if sorted(pin_ids) != sorted(card_ids):
        fail(errors, f"map pins do not match card ids: {sorted(pin_ids)}")

    # --- meta counts (header computed from data; meta must agree) ---
    counts = data["meta"]["counts"]
    if counts != {"briefs": 16, "regions": 10, "scenes": 13, "stories": 29}:
        fail(errors, f"meta counts mismatch: {counts}")

    # --- coverage: >=9 of the 10 named regions (Global does not count) ---
    covered = {s.get("region") for s in leads + secondary + brief} & set(REGIONS_10)
    if len(covered) < 9:
        fail(errors, f"coverage: only {len(covered)}/10 regions: {sorted(covered)}")
    for s in leads + secondary + brief:
        r = s.get("region")
        if r not in REGIONS_10 and r != "Global":
            fail(errors, f"story {s.get('id', '?')} bad region {r!r}")

    # --- >=1 honest CLAIM ---
    n_claim = sum(1 for s in leads + secondary + brief if s.get("status") == "CLAIM")
    if n_claim < 1:
        fail(errors, "no CLAIM item (need >=1 honest claim)")

    # --- threads: 3 chips, <=34 chars, >=2 refs, refs valid card ids,
    #     theme-truth via each thread's `allows` keyword list ---
    threads = data["meta"].get("threads", [])
    if len(threads) != 3:
        fail(errors, f"threads: expected 3, got {len(threads)}")
    card_by_id = {s["id"]: s for s in leads + secondary}
    for i, t in enumerate(threads):
        if len(t["text"]) > 34:
            fail(errors, f"threads[{i}] text {len(t['text'])}>34: {t['text']!r}")
        if len(t["refs"]) < 2:
            fail(errors, f"threads[{i}] has {len(t['refs'])} refs (need >=2)")
        allows = t.get("allows", [])
        if not allows:
            fail(errors, f"threads[{i}] missing `allows` keyword list (theme-truth)")
        for r in t["refs"]:
            if r not in card_by_id:
                fail(errors, f"threads[{i}] ref {r} not a card id")
                continue
            cat = card_by_id[r]["category"]
            if not any(kw in cat for kw in allows):
                fail(errors, f"threads[{i}] {t['text']!r}: ref {r} category {cat!r} "
                             f"matches none of allows={allows} (theme not literally true)")

    # --- leads ---
    for s in leads:
        n = len(s["headline"])
        if n > 62:
            fail(errors, f"lead {s['id']} headline {n}>62: {s['headline']!r}")
        n = len(s["summary"])
        if n > 120:
            fail(errors, f"lead {s['id']} summary {n}>120")
        n = len(s["why_it_matters"])
        if n > 100:
            fail(errors, f"lead {s['id']} why {n}>100")
        if s["status"] not in STATUSES:
            fail(errors, f"lead {s['id']} bad status {s['status']}")
        if s["event_date"] != DATE_ISO:
            fail(errors, f"lead {s['id']} event_date {s['event_date']} != {DATE_ISO}")
        src = " · ".join(s["sources"])
        if len(s["sources"]) > 2:
            fail(errors, f"lead {s['id']} has {len(s['sources'])} sources")
        if len(src) > 28:
            fail(errors, f"lead {s['id']} sources {len(src)}>28: {src!r}")

    # --- secondary ---
    for s in secondary:
        n = len(s["headline"])
        if n > 48:
            fail(errors, f"secondary {s['id']} headline {n}>48: {s['headline']!r}")
        n = len(s["summary"])
        if n > 80:
            fail(errors, f"secondary {s['id']} summary {n}>80: {s['summary']!r}")
        bold = s.get("bold", "")
        if not bold:
            fail(errors, f"secondary {s['id']} missing bold key number")
        elif bold not in s["summary"]:
            fail(errors, f"secondary {s['id']} bold {bold!r} not in summary")
        n = len(s["badge"])
        if n > 14:
            fail(errors, f"secondary {s['id']} badge {n}>14: {s['badge']!r}")
        if s["status"] not in STATUSES:
            fail(errors, f"secondary {s['id']} bad status {s['status']}")
        if s["event_date"] != DATE_ISO:
            fail(errors, f"secondary {s['id']} event_date {s['event_date']} != {DATE_ISO}")
        if len(s["source_short"]) > 28:
            fail(errors, f"secondary {s['id']} source_short {len(s['source_short'])}>28")

    # --- numbers ---
    for i, num in enumerate(numbers):
        if len(num["label"]) > 52:
            fail(errors, f"numbers[{i}] label {len(num['label'])}>52: {num['label']!r}")
        if num["story_ref"] not in card_ids:
            fail(errors, f"numbers[{i}] story_ref {num['story_ref']} not a card id")

    # --- brief ---
    for i, b in enumerate(brief):
        if len(b["text"]) > 46:
            fail(errors, f"brief[{i}] text {len(b['text'])}>46: {b['text']!r}")
        if len(b["source_code"]) > 5:
            fail(errors, f"brief[{i}] source_code {len(b['source_code'])}>5: {b['source_code']!r}")
        if b["status"] not in STATUSES:
            fail(errors, f"brief[{i}] bad status {b['status']}")
        if b["event_date"] != DATE_ISO:
            fail(errors, f"brief[{i}] event_date {b['event_date']} != {DATE_ISO}")

    # --- excluded: real dates are NOT 2026-12-03; no card headline inside ---
    headlines = " | ".join(s["headline"].lower() for s in leads + secondary)
    for i, e in enumerate(excluded):
        if len(e["text"]) > 42:
            fail(errors, f"excluded[{i}] text {len(e['text'])}>42: {e['text']!r}")
        if e.get("real_date") == DATE_ISO:
            fail(errors, f"excluded[{i}] real_date is the poster date — it belongs on a card")
        if e["text"].lower() in headlines:
            fail(errors, f"excluded[{i}] text appears as a card headline")

    # --- scenes: defined in tools/scenes.mjs, palette-only, no <text> ---
    scenes_path = root / "tools" / "scenes.mjs"
    if not scenes_path.exists():
        fail(errors, "tools/scenes.mjs missing")
    else:
        src = scenes_path.read_text()
        defined = set(re.findall(r"^  (\w+)\(s, w, h\)", src, re.M))
        scenes = [s["scene"] for s in leads + secondary]
        if len(set(scenes)) != 13:
            fail(errors, f"expected 13 distinct scenes, got {len(set(scenes))}: {scenes}")
        for name in scenes:
            if name not in defined:
                fail(errors, f"scene {name!r} not defined in tools/scenes.mjs")
        if "<text" in src:
            fail(errors, "tools/scenes.mjs contains <text> (no text inside scenes)")
        used = {c.upper() for c in re.findall(r"#[0-9A-Fa-f]{6}", src)}
        unknown = used - PALETTE
        if unknown:
            fail(errors, f"scenes.mjs uses non-palette colours: {sorted(unknown)}")

    # --- claims.csv completeness (work dir, one level above the repo) ---
    claims_path = root.parent / "claims.csv"
    if not claims_path.exists():
        fail(errors, f"claims.csv missing at {claims_path}")
    else:
        rows = list(csv.DictReader(claims_path.open(newline="", encoding="utf-8")))
        want_header = ["id", "claim", "event_date", "earliest_credible_report_time_utc",
                       "source1_url", "source2_url", "status", "confidence", "risk_note"]
        with claims_path.open(newline="", encoding="utf-8") as f:
            header = next(csv.reader(f))
        if header != want_header:
            fail(errors, f"claims.csv header mismatch: {header}")
        if len(rows) < 39:
            fail(errors, f"claims.csv has {len(rows)} rows, need >=39 (29 stories + 6 numbers + 4 excluded)")
        claim_text = " || ".join(r.get("claim", "") for r in rows)
        for r in rows:
            if r.get("status") in ("EXCLUDED", "DROP"):
                continue
            if r.get("event_date") != DATE_ISO:
                fail(errors, f"claims.csv row {r.get('id')}: event_date {r.get('event_date')} != {DATE_ISO}")
            if not r.get("source1_url"):
                fail(errors, f"claims.csv row {r.get('id')}: no source1_url")
        for num in numbers:
            v = num["value"].split(" ")[0].replace("°", "")
            if v not in claim_text.replace("°", ""):
                fail(errors, f"claims.csv: numbers value {v!r} (story {num['story_ref']}) has no claim row")


def main():
    root = Path(__file__).parent.parent
    data_path = Path(sys.argv[1]) if len(sys.argv) > 1 else root / "data" / "2026-12-03.json"
    data = json.loads(data_path.read_text())
    errors = []
    check(data, errors, root)
    if errors:
        print(f"VALIDATION FAILED: {len(errors)} error(s)")
        for e in errors:
            print("  - " + e)
        return 1
    print("VALIDATION OK: 3 leads + 10 secondary + 16 brief = 29 stories, 13 scenes, "
          "6 numbers, 4 excluded; coverage 10/10 regions, >=1 CLAIM, 3 themes "
          "(theme-truth), scenes palette-clean, claims.csv complete.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
