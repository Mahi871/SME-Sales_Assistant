"""Build a side-by-side (reference | local) image and a pixel-diff score.
Usage: python3 scripts/compare.py <reference.png> <local.png> <out.png>"""
import sys
from PIL import Image, ImageChops, ImageStat

ref, loc, out = sys.argv[1:4]
a = Image.open(ref).convert("RGB").resize((1600, 1100))
b = Image.open(loc).convert("RGB").resize((1600, 1100))
diff = ImageChops.difference(a, b).convert("L")
score = sum(ImageStat.Stat(diff).mean) / 255 * 100
canvas = Image.new("RGB", (3200, 1100), "white")
canvas.paste(a, (0, 0)); canvas.paste(b, (1600, 0))
canvas.resize((1600, 550)).save(out)
print(f"mean pixel difference: {score:.2f}%")
