const tableroHTML = document.getElementById("tablero")
const contadorElement = document.getElementById("contador")
const horasElement = document.getElementById("horas")
const minutosElement = document.getElementById("minutos")
const segundosElement = document.getElementById("segundos")
const formConfiguracion = document.forms[0]
let filas
let columnas
let numeroMinas
let contadorId 
let contador = 0
let tablero = []
let banderasColocadas = 0

// Colocar minas de manera aleatoria dada una cantidad
const colocarMinas = (cantidad) => {
    let minasColocadas = 0

    while (minasColocadas < cantidad) {
        const fila = Math.floor(Math.random() * filas)
        const columna = Math.floor(Math.random() * columnas)

        // Solo coloca si no hay mina ya
        if (!tablero[fila][columna].mina) {
            tablero[fila][columna].mina = true
            minasColocadas++
        }
    }
}

// Revelar celda. En caso de que sea 0 revelar las celdas vecinas recursivamente 
const revelarCelda = (fila, columna) => {
    // Comprobar límites
    if (fila < 0 || fila >= filas || columna < 0 || columna >= columnas) return

    const celda = tablero[fila][columna]

    // Si ya está revelada o tiene bandera, no hacemos nada
    if (celda.revelada || celda.bandera) return

    // Revelar la celda
    celda.revelada = true

    // Si la celda es 0, revelamos todas las vecinas recursivamente
    if (celda.numero === 0) { 
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                if (i === 0 && j === 0) continue
                revelarCelda(fila + i, columna + j)
            }
        }
    }
}

const mostrarTodasLasMinas = () => {
    for (let f = 0; f < filas; f++) {
        for (let c = 0; c < columnas; c++) {
            if (tablero[f][c].mina) {
                tablero[f][c].revelada = true
            }
        }
    }
}

const contarMinasAlrededor = (fila, columna) => {   
  let contador = 0 // contador fuera de los bucles

  for (let i = -1; i <= 1; i++) {
    for (let j = -1; j <= 1; j++) {
      
      // Evitar la celda actual
      if (i === 0 && j === 0) continue

      // Coordenadas vecinas
      const nf = fila + i
      const nc = columna + j

      // Comprobar que están dentro del tablero
      if (nf >= 0 && nf < filas && nc >= 0 && nc < columnas) {
        if (tablero[nf][nc].mina) contador++
      }
    }
  }

  // Guardar el resultado en la celda actual
  tablero[fila][columna].numero = contador
}

const revisarVictoria = () => {
    for (let f = 0; f < filas; f++) {
        for (let c = 0; c < columnas; c++) {
            const celda = tablero[f][c]
            if (!celda.mina && !celda.revelada) {
                return false // aún hay celdas sin revelar
            }
        }
    }
    return true // todas las celdas sin minas reveladas
}

// Mostrar mensaje final 
const mostrarMensaje = (texto, tipo) => {
    const overlay = document.getElementById("mensaje-overlay")
    const mensaje = document.getElementById("mensaje")
    mensaje.innerHTML = `
        ${texto}
        <button class='btn-reiniciar'>Reiniciar</button>
    `
    mensaje.className = "mensaje " + tipo
    overlay.style.display = "flex"
    const botonReiniciar = document.querySelector(".btn-reiniciar")
    botonReiniciar.addEventListener("click", () => {
        iniciarJuego()
        overlay.style.display = "none"
        mensaje.innerHTML = ""
    })
}

const guardarTiempo = () => {
    const mejoresTiempos = JSON.parse(localStorage.getItem("mejoresTiempos")) || {};

    // Convertimos a string porque localStorage siempre guarda strings
    const clave = String(filas);

    // Si NO existe tiempo para este tamaño lo creamos
    if (!mejoresTiempos[clave]) {
        mejoresTiempos[clave] = contador;
    } 
    // Si existe, solo lo actualizamos si es mejor
    else if (contador < mejoresTiempos[clave]) {
        mejoresTiempos[clave] = contador;
    }

    localStorage.setItem("mejoresTiempos", JSON.stringify(mejoresTiempos));
}

const formatearTiempo = (totalSegundos) => {
    const horas = String(Math.floor(totalSegundos / 3600)).padStart(2, "0")
    const minutos = String(Math.floor((totalSegundos % 3600) / 60)).padStart(2, "0")
    const segundos = String(totalSegundos % 60).padStart(2, "0")

    return `${horas}:${minutos}:${segundos}`
}

const mostrarRecords = () => {
    const contenedor = document.getElementById("records")
    const mejoresTiempos = JSON.parse(localStorage.getItem("mejoresTiempos")) || {}

    contenedor.innerHTML = "<h2>🏆 Mejores Tiempos</h2>"

    const tamaños = Object.keys(mejoresTiempos).sort((a, b) => Number(a) - Number(b))

    if (tamaños.length === 0) {
        contenedor.innerHTML += "<p>Aún no hay récords guardados.</p>"
        return;
    }

    const lista = document.createElement("ul")

    tamaños.forEach(tamaño => {
        const li = document.createElement("li")
        li.textContent = `${tamaño} × ${tamaño} → ${formatearTiempo(mejoresTiempos[tamaño])}`
        lista.appendChild(li)
    });

    contenedor.appendChild(lista)
}

