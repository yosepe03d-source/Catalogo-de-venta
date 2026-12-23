/* Categorias al desplazarse */
const zonaCatalogo = document.getElementById("categorias");
const categorias = [...document.querySelectorAll(".diapositiva")];
const puntos = document.getElementById("puntos");

if (zonaCatalogo && categorias.length && puntos) {
    const controles = zonaCatalogo.querySelector(".controles");
    zonaCatalogo.querySelector(".catalogo-fijo").prepend(controles);
    const botones = [];
    let actual = 0;
    let pendiente = false;

    function irACategoria(indice) {
        const destino = (indice + categorias.length) % categorias.length;
        const reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        categorias[destino].scrollIntoView({ behavior: reducir ? "auto" : "smooth", block: "start" });
    }

    function marcarCategoria(indice) {
        actual = indice;
        botones.forEach((boton, posicion) => {
            boton.classList.toggle("activo", posicion === indice);
            boton.setAttribute("aria-pressed", String(posicion === indice));
        });
    }

    categorias.forEach((categoria, indice) => {
        categoria.classList.remove("activa", "saliendo");
        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "punto";
        boton.setAttribute("aria-label", "Ir a " + categoria.dataset.slide);
        boton.addEventListener("click", () => irACategoria(indice));
        puntos.appendChild(boton);
        botones.push(boton);
    });
    marcarCategoria(0);
    document.getElementById("btn-siguiente").addEventListener("click", () => irACategoria(actual + 1));
    document.getElementById("btn-anterior").addEventListener("click", () => irACategoria(actual - 1));

    if ("IntersectionObserver" in window &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const observador = new IntersectionObserver((entradas, observer) => {
            entradas.forEach((entrada) => {
                if (entrada.isIntersecting) {
                    entrada.target.classList.add("en-vista");
                    observer.unobserve(entrada.target);
                }
            });
        }, { threshold: 0.08 });
        zonaCatalogo.classList.add("con-animacion");
        categorias.forEach((categoria) => observador.observe(categoria));
    }

    function actualizarPosicion() {
        const referencia = document.querySelector("header").offsetHeight + 24;
        let indice = 0;
        categorias.forEach((categoria, posicion) => {
            if (categoria.getBoundingClientRect().top <= referencia + 80) indice = posicion;
        });
        marcarCategoria(indice);
        pendiente = false;
    }
    window.addEventListener("scroll", () => {
        if (!pendiente) {
            pendiente = true;
            window.requestAnimationFrame(actualizarPosicion);
        }
    }, { passive: true });
    actualizarPosicion();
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
