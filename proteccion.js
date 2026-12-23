/* Limitaciones para evitar copia y guardado casual de las obras */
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

    function protegerImagenes() {
        document.querySelectorAll("img").forEach((imagen) => {
            imagen.setAttribute("draggable", "false");
            imagen.setAttribute("oncontextmenu", "return false");
        });
    }

    document.addEventListener("contextmenu", bloquear, true);

    document.addEventListener("dragstart", (evento) => {
        if (evento.target && evento.target.closest && evento.target.closest("img, a, picture")) {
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

        if (tecla === "F12" || evento.keyCode === 123) {
            bloquear(evento);
            return;
        }

        if (control && evento.shiftKey && ["I", "J", "C", "K", "E", "M"].includes(teclaMayus)) {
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

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", protegerImagenes);
    } else {
        protegerImagenes();
    }

    const observador = new MutationObserver(protegerImagenes);
    observador.observe(document.documentElement, { childList: true, subtree: true });

})();
