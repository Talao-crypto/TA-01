import "server-only";
import { CoreError } from "./database";
export function operationJson(data: unknown, status = 200) { return Response.json(data, { status, headers: { "cache-control": "no-store" } }); }
export function operationError(error: unknown) {
  const code = error instanceof CoreError ? error.code : "UNAVAILABLE";
  const status = code === "UNAUTHENTICATED" ? 401 : code === "FORBIDDEN" ? 403 : code === "NOT_FOUND" ? 404 : ["VERSION_CONFLICT", "STOCK_CONFLICT"].includes(code) ? 409 : code === "INPUT" ? 400 : code === "BODY_LIMIT" ? 413 : 503;
  return operationJson({ error: error instanceof CoreError ? error.message : "Operação indisponível. Tente novamente.", code }, status);
}
export async function operationBody(request: Request, origin: string): Promise<unknown> {
  if (request.headers.get("origin") !== origin || request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") throw new CoreError("FORBIDDEN", "Origem ou formato não permitido.");
  const reader = request.body?.getReader();
  if (!reader) throw new CoreError("INPUT", "Informe os dados da alteração.");
  const chunks: Uint8Array[] = []; let total = 0;
  try {
    while (true) { const part = await reader.read(); if (part.done) break; total += part.value.byteLength; if (total > 8192) { await reader.cancel(); throw new CoreError("BODY_LIMIT", "Alteração muito grande."); } chunks.push(part.value); }
    const body = new Uint8Array(total); let offset = 0; for (const chunk of chunks) { body.set(chunk, offset); offset += chunk.length; }
    try { return JSON.parse(new TextDecoder().decode(body)); } catch { throw new CoreError("INPUT", "JSON inválido."); }
  } finally { reader.releaseLock(); }
}
