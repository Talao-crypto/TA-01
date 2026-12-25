import { staffAuth } from "../../../server/staff-auth";
import { staffPool } from "../../../server/staff-runtime";
import { requireStaffContext } from "../../../server/staff-access";
import { CoreError } from "../../../server/database";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  try {
    const query = new URL(request.url).searchParams;
    const context = await requireStaffContext(await staffPool(), await staffAuth(), request.headers, { organizationId: query.get("organizationId") ?? "",eventId:query.get("eventId") ?? "",counterId:query.get("counterId") ?? "" }, ["organizer","attendant"]);
    return Response.json({ context }, { headers: { "cache-control":"no-store" } });
  } catch(error) { const status = error instanceof CoreError ? error.code === "UNAUTHENTICATED" ? 401 : error.code === "FORBIDDEN" ? 403 : 503 : 503; return Response.json({error:"Contexto indisponível."},{status,headers:{"cache-control":"no-store"}}); }
}
