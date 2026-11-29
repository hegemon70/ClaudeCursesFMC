"""Tests con la API simulada: no necesitan red, clave ni coste."""

from types import SimpleNamespace

import helpdesk


class FakeMessages:
    def __init__(self, response):
        self.response = response
        self.kwargs = None

    def create(self, **kwargs):
        self.kwargs = kwargs
        return self.response


class FakeClient:
    def __init__(self, response):
        self.messages = FakeMessages(response)


def respuesta(*bloques, stop_reason="end_turn"):
    return SimpleNamespace(content=list(bloques), stop_reason=stop_reason)


def texto(t):
    return SimpleNamespace(type="text", text=t)


def test_envia_ticket_y_normas():
    client = FakeClient(respuesta(texto("Hola Laura, ...")))
    draft = helpdesk.draft_reply("ticket de prueba", client=client)

    assert draft == "Hola Laura, ..."
    kw = client.messages.kwargs
    assert kw["model"] == helpdesk.MODELO_POR_DEFECTO
    assert kw["max_tokens"] == 1024
    assert kw["system"] == helpdesk.TONE_AND_GUIDELINES
    assert kw["messages"] == [{"role": "user", "content": "ticket de prueba"}]


def test_une_solo_bloques_de_texto():
    client = FakeClient(respuesta(SimpleNamespace(type="thinking", thinking=""), texto("A"), texto("B")))
    assert helpdesk.draft_reply("t", client=client) == "AB"


def test_modelo_configurable(monkeypatch):
    monkeypatch.setenv("CLAUDE_MODEL", "claude-opus-5-5")
    client = FakeClient(respuesta(texto("x")))
    helpdesk.draft_reply("t", client=client)
    assert client.messages.kwargs["model"] == "claude-opus-5-5"


def test_rechazo_lanza_error():
    client = FakeClient(respuesta(stop_reason="refusal"))
    try:
        helpdesk.draft_reply("t", client=client)
    except RuntimeError:
        return
    raise AssertionError("debería lanzar RuntimeError")


def test_ticket_de_ejemplo_existe():
    assert helpdesk.TICKET_DE_EJEMPLO.read_text(encoding="utf-8").strip()
