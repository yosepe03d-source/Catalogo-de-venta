(() => {
  const tarjetas = [...document.querySelectorAll(".obra")];
  if (!tarjetas.length || typeof HTMLDialogElement === "undefined" ||
      typeof HTMLDialogElement.prototype.showModal !== "function") return;

  const telefono = "573115274785";
  const categoria = document.querySelector(".categoria-cabecera h2")?.textContent.trim() || "Catálogo";
  const visor = document.createElement("dialog");
  visor.className = "visor-obra";
  visor.setAttribute("aria-labelledby", "titulo-visor-obra");
  visor.innerHTML = `
    <button type="button" class="cerrar-visor" aria-label="Cerrar obra">×</button>
    <div class="visor-contenido">
      <img class="visor-foto" alt="">
      <div class="visor-detalle">
        <h2 id="titulo-visor-obra"></h2>
        <div class="visor-ficha"></div>
        <button type="button" class="btn contactar-visor">Contactar por esta obra</button>
      </div>
    </div>`;
  document.body.appendChild(visor);

  const contacto = document.createElement("dialog");
  contacto.className = "visor-obra contacto-obra-dialog";
  contacto.setAttribute("aria-labelledby", "titulo-contacto-obra");
  contacto.innerHTML = `
    <button type="button" class="cerrar-visor" aria-label="Cerrar contacto">×</button>
    <h2 id="titulo-contacto-obra">Consultar esta obra</h2>
    <img class="contacto-obra-foto" alt="">
    <p class="contacto-obra-nombre"></p>
    <p class="contacto-obra-estado" role="status"></p>
    <div class="contacto-obra-acciones">
      <button type="button" class="btn compartir-obra" hidden>Compartir imagen y mensaje</button>
      <a class="btn whatsapp-obra">Abrir WhatsApp</a>
      <a class="descargar-obra" download>Guardar imagen para adjuntarla</a>
    </div>`;
  document.body.appendChild(contacto);

  const foto = visor.querySelector(".visor-foto");
  const titulo = visor.querySelector("h2");
  const detalle = visor.querySelector(".visor-ficha");
  const fotoContacto = contacto.querySelector(".contacto-obra-foto");
  const nombreContacto = contacto.querySelector(".contacto-obra-nombre");
  const estado = contacto.querySelector(".contacto-obra-estado");
  const compartir = contacto.querySelector(".compartir-obra");
  const whatsapp = contacto.querySelector(".whatsapp-obra");
  const descargar = contacto.querySelector(".descargar-obra");
  let seleccion = null;
  let archivo = null;
  let mensajeActual = "";

  [visor, contacto].forEach((dialogo) => {
    dialogo.querySelector(".cerrar-visor").addEventListener("click", () => dialogo.close());
    dialogo.addEventListener("click", (evento) => {
      if (evento.target === dialogo) dialogo.close();
    });
  });

  async function abrirContacto(datos) {
    seleccion = datos;
    archivo = null;
    compartir.hidden = true;
    fotoContacto.src = datos.imagen;
    fotoContacto.alt = datos.nombre;
    nombreContacto.textContent = categoria + " · " + datos.nombre;
    mensajeActual = [
      "🎨 *Consulta sobre una obra*",
      "",
      "📂 *Categoría:* " + categoria,
      "🖼️ *Obra:* " + datos.nombre,
      "",
      "💬 Estoy interesado en esta obra. ¿Me puedes compartir más información?"
    ].join(String.fromCharCode(10));

    const urlImagen = new URL(datos.imagen, document.baseURI);
    const enlacePublico = /^https?:$/.test(urlImagen.protocol) &&
      !["localhost", "127.0.0.1"].includes(urlImagen.hostname);
    const textoDirecto = mensajeActual + (enlacePublico
      ? String.fromCharCode(10, 10) + "🖼️ Imagen: " + urlImagen.href : "");
    whatsapp.href = "https://wa.me/" + telefono + "?text=" + encodeURIComponent(textoDirecto);
    descargar.href = urlImagen.href;
    descargar.download = datos.nombre + ".jpg";
    estado.textContent = "WhatsApp abrirá el chat de Alicia. Si deseas adjuntar el archivo, también puedes guardarlo y añadirlo al chat.";
    contacto.showModal();

    if (!navigator.share || !navigator.canShare) return;
    try {
      const respuesta = await fetch(urlImagen.href);
      if (!respuesta.ok) return;
      const blob = await respuesta.blob();
      if (seleccion !== datos) return;
      const candidato = new File([blob], "obra.jpg", { type: blob.type || "image/jpeg" });
      if (navigator.canShare({ files: [candidato] })) {
        archivo = candidato;
        compartir.hidden = false;
        estado.textContent = "Para adjuntar la imagen, pulsa Compartir y elige WhatsApp y el chat de Alicia (+57 311 527 4785).";
      }
    } catch {
      // El enlace directo sigue disponible si no se puede preparar el archivo.
    }
  }

  compartir.addEventListener("click", async () => {
    if (!archivo) return;
    try {
      await navigator.share({ files: [archivo], text: mensajeActual });
    } catch (error) {
      if (error.name !== "AbortError") {
        estado.textContent = "No se pudo compartir el archivo. Usa Abrir WhatsApp y adjunta la imagen desde el chat.";
      }
    }
  });

  visor.querySelector(".contactar-visor").addEventListener("click", () => {
    if (seleccionVisor) abrirContacto(seleccionVisor);
  });
  let seleccionVisor = null;

  tarjetas.forEach((tarjeta) => {
    const imagen = tarjeta.querySelector("img");
    const nombre = tarjeta.querySelector("h3");
    const ficha = tarjeta.querySelector(".ficha-obra");
    if (!imagen || !nombre) return;

    const datos = {
      nombre: nombre.textContent.trim(),
      imagen: new URL(imagen.getAttribute("src").replace("img/cuadradas/", "img A/"), document.baseURI).href
    };

    const acciones = document.createElement("div");
    acciones.className = "acciones-obra";
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "btn ver-obra";
    boton.textContent = "Ver obra";
    boton.setAttribute("aria-label", "Ver obra: " + datos.nombre);
    const contactar = document.createElement("button");
    contactar.type = "button";
    contactar.className = "btn contactar-obra";
    contactar.textContent = "Contactar";
    contactar.setAttribute("aria-label", "Contactar por " + datos.nombre);
    acciones.append(boton, contactar);
    nombre.insertAdjacentElement("afterend", acciones);
    tarjeta.classList.add("con-visor");

    const botonImagen = document.createElement("button");
    botonImagen.type = "button";
    botonImagen.className = "abrir-imagen-obra";
    botonImagen.setAttribute("aria-label", "Ver imagen y ficha: " + datos.nombre);
    imagen.replaceWith(botonImagen);
    botonImagen.appendChild(imagen);

    function abrirObra() {
      seleccionVisor = datos;
      titulo.textContent = datos.nombre;
      foto.alt = datos.nombre;
      foto.onerror = () => {
        foto.onerror = null;
        foto.src = imagen.src;
      };
      foto.src = datos.imagen;
      detalle.replaceChildren();
      if (ficha) detalle.appendChild(ficha.cloneNode(true));
      visor.showModal();
    }

    boton.addEventListener("click", abrirObra);
    botonImagen.addEventListener("click", abrirObra);
    contactar.addEventListener("click", () => abrirContacto(datos));
  });
})();
