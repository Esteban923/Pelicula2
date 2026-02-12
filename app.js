document.addEventListener("DOMContentLoaded", function () {

    /* =========================
       VARIABLES
    ==========================*/

    let formLogin = document.getElementById("formLogin");
    let formRegistro = document.getElementById("formRegistro");

    let loginSection = document.getElementById("loginSection");
    let dashboard = document.getElementById("Dashboard");

    let btnSalir = document.getElementById("btnSalir");

    let gridPeliculas = document.getElementById("gridPeliculas");
    let sinResultados = document.getElementById("sinResultados");

    let inputBuscar = document.getElementById("inputBuscar");
    let selectGenero = document.getElementById("selectGenero");

    let btnGuardarPelicula = document.getElementById("btnGuardarPelicula");

    let carruselRecientes = document.getElementById("carruselRecientes");
    let btnNext = document.getElementById("btnNext");
    let btnPrev = document.getElementById("btnPrev");

    let usuarioActual = null;
    let peliculas = JSON.parse(localStorage.getItem("peliculas")) || [];
    let usuarios = JSON.parse(localStorage.getItem("usuarios")) || { admin: "admin123" };

    /* =========================
       NORMALIZADOR ULTRA
    ==========================*/

    function normalizar(texto) {
        return texto
            ? texto.toString()
                .toLowerCase()
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .trim()
            : "";
    }

    /* =========================
       CARGAR GENEROS DINÁMICOS
    ==========================*/
function cargarGeneros() {

    let mapaGeneros = {};

    peliculas.forEach(function (p) {

        let clave = normalizar(p.genero);

        if (!mapaGeneros[clave]) {
            mapaGeneros[clave] = p.genero.trim();
        }

    });

    selectGenero.innerHTML = `<option value="">Todos los géneros</option>`;

    Object.values(mapaGeneros)
        .sort(function (a, b) {
            return a.localeCompare(b);
        })
        .forEach(function (g) {
            selectGenero.innerHTML += `<option value="${g}">${g}</option>`;
        });
}

    /* =========================
       RENDER
    ==========================*/

    function renderPeliculas(lista = peliculas) {

        gridPeliculas.innerHTML = "";
        carruselRecientes.innerHTML = "";

        if (lista.length === 0) {
            sinResultados.style.display = "block";
            return;
        }

        sinResultados.style.display = "none";

        lista.forEach(function (p) {

            let card = `
                <div class="card h-100">
                    <img src="${p.imagen}" class="card-img-top">
                    <div class="card-body">
                        <h5 class="card-title">${p.titulo}</h5>
                        <span class="badge-genero">${p.genero}</span>
                        <p class="info-secundaria">${p.ano} - ${p.director}</p>
                        <p class="rating">⭐ ${p.calificacion}/10</p>
                        <p class="descripcion">${p.descripcion}</p>
                        <div class="d-flex gap-2">
                            <button class="btn btn-primary btn-sm flex-fill" onclick="verDetalle(${p.id})">Ver</button>
                            <button class="btn btn-warning btn-sm flex-fill" onclick="editar(${p.id})">Editar</button>
                            <button class="btn btn-danger btn-sm flex-fill" onclick="eliminar(${p.id})">Eliminar</button>
                        </div>
                    </div>
                </div>
            `;

            let col = document.createElement("div");
            col.className = "col-md-4";
            col.innerHTML = card;
            gridPeliculas.appendChild(col);

            let reciente = document.createElement("div");
reciente.className = "reciente-item";

reciente.innerHTML = `
    <div class="card card-reciente">
        <img src="${p.imagen}" class="card-img-top">
        <div class="reciente-overlay">
            <h6>${p.titulo}</h6>
        </div>
    </div>
`;

carruselRecientes.appendChild(reciente);

        });
    }

    /* =========================
       FILTRO MAXIMAMENTE OPTIMIZADO
    ==========================*/

   function aplicarFiltros() {

    let texto = normalizar(inputBuscar.value);
    let generoSeleccionado = normalizar(selectGenero.value);

    let filtradas = peliculas.filter(function (p) {

        let titulo = normalizar(p.titulo);
        let director = normalizar(p.director);
        let genero = normalizar(p.genero);

        let coincideTexto =
            texto === "" ||
            titulo.includes(texto) ||
            director.includes(texto);

        let coincideGenero =
            generoSeleccionado === "" ||
            genero === generoSeleccionado;

        return coincideTexto && coincideGenero;
    });

    renderPeliculas(filtradas);
}


    inputBuscar.addEventListener("input", aplicarFiltros);
    selectGenero.addEventListener("change", aplicarFiltros);

    /* =========================
       LOGIN
    ==========================*/

    formLogin.addEventListener("submit", function (e) {
        e.preventDefault();

        let user = document.getElementById("inputUser").value.trim();
        let pass = document.getElementById("inputPassword").value.trim();

        if (usuarios[user] && usuarios[user] === pass) {

            usuarioActual = user;

            loginSection.style.display = "none";
            dashboard.style.display = "block";
            btnSalir.style.display = "inline-block";

            cargarGeneros();
            renderPeliculas();
        } else {
            alert("Usuario o contraseña incorrectos");
        }
    });

    /* =========================
       REGISTRO
    ==========================*/

    formRegistro.addEventListener("submit", function (e) {
        e.preventDefault();

        let user = document.getElementById("inputUserReg").value.trim();
        let pass = document.getElementById("inputPasswordReg").value.trim();
        let confirm = document.getElementById("inputConfirmPassword").value.trim();

        if (usuarios[user]) {
            alert("El usuario ya existe");
            return;
        }

        if (pass !== confirm) {
            alert("Las contraseñas no coinciden");
            return;
        }

        usuarios[user] = pass;
        localStorage.setItem("usuarios", JSON.stringify(usuarios));
        alert("Usuario registrado correctamente");
        formRegistro.reset();
    });

    /* =========================
       AGREGAR
    ==========================*/

    btnGuardarPelicula.addEventListener("click", function () {

        let titulo = document.getElementById("inputTitulo").value.trim();
        let genero = document.getElementById("inputGenero").value.trim();
        let director = document.getElementById("inputDirector").value.trim();
        let ano = document.getElementById("inputAno").value.trim();
        let calificacion = document.getElementById("inputCalificacion").value.trim();
        let descripcion = document.getElementById("inputDescripcion").value.trim();
        let imagen = document.getElementById("inputImagen").value.trim();

        if (
            titulo === "" ||
            genero === "" ||
            director === "" ||
            ano === "" ||
            calificacion === "" ||
            descripcion === "" ||
            imagen === ""
        ) {
            alert("Todos los campos son obligatorios");
            return;
        }

        if (isNaN(ano) || isNaN(calificacion)) {
            alert("Año y calificación deben ser números");
            return;
        }

        if (Number(calificacion) < 1 || Number(calificacion) > 10) {
            alert("La calificación debe estar entre 1 y 10");
            return;
        }

        let nueva = {
            id: Date.now(),
            titulo: titulo,
            genero: genero,
            director: director,
            ano: Number(ano),
            calificacion: Number(calificacion),
            descripcion: descripcion,
            imagen: imagen
        };

        peliculas.push(nueva);
        localStorage.setItem("peliculas", JSON.stringify(peliculas));

        cargarGeneros();
        renderPeliculas();

        document.getElementById("formPelicula").reset();
        bootstrap.Modal.getInstance(document.getElementById("modalAdd")).hide();
    });

    /* =========================
       ELIMINAR
    ==========================*/

    window.eliminar = function (id) {
        peliculas = peliculas.filter(function (p) {
            return p.id !== id;
        });

        localStorage.setItem("peliculas", JSON.stringify(peliculas));
        cargarGeneros();
        renderPeliculas();
    };

});
