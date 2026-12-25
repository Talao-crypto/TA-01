-- Pedidos pendentes de desenvolvimento. Sem pagamento/entrega ou importação do localStorage.
CREATE TABLE nopique.buyer_sessions (
 id uuid PRIMARY KEY,
 token_hash text NOT NULL UNIQUE CHECK (token_hash ~ '^[a-f0-9]{64}$'),
 created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 expires_at timestamptz NOT NULL DEFAULT clock_timestamp() + interval '7 days'
);
CREATE TABLE nopique.checkout_orders (
 id uuid PRIMARY KEY,
 buyer_id uuid NOT NULL REFERENCES nopique.buyer_sessions(id),
 organization_id uuid NOT NULL,
 event_id uuid NOT NULL,
 counter_id uuid NOT NULL,
 creation_key uuid NOT NULL,
 request_hash text NOT NULL CHECK (request_hash ~ '^[a-f0-9]{64}$'),
 code text NOT NULL UNIQUE CHECK (code ~ '^TEST-[A-F0-9]{16}$'),
 status text NOT NULL DEFAULT 'reserved' CHECK (status IN ('reserved','expired')),
 total_cents integer NOT NULL CHECK (total_cents BETWEEN 0 AND 100000000),
 created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 expires_at timestamptz NOT NULL DEFAULT clock_timestamp() + interval '10 minutes',
 FOREIGN KEY(counter_id,event_id,organization_id) REFERENCES nopique.counters(id,event_id,organization_id) ON DELETE CASCADE,
 UNIQUE(buyer_id,creation_key),
 UNIQUE(id,event_id,organization_id),
 CHECK(expires_at > created_at)
);
CREATE TABLE nopique.checkout_items (
 order_id uuid NOT NULL,
 product_id uuid NOT NULL,
 event_id uuid NOT NULL,
 organization_id uuid NOT NULL,
 name text NOT NULL CHECK(length(name) BETWEEN 1 AND 120),
 unit_price_cents integer NOT NULL CHECK(unit_price_cents BETWEEN 0 AND 1000000),
 quantity integer NOT NULL CHECK(quantity BETWEEN 1 AND 10),
 PRIMARY KEY(order_id,product_id),
 FOREIGN KEY(order_id,event_id,organization_id) REFERENCES nopique.checkout_orders(id,event_id,organization_id) ON DELETE CASCADE,
 FOREIGN KEY(product_id,event_id,organization_id) REFERENCES nopique.products(id,event_id,organization_id)
);
CREATE INDEX checkout_expiry ON nopique.checkout_orders(event_id,expires_at) WHERE status='reserved';
CREATE INDEX checkout_buyer ON nopique.checkout_orders(buyer_id,created_at DESC);
