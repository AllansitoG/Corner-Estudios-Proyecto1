const STORAGE_KEY = "taskflow_tareas_v1";
const LONGITUD_MAXIMA_TEXTO = 200;
const PRIORIDADES_VALIDAS = ["baja", "media", "alta"];

const CLASE_BASE_FILTRO =
  "btn-filtro px-3 py-1.5 rounded-lg text-sm font-medium cursor-pointer";
const CLASES_FILTRO = {
  activo: `${CLASE_BASE_FILTRO} bg-indigo-600 text-white`,
  inactivo: `${CLASE_BASE_FILTRO} bg-gray-100 text-gray-700 hover:bg-gray-200`
};

const CLASE_BASE_PRIORIDAD =
  "prioridad-tarea text-xs font-semibold px-2.5 py-1 rounded-full";
const ESTILOS_PRIORIDAD = {
  baja: "bg-emerald-100 text-emerald-800",
  media: "bg-amber-100 text-amber-800",
  alta: "bg-rose-100 text-rose-800"
};

const PREDICADOS_FILTRO = {
  todas: () => true,
  pendientes: (tarea) => !tarea.completada,
  completadas: (tarea) => tarea.completada
};

const formTarea = document.getElementById("form-tarea");
const inputTarea = document.getElementById("input-tarea");
const selectPrioridad = document.getElementById("select-prioridad");
const inputBuscar = document.getElementById("input-buscar");
const filtroPrioridad = document.getElementById("filtro-prioridad");
const listaTareas = document.getElementById("lista-tareas");
const plantillaTarea = document.getElementById("plantilla-tarea");
const botonesFiltro = document.querySelectorAll(".btn-filtro");

const statTotal = document.getElementById("stat-total");
const statCompletadas = document.getElementById("stat-completadas");
const statPendientes = document.getElementById("stat-pendientes");
const contadorPendientes = document.getElementById("contador-pendientes");

let tareas = cargarTareas();
let filtroActual = "todas";
let textoBusqueda = "";
let prioridadFiltro = "todas";
let tareaEditandoId = null;

/**
 * Indica si un valor es un objeto plano (no un array ni null).
 * @param {unknown} valor - Dato a comprobar.
 * @returns {boolean} `true` cuando el valor es un objeto usable.
 */
