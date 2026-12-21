"""Jämför befintliga gatubilder. Se BILDBYTEN.md för urval och tolkning."""
import json
import math
import re
import sys
from collections import defaultdict
from pathlib import Path

import numpy as np
from PIL import Image


def routes(nodes):
    streets = defaultdict(list)
    for start, node in nodes.items():
        if not re.fullmatch(r'v\d+_\d+', start):
            continue
        for edge in node['exits']:
            end = edge['to']
            if end not in nodes or not re.fullmatch(r'v\d+_\d+', end):
                continue
            if edge.get('rel', 'ahead') != 'ahead' or edge.get('turn') or edge.get('paths'):
                continue
            dest = nodes[end]
            a, b = node['cam'], dest['cam']
            distance = math.hypot(a['x'] - b['x'], a['z'] - b['z'])
            angle = abs((a['yaw'] - b['yaw'] + 180) % 360 - 180)
            if dest['title'] != node['title'] or angle > 12 or distance < 5:
                continue
            bearing = math.degrees(math.atan2(b['x'] - a['x'], a['z'] - b['z']))
            if abs((bearing + a['yaw'] + 180) % 360 - 180) > 27:
                continue
            streets[node['title']].append((round(distance, 1), start, end))

    for title, edges in sorted(streets.items(), key=lambda item: -len(item[1]))[:20]:
        for distance, start, end in sorted(edges, reverse=True)[:3]:
            yield title, distance, start, end

    for start, end in [('v22_87', 'v87_200'), ('v87_200', 'v200_201'),
                       ('v22_25', 'v25_24'), ('v64_155', 'v155_156'), ('v142_276', 'v276_277')]:
        a, b = nodes[start]['cam'], nodes[end]['cam']
        distance = math.hypot(a['x'] - b['x'], a['z'] - b['z'])
        yield nodes[start]['title'], round(distance, 1), start, end


def sample(node):
    path = Path(f'img/inner/{node}_m.jpg')
    if not path.exists() and len(sys.argv) > 1:
        path = Path(sys.argv[1]) / (node + '.jpg')
    if not path.exists():
        return None
    with Image.open(path) as img:
        return np.asarray(img.convert('L').resize((160, 90)), dtype=float)


def measure(a, b):
    # Jämför samma centrala region efter en liten rörelse framåt.
    y, x = np.mgrid[20:66, 20:140]
    guide = b[y, x]
    best = math.inf
    for zoom in [1.06, 1.14, 1.22]:
        yy = np.rint(49 + (y - 49) / zoom).astype(int)
        xx = np.rint(80 + (x - 80) / zoom).astype(int)
        for dy in range(-3, 4):
            for dx in range(-6, 7):
                diff = a[yy + dy, xx + dx] - guide
                error = np.abs(diff - max(-10, min(10, diff.mean()))).mean()
                best = min(best, error)
    return round(best, 2), round(abs(a.mean() - b.mean()), 1)


if __name__ == '__main__':
    nodes = json.loads(Path('world-inner.json').read_text(encoding='utf-8'))['nodes']
    scores = []
    for title, distance, start, end in dict.fromkeys(routes(nodes)):
        first, last = sample(start), sample(end)
        if first is None or last is None:
            continue
        error, light = measure(first, last)
        scores.append((error, light, title, distance, start, end))
    print('Antal par', len(scores))
    for error, light, title, distance, start, end in sorted(scores, reverse=True):
        print(f'{title} | {start} → {end} | {distance} | {error} | {light}')
