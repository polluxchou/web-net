# 把真實切片資料嵌進後台頁：admin/admin.src.html + pages/data/lex_candidates.json → admin/index.html
from pathlib import Path
root = Path(__file__).resolve().parent
src = (root / "admin.src.html").read_text()
data = (root.parent / "pages/data/lex_candidates.json").read_text().replace("</", "<\\/")
(root / "index.html").write_text(src.replace("__DATA__", data))
print("wrote", root / "index.html")