function esObjetoPlano(valor) {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

/**
 * Comprueba que el filtro exista entre las vistas disponibles.
 * @param {unknown} filtro - Valor leído de `data-filtro`.
 * @returns {boolean} `true` si el filtro es `todas`, `pendientes` o `completadas`.
 */
function esFiltroValido(filtro) {
  return typeof filtro === "string" && Object.prototype.hasOwnProperty.call(PREDICADOS_FILTRO, filtro);
}

/**
 * Comprueba que la prioridad pertenezca al conjunto permitido.
 * @param {unknown} prioridad - Valor del formulario o del almacenamiento.
 * @returns {boolean} `true` si es `baja`, `media` o `alta`.
 */
function esPrioridadValida(prioridad) {
  return PRIORIDADES_VALIDAS.includes(prioridad);
}

/**
 * Normaliza y valida la descripción de una tarea.
 * @param {unknown} texto - Texto introducido o recuperado de `localStorage`.
 * @returns {{ valido: true, texto: string } | { valido: false, mensaje: string }} Resultado de la validación.
 */
function validarTextoTarea(texto) {
  if (typeof texto !== "string") {
    return { valido: false, mensaje: "La descripción debe ser un texto." };
  }

  const limpio = texto.trim();
  if (limpio.length === 0) {
    return { valido: false, mensaje: "La descripción no puede estar vacía." };
  }
  if (limpio.length > LONGITUD_MAXIMA_TEXTO) {
    return {
      valido: false,
      mensaje: `La descripción no puede superar ${LONGITUD_MAXIMA_TEXTO} caracteres.`
    };
  }

  return { valido: true, texto: limpio };
}

/**
 * Muestra un error de validación nativo en un campo del formulario.
 * @param {HTMLInputElement | HTMLSelectElement} campo - Control que debe informar del error.
 * @param {string} mensaje - Texto que verá el usuario.
 * @returns {void}
 */
function mostrarErrorCampo(campo, mensaje) {
  campo.setCustomValidity(mensaje);
  campo.reportValidity();
}

/**
 * Quita el error de validación personalizado de un campo.
 * @param {HTMLInputElement | HTMLSelectElement} campo - Control a limpiar.
 * @returns {void}
 */
function limpiarErrorCampo(campo) {
  campo.setCustomValidity("");
}

/**
 * Genera un identificador único para una tarea nueva.
 * @returns {string} Identificador basado en tiempo y un sufijo aleatorio.
 */
function generarId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Pone en mayúscula la primera letra de un texto.
 * @param {string} texto - Palabra a formatear, por ejemplo una prioridad.
 * @returns {string} El mismo texto con la inicial en mayúscula.
 */
function capitalizar(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/**
 * Cuenta las tareas que cumplen un predicado.
 * @param {(tarea: { completada: boolean }) => boolean} predicado - Condición de recuento.
 * @returns {number} Número de tareas que cumplen la condición.
 */
function contarTareas(predicado) {
  return tareas.filter(predicado).length;
}

/**
 * Convierte un valor desconocido en una tarea segura, o lo descarta.
 * @param {unknown} dato - Elemento leído desde `localStorage`.
 * @returns {{ id: string, texto: string, prioridad: string, completada: boolean } | null} Tarea válida o `null`.
 */
function sanitizarTarea(dato) {
  if (!esObjetoPlano(dato)) return null;

  const resultadoTexto = validarTextoTarea(dato.texto);
  if (!resultadoTexto.valido) return null;
  if (!esPrioridadValida(dato.prioridad)) return null;
  if (typeof dato.id !== "string" || dato.id.trim().length === 0) return null;
  if (typeof dato.completada !== "boolean") return null;

  return {
    id: dato.id.trim(),
    texto: resultadoTexto.texto,
    prioridad: dato.prioridad,
    completada: dato.completada
  };
}

/**
 * Conserva la primera tarea de cada identificador.
 * @param {{ id: string }[]} lista - Tareas ya sanitizadas.
 * @returns {{ id: string }[]} Lista sin identificadores repetidos.
 */
function deduplicarPorId(lista) {
  const vistos = new Set();
  return lista.filter((tarea) => {
    if (vistos.has(tarea.id)) return false;
    vistos.add(tarea.id);
    return true;
  });
}

/**
 * Carga las tareas guardadas y descarta las que no tienen tipos válidos.
 * @returns {{ id: string, texto: string, prioridad: string, completada: boolean }[]} Tareas seguras.
 */
function cargarTareas() {
  try {
    const guardadas = localStorage.getItem(STORAGE_KEY);
    if (!guardadas) return [];

    const datos = JSON.parse(guardadas);
    if (!Array.isArray(datos)) return [];

    const validas = datos.map(sanitizarTarea).filter((tarea) => tarea !== null);
    return deduplicarPorId(validas);
  } catch {
    return [];
  }
}

/**
 * Guarda el array de tareas en `localStorage`.
 * @returns {void}
 */
function guardarTareas() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tareas));
  } catch (error) {
    console.error("No se pudieron guardar las tareas en localStorage:", error);
  }
}

/**
 * Persiste el estado y vuelve a pintar la interfaz.
 * @returns {void}
 */
function persistirYRenderizar() {
  guardarTareas();
  renderizar();
}

/**
 * Crea una tarea nueva si el texto y la prioridad son válidos.
 * @param {unknown} texto - Descripción escrita en el formulario.
 * @param {unknown} prioridad - Prioridad seleccionada.
 * @returns {{ id: string, texto: string, prioridad: string, completada: boolean } | null} Tarea creada o `null` si los datos no son válidos.
 */
function crearObjetoTarea(texto, prioridad) {
  const resultadoTexto = validarTextoTarea(texto);
  if (!resultadoTexto.valido || !esPrioridadValida(prioridad)) return null;

  return {
    id: generarId(),
    texto: resultadoTexto.texto,
    prioridad,
    completada: false
  };
}

