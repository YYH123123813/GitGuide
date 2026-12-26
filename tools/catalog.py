"""Refresh first-party GitHub metadata for the hand-curated discovery shelf."""
import threading, json, datetime, subprocess, pathlib, concurrent.futures, sys
root=pathlib.Path(__file__).resolve().parents[1]
repos="""localsend/localsend ollama/ollama Stirling-Tools/Stirling-PDF excalidraw/excalidraw
immich-app/immich louislam/uptime-kuma freeCodeCamp/freeCodeCamp godotengine/godot
openai/whisper microsoft/vscode laurent22/joplin obsproject/obs-studio
Comfy-Org/ComfyUI syncthing/syncthing penpot/penpot hoppscotch/hoppscotch
home-assistant/core krahets/hello-algo kovidgoyal/calibre jellyfin/jellyfin
KDE/kdenlive nocodb/nocodb jgraph/drawio open-webui/open-webui
KDE/krita ankitects/anki mermaid-js/mermaid n8n-io/n8n
microsoft/PowerToys zhayujie/ChatGPT-on-WeChat AppFlowy-IO/AppFlowy tldraw/tldraw""".split()
folder=root/'tools'/'.cache'/'catalog'
folder.mkdir(exist_ok=True,parents=True)
blocked=threading.Event()
def get(repo):
    path=folder/(repo.replace('/','_')+'.json')
    if path.exists() and '--refresh' not in sys.argv:return json.loads(path.read_text())
    if blocked.is_set():return None
    result=subprocess.run(['curl','-fsSL','--retry','1','--connect-timeout','6','--max-time','14','https://api.github.com/repos/'+repo],capture_output=True)
    if result.returncode:
        if b'403' in result.stderr or b'429' in result.stderr:blocked.set()
        print(repo,result.stderr.decode()[:75],flush=True)
        return None
    meta=json.loads(result.stdout)
    row={'repo':meta['full_name'],'stars':meta['stargazers_count'],'language':meta.get('language'),'updated':meta['pushed_at'][:10],'asof':datetime.date.today().isoformat(),'archived':meta['archived'],'desc':(meta.get('description') or '')[:300]}
    print(repo,row['repo'],row['stars'],row['archived'],row['desc'][:110],flush=True)
    path.write_text(json.dumps(row,ensure_ascii=False))
    return row
with concurrent.futures.ThreadPoolExecutor(2) as pool:
    data={k.lower():v for k,v in zip(repos,pool.map(get,repos)) if v}
dst=root/'site/js/catalog.js'
if dst.exists():
    old=json.loads(dst.read_text().removeprefix('window.projectMeta=').strip().rstrip(';'))
    data={**old,**data}
if data:dst.write_text('window.projectMeta='+json.dumps(data,ensure_ascii=False,indent=1)+';\n')
print('Fetched',len(data),'of',len(repos))
