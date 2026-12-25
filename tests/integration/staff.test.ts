import "server-only";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";
import { before,after,describe,test } from "node:test";
import type { Pool } from "pg";
import { assertTestDatabase,databasePool } from "../../server/database";
import { migrateDatabase } from "../../server/migrations";
import { staffAccess,requireStaffContext } from "../../server/staff-access";
import { createStaffAuth,staffAuthHandler } from "../../server/staff-auth";
import { staffFixture } from "./staff-fixtures";

describe("acesso da equipe — PostgreSQL real e HTTP", {concurrency:false},()=>{
  let pool:Pool, f:Awaited<ReturnType<typeof staffFixture>>, cookie:string;
  const req=(path:string,body:unknown={},headers:Record<string,string>={})=>new Request(`${f.origin}/api/equipe/auth${path}`,{method:"POST",headers:{origin:f.origin,"content-type":"application/json",...headers},body:JSON.stringify(body)});
  const handle=(r:Request)=>staffAuthHandler(r,f.auth,f.origin);
  async function login(){ await f.resetThrottle(); const r=await handle(req("/sign-in/email",{email:f.email,password:f.password,callbackURL:"/equipe"})); assert.equal(r.status,200); cookie=r.headers.getSetCookie().map(v=>v.split(";")[0]).join("; "); return r; }
  const headers=()=>new Headers({cookie});
  before(async()=>{pool=databasePool("test");await assertTestDatabase(pool);await migrateDatabase(pool);f=await staffFixture(pool);});
  after(async()=>{try{if(f){await f.resetThrottle();await f.cleanup();}}finally{await pool?.end();}});
  test("anônimo não recebe identidade/contexto; cadastro público não existe",async()=>{
    await assert.rejects(staffAccess(pool,f.auth,new Headers()),{code:"UNAUTHENTICATED"});
    assert.equal((await handle(req("/sign-up/email",{email:f.email,password:f.password}))).status,404);
    assert.equal((await handle(new Request(`${f.origin}/api/equipe/auth/get-session`))).status,404);
  });
  test("origem ausente/cruzada, tipo de conteúdo e redirecionamento externo são bloqueados",async()=>{
    for(const origin of ["","https://outro.example"]){assert.equal((await handle(req("/sign-in/email",{}, {origin}))).status,403);assert.equal((await handle(req("/sign-out",{}, {origin}))).status,403);}
    assert.equal((await handle(req("/sign-in/email",{}, {"content-type":"text/plain"}))).status,403);
    for(const callbackURL of ["https://outro.example","//outro.example","/\\outro.example","/equipe?role=organizer"]) assert.equal((await handle(req("/sign-in/email",{callbackURL}))).status,400);
  });
  test("senha é hash da biblioteca; cookie persistente HttpOnly/SameSite; JSON não devolve token",async()=>{
    const stored=await pool.query('SELECT password FROM public.nopique_staff_account WHERE "userId"=$1',[f.userId]);
    assert.notEqual(stored.rows[0].password,f.password);
    const r=await login();assert.deepEqual(await r.json(),{ok:true});
    const set=r.headers.getSetCookie().join(";").toLowerCase();assert.ok(set.includes("httponly"));assert.ok(set.includes("samesite=lax"));assert.ok(set.includes("max-age="));assert.ok(!set.includes("secure"));
    const expiry=(await pool.query('SELECT "expiresAt" FROM public.nopique_staff_session WHERE "userId"=$1 ORDER BY "createdAt" DESC LIMIT 1',[f.userId])).rows[0].expiresAt as Date;
    assert.ok(Math.abs(expiry.getTime()-Date.now()-8*60*60*1000)<60000);
    assert.equal((await staffAccess(pool,f.auth,headers())).user.id,f.userId);
    // Nova instância consulta a sessão já persistida, sem cache em memória.
    assert.equal((await staffAccess(pool,createStaffAuth(pool,{origin:f.origin,secret:f.secret}),headers())).contexts.length,1);
    assert.equal((await pool.query('SELECT "expiresAt" FROM public.nopique_staff_session WHERE "userId"=$1 ORDER BY "createdAt" DESC LIMIT 1',[f.userId])).rows[0].expiresAt.getTime(),expiry.getTime());
  });
  test("HTTPS marca cookie Secure",async()=>{
    const origin="https://equipe.example.invalid",auth=createStaffAuth(pool,{origin,secret:f.secret});await f.resetThrottle();
    const r=await staffAuthHandler(new Request(`${origin}/api/equipe/auth/sign-in/email`,{method:"POST",headers:{origin,"content-type":"application/json"},body:JSON.stringify({email:f.email,password:f.password})}),auth,origin);
    assert.equal(r.status,200);assert.ok(r.headers.getSetCookie().some(v=>/; Secure/i.test(v)));
  });
  test("organização/evento/balcão e função vêm do banco, não do cliente",async()=>{
    await login();assert.equal((await requireStaffContext(pool,f.auth,headers(),f.scope,["attendant"])).role,"attendant");
    for(const scope of f.otherScopes) await assert.rejects(requireStaffContext(pool,f.auth,headers(),scope,["attendant","organizer"]),{code:"FORBIDDEN"});
    await assert.rejects(requireStaffContext(pool,f.auth,headers(),f.scope,["organizer"]),{code:"FORBIDDEN"});
    await assert.rejects(requireStaffContext(pool,f.auth,headers(),{...f.scope,counterId:"inválido"},["attendant"]),{code:"FORBIDDEN"});
  });
  test("FK impede vínculo cruzado entre organizações e papel inválido",async()=>{
    await assert.rejects(pool.query("INSERT INTO nopique.staff_memberships(id,user_id,organization_id,event_id,counter_id,role) VALUES($1,$2,$3,$4,$5,'attendant')",[randomUUID(),f.userId,f.otherScopes[2].organizationId,f.scope.eventId,f.scope.counterId]),{code:"23503"});
    await assert.rejects(pool.query("UPDATE nopique.staff_memberships SET role='admin' WHERE id=$1",[f.membershipId]),{code:"23514"});
  });
  test("vínculo revogado e identidade desativada negam sessão existente e novo login",async()=>{
    await login();await pool.query("UPDATE nopique.staff_memberships SET revoked_at=clock_timestamp() WHERE id=$1",[f.membershipId]);
    await assert.rejects(staffAccess(pool,f.auth,headers()),{code:"FORBIDDEN"});
    await f.resetThrottle();assert.equal((await handle(req("/sign-in/email",{email:f.email,password:f.password}))).status,401);
    await pool.query("UPDATE nopique.staff_memberships SET revoked_at=NULL WHERE id=$1",[f.membershipId]);
    await pool.query("UPDATE nopique.staff_identities SET enabled=false WHERE user_id=$1",[f.userId]);
    await assert.rejects(staffAccess(pool,f.auth,headers()),{code:"FORBIDDEN"});
    await f.resetThrottle();assert.equal((await handle(req("/sign-in/email",{email:f.email,password:f.password}))).status,401);
    await pool.query("UPDATE nopique.staff_identities SET enabled=true WHERE user_id=$1",[f.userId]);
  });
  test("expiração absoluta e revogação de sessão negam reuso do cookie",async()=>{
    await login();await pool.query('UPDATE public.nopique_staff_session SET "expiresAt"=clock_timestamp()-interval \'1 second\' WHERE "userId"=$1',[f.userId]);
    await assert.rejects(staffAccess(pool,f.auth,headers()),{code:"UNAUTHENTICATED"});
    await login();await pool.query('DELETE FROM public.nopique_staff_session WHERE "userId"=$1',[f.userId]);
    await assert.rejects(staffAccess(pool,f.auth,headers()),{code:"UNAUTHENTICATED"});
  });
  test("logout elimina sessão no banco e invalida cookie anterior",async()=>{
    await login();const oldCookie=cookie;
    const r=await handle(req("/sign-out",{}, {cookie}));assert.equal(r.status,200);assert.ok(r.headers.getSetCookie().some(v=>/Max-Age=0/i.test(v)));
    await assert.rejects(staffAccess(pool,f.auth,new Headers({cookie:oldCookie})),{code:"UNAUTHENTICATED"});
  });
  test("erros não enumeram contas e limite persiste entre instâncias sem confiar em XFF",async()=>{
    await f.resetThrottle();
    const a=await handle(req("/sign-in/email",{email:f.email,password:"senha-incorreta-ficticia"}));
    const b=await handle(req("/sign-in/email",{email:"inexistente@example.invalid",password:"senha-incorreta-ficticia"}));
    assert.equal(a.status,b.status);assert.deepEqual(await a.json(),await b.json());
    for(let i=0;i<3;i++)assert.equal((await handle(req("/sign-in/email",{email:f.email,password:"senha-incorreta-ficticia"},{"x-forwarded-for":`192.0.2.${i}`,"x-nopique-client-ip":`192.0.2.${i}`}))).status,401);
    const newAuth=createStaffAuth(pool,{origin:f.origin,secret:f.secret});
    const r=await staffAuthHandler(req("/sign-in/email",{email:f.email,password:f.password},{"x-forwarded-for":"198.51.100.1"}),newAuth,f.origin);
    assert.equal(r.status,429);assert.equal(r.headers.get("retry-after"),"60");
  });
  test("CLI provisiona sem senha na saída, recusa duplicação e revoga vínculo/identidade/sessões",async()=>{
    const email=`cli-${randomUUID()}@example.invalid`;
    const env={...process.env,NOPIQUE_AUTH_TEST_MODE:"1",BETTER_AUTH_URL:f.origin,BETTER_AUTH_SECRET:f.secret,STAFF_EMAIL:email,STAFF_NAME:"Equipe CLI fictícia",STAFF_PASSWORD:f.password,STAFF_ROLE:"attendant",STAFF_ORGANIZATION_ID:f.scope.organizationId,STAFF_EVENT_ID:f.scope.eventId,STAFF_COUNTER_ID:f.scope.counterId};
    const run=(action:string,extra:Record<string,string>={})=>{
      const child=spawnSync(process.execPath,["--conditions=react-server","scripts/staff-manage.mjs",action],{env:{...env,...extra},encoding:"utf8",windowsHide:true,timeout:15000});
      assert.equal(`${child.stdout}${child.stderr}`.includes(f.password),false); // nunca incluir o segredo em mensagem de assert
      return child.status;
    };
    let id:string|undefined;
    try {
      assert.equal(run("create"),0);
      const user=await pool.query("SELECT id FROM public.nopique_staff_user WHERE email=$1",[email]);assert.equal(user.rowCount,1);id=user.rows[0].id;
      assert.equal(run("create"),1);
      await f.auth.api.signInEmail({body:{email,password:f.password}});
      assert.equal(run("revoke-sessions"),0);assert.equal(Number((await pool.query('SELECT count(*) FROM public.nopique_staff_session WHERE "userId"=$1',[id])).rows[0].count),0);
      const membership=(await pool.query("SELECT id FROM nopique.staff_memberships WHERE user_id=$1",[id])).rows[0].id;
      assert.equal(run("revoke-member",{STAFF_MEMBERSHIP_ID:membership}),0);
      assert.ok((await pool.query("SELECT revoked_at FROM nopique.staff_memberships WHERE id=$1",[membership])).rows[0].revoked_at);
      assert.equal(run("disable-user"),0);assert.equal((await pool.query("SELECT enabled FROM nopique.staff_identities WHERE user_id=$1",[id])).rows[0].enabled,false);
    } finally {await assertTestDatabase(pool);if(id)await pool.query("DELETE FROM public.nopique_staff_user WHERE id=$1",[id]);}
  });
});
