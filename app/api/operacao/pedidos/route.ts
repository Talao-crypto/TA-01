import { NextRequest, NextResponse } from "next/server";
import { staffEnvironment, staffPool } from "../../../../server/staff-runtime";
import { CoreError } from "../../../../server/database";
import { CAMPUS_CHECKOUT_SCOPE, ensureBuyerSession, resolveBuyerSession, createCheckoutReservation, listCheckoutReservations } from "../../../../server/checkout-reservations";
export const dynamic = "force-dynamic";
const cookieName = "nopique_buyer";
function json(data: unknown, status=200) { return NextResponse.json(data,{status,headers:{"cache-control":"no-store"}}); }
function failure(error: unknown) {
  const code = error instanceof CoreError ? error.code : "UNAVAILABLE";
  const message = error instanceof CoreError ? error.message : "Serviço de pedidos indisponível. Tente novamente.";
  return json({error:message,code},code === "BUYER_SESSION" ? 401 : code === "ORIGIN" ? 403 : code === "INPUT" ? 400 : code === "UNAVAILABLE" ? 503 : 409);
}
function slug(value: unknown) { if (value !== "festa-do-campus") throw new CoreError("INPUT", "Evento inválido."); }
export async function GET(request: NextRequest) {
  try {
    slug(request.nextUrl.searchParams.get("slug"));
    const pool = await staffPool();
    const buyer = await ensureBuyerSession(pool,request.cookies.get(cookieName)?.value);
    const orders = await listCheckoutReservations(pool,buyer.buyerId,CAMPUS_CHECKOUT_SCOPE);
    const response = json({orders,paymentAvailable:false});
    if (buyer.token) response.cookies.set(cookieName,buyer.token,{httpOnly:true,sameSite:"lax",secure:staffEnvironment().origin.startsWith("https:"),path:"/api/operacao/pedidos",maxAge:7*24*60*60});
    return response;
  } catch(error) { return failure(error); }
}
export async function POST(request: NextRequest) {
  try {
    if (request.headers.get("origin") !== staffEnvironment().origin || (request.headers.get("sec-fetch-site") && !["same-origin","none"].includes(request.headers.get("sec-fetch-site")!))) throw new CoreError("ORIGIN", "Origem não autorizada.");
    if (!request.headers.get("content-type")?.startsWith("application/json")) throw new CoreError("INPUT", "Envie um pedido JSON.");
    const reader = request.body?.getReader();
    if (!reader) throw new CoreError("INPUT", "Pedido vazio.");
    let length=0; const chunks: Uint8Array[]=[];
    try { while(true) { const part=await reader.read(); if(part.done)break; length+=part.value.byteLength; if(length>12000) { await reader.cancel(); throw new CoreError("INPUT", "Pedido muito grande."); } chunks.push(part.value); } } finally { reader.releaseLock(); }
    let input: Record<string,unknown>;
    try { input=JSON.parse(Buffer.concat(chunks).toString("utf8")); } catch { throw new CoreError("INPUT", "Pedido inválido."); }
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new CoreError("INPUT", "Pedido inválido.");
    slug(input.slug);
    const pool=await staffPool();
    const buyerId=await resolveBuyerSession(pool,request.cookies.get(cookieName)?.value);
    const order=await createCheckoutReservation(pool,buyerId,CAMPUS_CHECKOUT_SCOPE,input);
    return json({order});
  } catch(error) { return failure(error); }
}
