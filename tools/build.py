"""Build the self-contained browser demo and Xiaohongshu offline package."""
import base64
import io
import re
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / "app"
DIST = ROOT / "dist"
VERSION = "2.10.1"
MIME = {".png": "image/png", ".jpg": "image/jpeg"}


def as_data_uri(name):
    path = APP / name
    encoded = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{MIME[path.suffix]};base64,{encoded}"


def build():
    page = (APP / "index.html").read_text(encoding="utf-8")
    script_tag = re.compile(r'<script defer src="\./([^"]+\.js)"></script>')
    scripts = script_tag.findall(page)
    assets = {"index.html", "style.css", "poster.jpg", *scripts}
    css = (APP / "style.css").read_text(encoding="utf-8")
    page = page.replace('<link rel="stylesheet" href="./style.css">', f"<style>{css}</style>")
    page = page.replace("./poster.jpg", as_data_uri("poster.jpg"))
    page = script_tag.sub("", page)

    inline = []
    for name in scripts:
        source = (APP / name).read_text(encoding="utf-8")
        # The runtime uses quoted relative paths for the examples and room plates.
        for image in sorted(set(re.findall(r"""['"]\./([^'"]+\.(?:png|jpg))['"]""", source))):
            assets.add(image)
            source = source.replace(f"./{image}", as_data_uri(image))
        inline.append(f"<script>{source}</script>")
    page = page.replace("</body>", "\n".join(inline) + "</body>")
    page = page.replace('<button id="dismiss">',
                        '<a id="download" download="今年入藏.jpg">下载高清图</a><button id="dismiss">')

    buffer = io.BytesIO()
    with ZipFile(buffer, "w") as archive:
        for name in sorted(assets):
            item = ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
            item.compress_type = ZIP_DEFLATED
            archive.writestr(item, (APP / name).read_bytes())
    if len(buffer.getvalue()) > 10 * 1024 * 1024:
        raise ValueError("The package exceeds the 10 MiB limit")
    with ZipFile(buffer) as archive:
        if archive.testzip() is not None:
            raise ValueError("ZIP integrity check failed")

    DIST.mkdir(exist_ok=True)
    package = DIST / f"year-in-cards-{VERSION}.zip"
    package.write_bytes(buffer.getvalue())
    (DIST / "year-in-cards.html").write_text(page, encoding="utf-8")
    print(f"{package.name}: {package.stat().st_size:,} bytes, {len(assets)} files")
    print("Browser demo: dist/year-in-cards.html")


if __name__ == "__main__":
    build()
