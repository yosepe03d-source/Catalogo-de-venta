/* Catalogo de categorias */
const zonaCatalogo = document.getElementById("categorias");
const categorias = [...document.querySelectorAll(".diapositiva")];
const puntos = document.getElementById("puntos");

if (zonaCatalogo && categorias.length && puntos) {
    let actual = 0;
    let tiempoSalida;
    let bloqueoScroll = false;
    let tiempoBloqueo;
    const botones = [];

    function bloquearScrollCatalogo() {
        bloqueoScroll = true;
        window.clearTimeout(tiempoBloqueo);
        tiempoBloqueo = window.setTimeout(() => {
            bloqueoScroll = false;
            actualizarDesdeScroll();
        }, 700);
    }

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

    const fijo = zonaCatalogo.querySelector(".catalogo-fijo");
    const recorrido = document.createElement("div");
    recorrido.className = "recorrido-catalogo";
    recorrido.setAttribute("aria-hidden", "true");
    zonaCatalogo.appendChild(recorrido);
    zonaCatalogo.style.setProperty("--total-categorias", categorias.length);
    zonaCatalogo.classList.add("con-recorrido");
    let pendiente = false;

    let medidas;
    function medirCatalogo() {
        const cabecera = document.querySelector("header").offsetHeight;
        const inicio = window.scrollY + zonaCatalogo.getBoundingClientRect().top - cabecera;
        const distancia = Math.max(1, zonaCatalogo.offsetHeight - fijo.offsetHeight);
        medidas = { inicio, distancia };
    }

    function medidasCatalogo() {
        if (!medidas) medirCatalogo();
        return medidas;
    }

    let medicionPendiente = false;
    function programarMedicion() {
        if (medicionPendiente) return;
        medicionPendiente = true;
        window.requestAnimationFrame(() => {
            medirCatalogo();
            medicionPendiente = false;
            actualizarDesdeScroll();
        });
    }

    function irACategoria(indice) {
        const destino = (indice + categorias.length) % categorias.length;
        const { inicio, distancia } = medidasCatalogo();
        const reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        bloquearScrollCatalogo();
        mostrarCategoria(destino);
        window.scrollTo({
            top: inicio + distancia * destino / Math.max(1, categorias.length - 1),
            behavior: reducir ? "auto" : "smooth"
        });
    }

    function actualizarDesdeScroll() {
        if (bloqueoScroll) {
            pendiente = false;
            return;
        }
        const { inicio, distancia } = medidasCatalogo();
        const progreso = Math.max(0, Math.min(1, (window.scrollY - inicio) / distancia));
        const indice = Math.round(progreso * (categorias.length - 1));
        mostrarCategoria(indice);
        pendiente = false;
    }

    window.addEventListener("scroll", () => {
        if (!pendiente) {
            pendiente = true;
            window.requestAnimationFrame(actualizarDesdeScroll);
        }
    }, { passive: true });
    window.addEventListener("resize", programarMedicion, { passive: true });
    window.addEventListener("load", programarMedicion);
    if ("ResizeObserver" in window) {
        const observador = new ResizeObserver(programarMedicion);
        [document.querySelector("header"), document.querySelector(".portada"), zonaCatalogo]
            .filter(Boolean).forEach((elemento) => observador.observe(elemento));
    }

    categorias.forEach((categoria, indice) => {
        categoria.inert = indice !== 0;
        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "punto";
        boton.setAttribute("aria-label", "Ir a " + categoria.dataset.slide);
        boton.addEventListener("pointerdown", bloquearScrollCatalogo);
        boton.addEventListener("click", () => irACategoria(indice));
        puntos.appendChild(boton);
        botones.push(boton);
    });
    actualizarDesdeScroll();
    document.getElementById("btn-siguiente").addEventListener("pointerdown", bloquearScrollCatalogo);
    document.getElementById("btn-anterior").addEventListener("pointerdown", bloquearScrollCatalogo);
    document.getElementById("btn-siguiente").addEventListener("click", () => irACategoria(actual + 1));
    document.getElementById("btn-anterior").addEventListener("click", () => irACategoria(actual - 1));
    zonaCatalogo.addEventListener("keydown", (evento) => {
        if (evento.key === "ArrowRight" || evento.key === "ArrowLeft") {
            evento.preventDefault();
            irACategoria(actual + (evento.key === "ArrowRight" ? 1 : -1));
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
            irACategoria(actual + (dx < 0 ? 1 : -1));
        }
    }, { passive: true });
}

/* Consulta por WhatsApp */
function enviarMensaje(evento) {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);
    const telefono = "573115274785";
    const mensaje = [
        "🎨 *Consulta del catálogo de artes*",
        "",
        "👤 *Nombre:* " + String(datos.get("nombre") || "").trim(),
        "📱 *Teléfono:* " + String(datos.get("telefono") || "").trim(),
        "",
        "💬 *Mensaje*",
        String(datos.get("mensaje") || "").trim(),
        "",
        "🌷 Gracias por tu atención."
    ].join("\n");
    const estado = document.getElementById("estado-contacto");
    if (estado) estado.textContent = "Revisa el mensaje en WhatsApp y pulsa Enviar para compartirlo.";
    window.location.href = "https://wa.me/" + telefono + "?text=" + encodeURIComponent(mensaje);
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

/* Portadas de categoría tomadas de sus propias galerías */
async function actualizarPortadaCategoria(enlace) {
    const portada = enlace.querySelector("img");
    if (!portada) return;

    try {
        const pagina = new URL(enlace.getAttribute("href"), document.baseURI);
        const respuesta = await fetch(pagina, { cache: "no-cache" });
        if (!respuesta.ok) return;
        const contenido = new DOMParser().parseFromString(await respuesta.text(), "text/html");
        const fotos = [...contenido.querySelectorAll(".obra img")].map((imagen) => ({
            pequena: new URL(imagen.getAttribute("src"), pagina).href,
            grande: new URL(imagen.getAttribute("data-obra-grande") || imagen.getAttribute("src"), pagina).href,
            texto: imagen.getAttribute("alt") || ""
        }));
        const opciones = [...new Map(fotos.map((foto) => [foto.pequena, foto])).values()];
        if (!opciones.length) return;

        const clave = "portada-anterior:" + pagina.pathname;
        let anterior = portada.src;
        try {
            anterior = sessionStorage.getItem(clave) || anterior;
        } catch {
            // La selección funciona también si el navegador no guarda la sesión.
        }
        let disponibles = opciones.filter((foto) => foto.pequena !== anterior);
        if (!disponibles.length) disponibles = opciones;
        const elegida = disponibles[Math.floor(Math.random() * disponibles.length)];
        const previa = new Image();
        previa.onload = () => {
            portada.src = elegida.pequena;
            portada.dataset.obraGrande = elegida.grande;
            portada.alt = elegida.texto;
            try {
                sessionStorage.setItem(clave, elegida.pequena);
            } catch {
                // Guardar la portada anterior es opcional.
            }
        };
        previa.src = elegida.pequena;
    } catch {
        // Si la galería no está disponible, se conserva la portada actual.
    }
}

document.querySelectorAll(".categoria-imagen[href]").forEach(actualizarPortadaCategoria);
