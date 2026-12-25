import { organizerReservations } from "../../../../server/operations-reservations";
import { operationJson, operationError } from "../../../../server/operations-http";
import { staffAuth } from "../../../../server/staff-auth";
import { staffPool } from "../../../../server/staff-runtime";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  try {
    const q = new URL(request.url).searchParams;
    return operationJson(await organizerReservations(await staffPool(), await staffAuth(), request.headers, { organizationId: q.get("organizationId") ?? "", eventId: q.get("eventId") ?? "", counterId: q.get("counterId") ?? "" }));
  } catch (error) { return operationError(error); }
}
