"""Genera imágenes WebP del catálogo sin modificar los originales."""
from pathlib import Path
from PIL import Image, ImageOps
import html

ROOT = Path(__file__).resolve().parents[1]
FOLDERS = ("Amigurumis", "Cuadros Tejidos", "Fondo", "img")
EXTENSIONS = {".jpg", ".jpeg", ".png"}

def main():
    pages = list(ROOT.glob("*.html"))
    texts = {page: page.read_bytes().decode("utf-8") for page in pages}
    count = 0
    for folder in FOLDERS:
        for source in (ROOT / folder).iterdir():
            if not source.is_file() or source.suffix.lower() not in EXTENSIONS:
                continue
            original = source.relative_to(ROOT).as_posix()
            stem = source.stem + "-" + source.suffix[1:].lower()
            target_dir = ROOT / "optimizadas" / folder
            large = (target_dir / f"{stem}-1600.webp").relative_to(ROOT).as_posix()
            if not any(original in html.unescape(text) or large in html.unescape(text)
                       for text in texts.values()):
                continue
            target_dir.mkdir(parents=True, exist_ok=True)
            with Image.open(source) as image:
                image = ImageOps.exif_transpose(image)
                image = image.convert("RGBA" if "A" in image.getbands() or "transparency" in image.info else "RGB")
                for size, quality in ((640, 78), (1600, 84)):
                    output = target_dir / f"{stem}-{size}.webp"
                    resized = image.copy()
                    resized.thumbnail((size, size), Image.Resampling.LANCZOS)
                    resized.save(output, "WEBP", quality=quality, method=6)
            small = (target_dir / f"{stem}-640.webp").relative_to(ROOT).as_posix()
            large = (target_dir / f"{stem}-1600.webp").relative_to(ROOT).as_posix()
            for page, text in texts.items():
                # Las listas de fotos del visor usan el tamaño grande.
                text = text.replace(html.escape(original, quote=True), large)
                text = text.replace(original, large)
                # Las imágenes visibles usan el tamaño pequeño por defecto.
                text = text.replace('src="' + large + '"', 'src="' + small + '" data-obra-grande="' + large + '"')
                texts[page] = text
            count += 1
    for page, text in texts.items():
        page.write_bytes(text.encode("utf-8"))
    print(f"{count} imágenes optimizadas")

if __name__ == "__main__":
    main()