/**
 * Devuelve las tareas visibles según estado, prioridad y búsqueda de texto.
 * @returns {{ id: string, texto: string, prioridad: string, completada: boolean }[]} Subconjunto a mostrar.
 */
function obtenerTareasFiltradas() {
  const predicadoEstado = PREDICADOS_FILTRO[filtroActual] || PREDICADOS_FILTRO.todas;
  const consulta = textoBusqueda.trim().toLowerCase();

  return tareas.filter((tarea) => {
    if (!predicadoEstado(tarea)) return false;
    if (prioridadFiltro !== "todas" && tarea.prioridad !== prioridadFiltro) return false;
    if (consulta.length > 0 && !tarea.texto.toLowerCase().includes(consulta)) return false;
    return true;
  });
}

/**
 * Formatea el texto del contador de tareas pendientes.
 * @param {number} pendientes - Cantidad de tareas sin completar.
 * @returns {string} Etiqueta en singular o plural.
 */
function formatearContadorPendientes(pendientes) {
  return pendientes === 1 ? "1 pendiente" : `${pendientes} pendientes`;
}

/**
 * Actualiza los contadores de total, completadas y pendientes.
 * @returns {void}
 */
function actualizarEstadisticas() {
  const total = tareas.length;
  const completadas = contarTareas(PREDICADOS_FILTRO.completadas);
  const pendientes = contarTareas(PREDICADOS_FILTRO.pendientes);

  statTotal.textContent = String(total);
  statCompletadas.textContent = String(completadas);
  statPendientes.textContent = String(pendientes);
  contadorPendientes.textContent = formatearContadorPendientes(pendientes);
}

/**
 * Marca visualmente el botón del filtro activo.
 * @returns {void}
 */
function actualizarEstilosFiltros() {
  botonesFiltro.forEach((btn) => {
    const activo = btn.dataset.filtro === filtroActual;
    btn.className = activo ? CLASES_FILTRO.activo : CLASES_FILTRO.inactivo;
    btn.setAttribute("aria-pressed", activo ? "true" : "false");
  });
}

/**
 * Crea el aviso que se muestra cuando la vista no tiene tareas.
 * @returns {HTMLLIElement} Elemento de lista con el mensaje vacío.
 */
function crearMensajeVacio() {
  const vacio = document.createElement("li");
  vacio.className = "text-sm text-gray-500 py-2";
  vacio.textContent = "No hay tareas que coincidan con el filtro o la búsqueda.";
  return vacio;
}

/**
 * Aplica el color y el texto del distintivo de prioridad.
 * @param {HTMLElement} prioridadSpan - Elemento que muestra la prioridad.
 * @param {string} prioridad - Prioridad ya validada de la tarea.
 * @returns {void}
 */
function aplicarEstiloPrioridad(prioridadSpan, prioridad) {
  const badgeClass = ESTILOS_PRIORIDAD[prioridad] || "bg-gray-100 text-gray-800";
  prioridadSpan.className = `${CLASE_BASE_PRIORIDAD} ${badgeClass}`;
  prioridadSpan.textContent = capitalizar(prioridad);
}

/**
 * Guarda los cambios de edición de una tarea existente si son válidos.
 * @param {{ id: string, texto: string, prioridad: string }} tarea - Tarea a actualizar.
 * @param {string} nuevoTexto - Texto introducido en el campo de edición.
 * @param {string} nuevaPrioridad - Prioridad seleccionada en edición.
 * @param {HTMLInputElement} inputEdicion - Campo de texto para mostrar errores si aplica.
 * @returns {void}
 */
function guardarEdicionTarea(tarea, nuevoTexto, nuevaPrioridad, inputEdicion) {
  limpiarErrorCampo(inputEdicion);
  const validacion = validarTextoTarea(nuevoTexto);

  if (!validacion.valido) {
    mostrarErrorCampo(inputEdicion, validacion.mensaje);
    inputEdicion.focus();
    return;
  }

  tarea.texto = validacion.texto;
  if (esPrioridadValida(nuevaPrioridad)) {
    tarea.prioridad = nuevaPrioridad;
  }

  tareaEditandoId = null;
  persistirYRenderizar();
}

