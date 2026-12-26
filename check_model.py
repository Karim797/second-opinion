"""Run on a local computer with Git, Node 22+, Python 3 and Chrome."""
import os,subprocess,getpass,tempfile,shutil,sys
from pathlib import Path
site="https://second-opinion-k797.e-shafea77.chatgpt.site/"
ref="3655714f0182f834c561b78ba012a9c604b569c1"
with tempfile.TemporaryDirectory() as d:
    def run(*args): subprocess.run(args,cwd=d,check=True)
    run("git","init","-q")
    run("git","fetch","--depth=1","https://github.com/cognizant-ai-labs/agentic-web.git",ref)
    run("git","checkout","--detach","FETCH_HEAD")
    cmd=["node","conformance/check_site.mjs",site]
    env={k:v for k,v in os.environ.items() if not k.startswith("CONFORMANCE_")}
    if "--scripted-only" in sys.argv:cmd.append("--scripted-only")
    else:
        key=getpass.getpass("Otari key (hidden, use only free access): ").strip()
        if not key:sys.exit("No key supplied")
        env['CONFORMANCE_OTARI_API_KEY']=key
    sys.exit(subprocess.run(cmd,cwd=d,env=env).returncode)
