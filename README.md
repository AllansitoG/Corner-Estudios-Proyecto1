# Corner-Estudios-Proyecto1

Repositorio de prácticas en Corner Estudios.

# TaskFlow — API REST y Frontend

Aplicación web de gestión de tareas compuesta por un backend en **Node.js** y **Express** estructurado por capas y un frontend en **JavaScript (ES Modules)** conectado mediante `fetch` sin persistencia en `localStorage`.

---

## Funcionalidades

- Crear tareas indicando descripción y nivel de prioridad (`Baja`, `Media`, `Alta`).
- Marcar y desmarcar tareas como completadas con actualización automática de estadísticas (`Total`, `Completadas`, `Pendientes`).
- Filtrar tareas por estado (`Todas`, `Pendientes`, `Completadas`), prioridad o búsqueda por texto.
- Eliminar tareas de forma individual sincronizando con el servidor.
- Feedback visual en pantalla de los estados de red (**carga**, **éxito** y **error** HTTP).
- Accesibilidad mediante navegación por teclado y atributos ARIA (`aria-label`, `aria-pressed`, `aria-live="polite"`).

---

## Tecnologías utilizadas

- **Frontend:** HTML5, Tailwind CSS (vía CDN) y JavaScript (ES6+ Modules con `fetch`).
- **Backend:** Node.js, Express, CORS y `dotenv`.
- **Desarrollo y pruebas:** `nodemon` y Thunder Client.

---

## Arquitectura del proyecto

La solución separa la interfaz de usuario del servidor HTTP y organiza el backend aplicando **Separación de Preocupaciones (SoC)** en capas unidireccionales:

```text
Corner-Estudios-2/
├── index.html                    # Estructura de la interfaz y carga de app.js como módulo ES
├── app.js                        # Estado de UI, filtros, búsqueda, renderizado y estados de red
├── styles.css                    # Estilos complementarios
├── docs/
│   └── backend-api.md            # Documentación sobre Axios, Postman, Sentry y Swagger
├── src/
│   └── api/
│       └── client.js             # Capa de red en el cliente (getTasks, createTask, deleteTask)
└── server/
    ├── .env                      # Variables de entorno (no versionado; ignorado en .gitignore)
    ├── package.json              # Dependencias y script "dev" con nodemon
    └── src/
        ├── index.js              # Punto de entrada: middlewares, rutas y manejo global de errores
        ├── config/
        │   └── env.js            # Carga de dotenv y validación obligatoria de variables de entorno
        ├── routes/
        │   └── task.routes.js    # Capa de enrutamiento: mapea verbos HTTP y rutas al controlador
        ├── controllers/
        │   └── task.controller.js # Capa de controladores: extrae req/res, valida entrada y define códigos HTTP
        └── services/
            └── task.service.js   # Capa de servicios: lógica de negocio y almacenamiento en memoria
```

### Responsabilidad de cada capa del backend

- **Configuración (`src/config/env.js`):** carga las variables con `dotenv` y verifica la presencia de configuración crítica (como `PORT`) antes de levantar el servicio.
- **Enrutamiento (`src/routes/task.routes.js`):** asocia rutas y métodos HTTP (`GET`, `POST`, `DELETE`) con los métodos del controlador sin contener lógica de negocio.
- **Controladores (`src/controllers/task.controller.js`):** lee `req.body` y `req.params`, aplica validación defensiva en la frontera de red (devolviendo `400` si los datos no cumplen el contrato), llama al servicio y responde con los códigos de estado apropiados (`200`, `201`, `204`) o delega errores con `next(error)`.
- **Servicios (`src/services/task.service.js`):** encapsula la lógica del dominio y la colección en memoria (`tasks`), lanzando errores semánticos como `NOT_FOUND` cuando no existe el recurso solicitado.

---

## Pipeline de middlewares y manejo de errores

En Express, cada petición HTTP atraviesa una **cadena de responsabilidad** compuesta por funciones middleware `(req, res, next)` que pueden inspeccionar o transformar la petición/respuesta y ceder el control al siguiente eslabón mediante `next()`:

