// Herramientas propias ("custom") del agente: las declara agent.md y las ejecuta esta aplicación.
// Cada clave debe coincidir con el `name` de una herramienta `type: custom` en agent.md.

type ToolHandler = (input: Record<string, unknown>) => string | Promise<string>;

export const tools: Record<string, ToolHandler> = {
  fecha_actual: ({ zona_horaria }) => {
    const timeZone = String(zona_horaria ?? "Europe/Madrid");
    try {
      return new Date().toLocaleString("es-ES", { timeZone, dateStyle: "full", timeStyle: "long" });
    } catch {
      throw new Error(`Zona horaria no válida: ${timeZone}`);
    }
  },
  // TODO: añade aquí tus herramientas, por ejemplo:
  // buscar_cliente: async ({ id }) => JSON.stringify(await db.clientes.get(id)),
};

/** Ejecuta una herramienta propia y devuelve el texto que verá el agente. */
export async function runTool(name: string, input: unknown) {
  const handler = tools[name];
  if (!handler) return { text: `Herramienta desconocida: ${name}`, isError: true };
  try {
    return { text: await handler((input ?? {}) as Record<string, unknown>), isError: false };
  } catch (error) {
    return { text: error instanceof Error ? error.message : String(error), isError: true };
  }
}
