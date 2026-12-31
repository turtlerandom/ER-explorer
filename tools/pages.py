"""Build the private, local source viewer from the three supplied papers."""
from pathlib import Path
import json
import pypdfium2 as pdf

app = Path(__file__).resolve().parents[1]
output = app / 'local-pages'
output.mkdir(exist_ok=True)
manifest = {}
for code, name, first, last in [('R','Roche',1525,1529), ('S','Sheath',2235,2243), ('L','Lacerda',279,287)]:
    path = app.parent / (name+'.pdf')
    if not path.is_file():
        print('Missing', path)
        continue
    with pdf.PdfDocument(path) as doc:
        for page in range(first, last+1):
            source = doc[page-first]
            try:
                image = source.render(scale=2.7, rotation=90 if page==283 else 0).to_pil()
                key = f'{code}-{page}'
                image.convert('RGB').save(output/(key+'.jpg'), quality=90, optimize=True)
                manifest[key] = page-first+1
            finally:
                source.close()
(output/'manifest.json').write_text(json.dumps(manifest, indent=2), encoding='utf-8')
print(len(manifest), 'private page previews')
