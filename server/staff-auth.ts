import "server-only";
import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import type { Pool } from "pg";
import { staffEnvironment, staffPool } from "./staff-runtime";

export function createStaffAuth(pool: Pool, settings: { origin: string; secret: string; provision?: boolean }) {
  return betterAuth({
    appName: "NoPique — equipe",
    baseURL: settings.origin,
    basePath: "/api/equipe/auth",
    secret: settings.secret,
    trustedOrigins: [settings.origin],
    database: pool,
    emailAndPassword: { enabled: true, disableSignUp: !settings.provision, minPasswordLength: 12, maxPasswordLength: 128, autoSignIn: false },
    user: { modelName: "nopique_staff_user" },
    session: { modelName: "nopique_staff_session", expiresIn: 60 * 60 * 8, disableSessionRefresh: true, cookieCache: { enabled: false } },
    account: { modelName: "nopique_staff_account" },
    verification: { modelName: "nopique_staff_verification" },
    rateLimit: { enabled: true, storage: "database", modelName: "nopique_staff_rate_limit", window: 60, max: 100, customRules: { "/sign-in/email": { window: 60, max: 5 } } },
    advanced: {
      cookiePrefix: "nopique_staff",
      useSecureCookies: settings.origin.startsWith("https://"),
      defaultCookieAttributes: { httpOnly: true, sameSite: "lax", secure: settings.origin.startsWith("https://"), path: "/" },
      // O handler substitui esse header. Não confiar em X-Forwarded-For enviado pelo cliente.
      ipAddress: { ipAddressHeaders: ["x-nopique-client-ip"] },
    },
    logger: { disabled: true },
    databaseHooks: {
      session: { create: { before: async (session) => {
        const allowed = await pool.query("SELECT 1 FROM nopique.staff_identities i JOIN nopique.staff_memberships m ON m.user_id=i.user_id WHERE i.user_id=$1 AND i.enabled AND m.revoked_at IS NULL LIMIT 1", [session.userId]);
        if (!allowed.rowCount) throw new APIError("UNAUTHORIZED", { message: "Acesso indisponível." });
        return { data: session };
      } } },
    },
  });
}
export type StaffAuth = ReturnType<typeof createStaffAuth>;
let instance: StaffAuth | undefined;
export async function staffAuth() {
  if (!instance) instance = createStaffAuth(await staffPool(), staffEnvironment());
  return instance;
}

// Só estas operações de autenticação são públicas. Cadastro/reset/admin não são montados.
export async function staffAuthHandler(request: Request, auth: StaffAuth, origin: string) {
  const endpoint = new URL(request.url).pathname.replace("/api/equipe/auth", "");
  if (request.method !== "POST" || !["/sign-in/email", "/sign-out"].includes(endpoint)) return Response.json({ error: "Operação indisponível." }, { status: 404 });
  if (request.headers.get("origin") !== origin || request.headers.get("sec-fetch-site") === "cross-site" || !request.headers.get("content-type")?.startsWith("application/json")) return Response.json({ error: "Solicitação não autorizada." }, { status: 403 });
  let body: Record<string, unknown>;
  try { const text = await request.text(); if (text.length > 4096) throw new Error("size"); body = JSON.parse(text); } catch { return Response.json({ error: "Solicitação inválida." }, { status: 400 }); }
  if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).some((key) => !["email", "password", "rememberMe", "callbackURL"].includes(key)) || body.callbackURL !== undefined && body.callbackURL !== "/equipe") return Response.json({ error: "Solicitação inválida." }, { status: 400 });
  const headers = new Headers(request.headers);
  headers.set("x-nopique-client-ip", "127.0.0.1"); // limite agregado para esta implantação local
  const result = await auth.handler(new Request(request.url, { method: "POST", headers, body: JSON.stringify(body) }));
  if (!result.ok) return Response.json({ error: result.status === 429 ? "Aguarde antes de tentar novamente." : "Não foi possível entrar com os dados informados." }, { status: result.status, headers: result.status === 429 ? { "retry-after": "60" } : undefined });
  // A biblioteca pode retornar token no JSON de login. O navegador recebe só o cookie HttpOnly.
  const responseHeaders = new Headers({ "cache-control": "no-store" });
  for (const cookie of result.headers.getSetCookie()) responseHeaders.append("set-cookie", cookie);
  return Response.json({ ok: true }, { headers: responseHeaders });
}
