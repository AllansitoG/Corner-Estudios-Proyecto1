let tasks = [];

function generarId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function obtenerTodas() {
  return tasks;
}

function crearTarea(data) {
  const nuevaTarea = {
    id: generarId(),
    texto: data.texto.trim(),
    prioridad: data.prioridad,
    completada: false
  };

  tasks.unshift(nuevaTarea);
  return nuevaTarea;
}

function eliminarTarea(id) {
  const indice = tasks.findIndex((tarea) => tarea.id === id);
  if (indice === -1) {
    throw new Error("NOT_FOUND");
  }

  tasks.splice(indice, 1);
}

module.exports = {
  obtenerTodas,
  crearTarea,
  eliminarTarea
};