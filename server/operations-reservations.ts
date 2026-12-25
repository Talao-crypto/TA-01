import "server-only";
import type { Pool } from "pg";
import type { OperationScope } from "../lib/operations-contract";
import type { StaffAuth } from "./staff-auth";
import { inTransaction } from "./database";
import { authenticatedSession, lockOrganizer } from "./operations-catalog";

export type OperationsReservations = {
  orders: { id: string; code: string; status: "reserved" | "expired"; totalCents: number; createdAt: string; expiresAt: string; items: { name: string; quantity: number; lineTotalCents: number }[] }[];
  summary: { reservedCount: number; expiredCount: number; reservedTotalCents: number };
};

/** Read-only view. Expiry here is presentation; checkout owns the one-time stock release. */
export async function organizerReservations(pool: Pool, auth: StaffAuth, headers: Headers, scope: OperationScope): Promise<OperationsReservations> {
  const session = await authenticatedSession(auth, headers);
  return inTransaction(pool, async client => {
    await lockOrganizer(client, session, scope);
    const rows = await client.query(`SELECT o.id,o.code,
      CASE WHEN o.status='expired' OR o.expires_at<=statement_timestamp() THEN 'expired' ELSE 'reserved' END AS status,
      o.total_cents AS "totalCents",o.created_at AS "createdAt",o.expires_at AS "expiresAt",
      COALESCE((SELECT json_agg(json_build_object('name',i.name,'quantity',i.quantity,'lineTotalCents',i.unit_price_cents*i.quantity) ORDER BY i.product_id)
        FROM nopique.checkout_items i WHERE i.order_id=o.id AND i.event_id=o.event_id AND i.organization_id=o.organization_id),'[]'::json) AS items
      FROM nopique.checkout_orders o WHERE o.organization_id=$1 AND o.event_id=$2 AND o.counter_id=$3
      ORDER BY o.created_at DESC,o.id DESC LIMIT 50`, [scope.organizationId, scope.eventId, scope.counterId]);
    const orders: OperationsReservations["orders"] = rows.rows.map(row => ({ id: row.id, code: row.code, status: row.status, totalCents: row.totalCents, createdAt: row.createdAt.toISOString(), expiresAt: row.expiresAt.toISOString(), items: row.items }));
    return { orders, summary: { reservedCount: orders.filter(order => order.status === "reserved").length, expiredCount: orders.filter(order => order.status === "expired").length, reservedTotalCents: orders.filter(order => order.status === "reserved").reduce((total, order) => total + order.totalCents, 0) } };
  });
}