/**
 * Construye el modo de edición inline para una tarea.
 * @param {{ id: string, texto: string, prioridad: string, completada: boolean }} tarea - Tarea en edición.
 * @returns {HTMLLIElement} Elemento de lista con controles de edición.
 */
function crearItemEdicion(tarea) {
  const item = document.createElement("li");
  item.className = "item-tarea flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-3 rounded-lg border border-indigo-300 bg-indigo-50/40";
  item.dataset.id = tarea.id;

  const inputEdicion = document.createElement("input");
  inputEdicion.type = "text";
  inputEdicion.value = tarea.texto;
  inputEdicion.maxLength = LONGITUD_MAXIMA_TEXTO;
  inputEdicion.className = "flex-1 px-2.5 py-1.5 border border-gray-300 rounded-lg text-sm bg-white";

  const selectEdicion = document.createElement("select");
  selectEdicion.className = "px-2.5 py-1.5 border border-gray-300 rounded-lg text-sm bg-white";
  PRIORIDADES_VALIDAS.forEach((prio) => {
    const opt = document.createElement("option");
    opt.value = prio;
    opt.textContent = capitalizar(prio);
    if (prio === tarea.prioridad) opt.selected = true;
    selectEdicion.appendChild(opt);
  });

  const btnGuardar = document.createElement("button");
  btnGuardar.type = "button";
  btnGuardar.textContent = "Guardar";
  btnGuardar.className = "px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700";

  const btnCancelar = document.createElement("button");
  btnCancelar.type = "button";
  btnCancelar.textContent = "Cancelar";
  btnCancelar.className = "px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-200 text-gray-800 hover:bg-gray-300";

  const confirmar = () => {
    guardarEdicionTarea(tarea, inputEdicion.value, selectEdicion.value, inputEdicion);
  };

  const cancelar = () => {
    tareaEditandoId = null;
    renderizar();
  };

  btnGuardar.addEventListener("click", confirmar);
  btnCancelar.addEventListener("click", cancelar);
  inputEdicion.addEventListener("input", () => limpiarErrorCampo(inputEdicion));
  inputEdicion.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      confirmar();
    } else if (e.key === "Escape") {
      cancelar();
    }
  });

  item.append(inputEdicion, selectEdicion, btnGuardar, btnCancelar);
  setTimeout(() => inputEdicion.focus(), 0);
  return item;
}

/**
 * Construye el nodo visual de una tarea y enlaza sus acciones.
 * @param {{ id: string, texto: string, prioridad: string, completada: boolean }} tarea - Tarea a pintar.
 * @returns {DocumentFragment | HTMLLIElement} Nodo listo para insertar en la lista.
 */
function crearNodoTarea(tarea) {
  if (tarea.id === tareaEditandoId) {
    return crearItemEdicion(tarea);
  }

  const clon = plantillaTarea.content.cloneNode(true);
  const item = clon.querySelector(".item-tarea");
  const checkbox = clon.querySelector(".check-tarea");
  const textoSpan = clon.querySelector(".texto-tarea");
  const prioridadSpan = clon.querySelector(".prioridad-tarea");
  const btnEditar = clon.querySelector(".btn-editar");
  const btnEliminar = clon.querySelector(".btn-eliminar");

  item.dataset.id = tarea.id;
  checkbox.checked = tarea.completada;
  textoSpan.textContent = tarea.texto;
  aplicarEstiloPrioridad(prioridadSpan, tarea.prioridad);

  if (tarea.completada) {
    textoSpan.classList.add("line-through", "text-gray-400");
  }

  checkbox.addEventListener("change", () => alCambiarCompletada(tarea, checkbox));
  btnEditar.setAttribute("aria-label", `Editar tarea: ${tarea.texto}`);
  btnEditar.addEventListener("click", () => {
    tareaEditandoId = tarea.id;
    renderizar();
  });
  btnEliminar.setAttribute("aria-label", `Eliminar tarea: ${tarea.texto}`);
  btnEliminar.addEventListener("click", () => alEliminarTarea(tarea.id));

  return clon;
}

