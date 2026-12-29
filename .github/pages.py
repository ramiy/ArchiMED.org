"""Copy public files and adapt root-relative URLs to the GitHub Pages project path."""

import hashlib
import re
import shutil
import sys
from pathlib import Path
from urllib.parse import urlsplit

site = sys.argv[1].rstrip("/")
prefix = urlsplit(site).path
output = Path(sys.argv[2])
output.mkdir(parents=True)

# A cached module can still expect controls removed from the new HTML.
# Version the whole module graph together, including the homepage preload.
scripts = sorted(Path("assets/js").glob("*.js"))
js_version = hashlib.sha256(b"".join(script.read_bytes() for script in scripts)).hexdigest()[:12]
css_version = hashlib.sha256(Path("assets/css/site.css").read_bytes()).hexdigest()[:12]

for file in [*Path().glob("*.html"), *Path().glob("*/index.html"), Path("sitemap.xml"), Path("robots.txt")]:
    target = output / file
    target.parent.mkdir(exist_ok=True)
    content = file.read_text().replace("https://www.archimed.org", site)
    content = re.sub(r'(/assets/js/[\w.-]+\.js)(?:\?v=\w+)?"', rf'\1?v={js_version}"', content)
    content = re.sub(r'/assets/css/site\.css(?:\?v=\w+)?"', f'/assets/css/site.css?v={css_version}"', content)
    content = re.sub(r'((?:href|src|srcset)="|, )/(?!/)', rf'\1{prefix}/', content)
    target.write_text(content)

shutil.copytree("assets", output / "assets", ignore=shutil.ignore_patterns("README.md"))
for script in scripts:
    # Relative imports don't inherit the importing module's query string.
    content = re.sub(r'(\./[\w.-]+\.js)"', rf'\1?v={js_version}"', script.read_text())
    (output / script).write_text(content)
