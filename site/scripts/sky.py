# Ordered-dither (Bayer 8x8) cloud sky, 3 colours, native low-res; scaled up with image-rendering: pixelated.
import numpy as np, sys
from PIL import Image
# usage: python3 sky.py out.png [hero|strip|night|phone]. The site draws every preset at 4x, so pixels match across pages:
# the wide presets are 420 px (1680 css px), phone is 240 px (960 css px) for one-column skies.
preset = sys.argv[2] if len(sys.argv) > 2 else 'hero'
W, H = {'hero': (420, 250), 'strip': (420, 90), 'night': (420, 380), 'phone': (240, 360)}[preset]
rng = np.random.default_rng(7)

def value_noise(w, h, cells):
    g = rng.random((cells + 2, int(cells * h / w) + 3))
    xs = np.linspace(0, cells, w, endpoint=False); ys = np.linspace(0, cells * h / w, h, endpoint=False)
    xi, yi = xs.astype(int), ys.astype(int); xf, yf = xs - xi, ys - yi
    sx, sy = xf * xf * (3 - 2 * xf), yf * yf * (3 - 2 * yf)
    a = g[np.ix_(xi, yi)]; b = g[np.ix_(xi + 1, yi)]; c = g[np.ix_(xi, yi + 1)]; d = g[np.ix_(xi + 1, yi + 1)]
    top = a + (b - a) * sx[:, None]; bot = c + (d - c) * sx[:, None]
    return (top + (bot - top) * sy[None, :]).T  # (h, w)

def fbm(octaves, base):
    out, amp, tot = np.zeros((H, W)), 1.0, 0.0
    for o in range(octaves):
        out += amp * value_noise(W, H, base * 2 ** o); tot += amp; amp *= 0.55
    return out / tot

y, x = np.mgrid[0:H, 0:W] / np.array([H, W])[:, None, None]
def blob(cx, cy, rx, ry): return np.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2))
# Cumulus mass rising behind the product window (centre right), puffs low left and far right; top left kept clear for the headline.
BLOBS = {
    'hero': [(1.05, 0.60, 0.72, 0.30, 0.42), (0.75, 0.12, 1.02, 0.20, 0.22), (0.6, 0.97, 0.95, 0.12, 0.25), (-0.5, 0.15, 0.2, 0.4, 0.35)],
    # inner-page header: clouds hug the bottom right, upper left stays clear for the title
    'strip': [(1.0, 0.80, 1.15, 0.22, 0.55), (0.7, 0.99, 0.75, 0.08, 0.45), (0.55, 0.52, 1.25, 0.12, 0.35), (-0.6, 0.2, 0.3, 0.45, 0.6)],
    # closing band, top-anchored: clear sky at the top, dim clouds from about a fifth down, so a crop of any height (473-1516 css px) ends on clouds
    'night': [(0.55, 0.15, 0.30, 0.30, 0.10), (0.6, 0.80, 0.22, 0.30, 0.09), (0.7, 0.45, 0.55, 0.45, 0.12), (0.85, 0.20, 0.85, 0.40, 0.18), (0.9, 0.85, 0.90, 0.40, 0.20), (-0.9, 0.5, -0.02, 2.0, 0.09)],
    # one-column hero, bottom-anchored: a cloud bank in the bottom 30% only, behind the flat window; the text sits on the clear 70% above
    'phone': [(1.25, 0.5, 1.0, 1.4, 0.2), (0.45, 0.25, 0.86, 0.22, 0.07), (0.4, 0.78, 0.88, 0.2, 0.07), (-0.8, 0.5, 0.1, 1.2, 0.4)],
}[preset]
bias = sum(k * blob(cx, cy, rx, ry) for k, cx, cy, rx, ry in BLOBS)
n = fbm(6, 6)
n2 = fbm(5, 14)
raw = bias + (n - 0.5) * 1.7 + (n2 - 0.5) * 0.35
density = np.clip((raw - 0.42) / 0.2, 0, 1)  # soft edge band where the dither shows
# volume: lobes darken toward their undersides and in the noise valleys
shadow = np.clip(0.55 - (raw - 0.6) * 0.9 + (0.5 - n2) * 0.9 + (y - 0.6) * 0.35, 0, 1) * 0.55

bayer = np.array([[0,32,8,40,2,34,10,42],[48,16,56,24,50,18,58,26],[12,44,4,36,14,46,6,38],[60,28,52,20,62,30,54,22],
                  [3,35,11,43,1,33,9,41],[51,19,59,27,49,17,57,25],[15,47,7,39,13,45,5,37],[63,31,55,23,61,29,53,21]]) / 64 + 1 / 128
t = np.tile(bayer, (H // 8 + 1, W // 8 + 1))[:H, :W]
sky_dark, sky_light, cream, shade = {
    # Sky Light #547a94 holds 4.5:1 with white on its own (was #6087a1, 3.8:1), so white text passes on every pixel.
    'hero': [(73, 112, 140), (84, 122, 148), (236, 228, 208), (190, 192, 186)],
    'strip': [(73, 112, 140), (84, 122, 148), (236, 228, 208), (190, 192, 186)],
    'phone': [(73, 112, 140), (84, 122, 148), (236, 228, 208), (190, 192, 186)],
    'night': [(27, 40, 56), (34, 50, 72), (51, 70, 92), (43, 60, 80)],
}[preset]
sky_mix = 0.15 + 0.55 * y + 0.25 * (n - 0.5)       # sky lightens toward the horizon, mottled
img = np.zeros((H, W, 3), np.uint8)
img[:] = sky_dark
img[sky_mix > t] = sky_light
cloud = density > t
if preset == 'strip':  # no stray speck in the upper band, where titles and leads sit; the bank starts at y >= 0.44
    cloud &= y >= 0.4
if preset == 'phone':  # 108 rows (432 css px) at most: at 960px wide the note ends 492px above the sky's bottom edge
    cloud &= y >= 0.7
img[cloud] = cream
img[cloud & (shadow > np.roll(t, 3, 1))] = shade  # dithered shading inside the cloud
if preset == 'night':  # cream stars only in rows 0-13 (the top 56 css px, inside the band's top padding), so none crosses text; thinning downward
    stars = (rng.random((H, W)) < 0.022 * (1 - y * H / 14)) & ~cloud
    img[stars] = (236, 228, 208)
Image.fromarray(img).save(sys.argv[1], optimize=True)
