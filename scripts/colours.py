"""Measure how much of each artwork is close to each colour swatch on the site.

For every image in public/art (large versions), the middle 80% is used so the table or wall
around a photographed artwork counts less. Each pixel is converted to CIE Lab (how eyes judge
colour) and named by hue and lightness (red, brown, navy...), the way a person would describe it. The result, src/colours.json,
holds {image: {swatchHex: shareOfPixels}} and drives "search by colour".
Run: python3 scripts/colours.py   (needs Pillow and numpy)
"""
import json, os, re
import numpy as np
from PIL import Image

app = open('src/App.jsx').read()
sw = re.search(r"const SEARCH_SWATCHES = (\[.*?\]\])", app).group(1)
SW = [h for _, h in json.loads(sw.replace("'", '"'))]

def lab(rgb):
    c = rgb / 255.0
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    m = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = c @ m.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)

NAMES = ['White', 'Grey', 'Black', 'Brown', 'Yellow', 'Orange', 'Red', 'Pink', 'Purple', 'Navy', 'Blue', 'Teal', 'Green', 'Dark green']
BY = dict(zip([n for n, _ in json.loads(sw.replace("'", '"'))], SW))

def name(rgb, L):
    """Give each pixel the colour name a person would use: by hue, then light or dark."""
    r, g, b = rgb.T / 255.0
    mx, mn = np.max(rgb, 1) / 255.0, np.min(rgb, 1) / 255.0
    s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    d = np.maximum(mx - mn, 1e-6)
    h = np.where(mx == r, (g - b) / d % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    out = np.empty(len(L), object)
    neutral = (s < 0.16) | (mx < 0.13)
    out[neutral & (L > 80)] = 'White'
    out[neutral & (L < 22)] = 'Black'
    out[neutral & (L >= 22) & (L <= 80)] = 'Grey'
    c = ~neutral
    red = c & ((h >= 345) | (h < 15)); out[red] = np.where(L[red] > 62, 'Pink', 'Red')
    org = c & (h >= 15) & (h < 40); out[org] = np.where(L[org] < 45, 'Brown', 'Orange')
    yel = c & (h >= 40) & (h < 70); out[yel] = np.where(L[yel] < 45, 'Brown', 'Yellow')
    grn = c & (h >= 70) & (h < 160); out[grn] = np.where(L[grn] < 38, 'Dark green', 'Green')
    out[c & (h >= 160) & (h < 195)] = 'Teal'
    blu = c & (h >= 195) & (h < 250); out[blu] = np.where(L[blu] < 38, 'Navy', 'Blue')
    out[c & (h >= 250) & (h < 290)] = 'Purple'
    pin = c & (h >= 290) & (h < 345); out[pin] = np.where(L[pin] > 50, 'Pink', 'Purple')
    return out

out = {}
for f in sorted(os.listdir('public/art')):
    if not f.endswith('.webp') or f.endswith('-s.webp'):
        continue
    im = Image.open('public/art/' + f).convert('RGB')
    w, h = im.size
    im = im.crop((int(w * .1), int(h * .1), int(w * .9), int(h * .9))).resize((96, 96))
    rgb = np.asarray(im, float).reshape(-1, 3)
    n = name(rgb, lab(rgb)[:, 0])
    out[f[:-5]] = {BY[k]: round(float((n == k).mean()), 3) for k in NAMES if (n == k).mean() >= 0.01}
json.dump(out, open('src/colours.json', 'w'), indent=1)
print(len(out), 'images;', 'wolf:', out['wolf'])
