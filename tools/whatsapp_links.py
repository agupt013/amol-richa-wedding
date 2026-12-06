#!/usr/bin/env python3
"""Make WhatsApp invite links for every guest in guest-links.csv.

What it does:
  1. Rewrites the mobile column of guest-links.csv as Indian numbers:
     9422169911  ->  +919422169911   (several numbers stay separated by " / ")
  2. Writes whatsapp-send.html: one row per guest with a button for each
     number. Clicking a button opens WhatsApp with the invitation message
     already typed; press Send in WhatsApp. Tick "sent" to keep track.

Both files contain phone numbers and are in .gitignore. Never commit them.

Run from the project folder:   python3 tools/whatsapp_links.py
Change the message below, then run it again.
"""
import csv, html, re, sys
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent.parent
LINKS = ROOT / "guest-links.csv"
OUT = ROOT / "whatsapp-send.html"

# {name} = guest name without the city, {link} = their invitation link.
MESSAGE = """Namaste {name},

With great joy, we invite you to the wedding of Dr. Amol Gupta & Dr. Richa Gupta, 27–29 January 2027.

Please open your invitation here:
{link}

With warm regards,
Sau. Sarla - Adv. Ashok Gupta and family, Yavatmal"""


def to_india(num):
    """Return '+91XXXXXXXXXX' or None if it isn't a valid Indian mobile."""
    d = re.sub(r"\D", "", num)
    if len(d) == 12 and d.startswith("91"):
        d = d[2:]
    elif len(d) == 11 and d.startswith("0"):
        d = d[1:]
    return "+91" + d if re.fullmatch(r"[6-9]\d{9}", d) else None


def main():
    raw = LINKS.read_bytes()
    enc = "utf-8-sig" if raw.startswith(b"\xef\xbb\xbf") else "utf-8"
    with LINKS.open(encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        fields, rows = reader.fieldnames, list(reader)

    problems, items = [], []
    for r in rows:
        nums = []
        for part in filter(None, (p.strip() for p in r["mobile"].split("/"))):
            n = to_india(part)
            if n:
                nums.append(n)
            else:
                problems.append(f'{r["code"]} {r["name"]}: "{part}"')
                nums.append(part)          # leave unknown values untouched
        r["mobile"] = " / ".join(nums)
        good = [n for n in nums if n.startswith("+91")]
        name = r["name"].rsplit(",", 1)[0].strip()
        text = MESSAGE.format(name=name, link=r["link"])
        items.append((r["code"], r["name"], good, text))

    with LINKS.open("w", encoding=enc, newline="") as f:
        w = csv.DictWriter(f, fieldnames=fields, lineterminator="\n")
        w.writeheader()
        w.writerows(rows)

    trs = []
    for code, name, nums, text in items:
        btns = "".join(
            f'<a class="wa" target="_blank" rel="noopener" '
            f'href="https://wa.me/{n[1:]}?text={quote(text)}">{n[:3]} {n[3:8]} {n[8:]}</a>'
            for n in nums) or '<span class="none">no number</span>'
        trs.append(
            f'<tr data-code="{code}"><td><input type="checkbox" class="sent"></td>'
            f'<td>{html.escape(name)}</td><td>{btns}</td></tr>')

    OUT.write_text(f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>WhatsApp Invites</title>
<style>
 body{{font:15px system-ui,sans-serif;margin:0;padding:16px;background:#fbf7ef;color:#2b2118}}
 h1{{font-size:20px;margin:0 0 4px}} p{{margin:0 0 12px;color:#6b5a48}}
 table{{border-collapse:collapse;width:100%;max-width:900px}}
 td{{padding:8px 6px;border-bottom:1px solid #e8dcc6;vertical-align:middle}}
 tr.done td{{opacity:.45}}
 a.wa{{display:inline-block;margin:2px 6px 2px 0;padding:6px 10px;border-radius:16px;
      background:#25d366;color:#fff;text-decoration:none;font-weight:600;white-space:nowrap}}
 .none{{color:#a33}} input{{width:18px;height:18px}}
</style></head><body>
<h1>WhatsApp invites</h1>
<p>Click a number: WhatsApp opens with the message typed in; press Send. Tick the box when done. <b id="count"></b></p>
<table>{''.join(trs)}</table>
<script>
const key = c => 'wa-sent-' + c, rows = [...document.querySelectorAll('tr[data-code]')];
function upd() {{ document.getElementById('count').textContent =
  rows.filter(r => r.classList.contains('done')).length + ' / ' + rows.length + ' sent'; }}
rows.forEach(r => {{
  const box = r.querySelector('.sent'), k = key(r.dataset.code);
  try {{ box.checked = localStorage.getItem(k) === '1'; }} catch (e) {{}}
  r.classList.toggle('done', box.checked);
  const mark = v => {{ box.checked = v; r.classList.toggle('done', v);
    try {{ localStorage.setItem(k, v ? '1' : '0'); }} catch (e) {{}} upd(); }};
  box.addEventListener('change', () => mark(box.checked));
  r.querySelectorAll('a.wa').forEach(a => a.addEventListener('click', () => mark(true)));
}});
upd();
</script></body></html>
""", encoding="utf-8")

    print(f"Updated {LINKS.name}: {len(rows)} guests, numbers as +91")
    print(f"Wrote {OUT}")
    if problems:
        print("Check these numbers (left unchanged):", *problems, sep="\n  ")


if __name__ == "__main__":
    sys.exit(main())
