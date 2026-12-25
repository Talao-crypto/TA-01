import { staffAuth, staffAuthHandler } from "../../../../../server/staff-auth";
import { staffEnvironment } from "../../../../../server/staff-runtime";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
async function handle(request: Request) {
  try {
    const result = await staffAuthHandler(request, await staffAuth(), staffEnvironment().origin);
    result.headers.set("cache-control", "no-store");
    return result;
  } catch { return Response.json({ error: "Acesso da equipe indisponível no momento. Tente novamente mais tarde." }, { status: 503, headers: { "cache-control": "no-store" } }); }
}
export const POST = handle;
export const GET = handle;
