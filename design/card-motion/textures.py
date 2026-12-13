"""Seamless texture tiles for the card motion studies (grey around 128, for overlay blending)."""
import sys
import numpy as np
from PIL import Image

OUT = sys.argv[1]
rng = np.random.default_rng(5)
N = 256


def blur(a, sigma):
    """Gaussian blur that wraps at the edges, so the tile repeats seamlessly."""
    f = np.fft.fftfreq(N)
    g = np.exp(-2 * (np.pi * sigma) ** 2 * (f[:, None] ** 2 + f[None, :] ** 2))
    return np.real(np.fft.ifft2(np.fft.fft2(a) * g))


def norm(a):
    a = a - a.mean()
    return a / (np.abs(a).max() + 1e-9)


def save(a, name, contrast):
    img = (128 + norm(a) * contrast).clip(0, 255).astype(np.uint8)
    Image.fromarray(img, 'L').save(f'{OUT}/{name}.webp', 'WEBP', quality=82, method=6)


# Plaster: soft mottling plus grit.
mott = blur(rng.normal(size=(N, N)), 18) * 1.0 + blur(rng.normal(size=(N, N)), 6) * 0.45
grit = blur(rng.normal(size=(N, N)), 0.7) * 0.5
save(norm(mott) + norm(grit) * 0.55, 'plaster', 70)

# Paper: fine tooth plus short fibres.
tooth = blur(rng.normal(size=(N, N)), 0.8)
fib = np.zeros((N, N))
for _ in range(900):
    x, y = rng.integers(0, N, 2)
    ang = rng.uniform(0, np.pi)
    ln = rng.integers(6, 22)
    for s in range(ln):
        fx = int(x + np.cos(ang) * s) % N
        fy = int(y + np.sin(ang) * s) % N
        fib[fy, fx] += rng.choice([-1, 1]) * 0.6
fib = blur(fib, 0.6)
save(norm(tooth) * 0.8 + norm(fib) * 0.7 + norm(blur(rng.normal(size=(N, N)), 10)) * 0.4, 'paper', 64)

# Card stock: printed tile surface, finer and flatter.
save(norm(blur(rng.normal(size=(N, N)), 0.9)) + norm(blur(rng.normal(size=(N, N)), 4)) * 0.5, 'stock', 48)
