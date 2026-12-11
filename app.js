import { getTasks, createTask, deleteTask } from "./src/api/client.js";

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

const estadoRedEl = crearContenedorEstadoRed();

let tareas = [];
let filtroActual = "todas";
let textoBusqueda = "";
let prioridadFiltro = "todas";
let tareaEditandoId = null;
let cargando = false;

function crearContenedorEstadoRed() {
  const existente = document.getElementById("estado-red");
  if (existente) return existente;

  const aviso = document.createElement("div");
  aviso.id = "estado-red";
  aviso.setAttribute("role", "status");
  aviso.setAttribute("aria-live", "polite");
  aviso.className = "hidden mb-4 px-4 py-2.5 rounded-lg text-sm font-medium border";

  if (listaTareas && listaTareas.parentElement) {
    listaTareas.parentElement.insertBefore(aviso, listaTareas);
  } else {
    document.body.prepend(aviso);
  }
  return aviso;
}

function mostrarEstadoRed(tipo, mensaje) {
  if (!mensaje) {
    estadoRedEl.textContent = "";
    estadoRedEl.className =
      "hidden mb-4 px-4 py-2.5 rounded-lg text-sm font-medium border";
    return;
  }

  const estilos = {
    cargando:
      "mb-4 px-4 py-2.5 rounded-lg text-sm font-medium border bg-sky-50 text-sky-800 border-sky-200",
    error:
      "mb-4 px-4 py-2.5 rounded-lg text-sm font-medium border bg-rose-50 text-rose-800 border-rose-200",
    exito:
      "mb-4 px-4 py-2.5 rounded-lg text-sm font-medium border bg-emerald-50 text-emerald-800 border-emerald-200"
  };

  estadoRedEl.textContent = mensaje;
  estadoRedEl.className = estilos[tipo] || estilos.cargando;
}

function setCargando(estado, mensajeCarga = "Sincronizando con el servidor...") {
  cargando = estado;
  if (inputTarea) inputTarea.disabled = estado;
  if (selectPrioridad) selectPrioridad.disabled = estado;
  const btnSubmit = formTarea ? formTarea.querySelector('button[type="submit"]') : null;
  if (btnSubmit) btnSubmit.disabled = estado;

  if (estado) {
    mostrarEstadoRed("cargando", mensajeCarga);
  }
}

function esFiltroValido(filtro) {
  return (
    typeof filtro === "string" &&
    Object.prototype.hasOwnProperty.call(PREDICADOS_FILTRO, filtro)
  );
}

function esPrioridadValida(prioridad) {
  return PRIORIDADES_VALIDAS.includes(prioridad);
}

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

function mostrarErrorCampo(campo, mensaje) {
  campo.setCustomValidity(mensaje);
  campo.reportValidity();
}

function limpiarErrorCampo(campo) {
  campo.setCustomValidity("");
}

function capitalizar(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function contarTareas(predicado) {
  return tareas.filter(predicado).length;
}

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

function formatearContadorPendientes(pendientes) {
  return pendientes === 1 ? "1 pendiente" : `${pendientes} pendientes`;
}

function actualizarEstadisticas() {
  const total = tareas.length;
  const completadas = contarTareas(PREDICADOS_FILTRO.completadas);
  const pendientes = contarTareas(PREDICADOS_FILTRO.pendientes);

  statTotal.textContent = String(total);
  statCompletadas.textContent = String(completadas);
  statPendientes.textContent = String(pendientes);
  contadorPendientes.textContent = formatearContadorPendientes(pendientes);
}

function actualizarEstilosFiltros() {
  botonesFiltro.forEach((btn) => {
    const activo = btn.dataset.filtro === filtroActual;
    btn.className = activo ? CLASES_FILTRO.activo : CLASES_FILTRO.inactivo;
    btn.setAttribute("aria-pressed", activo ? "true" : "false");
  });
}

function crearMensajeVacio() {
  const vacio = document.createElement("li");
  vacio.className = "text-sm text-gray-500 py-2";
  vacio.textContent = "No hay tareas que coincidan con el filtro o la búsqueda.";
  return vacio;
}

function aplicarEstiloPrioridad(prioridadSpan, prioridad) {
  const badgeClass = ESTILOS_PRIORIDAD[prioridad] || "bg-gray-100 text-gray-800";
  prioridadSpan.className = `${CLASE_BASE_PRIORIDAD} ${badgeClass}`;
  prioridadSpan.textContent = capitalizar(prioridad);
}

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
  renderizar();
  mostrarEstadoRed("exito", "Tarea actualizada en la vista.");
}

