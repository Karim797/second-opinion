"""Copy only public files into deploy/public. Then: cd deploy && npx wrangler deploy"""
import shutil
from pathlib import Path
root=Path(__file__).resolve().parent.parent;out=root/'deploy/public';shutil.rmtree(out,ignore_errors=True);out.mkdir()
for f in root.iterdir():
    if f.is_file() and (f.suffix in('.html','.css','.js','.json') or f.name in('sample.csv','LICENSE','LICENSE-Cognizant')):shutil.copy(f,out/f.name)
for d in('runtime','bridge','.well-known'):shutil.copytree(root/d,out/d)
(out/'_headers').write_text(''.join(f'/{n}\n  Access-Control-Allow-Origin: *\n' for n in('agent-manifest.json','dispatch.network.json','links.json'))+'/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n')
(out/'.nojekyll').write_text('')
print(sum(1 for _ in out.rglob('*') if _.is_file()),'public files in',out)
