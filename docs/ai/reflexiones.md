# Reflexiones sobre el uso de la IA

## 1. Impacto en el flujo de trabajo (Gestor TaskFlow)
La integración de asistentes con contexto de proyecto (`@index.html`, `@styles.css`, `@app.js`) ha acelerado tanto la implementación de funcionalidades nuevas (como el contador dinámico de tareas pendientes) como la refactorización del código existente. En lugar de redactar desde cero estructuras repetitivas de validación o manipulación del DOM, el esfuerzo se ha centrado en definir requisitos claros, revisar el código propuesto y validar el comportamiento en el navegador.

## 2. Comparativa entre modos de interacción
* **Chat contextual (`Ask`):** Útil para resolver dudas concretas de sintaxis, diseñar prompts estructurados y diagnosticar errores sin alterar archivos directamente.
* **Edición *inline* (`Ctrl + K`):** Muy eficaz para cambios quirúrgicos sobre un bloque concreto (como añadir un contador en el HTML o ajustar estilos CSS puntuales) manteniendo el control total sobre las líneas modificadas.
* **Modo Agente (`Agent`):** Aporta mayor autonomía al coordinar cambios entre varios archivos a la vez, por ejemplo al refactorizar funciones en `app.js`, reforzar validaciones de entrada y añadir documentación JSDoc de forma coherente.

## 3. Configuración e integración de MCP (`filesystem`)
Durante la configuración del servidor MCP `@modelcontextprotocol/server-filesystem` en `.cursor/mcp.json` surgieron incidencias reales de entorno en Windows:
1. **Dependencia de entorno (`npx` no reconocido):** El servidor fallaba al arrancar porque Node.js no estaba instalado ni accesible en el `PATH` del editor.
2. **Resolución mediante ruta explícita:** Tras instalar Node.js LTS, fue necesario apuntar directamente al ejecutable (`C:\Program Files\nodejs\npx.cmd`) en `.cursor/mcp.json` y acotar los permisos al directorio del proyecto (`Corner-Estudios-2`).

Esta configuración permite exponer de forma controlada el sistema de archivos local al agente sin conceder acceso fuera de la carpeta de trabajo.

## 4. Buenas prácticas, riesgos y control humano
* **No delegar a ciegas:** El código generado por IA requiere revisión manual para detectar supuestos incorrectos (por ejemplo, intentar levantar servidores locales con `python` cuando no está instalado en la máquina) y comprobar que no rompe la persistencia en `localStorage`.
* **Gestión de cuotas y dependencias:** Depender de un único modelo o cuota de agente puede bloquear el flujo si no se combinan técnicas (edición manual, chat estándar y control de versiones frecuente con Git).
* **Trazabilidad con Git:** Trabajar en una rama dedicada (`feat/fase2-ia`) con commits atómicos por cada avance facilita auditar los cambios introducidos con ayuda de la IA y revertir cualquier modificación no deseada.

## Reflexión final: beneficios y riesgos de la IA en el desarrollo
- **Beneficios:** Mayor velocidad para prototipar, explorar alternativas de diseño, redactar documentación técnica y detectar detalles repetitivos o casos borde.
- **Riesgos:** Dependencia excesiva, código plausible pero incompleto o desalineado con la arquitectura del proyecto, y posibles errores silenciosos si no se prueba y audita cada cambio manualmente. La clave está en usar la IA como apoyo y mantener siempre el criterio técnico y la revisión propia.