# helpdesk-client — primer cliente de la API de Claude

Cliente mínimo en Python que replica el ejemplo **"A real example: drafting help desk replies"** de la lección [What is the Claude Platform?](https://academy.claude.com/courses/claude-platform-101/what-is-the-claude-platform) del curso Claude Platform 101.

Recibe el texto de un ticket de soporte y le pide a Claude un **borrador de respuesta** que sigue el tono y las normas del equipo. Es lo que haría el botón *"Draft reply with Claude"* de la lección, pero desde la terminal.

## Cómo funciona

El flujo es el mismo que el de la lección:

1. **Definir un cliente**: `anthropic.Anthropic()` lee la clave de `ANTHROPIC_API_KEY`.
2. **Recuperar el ticket**: de un fichero de texto (por defecto, [tickets/cobro-duplicado.txt](tickets/cobro-duplicado.txt)) o de `--texto`.
3. **Llamar a `messages.create`** con estos parámetros:
   - `model`: qué modelo atiende la petición. Por defecto `claude-haiku-5-5`, el Haiku actual (la lección usa `claude-haiku-4-5`). Haiku es rápido y barato, suficiente para redactar una respuesta.
   - `max_tokens`: límite de longitud de la respuesta (1024).
   - `system`: el prompt de sistema con el papel, el tono y las normas del equipo (`TONE_AND_GUIDELINES` en [helpdesk.py](helpdesk.py)).
   - `messages`: el ticket, con el rol `user`.
4. **Devolver el borrador**: se juntan los bloques de tipo `text` de la respuesta y se imprimen.

Para adaptarlo a tu equipo, edita `TONE_AND_GUIDELINES` en `helpdesk.py`.

## Requisitos

- Python 3.10 o superior.
- Una clave de la API de Anthropic, que se crea en la [Claude Console](https://platform.claude.com/settings/keys). Los tests no la necesitan.

## Instalación

Desde la carpeta `helpdesk-client` (PowerShell en Windows):

```powershell
cd helpdesk-client
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

En macOS o Linux, activa el entorno con `source .venv/bin/activate`.

## Configurar la clave

Tienes dos opciones. En ninguna de ellas la clave llega al repositorio.

**Opción 1: fichero `.env`** (recomendada; `.env` está en `.gitignore`):

```powershell
Copy-Item .env.example .env
notepad .env    # rellena ANTHROPIC_API_KEY=sk-ant-...
```

**Opción 2: variable de entorno** solo para la sesión actual de la terminal:

```powershell
$env:ANTHROPIC_API_KEY = "sk-ant-..."
```

(En macOS o Linux: `export ANTHROPIC_API_KEY="sk-ant-..."`.)

Nunca escribas la clave en `helpdesk.py` ni en ningún fichero que se suba a git.

## Ejecutar

```powershell
python helpdesk.py                                  # ticket de ejemplo
python helpdesk.py tickets\cobro-duplicado.txt      # otro fichero de ticket
python helpdesk.py --texto "Hola, no puedo iniciar sesión desde ayer. Soy Pedro."
```

Salida de ejemplo (el texto exacto varía en cada ejecución):

```
--- Ticket ---
Asunto: Me habéis cobrado dos veces
...
--- Borrador de respuesta (revísalo antes de enviarlo) ---
Hola, Laura:
Sentimos mucho el doble cargo en tu renovación anual. ...
El equipo de soporte
```

Cada ejecución llama a la API y consume crédito (con Haiku, una fracción de céntimo por ticket).

Para probar otro modelo sin tocar el código, define `CLAUDE_MODEL`, por ejemplo `CLAUDE_MODEL=claude-sonnet-5-5` en `.env`.

## Tests

Los tests simulan la API: no usan red, clave ni crédito.

```powershell
pip install -r requirements-dev.txt
python -m pytest
```

## Errores habituales

| Mensaje | Qué hacer |
|---|---|
| `Falta la clave: define ANTHROPIC_API_KEY` | No hay clave en el entorno ni en `.env`. Revisa la sección *Configurar la clave*. |
| `Clave no válida o ausente` | La clave está mal copiada o se ha revocado. Crea otra en la Console. |
| `Modelo no encontrado` | El valor de `CLAUDE_MODEL` no existe. Bórralo para usar el modelo por defecto. |
| `Límite de uso alcanzado` | Has superado el límite de peticiones o de crédito. Espera o revisa tu plan en la Console. |
