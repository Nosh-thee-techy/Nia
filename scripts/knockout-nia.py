from PIL import Image
from pathlib import Path

src = Path(r"C:\Users\Administrator\nia\public\coach-nia")
for name in ["welcome", "listening", "thinking", "sideeye", "proud", "calm"]:
    im = Image.open(src / f"{name}.jpg").convert("RGBA")
    pixels = im.load()
    w, h = im.size
    samples = [
        pixels[2, 2],
        pixels[w - 3, 2],
        pixels[2, h - 3],
        pixels[w - 3, h - 3],
        pixels[w // 2, 4],
    ]
    br = sum(p[0] for p in samples) // len(samples)
    bg = sum(p[1] for p in samples) // len(samples)
    bb = sum(p[2] for p in samples) // len(samples)
    print(name, im.size, "bg", br, bg, bb)
    out = Image.new("RGBA", im.size)
    op = out.load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = pixels[x, y]
            dist = ((r - br) ** 2 + (g - bg) ** 2 + (b - bb) ** 2) ** 0.5
            if dist < 28:
                op[x, y] = (r, g, b, 0)
            elif dist < 48:
                alpha = int(255 * (dist - 28) / 20)
                op[x, y] = (r, g, b, alpha)
            else:
                op[x, y] = (r, g, b, 255)
    out.save(src / f"{name}.png", "PNG")
    out.save(src / f"{name}.webp", "WEBP", quality=90)
print("done")
