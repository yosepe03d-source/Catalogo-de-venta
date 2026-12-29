"""Actualiza las versiones web de Cuadros Tejidos desde las fotos originales."""
from pathlib import Path
from PIL import Image, ImageOps
import hashlib
import re

ROOT = Path(__file__).resolve().parents[1]
ORIGINALES = ROOT / "Cuadros Tejidos"
WEB = ROOT / "optimizadas" / "Cuadros Tejidos"
# Esta obra conserva su dirección anterior en el catálogo.
NOMBRES = {"La ultima cena-jpg": "Ultima cena-.jpg"}

def main():
    fuentes = {f"{p.stem}-{p.suffix[1:].lower()}": p
               for p in ORIGINALES.iterdir()
               if p.is_file() and p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}}
    versiones = {}
    utilizadas = set()
    for miniatura in sorted(WEB.glob("*-640.webp")):
        base = miniatura.name.removesuffix("-640.webp")
        fuente = ORIGINALES / NOMBRES[base] if base in NOMBRES else fuentes.get(base)
        if not fuente or not fuente.is_file():
            raise FileNotFoundError(f"No se encontró el original de {base}")
        utilizadas.add(fuente)
        huella = hashlib.sha256(fuente.read_bytes()).hexdigest()[:12]
        with Image.open(fuente) as original:
            imagen = ImageOps.exif_transpose(original).convert("RGB")
            for tamaño, calidad in ((640, 78), (1600, 84)):
                salida = imagen.copy()
                salida.thumbnail((tamaño, tamaño), Image.Resampling.LANCZOS)
                destino = WEB / f"{base}-{tamaño}.webp"
                salida.save(destino, "WEBP", quality=calidad, method=6)
                ruta = destino.relative_to(ROOT).as_posix()
                versiones[ruta] = huella
    patron = re.compile(r'(optimizadas/Cuadros Tejidos/[^"]+?\.webp)(?:\?v=[^"]*)?')
    for pagina in ROOT.glob("*.html"):
        texto = pagina.read_bytes().decode("utf-8")
        actualizado = patron.sub(lambda m: m.group(1) + "?v=" + versiones[m.group(1)]
                                 if m.group(1) in versiones else m.group(0), texto)
        if actualizado != texto:
            pagina.write_bytes(actualizado.encode("utf-8"))
    print(f"{len(utilizadas)} obras sincronizadas.")
    for fuente in sorted(set(fuentes.values()) - utilizadas):
        print(f"Original sin ficha: {fuente.name}")

if __name__ == "__main__":
    main()
