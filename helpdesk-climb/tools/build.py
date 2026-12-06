#!/usr/bin/env python3
"""Assemble HELPDESK TOWER en UN SEUL fichier HTML : python3 helpdesk-climb/tools/build.py
Intègre les photos de l'équipe (../helpdesk-strike/src/faces/*.jpg), la version (VERSION) et la date."""
import base64, datetime, json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(ROOT, 'src', 'game.html'), encoding='utf-8').read()
try:
    from zoneinfo import ZoneInfo
    now = datetime.datetime.now(ZoneInfo('Europe/Paris'))
except Exception:
    now = datetime.datetime.now()
version = open(os.path.join(ROOT, 'VERSION'), encoding='utf-8').read().strip()
fdir = os.path.join(ROOT, '..', 'helpdesk-strike', 'src', 'faces')
faces = {f[:-4]: 'data:image/jpeg;base64,' + base64.b64encode(open(os.path.join(fdir, f), 'rb').read()).decode()
         for f in sorted(os.listdir(fdir)) if f.endswith('.jpg')}
out = src.replace('__GAME_VERSION__', version).replace('__GAME_BUILD__', now.strftime('%d/%m/%Y')).replace('__FACES__', json.dumps(faces))
open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(out)
print(f'OK : index.html — version {version} du {now:%d/%m/%Y} ({len(faces)} photos)')
