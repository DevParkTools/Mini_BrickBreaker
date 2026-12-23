import base64, glob, io, json, os, re, sys
from PIL import Image

src = sys.argv[1] if len(sys.argv) > 1 else '/tmp/art'
art = {}
for f in sorted(glob.glob(os.path.join(src, '*.png'))):
    im = Image.open(f).convert('RGBA')
    buf = io.BytesIO()
    im.save(buf, 'WEBP', quality=90, method=6)
    art[os.path.basename(f)[:-4]] = base64.b64encode(buf.getvalue()).decode()

path = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'index.html')
html = open(path, encoding='utf-8').read()
line = '  const ART = ' + json.dumps(art, separators=(',', ':')) + ';'
html, n = re.subn(r'(?m)^  const ART = .*;$', lambda m: line, html)
assert n == 1
open(path, 'w', encoding='utf-8').write(html)
print(len(art), len(line) // 1024, 'KB')
