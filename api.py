"""Optional local demo API. Python 3.10+, standard library only. Not for public deployment."""
import json
import os
import time
from pathlib import Path
from http.server import HTTPServer, BaseHTTPRequestHandler
from urllib.request import Request, urlopen, build_opener, HTTPRedirectHandler
from urllib.parse import urlsplit

BASE = os.environ.get("AI_BASE_URL", "https://api.deepseek.com").rstrip("/")
MODEL = os.environ.get("AI_MODEL", "")
KEY = os.environ.get("AI_API_KEY", "")
PORT = int(os.environ.get("PORT", "8080"))
URL = BASE + "/chat/completions"
ORIGIN = "http://127.0.0.1:" + str(PORT)
INDEX = Path(__file__).with_name("index.html")
BROWSER_JS = Path(__file__).with_name("deepseek-api.js")
LAST = 0.0
CHOICES = {
    "procedure": ["appendix", "hernia", "gallbladder", "other"],
    "mobility": ["Improved", "Unchanged", "More limited", "Not recorded"],
    "appetite": ["Usual", "Reduced", "Not recorded"],
    "fatigue": ["None reported", "Mild", "Moderate", "Severe", "Not recorded"],
    "wound": ["No change reported", "New or worsening concern reported", "Not recorded"],
    "trend": ["Improving", "Unchanged", "Worsening", "Not recorded"],
    "followup": ["Scheduled", "Not scheduled", "Not recorded"],
    "mood": ["Good", "Okay", "Low"],
}
NUMBERS = {"elapsed": (0,365), "pain": (0,10), "sleep": (0,24)}
class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None
def valid(d):
    return isinstance(d, dict) and set(d) == set(CHOICES) | set(NUMBERS) and all(isinstance(d[k], str) and d[k] in v for k,v in CHOICES.items()) and all(type(d[k]) in (int,float) and a <= d[k] <= b for k,(a,b) in NUMBERS.items()) and type(d["elapsed"]) is int

class Handler(BaseHTTPRequestHandler):
    def setup(self):
        super().setup()
        self.connection.settimeout(10)
    def respond(self, code, value, kind="application/json"):
        body = json.dumps(value).encode() if kind == "application/json" else value
        self.send_response(code)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Security-Policy", "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'self' https:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
        self.end_headers()
        self.wfile.write(body)
    def permitted_host(self):
        return self.headers.get("Host") == "127.0.0.1:" + str(PORT)
    def do_GET(self):
        if not self.permitted_host():
            return self.respond(403, {"error":"Invalid host"})
        if self.path in ("/", "/index.html"):
            return self.respond(200, INDEX.read_bytes(), "text/html; charset=utf-8")
        if self.path == "/deepseek-api.js":
            return self.respond(200, BROWSER_JS.read_bytes(), "text/javascript; charset=utf-8")
        return self.respond(404, {"error":"Not found"})
    def do_POST(self):
        global LAST
        if self.path != "/api/summary":
            return self.respond(404, {"error":"Not found"})
        if not self.permitted_host() or self.headers.get("Origin") != ORIGIN:
            return self.respond(403, {"error":"Same-origin local access only"})
        if self.headers.get_content_type() != "application/json":
            return self.respond(415, {"error":"JSON required"})
        try:
            n = int(self.headers.get("Content-Length", "0"))
            if not 0 < n <= 2048: raise ValueError()
            data = json.loads(self.rfile.read(n))
            if not valid(data): raise ValueError()
        except (ValueError, TypeError, OSError):
            return self.respond(400, {"error":"Invalid fictional questionnaire"})
        if not KEY or not MODEL:
            return self.respond(503, {"error":"Configure AI_API_KEY and AI_MODEL"})
        if time.monotonic() - LAST < 15:
            return self.respond(429, {"error":"Try again shortly"})
        LAST = time.monotonic()
        messages = [
          {"role":"system","content":"You are summarizing invented adult postoperative demo records, not providing health advice. Write a concise descriptive handover of the supplied observations, reported changes and missing fields. Use only the input, no medical interpretation, no diagnoses, risk scores, treatment, weight advice, clearance, time forecasts or recommendations. Do not infer safety or healing status. State that individual recovery duration cannot be inferred. Do not provide numbers except the input observations. The UI separately displays published NHS general timelines. Output plain text."},
          {"role":"user","content":json.dumps(data, ensure_ascii=False)}
        ]
        payload = json.dumps({"model":MODEL,"messages":messages,"max_tokens":500}).encode()
        req = Request(URL, data=payload, headers={"Authorization":"Bearer "+KEY,"Content-Type":"application/json"}, method="POST")
        try:
            with build_opener(NoRedirect()).open(req, timeout=25) as response:
                result = json.loads(response.read(262144))
            summary = result["choices"][0]["message"]["content"]
            if not isinstance(summary,str) or not summary.strip(): raise ValueError()
            return self.respond(200, {"summary":summary[:3000]})
        except Exception:
            return self.respond(502, {"error":"AI provider unavailable"})
if __name__ == "__main__":
    u=urlsplit(BASE)
    if u.scheme != "https" or not u.hostname or u.username or u.password or u.query or u.fragment:
        raise SystemExit("AI_BASE_URL must be a trusted HTTPS API base, without credentials or query.")
    print("MedTrack local demo: "+ORIGIN)
    HTTPServer(("127.0.0.1",PORT),Handler).serve_forever()
