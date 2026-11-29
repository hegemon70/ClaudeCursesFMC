# agent-template — plantilla de agente genérico (Claude Platform)

Punto de partida para crear agentes en la Claude Platform con **Managed Agents**. Anthropic ejecuta el bucle del agente y aloja el contenedor donde corren sus herramientas. Este proyecto solo guarda la configuración del agente y una pequeña aplicación que abre sesiones con él.

> Managed Agents está en beta. Además de los tokens se factura el tiempo de ejecución de cada sesión, y el historial de las sesiones se conserva hasta que lo borres.

## Qué contiene

| Ruta | Qué es |
|---|---|
| [agents/agente-generico/agent.md](agents/agente-generico/agent.md) | El agente. La cabecera YAML lleva el nombre, el modelo y las herramientas; el cuerpo es el prompt de sistema |
| [agents/agente-generico/environment.yaml](agents/agente-generico/environment.yaml) | El contenedor donde se ejecutan las herramientas (red limitada) |
| [src/tools.ts](src/tools.ts) | Las herramientas propias, que ejecuta tu aplicación. Incluye `fecha_actual` como ejemplo |
| [src/run.ts](src/run.ts) | Abre una sesión, envía tu petición y atiende los eventos: texto, herramientas propias y permisos |
| [src/run.test.ts](src/run.test.ts) | Tests sin red ni clave |

Lo que cambia poco (el agente y el entorno) se define en archivos y se sube con el CLI `ant`. Lo que cambia en cada ejecución (las sesiones) lo maneja el código con el SDK.

## Crear un agente nuevo a partir de la plantilla

1. Copia `agents/agente-generico/` con el nombre del agente nuevo, por ejemplo `agents/soporte/`.
2. En `agent.md`, cambia `name`, `description` y el prompt de sistema (busca los `TODO`).
3. Elige las herramientas:
   - Integradas (`bash`, `read`, `write`, `edit`, `glob`, `grep`, `web_search`, `web_fetch`): actívalas o desactívalas en `configs`. Las de web vienen desactivadas.
   - Propias (`type: custom`): decláralas en `agent.md` e impleméntalas en `src/tools.ts` con el mismo nombre.
4. En `environment.yaml`, cambia `name` y, si el agente necesita internet, añade los hosts en `allowed_hosts`.
5. Si cambiaste el nombre de la carpeta, indícalo con la variable `AGENT_DIR` (por ejemplo `AGENT_DIR=agents/soporte`).

## Puesta en marcha

Requisitos: Node.js 24.2 o superior, el CLI `ant` 1.30 o superior y una clave de la API de Anthropic.

```powershell
cd agent-template
npm install
Copy-Item .env.example .env   # después, rellenar ANTHROPIC_API_KEY en .env
```

Sube el agente y el entorno a la plataforma. Revisa primero el plan, que no cambia nada:

```powershell
ant apply --dry-run -v agents/agente-generico/agent.md agents/agente-generico/environment.yaml
```

```powershell
ant apply agents/agente-generico/agent.md agents/agente-generico/environment.yaml
```

`ant apply` crea el agente y el entorno y guarda sus IDs en `claude-lock.json`. Sube ese archivo a git: las siguientes ejecuciones actualizan los mismos recursos en lugar de crear otros. Para cambiar el agente, edita `agent.md` y vuelve a ejecutar `ant apply`; se crea una versión nueva.

Después, habla con el agente:

```powershell
npm run start:env -- "¿Qué día es hoy en Tokio?"
```

Sin argumento, la conversación es interactiva. Cada sesión consume crédito.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run start:env` | Abre una sesión leyendo la clave de `.env` |
| `npm start` | Igual, con `ANTHROPIC_API_KEY` ya definida en el entorno |
| `npm test` | Ejecuta los tests: sin red, clave ni coste |
| `npm run typecheck` | Comprueba los tipos |
