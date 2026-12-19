"""Build the portable offline edition from local sources."""
from pathlib import Path
from base64 import b64encode
import json
root=Path(__file__).parent
def read(name):return (root/name).read_text()
files={p.relative_to(root).as_posix():'data:image/'+p.suffix[1:]+';base64,'+b64encode(p.read_bytes()).decode() for p in (root/'assets').glob('*/*') if p.suffix in ('.png','.webp','.jpeg') and p.name not in {'channel.jpeg','chimney.png','decorations.png','christmas-tree.png'}}
js=read('js/main.js').replace("import tasks from './tasks.js'",read('js/tasks.js').replace('export default','const tasks=')+';\nconst files='+json.dumps(files)+';\ntasks.forEach(q=>q.image=files[q.image])').replace("a.src='assets/'+path","a.src=files['assets/'+path]").replace('src="assets/sprites/star.png"',"""src="'+files["assets/sprites/star.png"]+'" """)
html=read('index.html').replace('<link rel=stylesheet href=styles.css?v=tablet5>','<style>'+read('styles.css')+'</style>').replace(' src=js/main.js?v=tablet5>', '>'+js)
(root/'Santa.html').write_text(html)
