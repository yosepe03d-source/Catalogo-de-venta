"""Añade a las galerías las fotos nuevas de las carpetas de obras."""
from pathlib import Path
from PIL import Image, ImageOps
from html import escape, unescape
import re
import unicodedata

ROOT = Path(__file__).resolve().parents[1]
PAGINAS = {
    "Amigurumis": "amigurumis.html",
    "Muñecas": "munecas.html",
    "Decorativos navideños": "decorativos-navidenos.html",
    "Cuadros Tejidos": "cuadros.html",
}
NOMBRES = {
    "Abejas-llaveros": "Abejas llaveros",
    "Aguacate-llavero": "Aguacate llavero",
    "Muñeca peli naranja": "Muñeca de pelo naranja",
    "ratona navideña de tela": "Ratona navideña de tela",
}
ALIAS = {"Ultima cena-.jpg": "La ultima cena-jpg"}

def orden(texto):
    return "".join(c for c in unicodedata.normalize("NFD", texto.lower())
                   if unicodedata.category(c) != "Mn")

def preparar(fuente, carpeta):
    destino = ROOT / "optimizadas" / carpeta
    destino.mkdir(parents=True, exist_ok=True)
    base = fuente.stem + "-" + fuente.suffix[1:].lower()
    with Image.open(fuente) as original:
        imagen = ImageOps.exif_transpose(original).convert("RGB")
        for tamaño, calidad in ((640, 78), (1600, 84)):
            salida = imagen.copy()
            salida.thumbnail((tamaño, tamaño), Image.Resampling.LANCZOS)
            salida.save(destino / f"{base}-{tamaño}.webp", "WEBP", quality=calidad, method=6)
    return [(destino / f"{base}-{t}.webp").relative_to(ROOT).as_posix() for t in (640, 1600)]

def main():
    for carpeta, pagina in PAGINAS.items():
        archivo = ROOT / pagina
        texto = archivo.read_bytes().decode("utf-8")
        agregadas = []
        for fuente in sorted((ROOT / carpeta).iterdir()):
            if not fuente.is_file() or fuente.suffix.lower() not in {".jpg", ".jpeg", ".png", ".webp"}:
                continue
            base = ALIAS.get(fuente.name, fuente.stem + "-" + fuente.suffix[1:].lower())
            ruta = f"optimizadas/{carpeta}/{base}-640.webp"
            ruta_grande = f"optimizadas/{carpeta}/{base}-1600.webp"
            if ruta in unescape(texto) or ruta_grande in unescape(texto):
                continue
            pequeña, grande = preparar(fuente, carpeta)
            nombre = NOMBRES.get(fuente.stem, fuente.stem.replace("-", " ")[:1].upper() +
                                 fuente.stem.replace("-", " ")[1:])
            ficha = ""
            if carpeta == "Cuadros Tejidos":
                ficha = ('\n                <div class="ficha-obra">\n'
                         '                    <p>Técnica: Bordado guatemalteco</p>\n'
                         '                    <p>Autor: Alicia Vera</p>\n'
                         '                    <p class="precio-obra">Precio por consultar</p>\n'
                         '                </div>')
            agregadas.append(
                f'            <article class="obra">\n'
                f'                <img loading="lazy" decoding="async" src="{escape(pequeña)}" '
                f'data-obra-grande="{escape(grande)}" alt="{escape(nombre)}">\n'
                f'                <h3>{escape(nombre)}</h3>{ficha}\n'
                f'            </article>')
        if not agregadas:
            continue
        if carpeta == "Cuadros Tejidos":
            fin = texto.rindex("</article>") + len("</article>")
            texto = texto[:fin] + "\n\n" + "\n\n".join(agregadas) + texto[fin:]
        else:
            patron = re.compile(r'            <article class="obra".*?</article>', re.S)
            bloques = list(patron.finditer(texto))
            if not bloques:
                raise ValueError(f"No se encontraron tarjetas en {pagina}")
            obras = [m.group() for m in bloques] + agregadas
            obras.sort(key=lambda b: orden(unescape(re.search(r"<h3>(.*?)</h3>", b, re.S).group(1).strip())))
            texto = texto[:bloques[0].start()] + "\n\n".join(obras) + texto[bloques[-1].end():]
        archivo.write_bytes(texto.encode("utf-8"))
        print(f"{carpeta}: {len(agregadas)} imágenes añadidas")

if __name__ == "__main__":
    main()
