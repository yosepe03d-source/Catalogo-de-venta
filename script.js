/* Catalogo de categorias */
const zonaCatalogo = document.getElementById("categorias");
const categorias = [...document.querySelectorAll(".diapositiva")];
const puntos = document.getElementById("puntos");

if (zonaCatalogo && categorias.length && puntos) {
    let actual = 0;
    let tiempoSalida;
    const botones = [];

    function mostrarCategoria(indice) {
        const destino = (indice + categorias.length) % categorias.length;
        if (destino !== actual) {
            window.clearTimeout(tiempoSalida);
            const anterior = categorias[actual];
            const direccion = indice > actual ? 1 : -1;
            zonaCatalogo.style.setProperty("--entrada-x", (direccion * 36) + "px");
            zonaCatalogo.style.setProperty("--salida-x", (-direccion * 36) + "px");
            categorias.forEach((categoria) => {
                categoria.classList.remove("activa", "saliendo", "en-vista");
                categoria.inert = true;
            });
            anterior.classList.add("saliendo");
            categorias[destino].classList.add("activa");
            categorias[destino].inert = false;
            actual = destino;
            tiempoSalida = window.setTimeout(() => anterior.classList.remove("saliendo"), 360);
        }
        botones.forEach((boton, posicion) => {
            boton.classList.toggle("activo", posicion === actual);
            boton.setAttribute("aria-pressed", String(posicion === actual));
        });
    }

    categorias.forEach((categoria, indice) => {
        categoria.inert = indice !== 0;
        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "punto";
        boton.setAttribute("aria-label", "Ir a " + categoria.dataset.slide);
        boton.addEventListener("click", () => mostrarCategoria(indice));
        puntos.appendChild(boton);
        botones.push(boton);
    });
    mostrarCategoria(0);
    document.getElementById("btn-siguiente").addEventListener("click", () => mostrarCategoria(actual + 1));
    document.getElementById("btn-anterior").addEventListener("click", () => mostrarCategoria(actual - 1));
    zonaCatalogo.addEventListener("keydown", (evento) => {
        if (evento.key === "ArrowRight" || evento.key === "ArrowLeft") {
            evento.preventDefault();
            mostrarCategoria(actual + (evento.key === "ArrowRight" ? 1 : -1));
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
            mostrarCategoria(actual + (dx < 0 ? 1 : -1));
        }
    }, { passive: true });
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
