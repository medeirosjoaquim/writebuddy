"""TTF glyph -> rough centerline strokes JSON in the 1000x1000 space.

Usage:
    python scripts/skeletonize.py font.ttf --chars ABCabc -o strokes.json

Output ALWAYS requires human review: stroke order and direction are heuristic
and cannot be inferred from a filled outline.

Deps: pillow numpy scikit-image
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from skimage.morphology import skeletonize

CANVAS = 1000
BASELINE = 780
GLYPH_SIZE = 700
PAD = 500
RDP_TOL = 6.0
MIN_SEGMENT_PX = 24

NEIGHBORS = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]


def rasterize(font_path: Path, ch: str) -> np.ndarray:
    font = ImageFont.truetype(str(font_path), GLYPH_SIZE)
    img = Image.new("L", (CANVAS + 2 * PAD, CANVAS + 2 * PAD), 0)
    draw = ImageDraw.Draw(img)
    draw.text((PAD + CANVAS // 2, PAD + BASELINE), ch, fill=255, font=font, anchor="ms")
    return np.array(img) > 128


def neighbor_count(mask: np.ndarray) -> np.ndarray:
    acc = np.zeros(mask.shape, dtype=np.uint8)
    for dy, dx in NEIGHBORS:
        acc += np.roll(np.roll(mask, dy, axis=0), dx, axis=1).astype(np.uint8)
    return acc * mask


def trace_segments(skel: np.ndarray) -> list[list[tuple[int, int]]]:
    pts = {(int(y), int(x)) for y, x in zip(*np.nonzero(skel))}
    if not pts:
        return []

    counts = neighbor_count(skel)
    endpoints = [p for p in pts if counts[p] == 1]
    junctions = {p for p in pts if counts[p] > 2}

    def neigh(p: tuple[int, int]) -> list[tuple[int, int]]:
        y, x = p
        return [(y + dy, x + dx) for dy, dx in NEIGHBORS if (y + dy, x + dx) in pts]

    visited: set[tuple[tuple[int, int], tuple[int, int]]] = set()
    segments: list[list[tuple[int, int]]] = []

    def walk(start: tuple[int, int], first: tuple[int, int]) -> list[tuple[int, int]]:
        seg = [start, first]
        prev, cur = start, first
        while cur not in junctions and counts[cur] != 1:
            nxt = [n for n in neigh(cur) if n != prev]
            if len(nxt) != 1:
                break
            prev, cur = cur, nxt[0]
            seg.append(cur)
        return seg

    seeds = endpoints or [next(iter(pts))]
    for seed in seeds + sorted(junctions):
        for n in neigh(seed):
            if (seed, n) in visited:
                continue
            seg = walk(seed, n)
            for a, b in zip(seg, seg[1:]):
                visited.add((a, b))
                visited.add((b, a))
            if len(seg) >= MIN_SEGMENT_PX:
                segments.append(seg)

    return segments


def rdp(points: list[tuple[float, float]], tol: float) -> list[tuple[float, float]]:
    if len(points) < 3:
        return points
    pts = np.asarray(points, dtype=float)
    a, b = pts[0], pts[-1]
    ab = b - a
    norm = float(np.linalg.norm(ab))
    if norm == 0.0:
        d = np.linalg.norm(pts - a, axis=1)
    else:
        d = np.abs(np.cross(ab, pts - a)) / norm
    i = int(np.argmax(d))
    if float(d[i]) <= tol:
        return [points[0], points[-1]]
    return rdp(points[: i + 1], tol)[:-1] + rdp(points[i:], tol)


def to_svg_path(points: list[tuple[float, float]]) -> str:
    head = f"M {points[0][0]:.1f} {points[0][1]:.1f}"
    rest = " ".join(f"L {x:.1f} {y:.1f}" for x, y in points[1:])
    return f"{head} {rest}".strip()


def process_char(font_path: Path, ch: str) -> dict:
    mask = rasterize(font_path, ch)
    if not mask.any():
        return {"char": ch, "strokes": [], "review": "no ink rendered"}

    skel = skeletonize(mask)
    segments = trace_segments(skel)

    strokes = []
    for seg in segments:
        pts = [(float(x - PAD), float(y - PAD)) for y, x in seg]
        simplified = rdp(pts, RDP_TOL)
        if len(simplified) < 2:
            continue
        strokes.append({"d": to_svg_path(simplified), "start": simplified[0]})

    # Heuristic order: top-to-bottom by start point, then left-to-right.
    strokes.sort(key=lambda s: (round(s["start"][1] / 80), s["start"][0]))
    for s in strokes:
        del s["start"]

    return {"char": ch, "strokes": strokes, "review": "verify order and direction"}


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("font")
    ap.add_argument(
        "--chars",
        default="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",
    )
    ap.add_argument("-o", "--out", default="strokes.json")
    args = ap.parse_args()

    font_path = Path(args.font)
    result = {ch: process_char(font_path, ch) for ch in args.chars}
    Path(args.out).write_text(json.dumps(result, indent=2), encoding="utf-8")
    print(f"wrote {args.out} ({len(result)} glyphs) — review stroke order manually")


if __name__ == "__main__":
    main()
