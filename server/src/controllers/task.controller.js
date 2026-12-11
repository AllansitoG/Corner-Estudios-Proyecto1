const taskService = require("../services/task.service");

const PRIORIDADES_VALIDAS = ["baja", "media", "alta"];

function listarTareas(req, res, next) {
  try {
    const tareas = taskService.obtenerTodas();
    return res.status(200).json(tareas);
  } catch (error) {
    return next(error);
  }
}

function crearTarea(req, res, next) {
  try {
    const { texto, prioridad } = req.body || {};

    if (typeof texto !== "string" || texto.trim().length === 0) {
      return res.status(400).json({
        error: "El texto de la tarea es obligatorio y no puede estar vacío."
      });
    }

    if (typeof prioridad !== "string" || !PRIORIDADES_VALIDAS.includes(prioridad)) {
      return res.status(400).json({
        error: "La prioridad debe ser 'baja', 'media' o 'alta'."
      });
    }

    const creada = taskService.crearTarea({ texto, prioridad });
    return res.status(201).json(creada);
  } catch (error) {
    return next(error);
  }
}

function eliminarTarea(req, res, next) {
  try {
    const { id } = req.params;
    taskService.eliminarTarea(id);
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listarTareas,
  crearTarea,
  eliminarTarea
};