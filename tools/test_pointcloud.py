"""Check assets/portrait-cloud.bin: run from the repo root with  python3 tools/test_pointcloud.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_pointcloud import decode

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
raw = open(os.path.join(ROOT, 'assets', 'portrait-cloud.bin'), 'rb').read()
pts = decode(raw)
assert len(raw) % 4 == 0, 'not whole points'
assert 2400 <= len(pts) <= 3200, f'{len(pts)} points, expected about 2,700'
assert len(raw) <= 14 * 1024, f'{len(raw)} bytes, keep it under 14 KB'
assert all(-1 <= x <= 1 and -1 <= y <= 1 and 0 <= z <= 1 and 0 <= l <= 1 for x, y, z, l in pts)
head = [z for x, y, z, l in pts if abs(x) < 0.2 and -0.5 < y < -0.1]   # face area
body = [z for x, y, z, l in pts if y > 0.6]                              # chest
assert head and body, 'face or chest missing'
assert max(head) - max(body) < 0.4, 'face juts out too far'
print('ok', len(pts), 'points,', len(raw), 'bytes')
