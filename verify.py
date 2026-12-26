"""Local RC12 checks. Start disposable servers and fail on the first broken check."""
import os, sys, time, socket, subprocess as sp
from pathlib import Path
from contextlib import ExitStack
os.chdir(Path(__file__).resolve().parent)
if not __debug__:raise SystemExit("Run without -O so assertions are enabled")
env=dict(os.environ, BIND_ADDRESS="127.0.0.1", PYTHONUTF8="1")
for name in ('PYTHONOPTIMIZE','TWILIO_AUTH_TOKEN','PUBLIC_URL','RAILWAY_PUBLIC_DOMAIN','CHECKPOINT_DB','CONFORMANCE_OTARI_API_KEY'):env.pop(name,None)
def run(*args):
    print('Checking',*args[1:],flush=True)
    sp.run(args,env=env,check=True,timeout=150)
def serve(port,*args):
    address=('127.0.0.1',port)
    with socket.socket() as test:test.bind(address)
    child=sp.Popen([sys.executable,*args],env=dict(env,PORT=str(port)),stdout=sp.DEVNULL,stderr=sp.DEVNULL)
    def stop():
        child.terminate()
        try:child.wait(4)
        except sp.TimeoutExpired:child.kill();child.wait()
    stack.callback(stop)
    for _ in range(100):
        if child.poll() is not None:raise RuntimeError(f'Server exited on {port}')
        try:
            with socket.create_connection(address,.2):return
        except OSError:time.sleep(.1)
    raise RuntimeError(f'Server did not start on {port}')
py=sys.executable
with ExitStack() as stack:
    for file in sorted(Path('.').glob('test_*.mjs')):run('node',str(file))
    for port in (8000,8001):serve(port,'server.py')
    for case in ['panel_check','bridge_check','fallback_check','replay_check','odds_check','risk_check','test_browser']:run(py,case+'.py')
    run(py,'journey.py')
    run(py,'schedule_browser.py')
    run(py,'shared_delay_browser.py')
print('Decision checks passed. Run the official public model check separately.')
