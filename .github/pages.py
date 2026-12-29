"""Copy public files and adapt root-relative URLs to the GitHub Pages project path."""

import re
import shutil
import sys
from pathlib import Path
from urllib.parse import urlsplit

site = sys.argv[1].rstrip("/")
prefix = urlsplit(site).path
output = Path(sys.argv[2])
output.mkdir(parents=True)

for file in [*Path().glob("*.html"), *Path().glob("*/index.html"), Path("sitemap.xml"), Path("robots.txt")]:
    target = output / file
    target.parent.mkdir(exist_ok=True)
    content = file.read_text().replace("https://www.archimed.org", site)
    content = re.sub(r'((?:href|src|srcset)="|, )/(?!/)', rf'\1{prefix}/', content)
    target.write_text(content)

shutil.copytree("assets", output / "assets", ignore=shutil.ignore_patterns("README.md"))
