#!/usr/bin/env python3
"""
build.py — Al Bowry Quotation App ka single-file version banata hai.

Chalane ka tareeqa:   python3 build.py
Output:               dist/albowry-quotation.html  (ek hi file — CSS, JS, logo sab andar)
"""
import base64, os, re, pathlib

ROOT = pathlib.Path(__file__).parent
DIST = ROOT / "single-file"
DIST.mkdir(exist_ok=True)


def data_uri(path, mime):
    b = (ROOT / path).read_bytes()
    return "data:%s;base64,%s" % (mime, base64.b64encode(b).decode())


html = (ROOT / "index.html").read_text(encoding="utf-8")
css = (ROOT / "css" / "styles.css").read_text(encoding="utf-8")
js = "\n".join(
    (ROOT / "js" / f).read_text(encoding="utf-8")
    for f in ("data.js", "calc.js", "app.js", "suite-sync.js")
)

logo = data_uri("assets/logo.png", "image/png")
mark = data_uri("assets/mark.png", "image/png")
lh_head = data_uri("assets/letterhead-header.png", "image/png")
lh_foot = data_uri("assets/letterhead-footer.png", "image/png")

# inline css
html = html.replace(
    '<link rel="stylesheet" href="css/styles.css">',
    "<style>\n" + css + "\n</style>",
)
# inline js (in same order, one script)
# NOTE: re.sub replacement me backslash escapes interpret hote hain, is liye lambda use kiya
html = re.sub(
    r'<script src="js/data\.js"></script>\s*<script src="js/calc\.js"></script>\s*<script src="js/app\.js"></script>\s*<script src="js/suite-sync\.js"></script>',
    lambda m: "<script>\n" + js + "\n</script>",
    html,
)
# inline images
html = html.replace('src="assets/mark.png"', 'src="%s"' % mark)
html = html.replace("assets/letterhead-header.png", lh_head)
html = html.replace("assets/letterhead-footer.png", lh_foot)
html = html.replace('href="assets/mark.png"', 'href="%s"' % mark)
html = html.replace('href="assets/logo.png"', 'href="%s"' % logo)

# PWA / manifest / service worker single file me nahi chalte -> hata dein
html = re.sub(r'\s*<link rel="manifest"[^>]*>', "", html)
html = re.sub(r"\s*<script>\s*if \('serviceWorker'[\s\S]*?</script>", "", html)

# default logo path (settings) -> inline data uri
html = html.replace("logo: 'assets/logo.png'", "logo: '%s'" % logo)
html = html.replace("'logo': 'assets/logo.png'", "'logo': '%s'" % logo)
html = html.replace("c.logo || 'assets/logo.png'", "c.logo || '%s'" % logo)

out = DIST / "albowry-quotation.html"
out.write_text(html, encoding="utf-8")
print("✅ ban gaya:", out, "(%.0f KB)" % (out.stat().st_size / 1024))
