"""Build a portable local copy of the game, without accounts or browser data."""
from pathlib import Path
from base64 import b64encode
import json
import re

root = Path(__file__).resolve().parents[1]
def uri(path, kind):
    return 'data:' + kind + ';base64,' + b64encode(path.read_bytes()).decode()

page = (root/'index.html').read_text()
page = re.sub(r'<link rel="preload" [^>]+>', '', page)
scripts = re.search(r'const classroomScripts=(\[.*?\]);', page)
inline = ''.join(f'<script src="{src}"></script>' for src in json.loads(scripts[1]))
page = page.replace(scripts[0], 'const classroomScripts=[];')
page = page.replace('<script src="game-account.js">', inline+'<script src="game-account.js">')
page = page.replace('HERO_FALLBACK="assets/kevin.png"', 'HERO_FALLBACK=null')
page = page.replace('<link rel="stylesheet" href="classroom.css">',
                    '<style>' + (root/'classroom.css').read_text() + '</style>')
page = re.sub(r'<script src="([^"]+)"></script>',
              lambda m: '<script>' + (root/m[1]).read_text() + '\n</script>', page)
oak = 'assets/polyhaven/oak_veneer_01.jpg'
page = page.replace(oak, uri(root/oak, 'image/jpeg'))
for name in ('kevin', 'mcflurry'):
    path = 'assets/' + name + '.webp'
    page = page.replace(path, uri(root/path, 'image/webp'))
for name in ('fries', 'burger', 'pie', 'nugget', 'cola'):
    path = 'assets/' + name + '.png'
    page = page.replace(path, uri(root/path, 'image/png'))
sounds = {p.stem:uri(p, 'audio/wav') for p in sorted((root/'assets').glob('*.wav'))}
assert len(sounds)==18
page = page.replace('var recordings = {};','var recordings = {}, sounds = '+json.dumps(sounds)+';')
page = page.replace('"assets/" + recordingNames[name] + "-" + index + ".wav"', 'sounds[recordingNames[name]+"-"+index]')
assert 'assets/' not in page
(root/'playtest.html').write_text(page)
