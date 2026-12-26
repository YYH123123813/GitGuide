"""Refresh public, read-only examples used when someone explores the home page."""
import datetime, json, pathlib, subprocess, concurrent.futures as futures, sys, urllib.parse

repos = {
    'vuejs/core': ['packages/vue', 'packages/reactivity', 'packages/runtime-core'],
    'vercel/next.js': ['packages/next', 'examples/hello-world', 'examples/hello-world/pages/index.tsx'],
    'langgenius/dify': ['web/package.json', 'api/pyproject.toml', 'docker/docker-compose.yaml', 'docker/.env.example'],
    'facebook/react': ['packages/react', 'packages/react-dom', 'packages/react-reconciler'],
    'vitejs/vite': ['packages/vite', 'packages/create-vite', 'playground'],
    'fastapi/fastapi': ['fastapi/applications.py', 'fastapi/routing.py', 'docs_src/first_steps/tutorial001.py'],
}
def fetch(url, optional=False):
    p = subprocess.run(['curl', '-fsSL', '--max-time', '24', '--retry','3','--retry-all-errors','--retry-delay','1','--connect-timeout','8',url],capture_output=True)
    if p.returncode and optional: print('Unavailable',url,p.stderr.decode()[-110:],flush=True)
    if p.returncode and not optional:
        raise RuntimeError((url,p.stderr.decode()[:240]))
    return p.stdout.decode('utf-8', 'replace')
def sample(item):
    name, extra = item
    root = 'https://api.github.com/repos/' + name
    meta = json.loads(fetch(root))
    branch = meta['default_branch']
    tree = json.loads(fetch(root + '/git/trees/' + urllib.parse.quote(branch, safe='')))
    files = [t['path'] + ('/' if t['type']=='tree' else '') for t in tree['tree']]
    lang = fetch(root + '/languages', True)
    sizes = json.loads(lang) if lang else {}
    evidence = {}
    base = 'https://raw.githubusercontent.com/' + name + '/' + urllib.parse.quote(branch) + '/'
    for path in [f for f in files if f in ['package.json','pyproject.toml']] + extra:
        if '.' in path.rsplit('/',1)[-1]:
            data = fetch(base+path,True)
            if not data: continue
            if path.endswith('package.json'):
                pkg = json.loads(data)
                evidence[path] = json.dumps({k: pkg[k] for k in ('name','private','packageManager','engines','version','dependencies','devDependencies','scripts','workspaces') if k in pkg},ensure_ascii=False)
            elif path.endswith('.toml'):
                evidence[path] = data[:2500]
        if path not in files: files.append(path)
    print(name, meta['stargazers_count'], branch, list(evidence.keys()),files[-7:],flush=True)
    return dict(repo=meta['full_name'], description=meta['description'], branch=branch, primary=meta['language'], languages=sizes, stars=meta['stargazers_count'], license=(meta['license'] or {}).get('spdx_id'), updated=meta['pushed_at'], topics=meta['topics'], files=list(dict.fromkeys(files)), docs=evidence, sample=datetime.date.today().isoformat())
if __name__ == '__main__':
    cache = pathlib.Path(__file__).resolve().parent / '.cache'
    cache.mkdir(exist_ok=True)
    def cached(item):
        path = cache/(item[0].replace('/', '-')+'.json')
        if path.exists() and '--refresh' not in sys.argv: return json.loads(path.read_text())
        data = sample(item)
        path.write_text(json.dumps(data,ensure_ascii=False))
        return data
    with futures.ThreadPoolExecutor(max_workers=3) as pool:
        snapshots = list(pool.map(cached,repos.items()))
    for record in snapshots:
        record.pop('commit',None)
        for path,content in record['docs'].items():
            if path.endswith('package.json'):
                pkg=json.loads(content)
                for k in ('dependencies','devDependencies'):
                    if k in pkg:pkg[k]=dict.fromkeys(pkg[k],True)
                pkg.pop('scripts',None)
                record['docs'][path]=json.dumps(pkg,separators=(',',':'))
            if path.endswith('.toml'):
                record['docs'][path]='\n'.join(line for line in content.splitlines() if not line.strip().startswith('#') and '@' not in line)
    (pathlib.Path(__file__).resolve().parent.parent / 'site/js/snapshots.js').write_text('window.samples = ' + json.dumps(snapshots,ensure_ascii=False,indent=1)+';\n')
