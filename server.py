import json,os
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
class Site(SimpleHTTPRequestHandler):
    def list_directory(self,path):return self.send_error(404)
    def end_headers(self):
        self.send_header("Referrer-Policy","no-referrer")
        self.send_header("Cache-Control","no-cache")
        if self.path in ('/agent-manifest.json','/dispatch.network.json','/links.json'):
            self.send_header('Access-Control-Allow-Origin','*')
        self.send_header('X-Content-Type-Options','nosniff')
        super().end_headers()
    def do_POST(self):
        if self.path!='/mcp':return self.send_error(404)
        if self.headers.get_content_type()!='application/json':return self.send_error(415)
        try:
            size=int(self.headers['Content-Length'])
            if not 0<size<=8192:raise ValueError
            body=json.loads(self.rfile.read(size))
            if not isinstance(body,dict):raise ValueError
            method=body['method']
            if method=='notifications/initialized':
                self.send_response(202);self.end_headers();return
            reply=dict(jsonrpc='2.0',id=body.get('id'))
            if method=='initialize':
                result=dict(protocolVersion='2025-06-18',capabilities=dict(tools={}),serverInfo=dict(name='queue-rules',version='1.0'))
            elif method=='tools/list':
                result=dict(tools=[dict(name='queue_policy',description='Return the service assumptions and time units',inputSchema=dict(type='object',properties={},additionalProperties=False))])
            elif method=='tools/call' and body.get('params')=={'name':'queue_policy','arguments':{}}:
                result=dict(content=[dict(type='text',text='FIFO. One operator per desk. Completion in minutes = (calls ahead + 1) × minutes per call + applicable delay.')])
            else:
                reply['error']=dict(code=-32601,message='Unsupported operation')
            if 'error' not in reply:reply['result']=result
            data=json.dumps(reply).encode()
        except (ValueError,TypeError,KeyError):return self.send_error(400)
        self.send_response(200);self.send_header('Content-Type','application/json');self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data)
if __name__=='__main__':
    os.chdir(Path(__file__).parent)
    ThreadingHTTPServer((os.getenv('BIND_ADDRESS','0.0.0.0'),int(os.getenv('PORT','8000'))),Site).serve_forever()
