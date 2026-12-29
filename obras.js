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
    '<div class="visor-media">',
    '<img class="visor-foto" alt="">',
    '<p class="estado-foto" role="status"></p>',
    '<div class="visor-fotos" hidden>',
    '<button type="button" class="foto-anterior" aria-label="Foto anterior">←</button>',
    '<span class="foto-contador" aria-live="polite"></span>',
    '<button type="button" class="foto-siguiente" aria-label="Foto siguiente">→</button>',
    '</div></div>',
    '<div class="visor-detalle">',
    '<h2 id="titulo-visor-obra"></h2>',
    '<div class="visor-ficha"></div>',
    '<a class="btn contactar-visor">Contactar por esta obra</a>',
    '</div></div>'
  ].join("");
  document.body.appendChild(visor);

  let foto = visor.querySelector(".visor-foto");
  const titulo = visor.querySelector("h2");
  const detalle = visor.querySelector(".visor-ficha");
  const whatsapp = visor.querySelector(".contactar-visor");
  const controlesFotos = visor.querySelector(".visor-fotos");
  const contadorFotos = visor.querySelector(".foto-contador");
  const estadoFoto = visor.querySelector(".estado-foto");
  let fotosActuales = [];
  let fotoActual = 0;
  let solicitudFoto = 0;
  let prepararWhatsApp = () => {};

  function mostrarFoto(indice) {
    if (!fotosActuales.length) return;
    fotoActual = (indice % fotosActuales.length + fotosActuales.length) % fotosActuales.length;
    const direccion = fotosActuales[fotoActual];
    const solicitud = ++solicitudFoto;
    contadorFotos.textContent = (fotoActual + 1) + " / " + fotosActuales.length;
    prepararWhatsApp(direccion);

    // Cada foto se carga en un elemento nuevo para evitar mostrar la anterior.
    const siguiente = new Image();
    siguiente.className = "visor-foto";
    siguiente.alt = titulo.textContent + " · Foto " + (fotoActual + 1);
    siguiente.onload = () => {
      if (solicitud !== solicitudFoto) return;
      foto.replaceWith(siguiente);
      foto = siguiente;
      estadoFoto.textContent = "";
    };
    siguiente.onerror = () => {
      if (solicitud !== solicitudFoto) return;
      estadoFoto.textContent = "No se pudo cargar esta foto. Intenta de nuevo.";
    };
    estadoFoto.textContent = "Cargando foto…";
    foto.style.visibility = "hidden";
    siguiente.src = direccion;
  }

  visor.querySelector(".foto-anterior").addEventListener("click", () => mostrarFoto(fotoActual - 1));
  visor.querySelector(".foto-siguiente").addEventListener("click", () => mostrarFoto(fotoActual + 1));
  const media = visor.querySelector(".visor-media");
  let inicioToque = null;
  media.addEventListener("touchstart", (evento) => {
    inicioToque = evento.changedTouches[0].clientX;
  }, { passive: true });
  media.addEventListener("touchend", (evento) => {
    if (inicioToque === null || fotosActuales.length < 2) return;
    const distancia = evento.changedTouches[0].clientX - inicioToque;
    inicioToque = null;
    if (Math.abs(distancia) > 50) mostrarFoto(fotoActual + (distancia < 0 ? 1 : -1));
  }, { passive: true });
  media.addEventListener("touchcancel", () => { inicioToque = null; });
  visor.addEventListener("keydown", (evento) => {
    if (fotosActuales.length > 1 && ["ArrowLeft", "ArrowRight"].includes(evento.key)) {
      evento.preventDefault();
      mostrarFoto(fotoActual + (evento.key === "ArrowRight" ? 1 : -1));
    }
  });
  visor.querySelector(".cerrar-visor").addEventListener("click", () => visor.close());
  visor.addEventListener("click", (evento) => {
    if (evento.target === visor) visor.close();
  });

  tarjetas.forEach((tarjeta) => {
    const imagen = tarjeta.querySelector("img");
    const nombre = tarjeta.querySelector("h3");
    const ficha = tarjeta.querySelector(".ficha-obra");
    if (!imagen || !nombre) return;

    let rutas = [];
    try {
      rutas = JSON.parse(tarjeta.dataset.fotos || "[]");
    } catch {
      rutas = [];
    }
    if (!Array.isArray(rutas) || !rutas.length) {
      rutas = [imagen.getAttribute("data-obra-grande") || imagen.getAttribute("data-original") || imagen.getAttribute("src")];
    }
    const datos = {
      nombre: nombre.textContent.trim(),
      fotos: rutas.map((ruta) => new URL(ruta, document.baseURI).href)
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
    if (tarjeta.closest(".galeria-amigurumis, .galeria-artesanal")) {
      botonImagen.style.setProperty("--foto-fondo", "url(" + JSON.stringify(imagen.src) + ")");
    }
    imagen.replaceWith(botonImagen);
    botonImagen.appendChild(imagen);

    function abrirObra() {
      titulo.textContent = datos.nombre;
      detalle.replaceChildren();
      if (ficha) detalle.appendChild(ficha.cloneNode(true));
      const vendido = Boolean(
        tarjeta.closest(".galeria-cuadros") &&
        /\bvendid[oa]s?\b/i.test(ficha?.querySelector(".precio-obra")?.textContent || "")
      );
      whatsapp.hidden = vendido;
      whatsapp.style.display = vendido ? "none" : "";
      if (vendido) whatsapp.removeAttribute("href");
      fotosActuales = datos.fotos;
      controlesFotos.hidden = fotosActuales.length < 2;
      prepararWhatsApp = (direccion) => {
        if (vendido) return;
        const mensaje = [
          "🎨 *Consulta sobre una obra*",
          "",
          "📂 *Categoría:* " + categoria,
          "🖼️ *Obra:* " + datos.nombre,
          "",
          "💬 Estoy interesado en esta obra. ¿Me puedes compartir más información?"
        ];
        const urlImagen = new URL(direccion);
        if (/^https?:$/.test(urlImagen.protocol) &&
            !["localhost", "127.0.0.1"].includes(urlImagen.hostname)) {
          mensaje.push("", "🖼️ Imagen: " + urlImagen.href);
        }
        whatsapp.href = "https://wa.me/" + telefono + "?text=" +
          encodeURIComponent(mensaje.join(String.fromCharCode(10)));
      };
      mostrarFoto(0);
      visor.showModal();
    }

    boton.addEventListener("click", abrirObra);
    botonImagen.addEventListener("click", abrirObra);
  });
})();
