#!/usr/bin/env python3
"""Export only public GTA VI Guide assets and public secrets for GitHub Pages.
No player checklists or private publishing credentials are copied.
"""
import argparse
import html.parser
import json
import re
import sys
import urllib.parse
import urllib.request
from pathlib import Path

ORIGIN = "https://vice-codes-ps5.greatbrownie1.chatgpt.site"
OPTIONAL = """app.js style.css home.css fieldguide.css fieldguide.js story-data.js
catalog.js secret-browser.css secret-browser.js secrets.js map.css map.js
map-pins.js sw.js app.webmanifest manifest.webmanifest favicon.ico
art/icon-192.png art/icon-512.png art/hero.webp art/maps/leonida.webp
art/maps/vice.webp art/maps/atlas.webp vendor/leaflet/leaflet.css
vendor/leaflet/leaflet.js vendor/leaflet/images/layers.png
vendor/leaflet/images/layers-2x.png vendor/leaflet/images/marker-icon.png
vendor/leaflet/images/marker-icon-2x.png vendor/leaflet/images/marker-shadow.png""".split()
EXTS = (".js", ".css", ".svg", ".json", ".webp", ".png", ".jpg", ".jpeg",
        ".ico", ".woff", ".woff2", ".webmanifest", ".gif", ".avif")

