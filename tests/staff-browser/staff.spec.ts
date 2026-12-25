import { test,expect } from "@playwright/test";
import { createRequire } from "node:module";
import path from "node:path";
import type { staffFixture } from "../integration/staff-fixtures";
import type { Pool } from "pg";
const localRequire=createRequire(path.join(process.cwd(),"tests/staff-browser/staff.spec.ts"));
const {databasePool}=localRequire("../../.server-build/server/database.js");
const {staffEnvironment}=localRequire("../../.server-build/server/staff-runtime.js");
const {staffFixture:createFixture}=localRequire("../../.server-build/tests/integration/staff-fixtures.js");
let pool:Pool, f:Awaited<ReturnType<typeof staffFixture>>;
test.beforeAll(async()=>{const settings=staffEnvironment();pool=databasePool("test");f=await createFixture(pool,"http://127.0.0.1:3101",settings.secret);});
test.afterAll(async()=>{try{if(f){await f.resetThrottle();await f.cleanup();}}finally{await pool?.end();}});
test.beforeEach(async()=>{await f.resetThrottle();});

test("login, recarga, contexto isolado e logout",async({page,context,request},info)=>{
  const errors:string[]=[];page.on("pageerror",e=>errors.push(e.message));
  await page.goto("/equipe?returnTo=https://outro.example");await expect(page).toHaveURL(/\/equipe\/login$/);
  await expect(page.getByRole("heading",{name:"Entrar",exact:true})).toBeVisible();
  await expect(page.getByRole("button",{name:"Entrar na área da equipe"})).toBeEnabled();
  await page.screenshot({path:`docs/previews/nopique-equipe-login-${info.project.name}-v1.png`,fullPage:true});
  await page.getByLabel("E-mail da equipe").fill(f.email);await page.getByLabel("Senha",{exact:true}).fill(f.password);
  const [login]=await Promise.all([page.waitForResponse(r=>r.url().endsWith("/api/equipe/auth/sign-in/email")&&r.request().method()==="POST"),page.getByRole("button",{name:"Entrar na área da equipe"}).click()]);expect(login.status()).toBe(200);await expect(page).toHaveURL(/\/equipe$/);
  await expect(page.getByRole("heading",{name:"Olá, Equipe fictícia."})).toBeVisible();
  await expect(page.getByText("Atendente deste balcão",{exact:true})).toBeVisible();
  await page.reload();await expect(page.getByRole("heading",{name:"Olá, Equipe fictícia."})).toBeVisible();
  expect((await context.cookies()).find(c=>c.name.includes("session_token"))?.httpOnly).toBe(true);
  const query=new URLSearchParams({...f.scope,role:"organizer"});
  const own=await page.request.get(`/equipe/contexto?${query}`);expect(own.status()).toBe(200);expect((await own.json()).context.role).toBe("attendant");
  for(const scope of f.otherScopes){expect((await page.request.get(`/equipe/contexto?${new URLSearchParams(scope)}`)).status()).toBe(403);}
  expect((await request.get(`/equipe/contexto?${query}`)).status()).toBe(401);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:`docs/previews/nopique-equipe-area-${info.project.name}-v1.png`,fullPage:true});
  await page.getByRole("button",{name:"Sair da equipe"}).click();await expect(page).toHaveURL(/\/equipe\/login$/);
  expect((await page.request.get(`/equipe/contexto?${query}`)).status()).toBe(401);
  await page.goto("/equipe");await expect(page).toHaveURL(/\/equipe\/login$/);expect(errors).toEqual([]);
});
test("HTTP bloqueia CSRF, redirect aberto e cadastro; erro genérico e revogação imediata",async({page})=>{
  const endpoint="/api/equipe/auth/sign-in/email",data={email:f.email,password:f.password};
  expect((await page.request.post(endpoint,{data})).status()).toBe(403);
  expect((await page.request.post(endpoint,{data,headers:{origin:"https://outro.example"}})).status()).toBe(403);
  const headers={origin:"http://127.0.0.1:3101"};
  expect((await page.request.post(endpoint,{headers,data:{...data,callbackURL:"https://outro.example"}})).status()).toBe(400);
  expect((await page.request.post("/api/equipe/auth/sign-up/email",{headers,data})).status()).toBe(404);
  await page.goto("/equipe/login?returnTo=https://outro.example");
  await page.getByLabel("E-mail da equipe").fill(f.email);await page.getByLabel("Senha",{exact:true}).fill("incorreta-ficticia-12345");
  await page.getByRole("button",{name:"Entrar na área da equipe"}).click();await expect(page.getByRole("alert",{name:"Falha ao entrar"})).toHaveText("Não foi possível entrar. Confira os dados ou fale com o responsável.");
  await page.getByLabel("Senha",{exact:true}).fill(f.password);await page.getByRole("button",{name:"Entrar na área da equipe"}).click();await expect(page).toHaveURL(/\/equipe$/);
  await pool.query("UPDATE nopique.staff_memberships SET revoked_at=clock_timestamp() WHERE id=$1",[f.membershipId]);
  try {await page.reload();await expect(page.getByRole("heading",{name:"Acesso indisponível"})).toBeVisible();expect((await page.request.get(`/equipe/contexto?${new URLSearchParams(f.scope)}`)).status()).toBe(403);}
  finally{await pool.query("UPDATE nopique.staff_memberships SET revoked_at=NULL WHERE id=$1",[f.membershipId]);}
});
test("teclado, movimento reduzido e largura mínima",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/equipe/login");
  await page.keyboard.press("Tab");await expect(page.getByRole("link",{name:"Pular para o conteúdo"})).toBeFocused();
  await page.getByLabel("E-mail da equipe").focus();await page.keyboard.press("Tab");await expect(page.getByLabel("Senha",{exact:true})).toBeFocused();
  expect(await page.getByLabel("Senha",{exact:true}).evaluate(e=>getComputedStyle(e).outlineStyle)).not.toBe("none");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
