#!/usr/bin/env python3
"""Validate the data file for the 3 Dec 2026 news poster (rebuild: HTML+Chromium).

Enforces the copy budgets and discipline rules from the rebuild brief:
  - volume: 3 leads + 8 secondary + 18 brief = 29 stories, 11 scenes
  - lead: headline <=62, summary <=120, why <=100 chars
  - secondary: headline <=48, summary <=72, badge <=14 chars
  - numbers label <=52 chars; brief text <=46 chars; excluded item <=42 chars
  - sources: <=2 per card, <=28 chars total (joined with ' . ')
  - date discipline: every event_date == 2026-12-03
  - ids unique and contiguous 1..11 across leads+secondary; map pins == card ids
Usage: python3 validate.py [data_file]
Exit code 0 when all checks pass, 1 otherwise.
"""
import json
import sys
from pathlib import Path

DATE_ISO = "2026-12-03"
STATUSES = {"CONFIRMED", "OFFICIAL", "REPORTED"}


def fail(errors, msg):
    errors.append(msg)


def check(data, errors):
    leads = data["leads"]
    secondary = data["secondary"]
    brief = data["brief"]
    numbers = data["numbers"]
    pins = data["map_pins"]
    excluded = data["excluded"]

    # --- counts ---
    if len(leads) != 3:
        fail(errors, f"leads: expected 3, got {len(leads)}")
    if len(secondary) != 8:
        fail(errors, f"secondary: expected 8, got {len(secondary)}")
    if len(brief) != 18:
        fail(errors, f"brief: expected 18, got {len(brief)}")
    if len(numbers) != 6:
        fail(errors, f"numbers: expected 6, got {len(numbers)}")
    if len(excluded) > 5:
        fail(errors, f"excluded: expected <=5, got {len(excluded)}")
    total = len(leads) + len(secondary) + len(brief)
    if total != 29:
        fail(errors, f"total stories: expected 29, got {total}")
    if len(pins) != 11:
        fail(errors, f"map pins: expected 11, got {len(pins)}")

    # --- ids: unique, contiguous 1..11, pins match cards ---
    card_ids = [s["id"] for s in leads + secondary]
    if sorted(card_ids) != list(range(1, 12)):
        fail(errors, f"card ids not 1..11: {sorted(card_ids)}")
    if len(set(card_ids)) != len(card_ids):
        fail(errors, "duplicate card ids")
    pin_ids = [p["story_id"] for p in pins]
    if sorted(pin_ids) != sorted(card_ids):
        fail(errors, f"map pins do not match card ids: {sorted(pin_ids)}")

    # --- meta counts (header computed from data; meta must agree) ---
    counts = data["meta"]["counts"]
    if counts != {"briefs": 18, "scenes": 11, "stories": 29}:
        fail(errors, f"meta counts mismatch: {counts}")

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
        if n > 72:
            fail(errors, f"secondary {s['id']} summary {n}>72: {s['summary']!r}")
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

    # --- excluded ---
    for i, e in enumerate(excluded):
        if len(e["text"]) > 42:
            fail(errors, f"excluded[{i}] text {len(e['text'])}>42: {e['text']!r}")

    # --- scene names unique per card, 11 distinct scenes ---
    scenes = [s["scene"] for s in leads + secondary]
    if len(set(scenes)) != 11:
        fail(errors, f"expected 11 distinct scenes, got {len(set(scenes))}: {scenes}")


def main():
    data_path = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).parent.parent / "data" / "2026-12-03.json"
    data = json.loads(data_path.read_text())
    errors = []
    check(data, errors)
    if errors:
        print(f"VALIDATION FAILED: {len(errors)} error(s)")
        for e in errors:
            print("  - " + e)
        return 1
    print("VALIDATION OK: 3 leads + 8 secondary + 18 brief = 29 stories, 11 scenes, "
          "6 numbers, 5 excluded; all copy budgets and date rules pass.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