function crearItemEdicion(tarea) {
  const item = document.createElement("li");
  item.className =
    "item-tarea flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-3 rounded-lg border border-indigo-300 bg-indigo-50/40";
  item.dataset.id = tarea.id;

  const inputEdicion = document.createElement("input");
  inputEdicion.type = "text";
  inputEdicion.value = tarea.texto;
  inputEdicion.maxLength = LONGITUD_MAXIMA_TEXTO;
  inputEdicion.className =
    "flex-1 px-2.5 py-1.5 border border-gray-300 rounded-lg text-sm bg-white";

  const selectEdicion = document.createElement("select");
  selectEdicion.className =
    "px-2.5 py-1.5 border border-gray-300 rounded-lg text-sm bg-white";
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
  btnGuardar.className =
    "px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700";

  const btnCancelar = document.createElement("button");
  btnCancelar.type = "button";
  btnCancelar.textContent = "Cancelar";
  btnCancelar.className =
    "px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-200 text-gray-800 hover:bg-gray-300";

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

function alCambiarCompletada(tarea, checkbox) {
  tarea.completada = checkbox.checked;
  renderizar();
}

async function alEliminarTarea(id) {
  if (cargando) return;
  setCargando(true, "Eliminando tarea en el servidor...");

  try {
    await deleteTask(id);
    tareas = tareas.filter((tarea) => tarea.id !== id);
    if (tareaEditandoId === id) tareaEditandoId = null;
    setCargando(false);
    renderizar();
    mostrarEstadoRed("exito", "Tarea eliminada correctamente.");
  } catch (error) {
    setCargando(false);
    mostrarEstadoRed(
      "error",
      error.message || "No se pudo eliminar la tarea del servidor."
    );
  }
}

async function alEnviarFormulario(event) {
  event.preventDefault();
  if (cargando) return;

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

  setCargando(true, "Guardando tarea en el servidor...");

  try {
    const creada = await createTask({
      texto: resultadoTexto.texto,
      prioridad: selectPrioridad.value
    });

    tareas.unshift(creada);
    setCargando(false);
    renderizar();
    mostrarEstadoRed("exito", "Tarea creada en el servidor.");

    formTarea.reset();
    selectPrioridad.value = "media";
    inputTarea.focus();
  } catch (error) {
    setCargando(false);
    mostrarEstadoRed(
      "error",
      error.message || "Error al crear la tarea en el servidor."
    );
  }
}

function alEscribirTarea() {
  limpiarErrorCampo(inputTarea);
}

function alCambiarPrioridad() {
  limpiarErrorCampo(selectPrioridad);
}

function alCambiarFiltro(event) {
  const filtro = event.currentTarget.dataset.filtro;
  if (!esFiltroValido(filtro)) return;
  filtroActual = filtro;
  renderizar();
}

async function cargarTareasDesdeApi() {
  setCargando(true, "Cargando tareas desde el servidor...");
  try {
    const data = await getTasks();
    tareas = Array.isArray(data) ? data : [];
    setCargando(false);
    renderizar();
    mostrarEstadoRed("exito", "Tareas cargadas desde la API.");
  } catch (error) {
    tareas = [];
    setCargando(false);
    renderizar();
    mostrarEstadoRed(
      "error",
      error.message ||
        "No se pudo conectar con http://localhost:3000/api/v1/tasks. Comprueba que el servidor esté encendido."
    );
  }
}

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
  cargarTareasDesdeApi();
}

iniciar();