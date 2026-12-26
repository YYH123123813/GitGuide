"""Extract a small set of manifest facts for static GitGuide reports."""
import json
import re

def extract(path,text):
    # Retain dependency names and supporting markers, not implementation files.
    if path.endswith('package.json'):
        pkg=json.loads(text)
        fields={k:pkg[k] for k in ['name','private','workspaces','main','engines','packageManager','types','bin','exports'] if k in pkg}
        for k in ('workspaces','bin','exports','types','main'):
            if k in fields:fields[k]=bool(fields[k])
        for k in ('dependencies','devDependencies','peerDependencies'):
            if k in pkg:fields[k]=dict.fromkeys(pkg[k],True)
        fields['scripts']={k:'declared' for k,v in pkg.get('scripts',{}).items()
                           if k in ('start','dev','serve','build','preview') and isinstance(v,str) and v.strip()}
        return json.dumps(fields,separators=(',',':'))
    if path.endswith('pubspec.yaml'):
        return '\n'.join(l for l in text.splitlines() if re.match(r'^\s*(flutter:|sdk: *flutter)',l))
    if path.endswith(('requirements.txt','pyproject.toml')):
        return '\n'.join(l for l in text.splitlines() if re.search(r'^\[project\]|^\[build-system\]|requires-python|\b(fastapi|django|flask|torch|tensorflow|streamlit|gradio|pandas|numpy|langchain|psycopg|redis)\b',l,re.I) and len(l)<140)
    if path.endswith(('build.gradle','build.gradle.kts')):
        return 'org.springframework.boot' if re.search(r'spring-boot|org\.springframework\.boot',text) else ''
    return ''

def normalize_report(report):
    """Also apply today's manifest allowlist to reused trees and older editions."""
    docs={p:extract(p,v) if p.endswith('package.json') else v for p,v in report['docs'].items()}
    return dict(report,docs=docs)

extra={
    'localsend/localsend':['app/pubspec.yaml'],
    'AppFlowy-IO/AppFlowy':['frontend/appflowy_flutter/pubspec.yaml','frontend/rust-lib/Cargo.toml'],
    'immich-app/immich':['web/package.json','server/package.json','mobile/pubspec.yaml'],
    'Stirling-Tools/Stirling-PDF':['frontend/package.json'],
    'penpot/penpot':['frontend/package.json'],
    'open-webui/open-webui':['backend/requirements.txt'],
}
