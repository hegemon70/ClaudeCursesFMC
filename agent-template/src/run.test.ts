import assert from "node:assert/strict";
import { test } from "node:test";
import { readIds } from "./run.ts";
import { runTool } from "./tools.ts";

const lock = JSON.stringify({
  resources: {
    "./agents/agente-generico/agent.md": { id: "agent_123" },
    "./agents/agente-generico/environment.yaml": { id: "env_456" },
  },
});

test("readIds toma los IDs de claude-lock.json", () => {
  assert.deepEqual(readIds(lock, {}), { agentId: "agent_123", environmentId: "env_456" });
});

test("readIds da prioridad a las variables de entorno", () => {
  assert.equal(readIds(lock, { AGENT_ID: "agent_env" }).agentId, "agent_env");
});

test("readIds falla con un mensaje claro si no hay IDs", () => {
  assert.throws(() => readIds(undefined, {}), /ant apply/);
});

test("runTool ejecuta fecha_actual y marca los errores", async () => {
  assert.equal((await runTool("fecha_actual", { zona_horaria: "Europe/Madrid" })).isError, false);
  assert.deepEqual(await runTool("fecha_actual", { zona_horaria: "Marte/Olimpo" }), {
    text: "Zona horaria no válida: Marte/Olimpo",
    isError: true,
  });
  assert.equal((await runTool("no_existe", {})).isError, true);
});
