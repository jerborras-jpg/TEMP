#!/usr/bin/env python3
"""Assemble « Fabrice — Le commercial augmenté » en UN SEUL fichier HTML : python3 fabrice-augmente/tools/build.py
Réutilise la base, les sprites (planche de Fabrice), la police et l'audio de FABRICE, LA VENTE."""
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHARED = os.path.join(os.path.dirname(ROOT), 'fabrice-la-vente', 'src')
FILES = [os.path.join(SHARED, f) for f in ['00_base.js', '10_sprites.js', '20_audio.js']] + [os.path.join(ROOT, 'src', 'game.js')]
shell = open(os.path.join(ROOT, 'src', 'shell.html'), encoding='utf-8').read()
version = open(os.path.join(ROOT, 'VERSION'), encoding='utf-8').read().strip()
js = '\n'.join('/* ===== %s ===== */\n' % os.path.basename(p) + open(p, encoding='utf-8').read() for p in FILES)
js = js.replace('__GAME_VERSION__', version)
assert '</script' not in js.lower()
out = shell.replace('/*__GAME_JS__*/', js)
open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(out)
print('OK : index.html — version %s, %d Ko' % (version, len(out.encode('utf-8')) // 1024))
