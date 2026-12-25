import { publicCatalog } from "../../../../server/operations-catalog";
import { operationError, operationJson } from "../../../../server/operations-http";
import { staffPool } from "../../../../server/staff-runtime";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  try { return operationJson(await publicCatalog(await staffPool(), new URL(request.url).searchParams.get("slug") ?? "")); }
  catch (error) { return operationError(error); }
}
