# Dither for the green buttons: the sky's Bayer 8x8 at the sky's 4x, as alpha layers over the button's own green, so
# hover (a darker green) keeps the pattern. Light pixels only in rows 0-1 (above the text at every button height); dark
# pixels form a wavy bank that thickens downward and drifts sideways (CSS), like the sky. Dark pixels only raise the
# white text's contrast.
# usage: python3 button.py out.png   (32x16 px, drawn at 128x64 css px, repeat-x from the top)
import numpy as np, sys
from PIL import Image
B = np.array([[0,32,8,40,2,34,10,42],[48,16,56,24,50,18,58,26],[12,44,4,36,14,46,6,38],[60,28,52,20,62,30,54,22],
              [3,35,11,43,1,33,9,41],[51,19,59,27,49,17,57,25],[15,47,7,39,13,45,5,37],[63,31,55,23,61,29,53,21]]) / 64
y, x = np.mgrid[0:16, 0:32]; t = B[y % 8, x % 8]
wave = 2.5 * np.sin(2 * np.pi * x / 32)                      # the bank's top rises and falls by 2.5 rows across a tile
light = (y <= 1) & (t < np.where(y == 0, 0.5, 0.25))
dark = t < np.clip((y - 4 - wave) / 8, 0, 1) * 0.55
img = np.zeros((16, 32, 4), np.uint8)
img[light] = (255, 255, 255, 34); img[dark] = (0, 0, 0, 40)
Image.fromarray(img).save(sys.argv[1], optimize=True)
