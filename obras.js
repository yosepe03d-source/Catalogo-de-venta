(() => {
  const tarjetas = [...document.querySelectorAll(".obra")];
  const vacio = document.querySelector(".catalogo-vacio");
  if (vacio) vacio.hidden = tarjetas.length > 0;
  if (!tarjetas.length || typeof HTMLDialogElement === "undefined" ||
      typeof HTMLDialogElement.prototype.showModal !== "function") return;

  const telefono = "573115274785";
  const categoria = document.querySelector(".categoria-cabecera h2")?.textContent.trim() || "Catálogo";
  const visor = document.createElement("dialog");
  visor.className = "visor-obra";
  visor.setAttribute("aria-labelledby", "titulo-visor-obra");
  visor.innerHTML = [
    '<button type="button" class="cerrar-visor" aria-label="Cerrar obra">×</button>',
    '<div class="visor-contenido">',
    '<img class="visor-foto" alt="">',
    '<div class="visor-detalle">',
    '<h2 id="titulo-visor-obra"></h2>',
    '<div class="visor-ficha"></div>',
    '<a class="btn contactar-visor">Contactar por esta obra</a>',
    '</div></div>'
  ].join("");
  document.body.appendChild(visor);

  const foto = visor.querySelector(".visor-foto");
  const titulo = visor.querySelector("h2");
  const detalle = visor.querySelector(".visor-ficha");
  const whatsapp = visor.querySelector(".contactar-visor");
  visor.querySelector(".cerrar-visor").addEventListener("click", () => visor.close());
  visor.addEventListener("click", (evento) => {
    if (evento.target === visor) visor.close();
  });

  tarjetas.forEach((tarjeta) => {
    const imagen = tarjeta.querySelector("img");
    const nombre = tarjeta.querySelector("h3");
    const ficha = tarjeta.querySelector(".ficha-obra");
    if (!imagen || !nombre) return;

    const datos = {
      nombre: nombre.textContent.trim(),
      imagen: new URL(imagen.getAttribute("data-original") || imagen.getAttribute("src"), document.baseURI).href
    };

    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "btn ver-obra";
    boton.textContent = "Ver obra";
    boton.setAttribute("aria-label", "Ver obra: " + datos.nombre);
    nombre.insertAdjacentElement("afterend", boton);
    tarjeta.classList.add("con-visor");

    const botonImagen = document.createElement("button");
    botonImagen.type = "button";
    botonImagen.className = "abrir-imagen-obra";
    botonImagen.setAttribute("aria-label", "Ver imagen y ficha: " + datos.nombre);
    imagen.replaceWith(botonImagen);
    botonImagen.appendChild(imagen);

    function abrirObra() {
      titulo.textContent = datos.nombre;
      foto.alt = datos.nombre;
      foto.onerror = () => {
        foto.onerror = null;
        foto.src = imagen.src;
      };
      foto.src = datos.imagen;
      detalle.replaceChildren();
      if (ficha) detalle.appendChild(ficha.cloneNode(true));

      const mensaje = [
        "🎨 *Consulta sobre una obra*",
        "",
        "📂 *Categoría:* " + categoria,
        "🖼️ *Obra:* " + datos.nombre,
        "",
        "💬 Estoy interesado en esta obra. ¿Me puedes compartir más información?"
      ];
      const urlImagen = new URL(datos.imagen);
      if (/^https?:$/.test(urlImagen.protocol) &&
          !["localhost", "127.0.0.1"].includes(urlImagen.hostname)) {
        mensaje.push("", "🖼️ Imagen: " + urlImagen.href);
      }
      whatsapp.href = "https://wa.me/" + telefono + "?text=" +
        encodeURIComponent(mensaje.join(String.fromCharCode(10)));
      visor.showModal();
    }

    boton.addEventListener("click", abrirObra);
    botonImagen.addEventListener("click", abrirObra);
  });
})();
