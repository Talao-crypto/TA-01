import { organizerCatalog, updateCatalog } from "../../../../server/operations-catalog";
import { operationBody, operationError, operationJson } from "../../../../server/operations-http";
import { staffAuth } from "../../../../server/staff-auth";
import { staffEnvironment, staffPool } from "../../../../server/staff-runtime";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  try {
    const q = new URL(request.url).searchParams;
    return operationJson(await organizerCatalog(await staffPool(), await staffAuth(), request.headers, { organizationId: q.get("organizationId") ?? "", eventId: q.get("eventId") ?? "", counterId: q.get("counterId") ?? "" }));
  } catch (error) { return operationError(error); }
}
export async function PATCH(request: Request) {
  try { const body = await operationBody(request, staffEnvironment().origin); return operationJson(await updateCatalog(await staffPool(), await staffAuth(), request.headers, body)); }
  catch (error) { return operationError(error); }
}
