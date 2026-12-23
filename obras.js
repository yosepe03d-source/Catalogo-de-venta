(() => {
  const tarjetas = [...document.querySelectorAll(".obra")];
  if (!tarjetas.length || typeof HTMLDialogElement === "undefined" ||
      typeof HTMLDialogElement.prototype.showModal !== "function") return;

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
      </div>
    </div>`;
  document.body.appendChild(visor);

  const foto = visor.querySelector(".visor-foto");
  const titulo = visor.querySelector("h2");
  const detalle = visor.querySelector(".visor-ficha");
  visor.querySelector(".cerrar-visor").addEventListener("click", () => visor.close());
  visor.addEventListener("click", (evento) => {
    if (evento.target === visor) visor.close();
  });

  tarjetas.forEach((tarjeta) => {
    const imagen = tarjeta.querySelector("img");
    const nombre = tarjeta.querySelector("h3");
    const ficha = tarjeta.querySelector(".ficha-obra");
    if (!imagen || !nombre) return;

    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "btn ver-obra";
    boton.textContent = "Ver obra";
    boton.setAttribute("aria-label", "Ver obra: " + nombre.textContent.trim());
    nombre.insertAdjacentElement("afterend", boton);
    tarjeta.classList.add("con-visor");

    const botonImagen = document.createElement("button");
    botonImagen.type = "button";
    botonImagen.className = "abrir-imagen-obra";
    botonImagen.setAttribute("aria-label", "Ver imagen y ficha: " + nombre.textContent.trim());
    imagen.replaceWith(botonImagen);
    botonImagen.appendChild(imagen);

    function abrirObra() {
      titulo.textContent = nombre.textContent.trim();
      foto.alt = titulo.textContent;
      foto.src = imagen.getAttribute("src").replace("img/cuadradas/", "img A/");
      foto.onerror = () => {
        foto.onerror = null;
        foto.src = imagen.src;
      };
      detalle.replaceChildren();
      if (ficha) {
        const copia = ficha.cloneNode(true);
        detalle.appendChild(copia);
      }
      visor.showModal();
    }

    boton.addEventListener("click", abrirObra);
    botonImagen.addEventListener("click", abrirObra);
  });
})();
