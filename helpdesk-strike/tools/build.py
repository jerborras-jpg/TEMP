#!/usr/bin/env python3
"""Assemble le jeu en UN SEUL fichier HTML.

  python3 tools/build.py                       -> index.html (tous les niveaux de src/levels)
  python3 tools/build.py --only 1,5 --out x.html  -> seulement les niveaux dont le nom de fichier commence par 01, 05

Chaque fichier de niveau est enveloppé dans sa propre balise <script> et sa propre IIFE,
donc une erreur dans un niveau n'empêche pas les autres de se charger.
"""
import argparse, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser()
ap.add_argument('--only', default='')
ap.add_argument('--out', default=os.path.join(ROOT, 'index.html'))
a = ap.parse_args()

engine = open(os.path.join(ROOT, 'src', 'engine.html'), encoding='utf-8').read()
ldir = os.path.join(ROOT, 'src', 'levels')
files = sorted(f for f in os.listdir(ldir) if re.match(r'^\d\d-.*\.js$', f))
if a.only:
    keep = {int(x) for x in a.only.split(',') if x.strip()}
    files = [f for f in files if int(f[:2]) in keep]
parts = []
for f in files:
    code = open(os.path.join(ldir, f), encoding='utf-8').read()
    if '</script' in code.lower():
        sys.exit(f'{f} contient "</script" : interdit dans un fichier inline')
    parts.append(f'<script>/* ---- {f} ---- */\n(() => {{\n\'use strict\';\n{code}\n}})();\n</script>')
# version (VERSION file) + build date (Paris time), shown on the home screen
import datetime
try:
    from zoneinfo import ZoneInfo
    now = datetime.datetime.now(ZoneInfo('Europe/Paris'))
except Exception:
    now = datetime.datetime.now()
version = open(os.path.join(ROOT, 'VERSION'), encoding='utf-8').read().strip()
engine = engine.replace('__GAME_VERSION__', version).replace('__GAME_BUILD__', now.strftime('%d/%m/%Y'))
# team photos for the intro (src/faces/<id>.jpg, square crops; drawn clipped in a circle)
import base64, json
fdir = os.path.join(ROOT, 'src', 'faces')
faces = {}
if os.path.isdir(fdir):
    for f in sorted(os.listdir(fdir)):
        if f.endswith('.jpg'):
            faces[f[:-4]] = 'data:image/jpeg;base64,' + base64.b64encode(open(os.path.join(fdir, f), 'rb').read()).decode()
engine = engine.replace('__INTRO_FACES__', json.dumps(faces))
out = engine.replace('<!--LEVELS-->', '\n'.join(parts))
os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
open(a.out, 'w', encoding='utf-8').write(out)
print(f'OK : {a.out} — version {version} du {now:%d/%m/%Y} ({len(files)} niveau(x) : {", ".join(files)})')
