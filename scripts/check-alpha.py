from PIL import Image
from pathlib import Path

src = Path(r"C:\Users\Administrator\nia\public\coach-nia")
for name in ["welcome", "listening", "thinking", "sideeye", "proud", "calm"]:
    im = Image.open(src / f"{name}.png")
    extrema = im.getextrema()
    alpha = im.getchannel("A")
    zeros = sum(1 for v in alpha.getdata() if v == 0)
    print(name, im.mode, im.size, "alpha extrema", extrema[3], "transparent px", zeros)
