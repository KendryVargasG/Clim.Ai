
// ==========================================
// PASO 1: OBTENER EL CLIMA DE UNA CIUDAD
// ==========================================

async function getWeather(city) {

    try {

        // Validar el nombre de la ciudad
        if (typeof city !== "string" || city.trim() === "") {
            throw new Error("Debes ingresar una ciudad válida");
        }

        city = city.trim();


        // ==========================================
        // PASO 2: OBTENER LATITUD Y LONGITUD
        // ==========================================

        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=es&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Error en la API de geocodificación");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("Ciudad no encontrada");
        }

        const latitude = geoData.results[0].latitude;
        const longitude = geoData.results[0].longitude;


        // ==========================================
        // PASO 3: CONSULTAR EL CLIMA ACTUAL
        // ==========================================

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&temperature_unit=celsius`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Error al consultar el clima");
        }

        const weatherData = await weatherResponse.json();

        if (
            !weatherData.current ||
            typeof weatherData.current.temperature_2m !== "number" ||
            typeof weatherData.current.weather_code !== "number"
        ) {
            throw new Error("Datos meteorológicos no disponibles");
        }


        // ==========================================
        // PASO 4: INTERPRETAR EL CÓDIGO DEL CLIMA
        // ==========================================

        const weatherCode = weatherData.current.weather_code;

        let description;

        if (weatherCode === 0) {

            description = "Cielo despejado";

        } else if (weatherCode >= 1 && weatherCode <= 3) {

            description = "Parcialmente nublado";

        } else if (weatherCode === 45 || weatherCode === 48) {

            description = "Niebla";

        } else if (weatherCode >= 51 && weatherCode <= 67) {

            description = "Lluvia o llovizna";

        } else if (weatherCode >= 71 && weatherCode <= 77) {

            description = "Nieve";

        } else if (weatherCode >= 80 && weatherCode <= 82) {

            description = "Chubascos";

        } else if (weatherCode >= 85 && weatherCode <= 86) {

            description = "Chubascos de nieve";

        } else if (weatherCode >= 95 && weatherCode <= 99) {

            description = "Tormenta";

        } else {

            description = "Condiciones climáticas desconocidas";

        }


        // ==========================================
        // PASO 5: CREAR EL OBJETO DEL CLIMA
        // ==========================================

        const resultado = {

            ciudad: geoData.results[0].name,

            temperatura: weatherData.current.temperature_2m,

            descripcion: description,

            codigoClima: weatherCode

        };

        return resultado;


    } catch (error) {

        // ==========================================
        // PASO 6: MANEJO DE ERRORES
        // ==========================================

        if (error instanceof TypeError) {

            console.error(
                "Error de conexión:",
                error.message
            );

        } else {

            console.error(
                "Error:",
                error.message
            );

        }

        return null;

    }

}


// ==========================================
// PASO 7: CONECTAR JAVASCRIPT CON HTML
// ==========================================

// Buscador
const boton = document.getElementById("buscarClima");
const entrada = document.getElementById("ciudad");

// Información meteorológica
const nombreCiudad = document.getElementById("nombreCiudad");
const temperatura = document.getElementById("temperatura");
const descripcionClima = document.getElementById("descripcionClima");
const iconoClima = document.getElementById("iconoClima");

// Nuestra protagonista
const imagenLunaGota = document.getElementById("imagenLunaGota");


// =======================================================
// PASO 8: CAMBIAR LA APARIENCIA DE LUNAGOTA SEGÚN EL CLIMA
// ======================================================= 

function cambiarLunaGota(resultado) {

    let imagen = "";
    let icono = "";

    const clima = resultado.descripcion;
    const grados = resultado.temperatura;


    // ⛈️ TORMENTA
    if (clima === "Tormenta") {

        imagen = "./Clim.Ai/IMG/lunagota-tormenta.png";
        icono = "⛈️";

    }

    // ❄️ FRÍO O NIEVE
    else if (
        grados <= 10 ||
        clima === "Nieve" ||
        clima === "Chubascos de nieve"
    ) {

        imagen = "./Clim.Ai/IMG/lunagota-frio.png";
        icono = "❄️";

    }

    // 🌧️ LLUVIA
    else if (
        clima === "Lluvia o llovizna" ||
        clima === "Chubascos"
    ) {

        imagen = "./Clim.Ai/IMG/lunagota-lluvia.png";
        icono = "🌧️";

    }

    // ☀️ SOLEADO
    else if (clima === "Cielo despejado") {

        imagen = "./Clim.Ai/IMG/lunagota-soleado.png";
        icono = "☀️";

    }

    // 🌤️ PARCIALMENTE NUBLADO
    else if (clima === "Parcialmente nublado") {

        imagen = "./Clim.Ai/IMG/lunagota-parcial.png";
        icono = "🌤️";

    }

    // ☁️ NUBLADO O NIEBLA
    else {

        imagen = "./Clim.Ai/IMG/lunagota-nublado.png";
        icono = "☁️";

    }


    // Actualizar la imagen de LunaGota
    imagenLunaGota.src = imagen;

    // Actualizar el icono meteorológico
    iconoClima.textContent = icono;

}


// ==========================================
// PASO 9: MOSTRAR EL CLIMA EN PANTALLA
// ==========================================

async function mostrarClima() {

    // Obtener ciudad escrita
    const ciudad = entrada.value.trim();


    // Validar campo vacío
    if (ciudad === "") {

        descripcionClima.textContent =
            "⚠️ Por favor, escribe una ciudad.";

        return;

    }

    // Limpiar los datos de la búsqueda anterior
    nombreCiudad.textContent = "Consultando ciudad...";
    temperatura.textContent = "-- °C";
    iconoClima.textContent = "🌦️";

    // Mostrar mensaje de carga
    descripcionClima.textContent =
        "⏳ LunaGota está consultando el clima...";

    // Desactivar botón durante la consulta
    boton.disabled = true;


    // Consultar API
    let resultado;

    try {
        resultado = await getWeather(ciudad);
    } finally {
        boton.disabled = false;
    }


    // Verificar resultado
   if (!resultado) {

    nombreCiudad.textContent = "Ciudad no encontrada";

    temperatura.textContent = "-- °C";

    iconoClima.textContent = "🔎";

    descripcionClima.textContent =
        "💜 LunaGota no encontró esa ciudad. ¡Intenta con otra!";

    return;

}


    // ==========================================
    // PASO 10: ACTUALIZAR DATOS METEOROLÓGICOS
    // ==========================================

    // Nombre de la ciudad
    nombreCiudad.textContent =
        `Ahora en ${resultado.ciudad}`;

    // Temperatura
    temperatura.textContent =
        `${resultado.temperatura} °C`;

    // Descripción
    descripcionClima.textContent =
        resultado.descripcion;


    // ==========================================
    // PASO 11: ACTUALIZAR A LUNAGOTA
    // ==========================================

    cambiarLunaGota(resultado);

}


// ==========================================
// PASO 12: EVENTOS DEL BUSCADOR
// ==========================================

// Buscar al hacer clic
boton.addEventListener("click", mostrarClima);


// Buscar al presionar Enter
entrada.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {

        mostrarClima();

    }

});
