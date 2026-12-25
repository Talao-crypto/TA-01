create table "nopique_staff_user" ("id" text not null primary key, "name" text not null, "email" text not null unique, "emailVerified" boolean not null, "image" text, "createdAt" timestamptz default CURRENT_TIMESTAMP not null, "updatedAt" timestamptz default CURRENT_TIMESTAMP not null);

create table "nopique_staff_session" ("id" text not null primary key, "expiresAt" timestamptz not null, "token" text not null unique, "createdAt" timestamptz default CURRENT_TIMESTAMP not null, "updatedAt" timestamptz not null, "ipAddress" text, "userAgent" text, "userId" text not null references "nopique_staff_user" ("id") on delete cascade);

create table "nopique_staff_account" ("id" text not null primary key, "accountId" text not null, "providerId" text not null, "userId" text not null references "nopique_staff_user" ("id") on delete cascade, "accessToken" text, "refreshToken" text, "idToken" text, "accessTokenExpiresAt" timestamptz, "refreshTokenExpiresAt" timestamptz, "scope" text, "password" text, "createdAt" timestamptz default CURRENT_TIMESTAMP not null, "updatedAt" timestamptz not null);

create table "nopique_staff_verification" ("id" text not null primary key, "identifier" text not null, "value" text not null, "expiresAt" timestamptz not null, "createdAt" timestamptz default CURRENT_TIMESTAMP not null, "updatedAt" timestamptz default CURRENT_TIMESTAMP not null);

create table "nopique_staff_rate_limit" ("id" text not null primary key, "key" text not null unique, "count" integer not null, "lastRequest" bigint not null);

create index "nopique_staff_session_userId_idx" on "nopique_staff_session" ("userId");

create index "nopique_staff_account_userId_idx" on "nopique_staff_account" ("userId");

create index "nopique_staff_verification_identifier_idx" on "nopique_staff_verification" ("identifier");

-- Tabelas acima geradas pelo Better Auth 1.7.31 (getMigrations/compileMigrations).
-- Permissões de domínio abaixo são próprias; nenhum papel vem de cookie/cliente.
CREATE TABLE nopique.staff_identities (
  user_id text PRIMARY KEY REFERENCES public.nopique_staff_user(id) ON DELETE CASCADE,
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE TABLE nopique.staff_memberships (
  id uuid PRIMARY KEY,
  user_id text NOT NULL REFERENCES nopique.staff_identities(user_id) ON DELETE CASCADE,
  organization_id uuid NOT NULL,
  event_id uuid NOT NULL,
  counter_id uuid NOT NULL,
  role text NOT NULL CHECK (role IN ('organizer','attendant')),
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  FOREIGN KEY (counter_id,event_id,organization_id) REFERENCES nopique.counters(id,event_id,organization_id),
  UNIQUE (user_id,organization_id,event_id,counter_id)
);
CREATE INDEX staff_memberships_user_idx ON nopique.staff_memberships(user_id) WHERE revoked_at IS NULL;
