"""Build the portable HTML, static ZIP and an allowlisted auto-update source ZIP."""
from base64 import b64encode
import hashlib
import re
import zipfile
from pages import ROOT,ASSET,SCRIPT,DATA,read_file,sources,bundle

# Keep local caches, credentials, generated files and unrelated sources out of delivery.
SOURCE_FILES=(
    '.github/workflows/daily.yml','.gitignore','README.md',
    'tools/build.py','tools/catalog.py','tools/daily.py','tools/discovery_art.py',
    'tools/evidence.py','tools/landscape.py','tools/manifests.py','tools/pages.py',
    'tools/rank.cjs','tools/snapshots.py','tools/search_index.py',
    'tests/analysis.test.cjs','tests/course.py','tests/daily_test.py','tests/daily_ui.py','tests/discovery.py',
    'tests/editions.test.cjs','tests/live.py','tests/offline.py','tests/preview.py','tests/ui.py',
)


def portable(files):
    def embed(text):
        def to_data(match):
            name=match[0]
            mime='image/svg+xml' if name.endswith('.svg') else 'image/png'
            return 'data:'+mime+';base64,'+b64encode(files[name]).decode('ascii')
        return re.sub(ASSET,to_data,text)
    def digest(content):
        return "'sha256-"+b64encode(hashlib.sha256(content.encode()).digest()).decode('ascii')+"'"

    page=files['index.html'].decode()
    styles=embed(files['style.css'].decode())
    scripts='\n'.join(files[name].decode() if name in DATA else embed(files[name].decode())
                      for name in re.findall(SCRIPT,page))
    scripts=re.sub(r'</script',r'<\\/script',scripts,flags=re.I)
    page=embed(re.sub(SCRIPT+r'\s*','',page))
    page=page.replace('<link rel="stylesheet" href="style.css">','<style>'+styles+'</style>')
    page=page.replace("style-src 'self'",'style-src '+digest(styles)).replace("script-src 'self'",'script-src '+digest(scripts))
    return page.replace('</body>','<script>'+scripts+'</script>\n</body>')


def archive(name,files):
    with zipfile.ZipFile(ROOT/name,'w',compression=zipfile.ZIP_DEFLATED) as z:
        for key,raw in sorted(files.items()):
            z.writestr(key,raw)


if __name__=='__main__':
    site=sources()
    public=bundle(site,require_today=False)
    source={name:read_file(ROOT/name) for name in SOURCE_FILES}
    source.update({'site/'+name:raw for name,raw in site.items()})
    (ROOT/'GitGuide.html').write_text(portable(site),encoding='utf-8')
    archive('GitGuide-site.zip',public)
    archive('GitGuide-auto.zip',source)
    print('Generated GitGuide.html, GitGuide-site.zip and GitGuide-auto.zip')
