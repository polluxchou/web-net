#!/usr/bin/env python3
"""英文模式漏翻掃描：用本機 Chrome headless 打開頁面（?lang=en），列出畫面上仍含中文的文字與屬性。

  python3 scripts/i18n_check.py                     # 掃全站預設頁面
  python3 scripts/i18n_check.py site/admin/index.html#ledger   # 指定頁面（可帶 #路由）

例外：語言切換按鈕的「繁中」（[data-lang-switch]）、<script>/<style> 內容不算。
"""
import re, subprocess, sys, tempfile
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
CJK = re.compile(r"[　-〿㐀-鿿＀-￯]")
ATTRS = {"title", "alt", "aria-label", "placeholder", "content", "data-l", "value"}
DEFAULT = [
    "site/index.html", "site/join/index.html", "site/join/index.html?start=1",
    "site/why/feed.html", "site/why/live.html", "site/why/value.html",
] + [f"site/admin/index.html#{r}" for r in
     ["analysis", "dispatch", "tracking", "rewards", "ranking", "cases", "ledger", "pub-tasks", "ledger-table", "ledger-params"]]


class Scan(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack, self.skip, self.hits = [], 0, []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        skip = tag in ("script", "style") or "data-lang-switch" in a
        if tag not in ("br", "img", "input", "meta", "link", "hr", "wbr", "source", "col", "path", "rect", "circle", "line", "polyline", "stop", "use"):
            self.stack.append(skip)
            self.skip += skip
        if self.skip or skip:
            return
        for k, v in attrs:
            if k in ATTRS and v and CJK.search(v):
                if tag == "meta" and a.get("charset"):
                    continue
                self.hits.append(f"<{tag} {k}> {v[:90]}")

    def handle_endtag(self, tag):
        if self.stack and tag not in ("br", "img", "input", "meta", "link", "hr", "wbr"):
            self.skip -= self.stack.pop()

    def handle_data(self, data):
        if not self.skip and CJK.search(data):
            self.hits.append(" ".join(data.split())[:120])


def dump(url):
    with tempfile.TemporaryDirectory() as prof:
        r = subprocess.run([CHROME, "--headless=new", "--disable-gpu", f"--user-data-dir={prof}",
                            "--virtual-time-budget=6000", "--window-size=1280,900", "--dump-dom", url],
                           capture_output=True, text=True, timeout=90)
    return r.stdout


def main(targets):
    total = 0
    for t in targets:
        path, _, frag = t.partition("#")
        path, _, query = path.partition("?")
        q = "lang=en" + ("&" + query if query else "")
        url = (ROOT / path).as_uri() + "?" + q + ("#" + frag if frag else "")
        s = Scan(); s.feed(dump(url))
        hits = list(dict.fromkeys(s.hits))
        total += len(hits)
        print(f"== {t}: {len(hits)} 處中文")
        for h in hits:
            print("   ", h)
    return 1 if total else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:] or DEFAULT))
