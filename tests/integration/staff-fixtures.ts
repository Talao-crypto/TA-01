import "server-only";
import { randomBytes, randomUUID } from "node:crypto";
import type { Pool } from "pg";
import { assertTestDatabase, inTransaction } from "../../server/database";
import { createStaffAuth } from "../../server/staff-auth";
import { provisionStaff } from "../../server/staff-provision";

export async function staffFixture(pool: Pool, origin = "http://127.0.0.1:3101", secret = randomBytes(48).toString("hex")) {
  await assertTestDatabase(pool);
  const organizationId=randomUUID(), eventId=randomUUID(), counterId=randomUUID(), otherCounter=randomUUID(), otherEvent=randomUUID(), eventCounter=randomUUID(), otherOrg=randomUUID(), foreignEvent=randomUUID(), foreignCounter=randomUUID();
  await inTransaction(pool, async c => {
    await c.query("INSERT INTO nopique.organizations VALUES($1,'Equipe fictícia'),($2,'Outra organização fictícia')",[organizationId,otherOrg]);
    await c.query("INSERT INTO nopique.events(id,organization_id,name) VALUES($1,$2,'Festa de teste'),($3,$2,'Outro evento de teste'),($4,$5,'Evento externo fictício')",[eventId,organizationId,otherEvent,foreignEvent,otherOrg]);
    await c.query("INSERT INTO nopique.counters VALUES($1,$2,$3,'Balcão de teste'),($4,$2,$3,'Outro balcão'),($5,$6,$3,'Balcão outro evento'),($7,$8,$9,'Balcão externo')",[counterId,eventId,organizationId,otherCounter,eventCounter,otherEvent,foreignCounter,foreignEvent,otherOrg]);
  });
  const password=randomBytes(24).toString("base64url"), email=`fixture-${randomUUID()}@example.invalid`;
  const scope={organizationId,eventId,counterId};
  const userId=await provisionStaff(pool,{origin,secret},{...scope,email,password,name:"Equipe fictícia",role:"attendant"});
  const auth=createStaffAuth(pool,{origin,secret});
  const membershipId=(await pool.query("SELECT id FROM nopique.staff_memberships WHERE user_id=$1",[userId])).rows[0].id as string;
  return {pool,origin,secret,password,email,userId,membershipId,scope,auth,otherScopes:[{...scope,counterId:otherCounter},{...scope,eventId:otherEvent,counterId:eventCounter},{organizationId:otherOrg,eventId:foreignEvent,counterId:foreignCounter}], async resetThrottle(){
    await assertTestDatabase(pool);
    // Só o bucket do handler local neste banco exclusivo de testes.
    await pool.query("DELETE FROM public.nopique_staff_rate_limit WHERE key LIKE '%127.0.0.1%' OR key LIKE '%127.0.0.0%'");
  },async cleanup(){
    await assertTestDatabase(pool);
    await pool.query("DELETE FROM public.nopique_staff_user WHERE id=$1",[userId]);
    await pool.query("DELETE FROM nopique.organizations WHERE id=ANY($1::uuid[])",[[organizationId,otherOrg]]);
  }};
}
