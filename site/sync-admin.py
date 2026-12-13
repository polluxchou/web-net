# Copy the "Viraloom 後台" admin page (maintained by another session) into site/admin/, and add a link back to the homepage in the sidebar.
# The source lives in the vibrant-einstein-eb2973 worktree: admin/index.html (built by admin/build.py, data already embedded).
# This only copies it over; it never modifies the source. Re-run after the admin page is updated:  python3 site/sync-admin.py
from pathlib import Path
import sys

site = Path(__file__).resolve().parent
src = Path("/Users/fengzhou/Code/Demo/web-net/.claude/worktrees/vibrant-einstein-eb2973/admin/index.html")
if len(sys.argv) > 1:
    src = Path(sys.argv[1])

html = src.read_text()
anchor = '<a class="brand" href="#analysis">'
if anchor not in html:
    sys.exit("Could not find the admin sidebar brand link; the admin page structure may have changed, so update sync-admin.py")

back = ('<a class="back-home" href="../index.html" '
        'style="display:flex;align-items:center;min-height:44px;padding:0 12px;margin:-12px 0 -8px;'
        'border-radius:999px;color:#BDBDBD;font-weight:600;font-size:14px;text-decoration:none">← 返回 Viraloom 官網</a>')
html = html.replace(anchor, back + "\n  " + anchor, 1)

out = site / "admin" / "index.html"
out.parent.mkdir(exist_ok=True)
out.write_text(html)
print("wrote", out, "from", src)
