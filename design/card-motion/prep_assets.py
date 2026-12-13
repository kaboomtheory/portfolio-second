"""Builds the card-motion assets from the original project images.

Run with: python3 -I prep_assets.py SRC_DIR OUT_PUBLIC_DIR PREVIEW_DIR
SRC_DIR holds the originals (cubby/, emerson/, ...), OUT_PUBLIC_DIR is
astro/public/projects/motion, PREVIEW_DIR gets preview-only copies.
"""
import os
import sys

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageSequence

SRC, OUT, PREV = sys.argv[1], sys.argv[2], sys.argv[3]
rng = np.random.default_rng(7)


def src(path):
    return Image.open(os.path.join(SRC, path))


def save(img, rel, q=74, root=None):
    path = os.path.join(root or OUT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    if img.mode not in ('RGB', 'RGBA'):
        img = img.convert('RGBA' if 'A' in img.mode or img.mode == 'P' else 'RGB')
    img.save(path, 'WEBP', quality=q, method=6)
    print(f'{rel:44s} {img.size[0]}x{img.size[1]} {os.path.getsize(path) // 1024} KB')


def cover(img, w, h, fx=0.5, fy=0.5, zoom=1.0):
    """Scale to cover w x h (times zoom) and crop around the focus point."""
    img = img.convert('RGB')
    s = max(w / img.width, h / img.height) * zoom
    rw, rh = round(img.width * s), round(img.height * s)
    img = img.resize((rw, rh), Image.LANCZOS)
    x = min(max(round(rw * fx - w / 2), 0), rw - w)
    y = min(max(round(rh * fy - h / 2), 0), rh - h)
    return img.crop((x, y, x + w, y + h))


def fit_w(img, w):
    return img.resize((w, round(img.height * w / img.width)), Image.LANCZOS)


def ink_alpha(img, box, bg, ink=(255, 255, 255), width=None):
    """Cut a flat-colour mark (logo) off a flat background as ink + alpha."""
    crop = np.asarray(img.convert('RGB').crop(box)).astype(float)
    bg = np.array(bg, float)
    ink_v = np.array(ink, float)
    # Project each pixel on the bg -> ink line to get coverage.
    d = ink_v - bg
    a = ((crop - bg) @ d) / (d @ d)
    a = np.clip(a, 0, 1)
    out = np.zeros(crop.shape[:2] + (4,), np.uint8)
    out[..., :3] = ink_v
    out[..., 3] = (a * 255).round()
    im = Image.fromarray(out, 'RGBA')
    bb = im.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox()
    im = im.crop(bb)
    return fit_w(im, width) if width else im


def fractal(w, h, seed, octaves=((6, 0.5), (18, 0.28), (60, 0.14), (200, 0.08))):
    r = np.random.default_rng(seed)
    out = np.zeros((h, w))
    for cells, amp in octaves:
        small = r.normal(0, 1, (max(2, round(h * cells / w)), cells))
        layer = np.asarray(Image.fromarray(small.astype(np.float32), 'F').resize((w, h), Image.BICUBIC))
        out += layer * amp
    return out / np.abs(out).max()


def set_wall(top, low, floor, w=1280, h=800, horizon=0.84):
    y = np.linspace(0, 1, h)[:, None, None]
    wall = top * (1 - y / horizon) + low * (y / horizon)
    img = np.where(y < horizon, wall, floor)
    # Soft bounce where the floor meets the wall.
    edge = np.exp(-((y - horizon) / 0.012) ** 2) * 10
    img = img - edge * (y < horizon)
    tex = fractal(w, h, 3)[..., None]
    img = img * (1 + tex * 0.07)
    xs = np.linspace(-1, 1, w)[None, :, None]
    vign = 1 - 0.18 * (xs ** 2) - 0.10 * ((y - 0.45) * 2) ** 2
    img = img * vign
    return Image.fromarray(img.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7))


