/* DIAPOSITIVAS DE CATEGORIAS */
let diapositivas =
document.querySelectorAll(".diapositiva");

let zonaCatalogo =
document.getElementById("categorias");

let indiceActual = 0;

let inicioToqueX = 0;

let inicioToqueY = 0;

let esperandoScroll = false;

let scrollProgramado = false;

let tiempoScrollProgramado = 0;

/* ALTURA DEL CATALOGO SEGUN LAS CATEGORIAS */
zonaCatalogo.style.setProperty("--pasos-catalogo", diapositivas.length);

/* CREAR PUNTOS */
let contenedorPuntos =
document.getElementById("puntos");

diapositivas.forEach((diapositiva, indice)=>{

    let punto =
    document.createElement("button");

    punto.type = "button";

    punto.className = "punto";

    punto.setAttribute("aria-label", "Ir a la categoria " + (indice + 1));

    punto.addEventListener("click",()=>{

        irACategoria(indice);

    });

    contenedorPuntos.appendChild(punto);

});

/* MARCAR PUNTOS */
function actualizarIndicadores(){

    let puntos =
    document.querySelectorAll(".punto");

    puntos.forEach((punto, indice)=>{

        punto.classList.toggle("activo", indice === indiceActual);

    });

}

/* MOSTRAR UNA CATEGORIA CON ANIMACION */
function mostrarDiapositiva(nuevoIndice){

    if(nuevoIndice === indiceActual){

        return;

    }

    if(nuevoIndice < 0 || nuevoIndice >= diapositivas.length){

        return;

    }

    let actual =
    diapositivas[indiceActual];

    let siguiente =
    diapositivas[nuevoIndice];

    diapositivas.forEach((diapositiva)=>{

        diapositiva.classList.remove("saliendo");

    });

    actual.classList.remove("activa");

    actual.classList.add("saliendo");

    siguiente.classList.add("activa");

    indiceActual = nuevoIndice;

    actualizarIndicadores();

    window.setTimeout(()=>{

        actual.classList.remove("saliendo");

    }, 560);

}

/* RECORRIDO DEL SCROLL DENTRO DEL CATALOGO FIJO */
function recorridoCatalogo(){

    return Math.max(zonaCatalogo.offsetHeight - window.innerHeight, 1);

}

/* CATEGORIA SEGUN LO QUE SE HA BAJADO */
function indicePorScroll(){

    let caja =
    zonaCatalogo.getBoundingClientRect();

    let avance =
    Math.min(Math.max(-caja.top, 0), recorridoCatalogo());

    let progreso =
    avance / recorridoCatalogo();

    return Math.min(
        diapositivas.length - 1,
        Math.floor(progreso * diapositivas.length)
    );

}

/* AL SALIR DEL CATALOGO, SE DESVANECE PARA DEJAR VER EL CONTACTO */
function actualizarSalidaCatalogo(){

    let fijo =
    document.querySelector(".catalogo-fijo");

    let top =
    fijo.getBoundingClientRect().top;

    if(top < 0){

        fijo.style.opacity =
        String(Math.max(0, 1 + top / 220));

        fijo.style.pointerEvents =
        top < -40 ? "none" : "auto";

    }else{

        fijo.style.opacity = "1";

        fijo.style.pointerEvents = "auto";

    }

}

function actualizarPorScroll(){

    actualizarSalidaCatalogo();

    if(scrollProgramado){

        return;

    }

    mostrarDiapositiva(indicePorScroll());

}

/* LLEVAR EL SCROLL A UNA CATEGORIA */
function scrollACategoria(indice){

    let destino =
    zonaCatalogo.offsetTop +
    ((indice + 0.5) / diapositivas.length) * recorridoCatalogo();

    scrollProgramado = true;

    window.clearTimeout(tiempoScrollProgramado);

    window.scrollTo({
        top: destino,
        behavior: "smooth"
    });

    tiempoScrollProgramado = window.setTimeout(()=>{

        scrollProgramado = false;

        actualizarPorScroll();

    }, 800);

}

function irACategoria(nuevoIndice){

    if(nuevoIndice < 0 || nuevoIndice >= diapositivas.length){

        return;

    }

    mostrarDiapositiva(nuevoIndice);

    scrollACategoria(nuevoIndice);

}

function siguienteDiapositiva(){

    if(indiceActual < diapositivas.length - 1){

        irACategoria(indiceActual + 1);

    }

}

function anteriorDiapositiva(){

    if(indiceActual > 0){

        irACategoria(indiceActual - 1);

    }

}

/* BOTONES */
document.getElementById("btn-siguiente")
.addEventListener("click", siguienteDiapositiva);

document.getElementById("btn-anterior")
.addEventListener("click", anteriorDiapositiva);

/* EL CATALOGO FIJO ESTA EN PANTALLA */
function catalogoVisible(){

    let fijo =
    document.querySelector(".catalogo-fijo");

    let caja =
    fijo.getBoundingClientRect();

    return caja.top <= 4 &&
           caja.bottom >= window.innerHeight - 4;

}

document.addEventListener("keydown",(evento)=>{

    if(!catalogoVisible()){

        return;

    }

    if(evento.key === "ArrowRight"){

        siguienteDiapositiva();

    }

    if(evento.key === "ArrowLeft"){

        anteriorDiapositiva();

    }

});

/* DESLIZAR HORIZONTAL EN EL CATALOGO */
let escenario =
document.getElementById("escenario");

escenario.addEventListener("touchstart",(evento)=>{

    inicioToqueX = evento.changedTouches[0].clientX;

    inicioToqueY = evento.changedTouches[0].clientY;

},{ passive: true });

escenario.addEventListener("touchend",(evento)=>{

    let finX =
    evento.changedTouches[0].clientX;

    let finY =
    evento.changedTouches[0].clientY;

    let diferenciaX =
    finX - inicioToqueX;

    let diferenciaY =
    finY - inicioToqueY;

    if(Math.abs(diferenciaX) < 50){

        return;

    }

    if(Math.abs(diferenciaX) > Math.abs(diferenciaY)){

        if(diferenciaX < 0){

            siguienteDiapositiva();

        }else{

            anteriorDiapositiva();

        }

    }

},{ passive: true });

/* AL BAJAR, EL CATALOGO SE QUEDA FIJO Y CAMBIA LA CATEGORIA */
window.addEventListener("scroll",()=>{

    if(esperandoScroll){

        return;

    }

    esperandoScroll = true;

    window.requestAnimationFrame(()=>{

        actualizarPorScroll();

        esperandoScroll = false;

    });

},{ passive: true });

window.addEventListener("resize",()=>{

    actualizarPorScroll();

});

window.addEventListener("scrollend",()=>{

    if(!scrollProgramado){

        return;

    }

    scrollProgramado = false;

    window.clearTimeout(tiempoScrollProgramado);

    actualizarPorScroll();

});

/* ENVIAR MENSAJE */
function enviarMensaje(evento){

    evento.preventDefault();

    alert("Mensaje enviado. Gracias por escribirnos.");

    evento.target.reset();

}

actualizarIndicadores();

actualizarPorScroll();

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
