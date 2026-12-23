/* Limitaciones para evitar copia, guardado y capturas casuales */
(function () {

    function enCampoEditable(elemento) {
        if (!elemento || !elemento.closest) {
            return false;
        }
        return Boolean(elemento.closest("input, textarea, select, [contenteditable='true']"));
    }

    function bloquear(evento) {
        evento.preventDefault();
        evento.stopPropagation();
        return false;
    }

    function esImagenProtegida(imagen) {
        return imagen &&
            !imagen.classList.contains("logo-img") &&
            !imagen.closest(".logo-container, .instagram-enlace");
    }

    function crearMarca() {
        const marca = document.createElement("span");
        marca.className = "marca-captura";
        marca.setAttribute("aria-hidden", "true");
        marca.innerHTML = Array.from({ length: 7 }, () => "<span>Alicia Vera · No copiar</span>").join("");
        return marca;
    }

    function protegerImagenes() {
        document.querySelectorAll("img").forEach((imagen) => {
            imagen.setAttribute("draggable", "false");
            imagen.setAttribute("oncontextmenu", "return false");

            if (!esImagenProtegida(imagen)) {
                return;
            }

            let marco = imagen.parentElement;
            if (!marco || !marco.classList.contains("marco-protegido")) {
                marco = document.createElement("span");
                marco.className = "marco-protegido";
                imagen.replaceWith(marco);
                marco.appendChild(imagen);
            }

            if (!marco.querySelector(".marca-captura")) {
                marco.appendChild(crearMarca());
            }
        });
    }

    function taparPagina(tapar) {
        document.body.classList.toggle("pagina-oculta", tapar);
    }

    function limpiarPortapapeles() {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText("").catch(() => {});
        }
    }

    function esTeclaCaptura(evento) {
        return evento.key === "PrintScreen" ||
            evento.code === "PrintScreen" ||
            evento.keyCode === 44;
    }

    document.addEventListener("contextmenu", bloquear, true);

    document.addEventListener("dragstart", (evento) => {
        if (evento.target && evento.target.closest && evento.target.closest("img, a, picture, .marco-protegido")) {
            bloquear(evento);
        }
    }, true);

    document.addEventListener("selectstart", (evento) => {
        if (!enCampoEditable(evento.target)) {
            bloquear(evento);
        }
    }, true);

    document.addEventListener("copy", (evento) => {
        if (!enCampoEditable(evento.target)) {
            bloquear(evento);
        }
    }, true);

    document.addEventListener("cut", (evento) => {
        if (!enCampoEditable(evento.target)) {
            bloquear(evento);
        }
    }, true);

    document.addEventListener("keydown", (evento) => {
        const tecla = evento.key;
        const teclaMayus = tecla.length === 1 ? tecla.toUpperCase() : tecla;
        const control = evento.ctrlKey || evento.metaKey;
        const campo = enCampoEditable(evento.target);

        if (esTeclaCaptura(evento) || tecla === "F12" || evento.keyCode === 123) {
            bloquear(evento);
            limpiarPortapapeles();
            return;
        }

        if (control && evento.shiftKey && ["I", "J", "C", "K", "E", "M", "S"].includes(teclaMayus)) {
            bloquear(evento);
            return;
        }

        if (control && ["U", "S", "P"].includes(teclaMayus)) {
            bloquear(evento);
            return;
        }

        if (!campo && control && ["A", "C", "X", "S"].includes(teclaMayus)) {
            bloquear(evento);
        }
    }, true);

    document.addEventListener("keyup", (evento) => {
        if (esTeclaCaptura(evento)) {
            bloquear(evento);
            limpiarPortapapeles();
        }
    }, true);

    document.addEventListener("visibilitychange", () => {
        taparPagina(document.hidden);
    });

    window.addEventListener("blur", () => {
        taparPagina(true);
    });

    window.addEventListener("focus", () => {
        taparPagina(false);
    });

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", protegerImagenes);
    } else {
        protegerImagenes();
    }

    const observador = new MutationObserver(protegerImagenes);
    observador.observe(document.documentElement, { childList: true, subtree: true });

})();
