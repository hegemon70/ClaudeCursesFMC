# Notas y materiales — Claude Academy

Este proyecto reúne toda la información adicional (apuntes, ejercicios, código de prueba, capturas, enlaces útiles, etc.) que se va generando al seguir la formación de [Claude Academy](https://academy.claude.com/courses).

No está pensado para un único curso: Claude Academy ofrece decenas de cursos (Claude 101, Claude Code 101, Building with the Claude API, Introduction to Model Context Protocol, AI Fluency for builders, etc.), así que este repositorio sirve como cuaderno central a medida que se vayan completando distintos cursos y lecciones.

## Objetivo

- Centralizar notas propias que amplían o aclaran el contenido de cada lección.
- Guardar código, prompts o configuraciones probadas durante los ejercicios.
- Dejar constancia del progreso (cursos empezados, en curso, completados).
- Servir de referencia rápida para volver a consultar lo aprendido sin tener que rever el curso entero.

## Contenido actual

| Ruta | Descripción |
|---|---|
| [progreso.md](progreso.md) | Seguimiento de cursos empezados, en curso y completados |
| [cursos/claude-platform-101/](cursos/claude-platform-101/) | Notas, recursos y ejercicios de Claude Platform 101 (en curso) |
| [helpdesk-client/](helpdesk-client/) | Primer cliente de la API en Python: redacta respuestas de help desk (Claude Platform 101, lección "What is the Claude Platform?") |
| [weather-agent/](weather-agent/) | Agente del tiempo en TypeScript con el SDK de Anthropic (Claude Platform 101, lección 13) |
| [agent-template/](agent-template/) | Plantilla de agente genérico para la Claude Platform (Managed Agents), base para crear agentes nuevos |
| [Lighthouse y competidores.md](<Lighthouse y competidores.md>) | Qué es Lighthouse, para qué se usa y alternativas |
| [Puppeteer Comparativa de Competidores.xlsx](<Puppeteer Comparativa de Competidores.xlsx>) | Tabla comparativa de Puppeteer y otras herramientas de automatización de navegador |

## weather-agent

Ejemplo mínimo de agente: define la herramienta `get_weather`, se la entrega al *tool runner* del SDK y devuelve la respuesta final de Claude. Los datos son fijos (Madrid, París y Tokio); no consulta ningún servicio meteorológico.

### Requisitos

- Node.js 24.2 o superior (ejecuta TypeScript directamente y usa `import.meta.main`).
- Una clave de la API de Anthropic para ejecutar el agente. Los tests no la necesitan.

### Puesta en marcha

```powershell
cd weather-agent
npm install
Copy-Item .env.example .env   # después, rellenar ANTHROPIC_API_KEY en .env
npm run start:env
npm run start:env -- "¿Qué tiempo hace en Tokio?"
```

Cada ejecución llama a la API y consume crédito. El fichero `.env` está excluido de git: no subas nunca la clave.

### Comandos

| Comando | Qué hace |
|---|---|
| `npm run start:env` | Ejecuta el agente leyendo la clave de `.env` |
| `npm start` | Ejecuta el agente con `ANTHROPIC_API_KEY` ya definida en el entorno |
| `npm test` | Ejecuta los tests con la API simulada: sin red, clave ni coste |
| `npm run typecheck` | Comprueba los tipos |

## Estructura propuesta

Organización que siguen los cursos (ya en uso para `claude-platform-101`).

```
.
├── README.md
├── progreso.md              # Seguimiento de qué cursos/lecciones están hechos
└── cursos/
    └── <slug-del-curso>/
        ├── notas.md         # Apuntes propios lección a lección
        ├── ejercicios/      # Código, prompts o ficheros de práctica
        └── recursos.md      # Enlaces, referencias y material adicional
```

El `<slug-del-curso>` coincide con el último segmento de la URL del curso en Academy, por ejemplo:

- `claude-101` → https://academy.claude.com/courses/claude-101
- `claude-code-101` → https://academy.claude.com/courses/claude-code-101
- `building-with-the-claude-api` → https://academy.claude.com/courses/building-with-the-claude-api
- `introduction-to-model-context-protocol` → https://academy.claude.com/courses/introduction-to-model-context-protocol

## Formato de `notas.md`

Se sugiere un formato simple por lección:

```markdown
## Lección X — Título de la lección

**Resumen:** qué cubre la lección en 2-3 líneas.

**Puntos clave:**
- ...
- ...

**Dudas / cosas a repasar:**
- ...

**Enlaces relacionados:**
- ...
```

## Seguimiento de progreso

El fichero `progreso.md` mantendrá una tabla como esta (datos de ejemplo):

| Curso | Estado | Última lección completada | Notas |
|---|---|---|---|
| Claude 101 | En curso | Lección 3 | — |
| Claude Code 101 | Pendiente | — | — |

Estados posibles: `Pendiente`, `En curso`, `Completado`.

## Cómo añadir un curso nuevo

1. Crear la carpeta `cursos/<slug-del-curso>/`.
2. Añadir `notas.md`, `ejercicios/` y `recursos.md` según la estructura anterior.
3. Registrar el curso en `progreso.md`.

## Licencia / uso

Repositorio de uso personal para acompañar el aprendizaje en Claude Academy. El contenido de los cursos pertenece a Anthropic; este repositorio solo contiene notas y material propio derivado de seguirlos.
