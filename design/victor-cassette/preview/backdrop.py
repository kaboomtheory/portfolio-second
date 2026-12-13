"""Builds the textured backdrop for the Victor cassette thumbnail.

The scene's flat layers (rings, tape, staff, notes) sit on top of this, so the
grid card gets the warm, photographic depth of the Victor key art: a plastered
wall in amber light, slatted light falling across it, a pale sea-green table
the speaker floats over, flecked paper texture and a soft vignette.

Run from the repo root (Python 3 with NumPy and Pillow):

    python3 design/victor-cassette/preview/backdrop.py

Writes astro/public/projects/victor-cassette/backdrop.webp at 1600 x 1000
(the 1280 x 800 scene at 1.25x).
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

W, H = 1600, 1000
S = W / 1280  # scene units to pixels
OUT = Path(sys.argv[1] if len(sys.argv) > 1 else 'astro/public/projects/victor-cassette/backdrop.webp')
rng = np.random.default_rng(1901)

y, x = np.mgrid[0:H, 0:W].astype(np.float32)
u, v = x / W, y / H


def hex_rgb(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255


def ramp(t, stops):
    """Colour ramp over t (0..1) through (offset, hex) stops."""
    t = np.clip(t, 0, 1)[..., None]
    out = np.zeros(t.shape[:-1] + (3,), np.float32)
    for (o0, c0), (o1, c1) in zip(stops, stops[1:]):
        k = np.clip((t - o0) / (o1 - o0), 0, 1)
        inside = (t >= o0) & (t <= o1)
        out = np.where(inside, hex_rgb(c0) * (1 - k) + hex_rgb(c1) * k, out)
    return out


def smooth(a, b, t):
    k = np.clip((t - a) / (b - a), 0, 1)
    return k * k * (3 - 2 * k)


def blur(a, r):
    img = Image.fromarray(np.uint8(np.clip(a, 0, 1) * 255))
    return np.asarray(img.filter(ImageFilter.GaussianBlur(r)), np.float32) / 255


def value_noise(cells, seed_shift=0):
    """Smooth noise from a coarse random grid, upscaled bicubically."""
    g = rng.random((int(cells * H / W) + 3, cells + 3)).astype(np.float32)
    img = Image.fromarray(np.uint8(g * 255)).resize((W + int(W / cells) * 2, H + int(W / cells) * 2), Image.BICUBIC)
    a = np.asarray(img, np.float32)[:H, :W] / 255
    return a - a.mean()


# Wall: the key art's amber light, warmest top left, cooling toward sea green.
diag = (u * 0.62 + v * 0.38)
wall = ramp(diag, [(0, '#c0640e'), (0.38, '#d98a2a'), (0.7, '#d7a85a'), (1, '#b9b483')])

# Table: a pale sea-green surface below the horizon, lighter at the back.
horizon = 588 * S
floor_t = smooth(horizon - 40 * S, horizon + 90 * S, y)
floor = ramp((y - horizon) / (H - horizon) * 0.9 + u * 0.25, [(0, '#d3bf8c'), (0.5, '#b6c3a0'), (1, '#97bda6')])
img = wall * (1 - floor_t[..., None]) + floor * floor_t[..., None]

# A pool of warm light behind the speaker.
pool = np.exp(-(((x - 610 * S) / (560 * S)) ** 2 + ((y - 300 * S) / (380 * S)) ** 2))
img = img + (hex_rgb('#fff0c8') - img) * (pool[..., None] * 0.38)

# Slatted light falling across the wall from the top right, as through shutters.
ang = np.deg2rad(-32)
along = (x * np.cos(ang) - y * np.sin(ang)) / S
slats = np.zeros((H, W), np.float32)
for centre, width, strength in [(-60, 46, 0.9), (40, 30, 0.7), (130, 54, 1), (240, 26, 0.6), (330, 40, 0.8)]:
    slats += strength * np.exp(-(((along - centre - 520) / width) ** 2))
reach = smooth(1350 * S, 420 * S, x + y * 0.55) * (1 - floor_t)
slats = blur(slats * reach * 0.5, 14 * S) * 2
img = img + (hex_rgb('#ffe9bd') - img) * (np.clip(slats, 0, 1)[..., None] * 0.32)

# Leaf shadow drifting in from the top right corner.
leaf = np.zeros((H, W), np.float32)
for cx, cy, rx, ry, rot in [(1210, 70, 170, 34, -40), (1120, 150, 150, 26, -25), (1250, 220, 120, 22, -55), (1030, 60, 110, 20, -15)]:
    a = np.deg2rad(rot)
    dx, dy = (x / S - cx), (y / S - cy)
    px, py = dx * np.cos(a) + dy * np.sin(a), -dx * np.sin(a) + dy * np.cos(a)
    leaf = np.maximum(leaf, np.exp(-((px / rx) ** 2 + (py / ry) ** 2) ** 2))
leaf = blur(leaf, 10 * S)
img = img * (1 - leaf[..., None] * 0.16)

# Plaster on the wall and flecked paper on the table.
mottle = value_noise(9) * 0.9 + value_noise(28) * 0.45 + value_noise(90) * 0.25
img = img * (1 + mottle[..., None] * 0.11)
fine = rng.normal(0, 1, (H, W)).astype(np.float32)
fine = blur(fine * 0.5 + 0.5, 0.6) - 0.5
img = img * (1 + fine[..., None] * 0.07)
flecks = (rng.random((H, W)) > 0.9985).astype(np.float32)
flecks = blur(flecks, 0.8) * 3
img = img + (hex_rgb('#fff6e4') - img) * (np.clip(flecks, 0, 1)[..., None] * (0.25 + floor_t[..., None] * 0.35))
dark_flecks = blur((rng.random((H, W)) > 0.9992).astype(np.float32), 0.7) * 3
img = img * (1 - np.clip(dark_flecks, 0, 1)[..., None] * 0.18)

# Soft contact line where the wall meets the table.
seam = np.exp(-(((y - horizon) / (10 * S)) ** 2))
img = img * (1 - seam[..., None] * 0.04)

# Vignette.
d = np.sqrt(((u - 0.5) / 0.62) ** 2 + ((v - 0.47) / 0.6) ** 2)
img = img * (1 - smooth(0.55, 1.25, d)[..., None] * 0.28)

OUT.parent.mkdir(parents=True, exist_ok=True)
Image.fromarray(np.uint8(np.clip(img, 0, 1) * 255)).save(OUT, 'WEBP', quality=86, method=6)
print(OUT, OUT.stat().st_size)
