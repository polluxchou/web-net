# 把真實切片資料嵌進後台頁：admin/admin.src.html + pages/data/lex_candidates.json → admin/index.html
from pathlib import Path
root = Path(__file__).resolve().parent
src = (root / "admin.src.html").read_text()
data = (root.parent / "pages/data/lex_candidates.json").read_text().replace("</", "<\\/")
pub = (root / "data/pub_tasks.json").read_text().replace("</", "<\\/")
import base64, re
# 案例影片封面：thumbs/*.jpg 內嵌成 data URI（artifact 不載入遠端圖片）
def thumb(m):
    f = root / "data/thumbs" / m.group(1)
    return '"img": "data:image/jpeg;base64,' + base64.b64encode(f.read_bytes()).decode() + '"'
out = re.sub(r'"img": "thumbs/([^"]+)"', thumb, src.replace("__DATA__", data).replace("__PUBDATA__", pub))
(root / "index.html").write_text(out)
print("wrote", root / "index.html")
