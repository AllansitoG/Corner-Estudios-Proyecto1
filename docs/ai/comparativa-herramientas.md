# Comparativa de herramientas de IA

## 1. Explicación de conceptos técnicos.
- **Prueba realizada:** Explicación paso a paso de `cargarTareas()`, `guardarTareas()`, `localStorage`, `JSON.parse`, `JSON.stringify` y `try...catch` en `app.js`.
- **ChatGPT:** Respuesta muy extensa, dinámica y bien maquetada que incluye una tabla resumen y esquema visual. Ideal para entender el flujo paso a paso desde cero.
- **Claude:** Respuesta más compacta y técnica. Detecta riesgos reales que ChatGPT pasó por alto (hoisting, *Temporal Dead Zone* si `STORAGE_KEY` se declara tarde, silenciamiento de errores en el `catch` y validación con `Array.isArray`).

## 2. Detección de errores en código.
- **Prueba realizada:** Identificación de fallos intencionados en carga, guardado en `localStorage` y `agregarTarea()` en un fragmento de código del Gestor TaskFlow.
- **ChatGPT:** Identificó los fallos principales con explicaciones claras, tabla resumen y recorrido paso a paso, incorporando también validación con `Array.isArray`.
- **Claude:** Detectó los mismos fallos de forma más directa, destacando el carácter silencioso de `guardarTareas;` y sumando mejoras prácticas como `crypto.randomUUID()` (con su nota sobre contexto seguro) y limpieza previa de `localStorage`.

## 3. Generación de funciones desde lenguaje natural.
- **Prueba realizada:** Generación de una función para eliminar tareas completadas, persistir en `localStorage` mediante `guardarTareas()` y devolver el número de tareas eliminadas, controlando casos sin elementos o sin completar.
- **ChatGPT:** Ofrece una solución limpia y directa con `filter()` y cálculo de eliminadas por diferencia de longitudes, acompañada de un ejemplo claro y comprobación de casos borde.
- **Claude:** Añade comprobación defensiva inicial (`Array.isArray` y array vacío), evita llamar a `guardarTareas()` si no se borra nada (`eliminadas > 0`) y señala detalles de diseño como la reasignación de `tareas` y la actualización de la UI.

## 4. Conclusiones.
- **Fortalezas y debilidades observadas:** ChatGPT destaca por su estructura dinámica, tablas/ejemplos y claridad expositiva, mientras que Claude destaca por su técnica, anticipación de casos límite y advertencias sobre efectos secundarios o estados de la aplicación.
- **Cuándo usar cada uno:** ChatGPT resulta muy útil para aprender conceptos paso a paso o redactar explicaciones claras, pero Claude encaja especialmente bien para auditar código, revisar casos límite y afinar detalles técnicos de implementación.

## 5. Comparativa en entorno de desarrollo: Cursor vs. GitHub Copilot
- **Cursor:** Destaca por su flujo agéntico, edición multimodelo y soporte para servidores MCP (como `filesystem` en `.cursor/mcp.json`), aunque el consumo de créditos o cuotas en sesiones intensivas puede frenar el ritmo si no se controla.
- **GitHub Copilot (en VS Code):** Integración directa en el editor, autocompletado rápido (*ghost text*) y chat contextual sobre archivos abiertos sin fricción, ideal para iterar código y revisar funciones en el día a día.