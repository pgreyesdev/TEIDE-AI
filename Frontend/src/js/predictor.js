// src/js/predictor.js

document.addEventListener("DOMContentLoaded", () => {
    const formulario = document.getElementById("formulario-prediccion");
    const panelResultado = document.getElementById("resultado-panel");
    const txtVehiculos = document.getElementById("res-vehiculos");
    const txtRiesgo = document.getElementById("res-riesgo");
    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();
        const estacion = document.getElementById("estacion").value;
        const sentido = parseInt(document.getElementById("sentido").value);
        const fecha = document.getElementById("fecha").value;
        const hora = document.getElementById("hora").value;
        const horaNumerica = parseInt(hora.split(":")[0]); 
        const diaSemana = new Date(fecha).getDay();
        const datosParaBackend = {
            estacion: estacion,
            sentido: sentido,
            fecha: fecha,
            hora: horaNumerica,
            dia_semana: diaSemana
        };

        await solicitarPrediccionAPython(datosParaBackend);
    });

    // Conectar con FastAPI
    async function solicitarPrediccionAPython(datos) {
        panelResultado.style.display = "block";
        txtVehiculos.textContent = "Calculando...";
        txtRiesgo.textContent = "Analizando...";
        txtRiesgo.style.color = "black";

        try {
            // POST a la API de FastAPI
            const respuesta = await fetch("http://localhost:8000/api/v1/predecir", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json" 
                },
                body: JSON.stringify(datos) 
            });

            if (!respuesta.ok) {
                throw new Error(`Error en el servidor: ${respuesta.status}`);
            }

            const resultado = await respuesta.json();

            txtVehiculos.textContent = parseInt(resultado.vehiculos_predichos).toLocaleString(); // Formateamos el número con separadores de miles
            txtRiesgo.textContent = resultado.riesgo_atasco;
            
            if (resultado.riesgo_atasco === "Alto") {
                txtRiesgo.style.color = "red";
            } else {
                txtRiesgo.style.color = "green";
            }

        } catch (error) {
            console.error("Fallo de conexión:", error);
            txtVehiculos.textContent = "Error de conexión";
            txtRiesgo.textContent = "Asegúrate de que el backend está encendido en el puerto 8000.";
            txtRiesgo.style.color = "orange";
        }
    }
});