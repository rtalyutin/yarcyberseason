"""Refresh public WOFF2 first-use subsets. Original font files remain available.

One-time tool, independent of npm builds. Reproduced with CPython 3.13,
fontTools 4.57.0 and Brotli 1.1.0. See the licenses beside the original fonts.
"""
from hashlib import sha256
from pathlib import Path
import json
import subprocess
import sys

from fontTools.ttLib import TTFont

base = Path(__file__).resolve().parents[1] / 'public' / 'assets' / 'fonts'
ranges = 'U+0000-00FF,U+016B,U+0300-036F,U+0400-045F,U+0490-0491,U+2000-206F,U+20AC,U+20BD,U+2116,U+2122,U+2190-2199,U+21B5,U+2212,U+221E,U+2248,U+2260,U+2264-2265,U+25A0,U+25CF,U+2605-2606,U+2713-2717,U+2726,U+FEFF,U+FFFD'
files = {}
folder = base / 'text'
folder.mkdir(exist_ok=True)
for path in sorted(base.glob('*.woff2')):
    target = folder / path.name
    subprocess.run([
        sys.executable, '-m', 'fontTools.subset', path, '--flavor=woff2',
        '--unicodes=' + ranges, '--layout-features=*', '--no-recalc-timestamp',
        '--name-IDs=0,1,2,3,4,5,6,13,14,16,17', '--output-file=' + str(target)
    ], check=True)
    full, small = TTFont(path), TTFont(target)
    for cp, glyph in small.getBestCmap().items():
        previous = full.getBestCmap()[cp]
        assert small['hmtx'][glyph] == full['hmtx'][previous], (path.name, cp)
    def axes(font):
        return [(a.axisTag, a.minValue, a.maxValue) for a in font['fvar'].axes] if 'fvar' in font else []
    assert axes(full) == axes(small)
    assert all(ord(c) in small.getBestCmap() for c in 'ЯрКиберСезон YCS 0123456789 Ёё')
    files[path.name] = dict(source=sha256(path.read_bytes()).hexdigest(),
                            subset=sha256(target.read_bytes()).hexdigest(),
                            characters=len(small.getBestCmap()))
    print(path.name, path.stat().st_size, '->', target.stat().st_size)
Path(__file__).with_suffix('.json').write_text(json.dumps(dict(ranges=ranges, files=files), indent=2)+'\n')
