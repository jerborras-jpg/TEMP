#!/usr/bin/env python3
"""Assemble FABRICE, LA VENTE en UN SEUL fichier HTML : python3 fabrice-la-vente/tools/build.py"""
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
ORDER = ['00_base.js', '10_sprites.js', '20_audio.js', '30_levels.js', '40_game.js', '50_ui.js', '90_main.js']
shell = open(os.path.join(SRC, 'shell.html'), encoding='utf-8').read()
version = open(os.path.join(ROOT, 'VERSION'), encoding='utf-8').read().strip()
parts = []
for f in ORDER:
    p = os.path.join(SRC, f)
    if not os.path.exists(p):
        print('ABSENT :', f); continue
    parts.append('/* ===== %s ===== */\n' % f + open(p, encoding='utf-8').read())
js = '\n'.join(parts).replace('__GAME_VERSION__', version)
assert '</script' not in js.lower(), 'balise </script> interdite dans le JS'
out = shell.replace('/*__GAME_JS__*/', js)
open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(out)
print('OK : index.html — version %s, %d Ko' % (version, len(out.encode('utf-8')) // 1024))
