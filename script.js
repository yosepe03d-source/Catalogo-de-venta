/* Escribe aquí el correo de Alicia para dirigir las consultas. */
const correoContacto = "";

const visor = document.querySelector(".visor");
if (visor && typeof visor.showModal === "function") {
  const enlaces = [...document.querySelectorAll(".obra-enlace")];
  const imagen = visor.querySelector(".visor-imagen");
  const titulo = visor.querySelector(".visor-titulo");
  let actual = 0;

  function mostrarObra(indice) {
    actual = (indice + enlaces.length) % enlaces.length;
    const nombre = enlaces[actual].querySelector("h2").textContent;
    imagen.src = enlaces[actual].href;
    imagen.alt = nombre;
    titulo.textContent = nombre;
  }

  enlaces.forEach((enlace, indice) => {
    enlace.addEventListener("click", (evento) => {
      if (evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;
      evento.preventDefault();
      mostrarObra(indice);
      visor.showModal();
    });
  });

  visor.querySelector(".cerrar").addEventListener("click", () => visor.close());
  visor.querySelector(".visor-anterior").addEventListener("click", () => mostrarObra(actual - 1));
  visor.querySelector(".visor-siguiente").addEventListener("click", () => mostrarObra(actual + 1));
  visor.addEventListener("click", (evento) => {
    if (evento.target === visor) visor.close();
  });
  visor.addEventListener("keydown", (evento) => {
    if (evento.key === "ArrowLeft" || evento.key === "ArrowRight") {
      evento.preventDefault();
      mostrarObra(actual + (evento.key === "ArrowRight" ? 1 : -1));
    }
  });
}

const formulario = document.querySelector("#form-contacto");
if (formulario) {
  const estado = document.querySelector("#estado-contacto");
  if (!correoContacto) {
    estado.textContent = "Se abrirá tu correo. Añade la dirección de Alicia como destinataria antes de enviar.";
  }
  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const datos = new FormData(formulario);
    const asunto = "Consulta sobre el catálogo de artes";
    const cuerpo = "Nombre: " + datos.get("nombre") + "\nCorreo: " + datos.get("correo") +
      "\n\n" + datos.get("mensaje");
    const destino = correoContacto ? encodeURIComponent(correoContacto).replace(/%40/g, "@") : "";
    window.location.href = "mailto:" + destino + "?subject=" + encodeURIComponent(asunto) +
      "&body=" + encodeURIComponent(cuerpo);
    estado.textContent = correoContacto
      ? "Revisa el borrador en tu aplicación de correo y envíalo desde allí."
      : "Revisa el borrador y añade la dirección de Alicia antes de enviarlo.";
  });
}
