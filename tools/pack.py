"""Assemble a single portable HTML with assets directly embedded."""
from pathlib import Path
import base64,json,re
root=Path(__file__).resolve().parent.parent
game=root
out=root/'dist'
out.mkdir(exist_ok=True)
html=(game/'index.html').read_text(encoding='utf-8')
media={}
for f in sorted(f for name in ('art','music','sfx') for f in (game/name).iterdir()):
    if f.suffix in ('.png','.wav','.mp3'):
        mime={'.png':'image/png','.wav':'audio/wav','.mp3':'audio/mpeg'}[f.suffix]
        media[f.relative_to(game).as_posix()]='data:'+mime+';base64,'+base64.b64encode(f.read_bytes()).decode()
def script(m):
    src=(game/m[1]).read_text(encoding='utf-8')
    src=src.replace("p.src='art/sky'+i+'.png'","p.src=pack['art/sky'+i+'.png']")
    src=src.replace("new Audio('music/'+a+'.mp3')","new Audio(pack['music/'+a+'.mp3'])")
    src=src.replace("new Audio('sfx/'+k+'.wav')","new Audio(pack['sfx/'+k+'.wav'])")
    return '<script>\n'+src+'\n</script>'
html=re.sub(r'<script src="([^"]+)"></script>',script,html)
html=html.replace('<body>', '<body><script>const pack='+json.dumps(media,separators=(',',':'))+';</script>')
portable=out/'逃逸速度.html'
portable.write_text(html,encoding='utf-8')
print(len(media),portable,portable.stat().st_size)
