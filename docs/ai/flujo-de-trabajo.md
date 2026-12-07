# Flujo de trabajo

# Flujo de trabajo con Cursor

## 1. Interfaz y configuración
- Interfaz basada en VS Code con paneles de IA integrados (`Ctrl + L` para chat contextual, `Ctrl + K` para edición *inline* y `Ctrl + I` para modo Agent/Composer) y referencia directa de archivos mediante `@`.
- Permite trabajar sobre el repositorio completo (`index.html`, `styles.css`, `app.js`) sin copiar y pegar bloques manualmente.

## 2. Atajos y modos utilizados
- **`Ctrl + L` (Chat contextual):** Consulta y analiza el funcionamiento de almacenamiento y renderizado en `@app.js`.
- **`Ctrl + K` (Edición *inline*):** Incorporación de un bloque `try...catch` en `guardarTareas()` directamente sobre el código seleccionado y revisión visual del cambio.
- **`Ctrl + I` / Agent (Cambios multi-archivo):** Implementación coordinada de un contador de tareas pendientes en `@index.html`, `@styles.css` y `@app.js`, detectando además que `styles.css` no estaba enlazado en el HTML.

## 3. Mejora de productividad y detalles observados
- **Rapidez en cambios transversales:** Resolver en una sola petición la estructura HTML, el estilo discreto y la actualización dinámica desde JavaScript ahorra tiempo frente a editar cada archivo por separado.
- **Supervisión humana necesaria:** Al intentar abrir una vista previa local con Python, el agente encontró que no había intérprete de Python disponible en el equipo, lo que requirió revisar el resultado y abrir `index.html` directamente en el navegador para verificar el comportamiento real.

## Enfoque con IA vs. sin IA (búsqueda, filtros combinados y edición inline)
- **Sin IA:** Requiere diseñar manualmente la sincronización de estados (`filtroActual`, `prioridadFiltro`, `textoBusqueda`, `tareaEditandoId`), construir el modo de edición en el DOM con manejo de teclado (`Enter` y `Escape`) y revisar cada caso límite de validación y persistencia. Suele llevar más tiempo inicial, pero da control absoluto desde el primer momento.
- **Con IA:** Acelera mucho el primer borrador de funciones, estructura de filtros y variantes de UI, pero exige revisar con ojo crítico la lógica de renderizado, los estilos de botones y la validación de entradas para que encajen con el código existente sin introducir fallos sutiles.