// Manejar Click en celda
const manejarClick = (fila, columna) => {
    const celda = tablero[fila][columna]
    if (celda.mina) {
        celda.revelada = true
        mostrarTodasLasMinas()
        crearTableroHTML()
        mostrarMensaje("💥 Has perdido", "perder")
        return   
    }else {
        revelarCelda(fila, columna)
        crearTableroHTML()
    }
    const hasGanado = revisarVictoria()
    if (hasGanado) {
        guardarTiempo()
        mostrarRecords()
        mostrarMensaje("💥 Has ganado", "ganar")
    }
}

// Crear bandera en celda y eliminar bandera en caso de que ya haya una
const manejarBandera = (fila, columna) => {
    const celda = tablero[fila][columna]
    
    // No se pueden poner banderas en celdas reveladas
    if (celda.revelada) return

    // Alternar bandera
    if (!celda.bandera && banderasColocadas < 10) {
        celda.bandera = true
        banderasColocadas++
    } else if (celda.bandera) {
        celda.bandera = false
        banderasColocadas--
    }
    crearTableroHTML()
}

const crearTableroHTML = () => {
    tableroHTML.innerHTML = ""

    for (let fila = 0; fila < filas; fila++) {
        for (let columna = 0; columna < columnas; columna++) {
            const celdaDiv = document.createElement("div")
            const celda = tablero[fila][columna]

            celdaDiv.className = "celda"
            celdaDiv.dataset.fila = fila
            celdaDiv.dataset.columna = columna

            // CLICK IZQUIERDO
            celdaDiv.addEventListener("click", () => manejarClick(fila, columna))

            // CLICK DERECHO (para banderas)
            celdaDiv.addEventListener("contextmenu", (e) => {
                 e.preventDefault()
                 manejarBandera(fila, columna)
             })

            // Mostrar estado de la celda
            if (celda.revelada) {
                celdaDiv.classList.add("revelada")

                if (celda.mina) {
                    celdaDiv.textContent = "💣"
                    celdaDiv.classList.add("mina")
                } else if (celda.numero > 0) {
                    celdaDiv.textContent = celda.numero
                    celdaDiv.classList.add(`num${celda.numero}`) // para colores distintos
                }
            } else if (celda.bandera) {
                celdaDiv.textContent = "🚩"   
                celdaDiv.classList.add("bandera")
            }

            tableroHTML.appendChild(celdaDiv)
        }
    }

    tableroHTML.style.gridTemplateColumns = `repeat(${columnas}, 35px)`
}

// Creamos el tablero con las filas e información de cada celda
const iniciarJuego = () => {
    tablero = []
    contador = 0
    banderasColocadas = 0

    for (let f = 0; f < filas; f++) {
        let fila = []
        for (let c = 0; c < columnas; c++) {
            fila.push({
                mina: false,
                revelada: false,
                bandera: false,
                numero: 0,
            })
        }
        tablero.push(fila)
    }
    colocarMinas(numeroMinas)

    // Calcular números para cada celda que no es mina
    for (let f = 0; f < filas; f++) {
        for (let c = 0; c < columnas; c++) {
            if (!tablero[f][c].mina) {
                contarMinasAlrededor(f, c)
            }
        }
    }
    if (contadorId) clearInterval(contadorId)
    contadorId = crearContador()
    crearTableroHTML()
}

const actualizarContador = (horas, minutos, segundos) => {
    horasElement.textContent = horas.toString().padStart(2, "0")
    minutosElement.textContent = minutos.toString().padStart(2, "0")
    segundosElement.textContent = segundos.toString().padStart(2, "0")
}

const crearContador = () => {
    const intervaloId = setInterval(() => {
        contador++
        const horas = String(Math.floor(contador / 3600)).padStart(2, "0");
        const minutos = String(Math.floor((contador % 3600) / 60)).padStart(2, "0");
        const segundos = String(contador % 60).padStart(2, "0");
        actualizarContador(horas, minutos, segundos)
    }, 1000)
    return intervaloId
}

// Manejamos el formulario de configuración
formConfiguracion.addEventListener("submit", (evento) => {
    evento.preventDefault()
    tablero = []
    const formData = new FormData(evento.target)
    const cuadricula = Number(formData.get('cuadricula'))
    numeroMinas = Number(formData.get('numeroMinas'))
    filas = cuadricula
    columnas = cuadricula
    iniciarJuego()
})



filas = 8
columnas = 8
numeroMinas = 4
mostrarRecords()
iniciarJuego()