def grain_tile(size=256):
    noise = rng.normal(128, 38, (size, size)).clip(0, 255).astype(np.uint8)
    im = Image.fromarray(noise, 'L').filter(ImageFilter.GaussianBlur(0.6))
    return im.convert('RGB')


# ------------------------------------------------------------------ shared
save(grain_tile(), 'grain.webp', q=60)

# ------------------------------------------------------------------ Victor ecommerce
vic = src('victor/01.png').convert('RGB')
save(ink_alpha(vic, (1600, 480, 2680, 1220), (43, 27, 16), width=720), 'victor/logo.webp', q=88)
# Square sleeves from the desktop half of each A+ banner, framed on the turntable.
sleeves = {
    'battery': ('victor/05.png', 0.14),
    'records': ('victor/06.png', 0.14),
    'stereo': ('victor/07.png', 0.76),
    'bt-out': ('victor/08.png', 0.20),
    'since': ('victor/15.png', 0.30),
}
for name, (path, fx) in sleeves.items():
    im = src(path).convert('RGB')
    desk = im.crop((0, 0, round(im.width * 0.636), im.height))
    side = desk.height
    x = round(min(max(desk.width * fx - side / 2, 0), desk.width - side))
    sq = desk.crop((x, 0, x + side, side)).resize((560, 560), Image.LANCZOS)
    save(sq, f'victor/sleeve-{name}.webp', q=72)

# ------------------------------------------------------------------ Emerson
em = src('emerson/01.png').convert('RGB')
save(ink_alpha(em, (600, 330, 1450, 470), (20, 46, 81), width=760), 'emerson/logo.webp', q=88)
# Key art without the logo: paint the logo row with the field around it.
key = np.asarray(em).astype(float)
patch = key[330:470, 600:1450]
above = key[300:330, 600:1450].mean(0)
below = key[470:500, 600:1450].mean(0)
t = np.linspace(0, 1, patch.shape[0])[:, None, None]
key[330:470, 600:1450] = above * (1 - t) + below * t
clean = Image.fromarray(key.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.4))
save(cover(clean, 1280, 800, fx=0.5), 'emerson/field.webp', q=70)
for i, n in enumerate(['04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14']):
    im = src(f'emerson/{n}.png').convert('RGB')
    desk = im.crop((0, 0, round(im.width * 0.636), im.height))
    save(fit_w(desk, 760), f'emerson/module-{i + 1:02d}.webp', q=70)

# ------------------------------------------------------------------ Cubby
cub = src('cubby/01.png').convert('RGB')
save(ink_alpha(cub, (2000, 1520, 3760, 2280), (248, 248, 255), ink=(51, 211, 111), width=600), 'cubby/wordmark.webp', q=88)

# ------------------------------------------------------------------ Puchicafe
gif = src('puchicafe/06.gif')
frames = [f.convert('RGB') for f in ImageSequence.Iterator(gif)]
roasts = ['light', 'medium', 'dark']
BAG = (241, 349, 658, 1282)
for name, fr in zip(roasts, frames):
    bag = fr.crop(BAG)
    mask = Image.new('L', bag.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, bag.width - 1, bag.height - 1), radius=14, fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(0.8))
    bag = bag.convert('RGBA')
    bag.putalpha(mask)
    save(fit_w(bag, 340), f'puchicafe/bag-{name}.webp', q=80)
    # Backdrop: the wall and floor colours of this photo, over a plaster
    # texture, so the bag can move across a clean set.
    a = np.asarray(fr).astype(float)
    wall_top = a[20:120, 20:200].reshape(-1, 3).mean(0)
    wall_low = a[1150:1230, 20:200].reshape(-1, 3).mean(0)
    floor = a[1320:1390, 20:200].reshape(-1, 3).mean(0)
    save(set_wall(wall_top, wall_low, floor), f'puchicafe/wall-{name}.webp', q=70)

