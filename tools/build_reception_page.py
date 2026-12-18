#!/usr/bin/env python3
"""Build reception/index.html from index.html.

Reception links (amolgotrich.com/reception/?r=CODE) need their own page so WhatsApp
shows the English reception thumbnail: link previews come from the page's og: tags,
not from the ?r= code. The page is the same invitation, with asset paths pointing one
folder up and the reception preview tags.

Run from the project folder after every change to index.html:
    python3 tools/build_reception_page.py
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "index.html"
TARGET = ROOT / "reception" / "index.html"

SITE = "https://amolgotrich.com/"
DESCRIPTION = "Reception Invitation · Thursday, 28 January 2027"
IMAGE = SITE + "reception-preview.jpg?v=2"
IMAGE_ALT = "Amol weds Richa reception invitation envelope"

# Leave absolute links, page anchors, phone links and inline data alone.
KEEP = re.compile(r"^(?:[a-z][a-z0-9+.-]*:|#|/|\.\./)", re.I)


def meta(html, attr, name, value):
    """Set the content of <meta attr="name" content="...">; fail loudly if it's missing."""
    pattern = re.compile(rf'(<meta {attr}="{re.escape(name)}" content=")[^"]*(")')
    html, count = pattern.subn(lambda m: m.group(1) + value + m.group(2), html)
    if count != 1:
        raise SystemExit(f"Expected one <meta {attr}=\"{name}\"> in index.html, found {count}")
    return html


def main():
    html = SOURCE.read_text(encoding="utf-8")

    def up_one(match):
        attr, url = match.group(1), match.group(2)
        return match.group(0) if KEEP.match(url) else f'{attr}="../{url}"'

    html = re.sub(r'\b(src|href)="([^"]*)"', up_one, html)

    html = meta(html, "name", "description", DESCRIPTION)
    html = meta(html, "property", "og:url", SITE + "reception/")
    html = meta(html, "property", "og:description", DESCRIPTION)
    html = meta(html, "property", "og:image", IMAGE)
    html = meta(html, "property", "og:image:alt", IMAGE_ALT)
    html = meta(html, "name", "twitter:image", IMAGE)
    html = meta(html, "name", "twitter:description", DESCRIPTION)

    note = "<!-- Generated from index.html by tools/build_reception_page.py. Edit index.html, then run it again. -->\n"
    html = html.replace("<!doctype html>\n", "<!doctype html>\n" + note, 1)

    TARGET.parent.mkdir(exist_ok=True)
    TARGET.write_text(html, encoding="utf-8")
    print(f"Wrote {TARGET.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
