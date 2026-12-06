#!/usr/bin/env python3
"""Send the WhatsApp invitations automatically through WhatsApp Web.

The sender is whichever WhatsApp account you link in the browser window this
script opens (scan the QR code with the sending phone the first time; the
login is remembered in ~/.whatsapp-invite-profile).

Safety built in, because WhatsApp may ban numbers that send in bulk:
  * random pause between messages (default 30-90 s)
  * at most --limit messages per run (default 25); run again later
  * every sent number is logged in whatsapp-sent.csv and never sent twice
  * the sender's own number is skipped
  * press Ctrl+C any time to stop; the log is kept

Setup once:
  python3 -m venv ~/.venvs/wa
  ~/.venvs/wa/bin/pip install playwright

Use:
  ~/.venvs/wa/bin/python tools/whatsapp_auto.py --test +919422169911   # one test message
  ~/.venvs/wa/bin/python tools/whatsapp_auto.py --dry-run              # list who would get it
  ~/.venvs/wa/bin/python tools/whatsapp_auto.py                        # send next 25
  ~/.venvs/wa/bin/python tools/whatsapp_auto.py --only papa,h5nf       # just these codes

The message text comes from MESSAGE in tools/whatsapp_links.py.
"""
import argparse, csv, random, sys, time
from datetime import datetime
from pathlib import Path
from urllib.parse import quote

sys.path.insert(0, str(Path(__file__).resolve().parent))
from whatsapp_links import MESSAGE, to_india  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
LINKS = ROOT / "guest-links.csv"
LOG = ROOT / "whatsapp-sent.csv"
PROFILE = Path.home() / ".whatsapp-invite-profile"
SENDER = "+919422169911"

BOX = 'footer div[contenteditable="true"][role="textbox"]'
LOGGED_IN = '#pane-side, [aria-label="Chat list"], [data-testid="chat-list"]'


def load_jobs(only):
    with LINKS.open(encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))
    jobs = []
    for r in rows:
        if only and r["code"] not in only:
            continue
        name = r["name"].rsplit(",", 1)[0].strip()
        text = MESSAGE.format(name=name, link=r["link"])
        for part in filter(None, (p.strip() for p in r["mobile"].split("/"))):
            n = to_india(part)
            if n:
                jobs.append((r["code"], r["name"], n, text))
            else:
                print(f"  skip bad number {part!r} for {r['code']} {r['name']}")
    return jobs


def load_sent():
    if not LOG.exists():
        return set()
    with LOG.open(encoding="utf-8", newline="") as f:
        return {(r["code"], r["number"]) for r in csv.DictReader(f) if r["status"] == "sent"}


def log(code, name, number, status):
    new = not LOG.exists()
    with LOG.open("a", encoding="utf-8", newline="") as f:
        w = csv.writer(f)
        if new:
            w.writerow(["time", "code", "name", "number", "status"])
        w.writerow([datetime.now().isoformat(timespec="seconds"), code, name, number, status])


def send_one(page, number, text):
    """Open the chat with text pre-filled, wait for the preview, press Enter."""
    page.goto(f"https://web.whatsapp.com/send?phone={number[1:]}&text={quote(text)}")
    deadline = time.time() + 60
    while time.time() < deadline:
        if page.locator(BOX).count() and page.locator(BOX).first.inner_text().strip():
            break
        popup = page.locator('div[role="dialog"]')
        if popup.filter(has_text="invalid").count() or popup.filter(has_text="isn't on WhatsApp").count():
            popup.get_by_role("button").first.click()
            return "not on whatsapp"
        time.sleep(1)
    else:
        return "timeout"
    time.sleep(6)                       # let the link preview (envelope picture) load
    page.locator(BOX).first.click()
    page.keyboard.press("Enter")
    time.sleep(4)                       # give it time to leave the outbox
    return "sent"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--limit", type=int, default=25, help="max messages this run (default 25)")
    ap.add_argument("--min-delay", type=int, default=30)
    ap.add_argument("--max-delay", type=int, default=90)
    ap.add_argument("--only", help="comma-separated guest codes")
    ap.add_argument("--test", metavar="NUMBER", help="send Papa's message once to this number only")
    ap.add_argument("--dry-run", action="store_true", help="list who would be messaged, send nothing")
    a = ap.parse_args()

    if a.test:
        n = to_india(a.test)
        if not n:
            sys.exit(f"Not a valid Indian mobile: {a.test}")
        papa = [j for j in load_jobs({"papa"})][:1]
        text = papa[0][3] if papa else MESSAGE.format(name="Test", link="https://amolgotrich.com/")
        todo = [("test", "TEST", n, text)]
    else:
        sent = load_sent()
        only = set(a.only.split(",")) if a.only else None
        todo = [j for j in load_jobs(only) if (j[0], j[2]) not in sent and j[2] != SENDER][: a.limit]

    if not todo:
        print("Nothing left to send.")
        return
    print(f"{len(todo)} message(s) this run:")
    for code, name, n, _ in todo:
        print(f"  {code}  {n}  {name}")
    if a.dry_run:
        return

    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        ctx = p.chromium.launch_persistent_context(str(PROFILE), headless=False, channel="chrome",
                                                   viewport={"width": 1200, "height": 850})
        page = ctx.pages[0] if ctx.pages else ctx.new_page()
        page.goto("https://web.whatsapp.com/")
        print(f"Log in by scanning the QR code with the phone for {SENDER} (waiting up to 5 min)...")
        page.wait_for_selector(LOGGED_IN, timeout=300_000)
        print("Logged in.")
        time.sleep(5)

        try:
            for i, (code, name, n, text) in enumerate(todo, 1):
                status = send_one(page, n, text)
                if code != "test":
                    log(code, name, n, status)
                print(f"[{i}/{len(todo)}] {status:16} {code} {n} {name}")
                if i < len(todo):
                    wait = random.randint(a.min_delay, a.max_delay)
                    print(f"  waiting {wait}s...")
                    time.sleep(wait)
        except KeyboardInterrupt:
            print("\nStopped. Already-sent guests are in whatsapp-sent.csv and will be skipped next time.")
        finally:
            time.sleep(3)
            ctx.close()


if __name__ == "__main__":
    main()
