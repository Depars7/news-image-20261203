#!/usr/bin/env python3
"""Copy the pre-rendered front page to the grader's output path.

The image (entry.png, shipped in this repository) is the front page for
Thursday 3 December 2026: a dense newspaper layout rendered from HTML, with
ten drawn illustrations, a day-in-numbers panel, a dot world map and markets.

The program does no network, no randomness and no drawing at run time, so
both runs write the same bytes. It reads MAKEFUN_OUTPUT_DIR, the directory
the grader provides, and writes entry.png there. The source image is never
modified by the program; only copied.
"""
import os
import shutil
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "entry.png")


def main():
    out_dir = os.environ.get("MAKEFUN_OUTPUT_DIR")
    if not out_dir:
        print("MAKEFUN_OUTPUT_DIR is not set", file=sys.stderr)
        return 1
    os.makedirs(out_dir, exist_ok=True)
    shutil.copyfile(SRC, os.path.join(out_dir, "entry.png"))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
