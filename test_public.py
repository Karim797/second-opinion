"""Check the public contract without sending a key."""
import json,urllib.request,unittest
base='https://second-opinion-k797.e-shafea77.chatgpt.site/'
class Public(unittest.TestCase):
    def test_agent(self):
        with urllib.request.urlopen(base+'agent-manifest.json',timeout=30) as r:
            self.assertEqual(r.headers.get('Access-Control-Allow-Origin'),'*')
            self.assertIn('verify_plan',json.dumps(json.load(r)))
    def test_policy(self):
        q=urllib.request.Request(base+'queue-policy',data=b'{"jsonrpc":"2.0","id":1,"method":"tools/list"}',headers={'Content-Type':'application/json'})
        with urllib.request.urlopen(q,timeout=30) as r:
            self.assertEqual(json.load(r)['result']['tools'][0]['name'],'queue_policy')
if __name__=='__main__': unittest.main()
