# Herramientas clave en el desarrollo y mantenimiento de APIs backend

En esta nota se resume qué son y para qué se utilizan **Axios**, **Postman**, **Sentry** y **Swagger** en el ciclo de vida de una API REST.

---

## 1. Axios

### Qué es
Es un cliente HTTP basado en promesas para JavaScript (usable tanto en navegador como en Node.js) que envuelve el funcionamiento de las peticiones de red frente a la API nativa `fetch`.

### Para qué se usa
* **Simplificar peticiones y respuestas:** parsea automáticamente las respuestas JSON (`res.data`) y lanza errores cuando el código de estado HTTP está fuera del rango `2xx`, evitando comprobar `response.ok` manualmente en cada llamada.
* **Configuración centralizada:** permite crear una instancia con `baseURL`, cabeceras por defecto (como `Content-Type` o tokens de autenticación) y *timeouts*.
* **Interceptores:** permite interceptar peticiones antes de enviarlas o respuestas antes de procesarlas para añadir cabeceras, registrar métricas o manejar errores comunes (como `401` o `500`) en un único punto.

---

## 2. Postman

### Qué es
Es una plataforma y herramienta de escritorio/web orientada a diseñar, probar, documentar y automatizar APIs (REST, GraphQL, etc.).

### Para qué se usa
* **Pruebas de integración y regresión:** permite enviar peticiones `GET`, `POST`, `PUT`, `PATCH` y `DELETE` sin depender todavía de la interfaz del frontend.
* **Validación de casos límite y errores:** facilita comprobar respuestas esperadas (`200`, `201`, `204`) y forzar errores (`400` por datos inválidos, `404` por recursos inexistentes) para verificar que la API responde con la semántica adecuada.
* **Colecciones y entornos:** organiza peticiones en colecciones compartibles y cambia variables (como `BASE_URL` entre desarrollo y pruebas) sin modificar las peticiones.

---

## 3. Sentry

### Qué es
Es una plataforma de monitorización de errores y rendimiento (*Application Monitoring / Error Tracking*) para aplicaciones frontend y backend.

### Para qué se usa
* **Detección proactiva de fallos en producción:** captura excepciones no controladas y errores relevantes (como un `500` o un fallo en el cliente) y los agrupa mostrando su frecuencia y afectación real.
* **Diagnóstico rápido con contexto:** registra el *stack trace*, la ruta o acción que originó el fallo, variables de entorno/contexto y datos útiles para reproducir el problema sin depender de revisar logs a ciegas.
* **Trazabilidad entre capas:** ayuda a relacionar errores del frontend con llamadas HTTP fallidas o excepciones en el servidor.

---

## 4. Swagger (OpenAPI)

### Qué es
**OpenAPI** es el estándar para describir de forma estructurada la especificación de una API REST, y **Swagger** es el conjunto de herramientas (como **Swagger UI** o **Swagger Editor**) que permite visualizar, documentar y probar esa especificación de forma interactiva.

### Para qué se usa
* **Contrato claro entre frontend y backend:** documenta rutas, métodos HTTP, parámetros, estructura del cuerpo JSON (`request`/`response`) y códigos de estado esperados.
* **Pruebas interactivas desde el navegador:** Swagger UI genera una interfaz web donde cualquier persona del equipo puede inspeccionar los *endpoints* y lanzar peticiones de prueba directamente contra la API.
* **Reducción de desalineaciones:** mantiene la documentación sincronizada con el comportamiento real del servicio y facilita la generación de clientes o pruebas.