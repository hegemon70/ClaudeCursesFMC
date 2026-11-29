"""Primer cliente de la API de Claude: redactar respuestas de help desk.

Replica el ejemplo de la lección "What is the Claude Platform?" del curso
Claude Platform 101 (Anthropic Academy):

    1. Definir un cliente
    2. Recuperar el ticket
    3. Llamar a messages.create
    4. Devolver el borrador para mostrarlo

Uso:
    python helpdesk.py                         # usa el ticket de ejemplo
    python helpdesk.py tickets/otro.txt        # usa otro fichero de ticket
    python helpdesk.py --texto "Hola, ..."     # pasa el ticket como texto
"""

from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path

import anthropic

# Haiku: modelo rápido y barato, adecuado para una tarea sencilla de redacción.
# La lección usa claude-haiku-4-5; aquí usamos el Haiku actual. Se puede cambiar
# con la variable de entorno CLAUDE_MODEL.
MODELO_POR_DEFECTO = "claude-haiku-5-5"

TICKET_DE_EJEMPLO = Path(__file__).parent / "tickets" / "cobro-duplicado.txt"

# Prompt de sistema: el papel que juega Claude y el tono y las normas del equipo.
TONE_AND_GUIDELINES = """\
Eres un agente de soporte del equipo de atención al cliente. Redactas un
BORRADOR de respuesta a un ticket; una persona del equipo lo revisará antes de
enviarlo.

Tono y normas del equipo:
- Responde en el mismo idioma en que está escrito el ticket.
- Sé cercano, profesional y breve: 3 a 6 frases como máximo.
- Empieza saludando al cliente por su nombre si aparece en el ticket.
- Reconoce el problema y pide disculpas cuando sea responsabilidad nuestra.
- Explica el siguiente paso concreto y un plazo realista.
- No prometas reembolsos, compensaciones ni plazos que no estén en el ticket;
  si hace falta, di que el equipo lo revisará.
- Nunca pidas contraseñas ni datos completos de tarjeta.
- Firma como "El equipo de soporte".
- Devuelve solo el texto de la respuesta, sin comentarios adicionales.
"""


def draft_reply(ticket_content: str, client: anthropic.Anthropic | None = None) -> str:
    """Pide a Claude un borrador de respuesta para el ticket y lo devuelve como texto."""
    client = client or anthropic.Anthropic()  # lee ANTHROPIC_API_KEY del entorno

    response = client.messages.create(
        model=os.environ.get("CLAUDE_MODEL", MODELO_POR_DEFECTO),
        max_tokens=1024,                      # límite de longitud de la respuesta
        system=TONE_AND_GUIDELINES,           # papel, tono y normas
        messages=[
            {"role": "user", "content": ticket_content}  # el ticket es la entrada del usuario
        ],
    )

    if response.stop_reason == "refusal":
        raise RuntimeError("Claude ha rechazado redactar una respuesta para este ticket.")

    draft = "".join(block.text for block in response.content if block.type == "text")
    if response.stop_reason == "max_tokens":
        draft += "\n\n[Aviso: la respuesta se ha cortado al llegar a max_tokens]"
    return draft


def leer_ticket(args: argparse.Namespace) -> str:
    if args.texto:
        return args.texto
    return Path(args.fichero).read_text(encoding="utf-8")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Redacta una respuesta de help desk con Claude.")
    parser.add_argument("fichero", nargs="?", default=str(TICKET_DE_EJEMPLO),
                        help="fichero de texto con el ticket (por defecto, el ticket de ejemplo)")
    parser.add_argument("--texto", help="contenido del ticket como texto, en lugar de un fichero")
    args = parser.parse_args(argv)

    try:
        ticket = leer_ticket(args)
    except OSError as e:
        print(f"No se pudo leer el ticket: {e}", file=sys.stderr)
        return 1

    try:
        draft = draft_reply(ticket)
    except TypeError as e:
        if "authentication" not in str(e):
            raise
        print("Falta la clave: define ANTHROPIC_API_KEY (o ponla en .env).", file=sys.stderr)
        return 1
    except anthropic.AuthenticationError:
        print("Clave no válida o ausente: revisa ANTHROPIC_API_KEY.", file=sys.stderr)
        return 1
    except anthropic.NotFoundError:
        print("Modelo no encontrado: revisa CLAUDE_MODEL.", file=sys.stderr)
        return 1
    except anthropic.RateLimitError:
        print("Límite de uso alcanzado; espera un poco y vuelve a intentarlo.", file=sys.stderr)
        return 1
    except anthropic.APIStatusError as e:
        print(f"Error de la API ({e.status_code}): {e.message}", file=sys.stderr)
        return 1
    except anthropic.APIConnectionError:
        print("No se pudo conectar con la API de Anthropic.", file=sys.stderr)
        return 1
    except RuntimeError as e:
        print(e, file=sys.stderr)
        return 1

    print("--- Ticket ---")
    print(ticket.strip())
    print("\n--- Borrador de respuesta (revísalo antes de enviarlo) ---")
    print(draft.strip())
    return 0


if __name__ == "__main__":
    try:
        from dotenv import load_dotenv  # opcional: carga ANTHROPIC_API_KEY desde .env
        load_dotenv()
    except ImportError:
        pass
    sys.exit(main())
