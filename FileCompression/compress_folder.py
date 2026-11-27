"""Compress a JavaScript file using theencoder."""

from pathlib import Path

from thedecoder import decode
from theencoder import encode

FILE = Path("/home/cade/Programmer-2026/ThanksgivingRain/rain.js")
TEXT = FILE.read_bytes().decode("utf-8")
PACKED = encode(TEXT)

print(FILE.name, len(TEXT), "->", len(PACKED))
print("Round trip OK:", decode(PACKED) == TEXT)
