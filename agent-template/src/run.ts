import { readFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import Anthropic from "@anthropic-ai/sdk";
import { runTool } from "./tools.ts";

// Carpeta del agente dentro de agents/ (cámbiala si copias la plantilla con otro nombre).
const AGENT_DIR = process.env.AGENT_DIR ?? "agents/agente-generico";

/**
 * IDs del agente y del entorno. `ant apply` los guarda en claude-lock.json;
 * AGENT_ID y ENVIRONMENT_ID en el entorno tienen prioridad.
 */
export function readIds(lockText?: string, env = process.env) {
  let resources: Record<string, { id?: string }> = {};
  if (lockText) resources = JSON.parse(lockText).resources ?? {};
  const find = (file: string) =>
    Object.entries(resources).find(([path]) => path.replace(/\\/g, "/").endsWith(`${AGENT_DIR}/${file}`))?.[1]?.id;

  const agentId = env.AGENT_ID || find("agent.md");
  const environmentId = env.ENVIRONMENT_ID || find("environment.yaml");
  if (!agentId || !environmentId) {
    throw new Error(
      `No encuentro los IDs de ${AGENT_DIR}. Ejecuta primero "ant apply" (ver README) o define AGENT_ID y ENVIRONMENT_ID.`,
    );
  }
  return { agentId, environmentId };
}

function readLock() {
  try {
    return readFileSync("claude-lock.json", "utf8");
  } catch {
    return undefined;
  }
}

/** Abre una sesión, envía el primer mensaje y atiende el flujo de eventos hasta que termina. */
export async function run(firstPrompt: string | undefined, client = new Anthropic()) {
  const { agentId, environmentId } = readIds(readLock());
  const rl = process.stdin.isTTY ? createInterface({ input: process.stdin, output: process.stdout }) : undefined;

  const session = await client.beta.sessions.create({
    agent: agentId,
    environment_id: environmentId,
    title: (firstPrompt ?? "Sesión interactiva").slice(0, 80),
  });
  console.error(`Sesión ${session.id} creada.`);

  const send = (events: Anthropic.Beta.Sessions.EventSendParams["events"]) =>
    client.beta.sessions.events.send(session.id, { events });
  const sendMessage = (text: string) => send([{ type: "user.message", content: [{ type: "text", text }] }]);

  // Primero se abre el flujo y después se envía el mensaje, para no perder eventos.
  const stream = await client.beta.sessions.events.stream(session.id);
  let prompt = firstPrompt ?? (await rl?.question("\nTú: "));
  if (!prompt) throw new Error("Indica una petición: npm run start:env -- \"tu petición\"");
  await sendMessage(prompt);

  try {
    for await (const event of stream) {
      switch (event.type) {
        case "agent.message":
          for (const block of event.content) if (block.type === "text") process.stdout.write(block.text);
          break;

        case "agent.custom_tool_use": {
          const result = await runTool(event.name, event.input);
          await send([{
            type: "user.custom_tool_result",
            custom_tool_use_id: event.id,
            content: [{ type: "text", text: result.text }],
            is_error: result.isError,
          }]);
          break;
        }

        case "agent.tool_use":
        case "agent.mcp_tool_use":
          if (event.evaluated_permission === "ask") {
            // Sin terminal no hay nadie a quien preguntar: se deniega.
            const answer = await rl?.question(`\n¿Permitir ${event.name} ${JSON.stringify(event.input)}? (s/n) `);
            const allow = answer?.trim().toLowerCase().startsWith("s") ?? false;
            await send([{ type: "user.tool_confirmation", tool_use_id: event.id, result: allow ? "allow" : "deny" }]);
          }
          break;

        case "session.status_idle":
          if (event.stop_reason.type === "requires_action") break; // espera una respuesta nuestra
          prompt = await rl?.question("\n\nTú (Enter para salir): ");
          if (!prompt?.trim()) return session.id;
          await sendMessage(prompt);
          break;

        case "session.status_terminated":
          return session.id;
      }
    }
    return session.id;
  } finally {
    rl?.close();
  }
}

if (import.meta.main) {
  try {
    await run(process.argv[2]);
  } catch (error) {
    process.exitCode = 1;
    if (error instanceof Anthropic.AuthenticationError) {
      console.error("Credenciales no válidas: revisa ANTHROPIC_API_KEY.");
    } else if (error instanceof Anthropic.NotFoundError) {
      console.error("No existe el agente o el entorno: vuelve a ejecutar \"ant apply\".", error.message);
    } else if (error instanceof Anthropic.RateLimitError) {
      console.error("Límite de peticiones alcanzado: inténtalo más tarde.");
    } else if (error instanceof Anthropic.APIConnectionError) {
      console.error("No se pudo conectar con la API:", error.message);
    } else if (error instanceof Anthropic.APIError) {
      console.error(`Error ${error.status} de la API:`, error.message);
    } else {
      console.error(error instanceof Error ? error.message : error);
    }
  }
}
