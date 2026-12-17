"""Local game launcher. Serve only the public game files on loopback."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import sys, subprocess, os
os.chdir(Path(__file__).resolve().parent)
URL='http://127.0.0.1:47251/'
class Handler(SimpleHTTPRequestHandler):
    def send_head(self):
        path=Path(self.translate_path(self.path)).resolve()
        if not path.is_relative_to(Path.cwd()) or not path.is_file() or path.suffix not in {'.html','.js','.css','.mp3','.wav','.png'}:
            return self.send_error(404)
        return super().send_head()
    def translate_path(self,path):
        return super().translate_path('/index.html' if urlsplit(path).path=='/' else path)
    def end_headers(self):
        self.send_header('Cache-Control','no-cache')
        self.send_header('X-Content-Type-Options','nosniff')
        super().end_headers()
def launch():
    subprocess.run(['open','-a','Brave Browser',URL],check=True)
try:
    server=ThreadingHTTPServer(('127.0.0.1',47251),Handler)
except OSError:
    if '--brave' in sys.argv:
        import urllib.request
        if b'Season' in urllib.request.urlopen(URL,timeout=2).read(512):
            launch()
            sys.exit()
    raise
print(URL,flush=True)
if '--brave' in sys.argv: launch()
server.serve_forever()