/**
 * Dibuja la lista filtrada, los botones de filtro y las estadísticas.
 * @returns {void}
 */
function renderizar() {
  listaTareas.replaceChildren();
  const visibles = obtenerTareasFiltradas();

  if (visibles.length === 0) {
    listaTareas.appendChild(crearMensajeVacio());
  } else {
    visibles.forEach((tarea) => {
      listaTareas.appendChild(crearNodoTarea(tarea));
    });
  }

  actualizarEstilosFiltros();
  actualizarEstadisticas();
}

/**
 * Marca o desmarca una tarea y refresca la vista.
 * @param {{ completada: boolean }} tarea - Tarea cuyo estado cambia.
 * @param {HTMLInputElement} checkbox - Casilla que originó el cambio.
 * @returns {void}
 */
function alCambiarCompletada(tarea, checkbox) {
  tarea.completada = checkbox.checked;
  persistirYRenderizar();
}

/**
 * Elimina una tarea por su identificador y refresca la vista.
 * @param {string} id - Identificador de la tarea a quitar.
 * @returns {void}
 */
function alEliminarTarea(id) {
  tareas = tareas.filter((tarea) => tarea.id !== id);
  if (tareaEditandoId === id) tareaEditandoId = null;
  persistirYRenderizar();
}

/**
 * Valida el formulario, añade la tarea y limpia los campos.
 * @param {SubmitEvent} event - Envío del formulario de nueva tarea.
 * @returns {void}
 */
function alEnviarFormulario(event) {
  event.preventDefault();
  limpiarErrorCampo(inputTarea);
  limpiarErrorCampo(selectPrioridad);

  const resultadoTexto = validarTextoTarea(inputTarea.value);
  if (!resultadoTexto.valido) {
    mostrarErrorCampo(inputTarea, resultadoTexto.mensaje);
    return;
  }
  if (!esPrioridadValida(selectPrioridad.value)) {
    mostrarErrorCampo(selectPrioridad, "Selecciona una prioridad válida.");
    return;
  }

  const nueva = crearObjetoTarea(resultadoTexto.texto, selectPrioridad.value);
  if (!nueva) return;

  tareas.unshift(nueva);
  persistirYRenderizar();

  formTarea.reset();
  selectPrioridad.value = "media";
  inputTarea.focus();
}

/**
 * Limpia el error del campo de descripción mientras el usuario escribe.
 * @returns {void}
 */
function alEscribirTarea() {
  limpiarErrorCampo(inputTarea);
}

/**
 * Limpia el error del selector cuando cambia la prioridad.
 * @returns {void}
 */
function alCambiarPrioridad() {
  limpiarErrorCampo(selectPrioridad);
}

/**
 * Cambia la vista activa al pulsar un botón de filtro válido.
 * @param {MouseEvent} event - Clic sobre un botón de filtro.
 * @returns {void}
 */
function alCambiarFiltro(event) {
  const filtro = event.currentTarget.dataset.filtro;
  if (!esFiltroValido(filtro)) return;
  filtroActual = filtro;
  renderizar();
}

/**
 * Prepara límites del formulario, eventos y el primer renderizado.
 * @returns {void}
 */
function iniciar() {
  inputTarea.maxLength = LONGITUD_MAXIMA_TEXTO;
  formTarea.addEventListener("submit", alEnviarFormulario);
  inputTarea.addEventListener("input", alEscribirTarea);
  selectPrioridad.addEventListener("change", alCambiarPrioridad);
  botonesFiltro.forEach((btn) => btn.addEventListener("click", alCambiarFiltro));

  if (inputBuscar) {
    inputBuscar.addEventListener("input", (e) => {
      textoBusqueda = e.target.value;
      renderizar();
    });
  }

  if (filtroPrioridad) {
    filtroPrioridad.addEventListener("change", (e) => {
      prioridadFiltro = e.target.value;
      renderizar();
    });
  }

  renderizar();
}

iniciar();