#!/usr/bin/env python3
"""Local Poly Haven asset search and texture download, using the official API."""
import argparse, base64, hashlib, json, re, subprocess
from pathlib import Path
from urllib.parse import urlencode, urlparse
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "polyhaven"
UA = "ClassroomSneak/1.0 (local Poly Haven asset tool)"
def fetch(url):
    return subprocess.check_output(["curl", "-fLsS", "--retry", "2", "--max-time", "90", "-A", UA, url])
def api(path):
    return json.loads(fetch("https://api.polyhaven.com/" + path))
p = argparse.ArgumentParser(description=__doc__)
sub = p.add_subparsers(dest="command", required=True)
search = sub.add_parser("search")
search.add_argument("query")
get = sub.add_parser("texture")
get.add_argument("slug")
args = p.parse_args()
if args.command == "search":
    data = api("assets?" + urlencode({"type": "textures"}))
    for slug, item in data.items():
        if args.query.lower() in (slug + " " + item.get("name", "")).lower():
            print(slug, "https://polyhaven.com/a/" + slug)
else:
    slug = args.slug
    if not re.fullmatch(r"[a-zA-Z0-9_-]+", slug):
        p.error("Invalid asset ID")
    files = api("files/" + slug)
    diffuse = next((files[k] for k in ("diff", "Diffuse", "diffuse") if k in files), None)
    if diffuse is None or "1k" not in diffuse or "jpg" not in diffuse["1k"]:
        p.error("This asset has no 1K JPEG diffuse texture")
    item = diffuse["1k"]["jpg"]
    if urlparse(item["url"]).hostname != "dl.polyhaven.org":
        p.error("Unexpected download host")
    data = fetch(item["url"])
    if hashlib.md5(data).hexdigest() != item["md5"]:
        raise RuntimeError("Downloaded texture checksum mismatch")
    OUT.mkdir(exist_ok=True, parents=True)
    (OUT / (slug + ".jpg")).write_bytes(data)
    manifest_path = OUT / "sources.json"
    manifest = json.loads(manifest_path.read_text()) if manifest_path.exists() else {}
    manifest[slug] = {"source": "https://polyhaven.com/a/" + slug, "license": "CC0", **item}
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n")
    # Embedded image data also supports opening the game directly with file://.
    textures = {k: "data:image/jpeg;base64," + base64.b64encode((OUT/(k+".jpg")).read_bytes()).decode()
                for k in manifest}
    (OUT / "textures.js").write_text("window.POLYHAVEN_TEXTURES=" + json.dumps(textures) + ";\n")
    print("Saved and verified", slug, len(data), "bytes")