# ------------------------------------------------------------------ Kale of the Wild
save(cover(src('kale-of-the-wild/05.png'), 1280, 800, fx=0.5, fy=0.5), 'kale/key.webp', q=72)
for name, n, fy in [('wasabi', '09', 0.5), ('lemon', '10', 0.5), ('mango', '11', 0.5)]:
    save(cover(src(f'kale-of-the-wild/{n}.png'), 1280, 800, fx=0.5, fy=fy, zoom=1.04), f'kale/{name}.webp', q=72)
leaves = src('kale-of-the-wild/04.png').convert('RGB')
S = leaves.width / 1000
boxes = {'kale': (450, 122, 616, 242), 'oak': (540, 248, 656, 452), 'herb': (400, 275, 482, 372),
         'romaine': (348, 392, 514, 482), 'oak-wide': (122, 84, 294, 234)}
for name, (x0, y0, x1, y1) in boxes.items():
    box = tuple(round(v * S) for v in (x0, y0, x1, y1))
    save(ink_alpha(leaves, box, (11, 63, 35), ink=(246, 238, 214), width=260), f'kale/leaf-{name}.webp', q=86)

# ------------------------------------------------------------------ LinkUp
lu = src('linkup/01.png').convert('RGB')
save(ink_alpha(lu, (2060, 780, 3630, 1200), (91, 79, 255), width=720), 'linkup/logo.webp', q=88)
save(cover(src('linkup/05.png'), 900, 900, fx=0.5, fy=0.5), 'linkup/phone.webp', q=74)

# ------------------------------------------------------------------ Radiant Valley
labels = {
    'cabernet': ('04', (227, 209, 170), (70, 84, 128), (213, 33, 72)),
    'chardonnay': ('05', (254, 209, 153), (166, 176, 36), (209, 104, 12)),
    'rose': ('06', (255, 227, 223), (239, 120, 150), (99, 201, 216)),
}
for name, (n, paper, ink_a, ink_b) in labels.items():
    im = np.asarray(src(f'radiant-valley/{n}.jpg').convert('RGB')).astype(float) + 1
    P = np.array(paper, float) + 1
    A = np.log(np.clip((np.array(ink_a) + 1) / P, 1e-3, 1))
    B = np.log(np.clip((np.array(ink_b) + 1) / P, 1e-3, 1))
    Y = np.log(np.clip(im / P, 1e-3, 1.2)).reshape(-1, 3)
    M = np.stack([A, B], 1)  # 3 x 2
    coef, *_ = np.linalg.lstsq(M, Y.T, rcond=None)
    coef = np.clip(coef.T, 0, 1).reshape(im.shape[0], im.shape[1], 2)
    for k, (ink, key) in enumerate([(ink_a, 'line'), (ink_b, 'type')]):
        out = np.zeros(im.shape[:2] + (4,), np.uint8)
        out[..., :3] = ink
        alpha = coef[..., k]
        alpha = np.where(alpha < 0.08, 0, alpha)
        out[..., 3] = (alpha * 255).round()
        plate = Image.fromarray(out, 'RGBA').resize((420, round(420 * im.shape[0] / im.shape[1])), Image.LANCZOS)
        save(plate, f'radiant/{name}-{key}.webp', q=82)
for name, n, fx in [('cabernet', '07', 0.56), ('chardonnay', '10', 0.52), ('rose', '11', 0.52)]:
    save(cover(src(f'radiant-valley/{n}.jpg' if n in ('07', '11') else f'radiant-valley/{n}.png'), 760, 800, fx=fx, fy=0.5, zoom=1.0),
         f'radiant/bottle-{name}.webp', q=72)

# ------------------------------------------------------------------ Retro Audio Kit (preview only)
for name, fn, box in [('lunchbox', 'retro/lunchbox-shot.jpg', (168, 5, 1225, 860)),
                      ('giftbox', 'retro/box-shot.jpg', (272, 6, 1122, 856))]:
    im = src(fn).convert('RGB').crop(box)
    save(im, f'retro/{name}.webp', q=82, root=PREV)
