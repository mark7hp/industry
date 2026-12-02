from pathlib import Path
import shutil, struct, zlib, json

root = Path(__file__).resolve().parent
web = root / "Web"
web.mkdir(exist_ok=True)
for name in ("index.html", "deepseek-api.js"):
    shutil.copyfile(root.parent / name, web / name)

# Create a simple blue-and-white app icon using only the Python standard library.
icon = root / "Assets.xcassets" / "AppIcon.appiconset"
icon.mkdir(parents=True, exist_ok=True)
(icon.parent / "Contents.json").write_text(json.dumps({"info": {"author": "xcode", "version": 1}}))
(icon / "Contents.json").write_text(json.dumps({"images": [{"filename": "AppIcon.png", "idiom": "universal", "platform": "ios", "size": "1024x1024"}], "info": {"author": "xcode", "version": 1}}))
def chunk(tag, data):
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xffffffff)
blue = bytes((37, 99, 235))
white = bytes((255, 255, 255))
rows = []
for y in range(1024):
    row = bytearray(b"\x00")
    for x in range(1024):
        cross = (445 <= x < 579 and 240 <= y < 784) or (240 <= x < 784 and 445 <= y < 579)
        row.extend(white if cross else blue)
    rows.append(row)
(icon / "AppIcon.png").write_bytes(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">2I5B", 1024, 1024, 8, 2, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(b"".join(rows), 9)) + chunk(b"IEND", b""))