1. **`cors()`:** configura las cabeceras de *Cross-Origin Resource Sharing* para permitir que el frontend servido desde otro puerto local consuma la API de forma segura.
2. **`express.json()`:** middleware de parseo que lee el flujo de datos JSON entrante y lo convierte en un objeto utilizable en `req.body`.
3. **Enrutador `/api/v1/tasks`:** despacha las peticiones hacia `task.controller.js`.
4. **Middleware global de errores `(err, req, res, next)`:** middleware final de 4 parámetros registrado al cierre de `src/index.js`. Centraliza el manejo de excepciones:
   - Si `err.message === "NOT_FOUND"`, responde con **HTTP 404** y un mensaje de recurso no encontrado.
   - Para cualquier otro error no controlado, registra la traza en la consola del servidor (`console.error`) y devuelve **HTTP 500** con un mensaje genérico (`"Error interno del servidor."`) sin exponer detalles internos.

---

## Puesta en marcha

### 1. Arrancar el backend

```bash
cd server
npm install
npm run dev
```

El servidor quedará escuchando en `http://localhost:3000` (según `PORT` en `.env`).

### 2. Servir el frontend

Sirve la raíz del proyecto mediante un servidor HTTP local (por ejemplo, Live Server o `npx serve .`) y abre la URL local indicada en el navegador.

---

## Ejemplos de uso de la API REST

### Comprobar estado del servidor

```bash
curl -i http://localhost:3000/health
```

Respuesta (`200 OK`):

```json
{
  "status": "ok",
  "env": "development"
}
```

### Listar tareas (`GET /api/v1/tasks`)

```bash
curl -i http://localhost:3000/api/v1/tasks
```

Respuesta (`200 OK`):

```json
[]
```

### Crear una tarea (`POST /api/v1/tasks`)

```bash
curl -i -X POST http://localhost:3000/api/v1/tasks \
  -H "Content-Type: application/json" \
  -d '{"texto":"Preparar documentación de arquitectura","prioridad":"alta"}'
```

Respuesta (`201 Created`):

```json
{
  "id": "1796909832698-fulf",
  "texto": "Preparar documentación de arquitectura",
  "prioridad": "alta",
  "completada": false
}
```

### Eliminar una tarea (`DELETE /api/v1/tasks/:id`)

```bash
curl -i -X DELETE http://localhost:3000/api/v1/tasks/1796909832698-fulf
```

Respuesta (`204 No Content`) si la tarea existía.

---

## Pruebas de integración y manejo de errores (Thunder Client)

Se han validado en Thunder Client tanto el flujo correcto (`201 Created`, `200 OK`, `204 No Content`) como los escenarios de error forzado:

### 1. ¿Qué ocurre si se envía un `POST` sin texto válido o con prioridad incorrecta?

- **Petición:** `POST http://localhost:3000/api/v1/tasks`
- **Body enviado:**
  ```json
  { "texto": "", "prioridad": "urgente" }
  ```
- **Respuesta del servidor (`400 Bad Request`):**
  ```json
  {
    "error": "El texto de la tarea es obligatorio y no puede estar vacío."
  }
  ```
- **Comportamiento:** la validación defensiva en `task.controller.js` detiene la petición en la frontera de red antes de alcanzar la capa de servicios y no crea ningún registro en memoria.

### 2. ¿Qué responde el servidor si se intenta hacer un `DELETE` de una tarea que no existe?

- **Petición:** `DELETE http://localhost:3000/api/v1/tasks/id-inexistente`
- **Respuesta del servidor (`404 Not Found`):**
  ```json
  {
    "error": "Tarea no encontrada."
  }
  ```
- **Comportamiento:** `task.service.js` lanza `new Error('NOT_FOUND')`, el controlador lo delega mediante `next(error)` y el middleware global de errores de `src/index.js` lo traduce semánticamente a un código HTTP `404` sin exponer trazas internas.