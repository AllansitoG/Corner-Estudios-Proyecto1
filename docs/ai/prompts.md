# Prompts

## Prueba 1 — Explicación técnica.
- **IA´s:** ChatGPT y Claude.
- **Prompt utilizado para la prueba:** "Explícame paso a paso cómo funciona este fragmento de JavaScript de mi aplicación web TaskFlow, qué papel cumple cada línea (`localStorage`, `JSON.parse`, `JSON.stringify` y el `try...catch`) y qué pasa si el navegador no tiene tareas guardadas todavía: [código de app.js]"
- **Conclusión:** ChatGPT ofrece una explicación más dinámica y visual, mientras que Claude aporta mayor profundidad técnica sobre casos límite y posibles fallos silenciosos en JavaScript.

## Prueba 2 — Detección de error.
- **IA´s:** ChatGPT y Claude.
- **Prompt utilizado para la prueba:** "Revisa este fragmento de JavaScript de mi gestor de tareas TaskFlow. Tiene varios fallos intencionados que provocan errores o hacen que las tareas no se guarden ni se lean bien. Identifica todos los errores, explica por qué ocurren y muestra el código corregido: [fragmento con fallos]"
- **Conclusión:** Ambos detectaron los errores de `localStorage` y llamadas a funciones; ChatGPT destacó por su amplia estructura y tabla comparativa, y Claude por su brevedad y sugerencias de seguridad como `crypto.randomUUID()` (validación de datos y contexto seguro).

## Prueba 3 — Generación desde lenguaje natural
- **IA´s:** ChatGPT y Claude.
- **Prompt utilizado para la prueba:** "Escribe una función en JavaScript puro para mi aplicación TaskFlow que elimine del array `tareas` todas las tareas que tengan `completada === true`, guarde el resultado actualizado en `localStorage` usando `guardarTareas()` y devuelva cuántas tareas se han eliminado. Asegúrate de que no falle si `tareas` está vacío o si no hay tareas completadas."
- **Conclusión:** Ambos entregaron funciones correctas basadas en `.filter()`; ChatGPT priorizó la simplicidad y los ejemplos, mientras que Claude añadió guardia inicial, guardado condicional (`eliminadas > 0`) y notas de arquitectura.

## Prueba 4 — Roles y Few-Shot Prompting (filtrado, búsqueda y edición)
- **IA´s:** Asistente en VS Code / GitHub Copilot y comparativa con Cursor.
- **Enfoque:** Definición explícita de rol técnico (desarrollador frontend senior en JavaScript vanilla, accesibilidad y persistencia en `localStorage`) combinada con ejemplos *few-shot* de entrada y salida esperada para mantener el mismo estilo de código y validación.
- **Prompt utilizado para la prueba:**
  "Actúa como un desarrollador frontend senior especializado en JavaScript puro, manipulación limpia del DOM y accesibilidad web. Mantén las validaciones de `validarTextoTarea`, el uso de `localStorage` y las anotaciones JSDoc de TaskFlow. Aplica los siguientes ejemplos de transformación de criterios de filtrado y edición:

  - Ejemplo 1:
    Entrada: filtroEstado = 'pendientes', prioridadFiltro = 'alta', busqueda = 'informe', tareas = [{ texto: 'Preparar informe', prioridad: 'alta', completada: false }, { texto: 'Preparar informe', prioridad: 'alta', completada: true }]
    Salida esperada: devuelve solo la tarea con texto 'Preparar informe' y prioridad 'alta' que tenga `completada: false`.

  - Ejemplo 2:
    Entrada: tarea existente { id: '1', texto: 'Revisar PR', prioridad: 'media', completada: false }, nuevoTexto = '   ', nuevaPrioridad = 'alta'
    Salida esperada: rechaza el guardado por descripción vacía, muestra mensaje de validación y conserva intactos el texto y la prioridad anteriores.

  - Ejemplo 3:
    Entrada: tarea existente { id: '2', texto: 'Estudiar redes', prioridad: 'baja', completada: false }, nuevoTexto = '  Estudiar redes y routing  ', nuevaPrioridad = 'alta'
    Salida esperada: actualiza el texto limpio a 'Estudiar redes y routing' y la prioridad a 'alta', persiste en `localStorage` y vuelve a renderizar.

  Ahora implementa la búsqueda por texto en tiempo real, el filtro por prioridad y la edición *inline* de tareas siguiendo este mismo patrón."
- **Conclusión:** Definir un rol claro acota el estilo y el nivel de detalle, mientras que los ejemplos *few-shot* reducen ambigüedades en casos límite (espacios en blanco, filtros combinados y persistencia) antes de escribir el código definitivo.

