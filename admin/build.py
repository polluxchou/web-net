# 建置 Viraloom 後台（全站唯一一份）：admin/admin.src.html + admin/data/* → site/admin/index.html
#   python3 admin/build.py
# - __DATA__    ← admin/data/lex_candidates.json（挑戰 #12 兩集的切片分析）
# - __PUBDATA__ ← admin/data/pub_tasks.json（發佈者身份與推薦任務）
# - "thumbs/<檔名>" ← admin/data/thumbs/ 的圖，內嵌成 data URI（artifact 不載入遠端圖片）
# - 側欄品牌連結前插入「← 首頁」（../index.html）
# - <script>__I18N__</script> ← site/i18n.js（中英切換引擎，全站同一份；後台是單檔頁面，所以內嵌）
from pathlib import Path
import base64, re, sys

admin = Path(__file__).resolve().parent
repo = admin.parent
data = admin / "data"

src = (admin / "admin.src.html").read_text()
cand = (data / "lex_candidates.json").read_text().replace("</", "<\\/")
pub = (data / "pub_tasks.json").read_text().replace("</", "<\\/")

def thumb(m):
    f = data / "thumbs" / m.group(1)
    return '"data:image/jpeg;base64,' + base64.b64encode(f.read_bytes()).decode() + '"'

html = re.sub(r'"thumbs/([^"]+)"', thumb, src.replace("__DATA__", cand).replace("__PUBDATA__", pub))

engine = (repo / "site" / "i18n.js").read_text().replace("</script", "<\\/script")
if html.count("<script>__I18N__</script>") != 1:
    sys.exit("找不到 <script>__I18N__</script>（或不只一個），無法內嵌中英切換引擎；請檢查 admin.src.html")
html = html.replace("<script>__I18N__</script>", "<script>\n" + engine + "</script>", 1)

anchor = '<a class="brand" href="#analysis">'
if html.count(anchor) != 1:
    sys.exit("找不到側欄品牌連結（或不只一個），無法插入返回官網連結；請檢查 admin.src.html")
back = ('<a class="back-home" href="../index.html" '
        'style="display:flex;align-items:center;min-height:44px;padding:0 12px;margin:-12px 0 -8px;'
        'border-radius:999px;color:#BDBDBD;font-weight:600;font-size:14px;text-decoration:none">← 首頁</a>')
html = html.replace(anchor, back + "\n  " + anchor, 1)

out = repo / "site" / "admin" / "index.html"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(html)
print("wrote", out.relative_to(repo))
