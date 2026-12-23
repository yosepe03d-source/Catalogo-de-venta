/* Categorias */
const zonaCatalogo = document.getElementById("categorias");
const diapositivas = [...document.querySelectorAll(".diapositiva")];
const puntos = document.getElementById("puntos");
let indiceActual = 0;

let tiempoAnimacion;

function mostrarCategoria(indice) {
    if (!diapositivas.length) return;
    const destino = (indice + diapositivas.length) % diapositivas.length;

    if (destino !== indiceActual) {
        const anterior = diapositivas[indiceActual];
        const siguiente = diapositivas[destino];
        const direccion = indice > indiceActual ? 1 : -1;
        window.clearTimeout(tiempoAnimacion);
        diapositivas.forEach((diapositiva) => {
            diapositiva.classList.remove("saliendo", "activa");
            diapositiva.inert = true;
        });
        zonaCatalogo.style.setProperty("--entrada-x", (direccion * 36) + "px");
        zonaCatalogo.style.setProperty("--salida-x", (-direccion * 36) + "px");
        anterior.classList.add("saliendo");
        siguiente.classList.add("activa");
        siguiente.inert = false;
        indiceActual = destino;
        tiempoAnimacion = window.setTimeout(() => {
            anterior.classList.remove("saliendo");
        }, 360);
    }

    if (puntos) {
        [...puntos.children].forEach((punto, posicion) => {
            punto.classList.toggle("activo", posicion === indiceActual);
            punto.setAttribute("aria-pressed", String(posicion === indiceActual));
        });
    }
}

if (zonaCatalogo && puntos) {
    diapositivas.forEach((diapositiva, indice) => {
        const punto = document.createElement("button");
        punto.type = "button";
        punto.className = "punto";
        punto.setAttribute("aria-label", "Ir a " + diapositiva.dataset.slide);
        punto.addEventListener("click", () => mostrarCategoria(indice));
        puntos.appendChild(punto);
    });
    document.getElementById("btn-siguiente").addEventListener("click", () => mostrarCategoria(indiceActual + 1));
    document.getElementById("btn-anterior").addEventListener("click", () => mostrarCategoria(indiceActual - 1));
    zonaCatalogo.addEventListener("keydown", (evento) => {
        if (evento.key === "ArrowRight" || evento.key === "ArrowLeft") {
            evento.preventDefault();
            mostrarCategoria(indiceActual + (evento.key === "ArrowRight" ? 1 : -1));
        }
    });
    let inicioX = 0;
    let inicioY = 0;
    const escenario = document.getElementById("escenario");
    escenario.addEventListener("touchstart", (evento) => {
        inicioX = evento.changedTouches[0].clientX;
        inicioY = evento.changedTouches[0].clientY;
    }, { passive: true });
    escenario.addEventListener("touchend", (evento) => {
        const dx = evento.changedTouches[0].clientX - inicioX;
        const dy = evento.changedTouches[0].clientY - inicioY;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
            mostrarCategoria(indiceActual + (dx < 0 ? 1 : -1));
        }
    }, { passive: true });
    mostrarCategoria(0);
}

/* ENVIAR MENSAJE */
function enviarMensaje(evento) {
    evento.preventDefault();
    alert("Mensaje enviado. Gracias por escribirnos.");
    evento.target.reset();
}

/* Historia de portada */
const abrirHistoria = document.querySelector(".historia-abrir");
const cerrarHistoria = document.querySelector(".historia-cerrar");
const textoHistoria = document.getElementById("historia-ampliada");

if (abrirHistoria && cerrarHistoria && textoHistoria) {
    abrirHistoria.addEventListener("click", () => {
        textoHistoria.hidden = false;
        abrirHistoria.hidden = true;
        abrirHistoria.setAttribute("aria-expanded", "true");
        cerrarHistoria.focus({ preventScroll: true });
    });
    cerrarHistoria.addEventListener("click", () => {
        textoHistoria.hidden = true;
        abrirHistoria.hidden = false;
        abrirHistoria.setAttribute("aria-expanded", "false");
        abrirHistoria.focus({ preventScroll: true });
    });
}
