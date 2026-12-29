"""Prepara las galerías nuevas y sus imágenes sin alterar los originales."""
from pathlib import Path
from PIL import Image, ImageOps
from html import escape
import json
import re
import unicodedata
from html import unescape

ROOT = Path(__file__).resolve().parents[1]

def preparar(fila, carpeta):
    fuente = ROOT / carpeta / fila
    destino = ROOT / "optimizadas" / carpeta
    destino.mkdir(parents=True, exist_ok=True)
    base = fuente.stem + "-" + fuente.suffix[1:].lower()
    with Image.open(fuente) as original:
        imagen = ImageOps.exif_transpose(original).convert("RGB")
        for tamaño, calidad in ((640, 78), (1600, 84)):
            salida = imagen.copy()
            salida.thumbnail((tamaño, tamaño), Image.Resampling.LANCZOS)
            salida.save(destino / f"{base}-{tamaño}.webp", "WEBP", quality=calidad, method=6)
    return [f"optimizadas/{carpeta}/{base}-{tamaño}.webp" for tamaño in (640, 1600)]

def tarjeta(nombre, rutas):
    grupo = ""
    if len(rutas) > 1:
        grupo = ' data-fotos="' + escape(json.dumps([r[1] for r in rutas], ensure_ascii=False), quote=True) + '"'
    pequeña, grande = rutas[0]
    return (f'            <article class="obra"{grupo}>\n'
            f'                <img src="{escape(pequeña)}" data-obra-grande="{escape(grande)}" '
            f'alt="{escape(nombre)}" loading="lazy" decoding="async">\n'
            f'                <h3>{escape(nombre)}</h3>\n'
            '            </article>\n')

def main():
    categorias = [
        ("Decorativos navideños", "decorativos-navidenos.html", "Adornos artesanales para celebrar la Navidad.", [
            ("Corona de Adviento", ["Corona de Adviento 1.jpeg", "Corona de Adviento 2.jpeg"]),
            ("Muñecos navideños", ["Muñecos navideños 1.jpeg", "Muñecos navideños 2.jpeg"]),
            ("Retablo navideño", ["Retablo navideño.jpeg"]),
        ]),
        ("Muñecas", "munecas.html", "Muñecas artesanales hechas a mano con detalle.", [
            ("Muñeca de pelo verde", ["Muñeca peli Verde.jpeg"]),
            ("Muñeca sentada", ["Muñeca sentada.jpeg"]),
        ]),
    ]
    plantilla = (ROOT / "amigurumis.html").read_text(encoding="utf-8")
    for titulo, pagina, descripcion, piezas in categorias:
        tarjetas = "\n".join(tarjeta(nombre, [preparar(f, titulo) for f in fotos])
                              for nombre, fotos in piezas)
        inicio = plantilla.index('    <!-- OBRAS DE AMIGURUMIS -->')
        fin = plantilla.index('    <!-- FOOTER -->', inicio)
        contenido = f'''    <main class="pagina-categoria">
        <div class="categoria-cabecera">
            <p class="categoria-etiqueta">Tipo</p>
            <h2>{titulo}</h2>
            <p>{descripcion}</p>
        </div>
        <div class="obras galeria-artesanal">
{tarjetas}
        </div>
        <div class="retorno-inicio">
            <a class="btn boton-inicio" href="index.html">Volver al inicio</a>
        </div>
    </main>

'''
        html = (plantilla[:inicio] + contenido + plantilla[fin:]).replace("Amigurumis | Catálogo", titulo + " | Catálogo")
        (ROOT / pagina).write_text(html, encoding="utf-8")

    nuevas = [
        ("Esferos decorados", "Esferos decorados.jpeg"),
        ("Muñeca", "Muñeca.jpeg"),
        ("Spider-Man", "Spiterman.jpeg"),
        ("Stitch", "Stitch.jpeg"),
    ]
    pagina = ROOT / "amigurumis.html"
    contenido = pagina.read_text(encoding="utf-8")
    nuevas_tarjetas = "\n".join(tarjeta(nombre, [preparar(f, "Amigurumis")]) for nombre, f in nuevas)
    marcador = '        <div class="retorno-inicio">'
    if 'alt="Esferos decorados"' not in contenido:
        posicion = contenido.rindex("        </div>", 0, contenido.index(marcador))
        contenido = contenido[:posicion] + nuevas_tarjetas + "\n" + contenido[posicion:]
    inicio = contenido.index('        <div class="obras galeria-amigurumis">')
    fin = contenido.index("\n        </div>", inicio)
    bloque = contenido[inicio:fin]
    tarjetas = re.findall(r'            <article class="obra".*?</article>', bloque, re.S)
    def nombre_ordenado(item):
        nombre = unescape(re.search(r"<h3>(.*?)</h3>", item).group(1))
        return "".join(c for c in unicodedata.normalize("NFD", nombre.lower())
                       if unicodedata.category(c) != "Mn")
    if tarjetas:
        bloque = bloque[:bloque.index('            <article class="obra"')] + "\n\n".join(
            sorted(tarjetas, key=nombre_ordenado))
        contenido = contenido[:inicio] + bloque + "\n" + contenido[fin:]
    pagina.write_text(contenido, encoding="utf-8")

if __name__ == "__main__":
    main()