class References(html.parser.HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs = set()
    def handle_starttag(self, tag, attrs):
        data = dict(attrs)
        for name in ("src", "href", "poster", "data-src"):
            if data.get(name):
                self.refs.add(data[name])
        if data.get("srcset"):
            self.refs.update(item.strip().split(" ")[0] for item in data["srcset"].split(","))

def get(url):
    request = urllib.request.Request(url, headers={
        "User-Agent": "Mozilla/5.0 (compatible; GTA-Guide-Migration/1.0)",
        "Accept": "*/*"})
    with urllib.request.urlopen(request, timeout=30) as response:
        return response.read()

def local_path(value, origin, referring="/"):
    value = value.strip().strip("\"'")
    if not value or value.startswith(("#", "data:", "mailto:", "javascript:", "blob:")):
        return None
    u = urllib.parse.urlsplit(urllib.parse.urljoin(origin + referring, value))
    if (u.scheme + "://" + u.netloc).lower() != origin.lower():
        return None
    path = urllib.parse.unquote(u.path)
    if path.startswith("/api/") or not path or path.endswith("/") or ".." in Path(path).parts:
        return None
    return path.lstrip("/")

def discover(content, path, origin):
    refs = set()
    ext = Path(path).suffix.lower()
    if path == "index.html":
        parser = References()
        parser.feed(content)
        refs |= parser.refs
    if ext == ".css":
        refs.update(re.findall(r"url\(\s*['\"]?([^)'\"]+)", content))
        refs.update(re.findall(r"@import\s+['\"]([^'\"]+)", content))
    if ext in (".html", ".js"):
        refs.update(re.findall(r"""["']((?:/|\./|\.\./)[^"'?#\s]+\.(?:js|css|png|webp|svg|json|woff2?|jpe?g|ico|avif))["']""", content, re.I))
        refs.update(re.findall(r"""(?:import\s*\(|from\s*)["']([^"']+\.js)["']""", content))
    found = set()
    for ref in refs:
        p = local_path(ref, origin, "/" + path)
        if p and p != path and (p.endswith(EXTS) or p == "index.html"):
            found.add(p)
    return found

def rewrite(content, base, origin):
    # Only rewrite known absolute asset paths. Broad '/...'-rewriting damages
    # JavaScript regex literals (/wanted/) and in-app hash routes (/full).
    names = r"(?:art/|vendor/|app\.js\b|style\.css\b|home\.css\b|fieldguide\.css\b|fieldguide\.js\b|story-data\.js\b|catalog\.js\b|secret-browser\.css\b|secret-browser\.js\b|secrets\.js\b|map\.css\b|map\.js\b|map-pins\.js\b|sw\.js\b|app\.webmanifest\b)"
    pattern = r"(?P<prefix>[\"'=\(])/(?P<path>" + names + ")"
    content = re.sub(pattern, lambda m: m.group("prefix") + base + m.group("path"), content)
    return content.replace(origin + "/art/", base + "art/").replace(
        origin + "/vendor/", base + "vendor/")

def strip_cloudflare_injection(content):
    # The origin may inject a Cloudflare challenge script. Do not copy it
    # into a separately hosted GitHub Pages site.
    if "window.__CF$cv$params" not in content:
        return content
    return re.sub(
        r"<script>\(function\(\)\{function c\(\)\{[\s\S]*?__CF\$cv\$params[\s\S]*?</script>",
        "", content)

def shim(html, base):
    # Guest checklists use the site's existing localStorage fallback after 401.
    code = """<script>
(function(){
 const base=__BASE__, old=window.fetch.bind(window);
 window.fetch=function(input,init){
  try{
   const url=new URL(typeof input==='string'?input:input.url,location.href);
   const method=((init&&init.method)||(typeof input!=='string'&&input.method)||'GET').toUpperCase();
   const p=url.pathname;
   if(url.origin===location.origin&&method==='GET'&&(p==='/api/secrets'||p===base+'api/secrets'))
     return old(base+'data/secrets.json',{cache:'no-store'});
   if(url.origin===location.origin&&(p==='/api/me/secrets'||p===base+'api/me/secrets'))
     return Promise.resolve(new Response(JSON.stringify({error:'guest_mode'}),{
       status:401,headers:{'Content-Type':'application/json'}}));
  }catch(e){}
  return old(input,init);
 };
})();
</script>""".replace("__BASE__", json.dumps(base))
    return html.replace("</head>", code + "\n</head>", 1) if "</head>" in html else code + html

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--origin", default=ORIGIN)
    ap.add_argument("--repo", default="GTA-6-Guide")
    ap.add_argument("--out", default="docs")
    ap.add_argument("--min-secrets", type=int, default=90)
    args = ap.parse_args()
    origin = args.origin.rstrip("/")
    base = "/" + args.repo.strip("/") + "/"
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    source = strip_cloudflare_injection(get(origin + "/").decode("utf-8"))
    required = discover(source, "index.html", origin)
    queue = required | set(OPTIONAL)
    copied, failures = set(), {}
    while queue:
        path = queue.pop()
        if path in copied or path in failures or path == "index.html":
            continue
        if len(copied) > 600:
            raise ValueError("Unusually large asset count; check export")
        try:
            raw = get(origin + "/" + urllib.parse.quote(path, safe="/"))
            if path.endswith((".js", ".css", ".html", ".webmanifest", ".json")):
                text = raw.decode("utf-8")
                queue |= discover(text, path, origin) - copied - set(failures)
                if path.endswith(".webmanifest"):
                    try:
                        manifest = json.loads(text)
                        manifest["start_url"], manifest["scope"] = base, base
                        text = json.dumps(manifest)
                    except ValueError:
                        pass
                raw = rewrite(text, base, origin).encode("utf-8")
            target = out / path
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(raw)
            copied.add(path)
        except Exception as exc:
            failures[path] = str(exc)
    missing = required - copied
    if missing:
        raise RuntimeError("Required public assets unavailable: " + ", ".join(sorted(missing)))
    response = json.loads(get(origin + "/api/secrets"))
    records = response.get("secrets", []) if isinstance(response, dict) else response
    if not isinstance(records, list) or len(records) < args.min_secrets:
        raise RuntimeError("Full secrets catalogue not accessible; refusing incomplete deployment")
    if len({str(record.get("id")) for record in records}) != len(records):
        raise RuntimeError("Secrets catalogue contains duplicate IDs")
    target = out / "data/secrets.json"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(json.dumps({"secrets": records, "total": len(records)},
                                ensure_ascii=False, indent=2) + "\n")
    (out / "index.html").write_text(shim(rewrite(source, base, origin), base))
    (out / ".nojekyll").write_text("")
    (out / "sw.js").write_text(
        'self.addEventListener("install",e=>self.skipWaiting());\n'
        'self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));\n')
    print(f"Exported {len(copied)} public assets and {len(records)} secrets.")
    if failures:
        print("Optional missing assets:", ", ".join(sorted(failures)))
    print("Review Guide, Cheats, Secrets, Map and separate checklists before sharing.")

if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"Migration failed safely: {exc}", file=sys.stderr)
        sys.exit(1)
