CREATE TABLE nopique.organizations (
  id uuid PRIMARY KEY,
  name text NOT NULL CHECK (length(name) BETWEEN 1 AND 120)
);
CREATE TABLE nopique.events (
  id uuid PRIMARY KEY,
  organization_id uuid NOT NULL REFERENCES nopique.organizations(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (length(name) BETWEEN 1 AND 120),
  is_open boolean NOT NULL DEFAULT true,
  UNIQUE (id, organization_id)
);
CREATE TABLE nopique.counters (
  id uuid PRIMARY KEY,
  event_id uuid NOT NULL,
  organization_id uuid NOT NULL,
  name text NOT NULL CHECK (length(name) BETWEEN 1 AND 120),
  FOREIGN KEY (event_id, organization_id) REFERENCES nopique.events(id, organization_id) ON DELETE CASCADE,
  UNIQUE (id, event_id, organization_id)
);
CREATE TABLE nopique.products (
  id uuid PRIMARY KEY,
  event_id uuid NOT NULL,
  organization_id uuid NOT NULL,
  name text NOT NULL CHECK (length(name) BETWEEN 1 AND 120),
  price_cents integer NOT NULL CHECK (price_cents BETWEEN 0 AND 1000000),
  is_available boolean NOT NULL DEFAULT true,
  FOREIGN KEY (event_id, organization_id) REFERENCES nopique.events(id, organization_id) ON DELETE CASCADE,
  UNIQUE (id, event_id, organization_id)
);
CREATE TABLE nopique.orders (
  id uuid PRIMARY KEY,
  organization_id uuid NOT NULL,
  event_id uuid NOT NULL,
  counter_id uuid NOT NULL,
  public_code text NOT NULL UNIQUE CHECK (public_code ~ '^INTERNAL-[A-F0-9]{16}$'),
  creation_key uuid NOT NULL,
  request_hash text NOT NULL CHECK (request_hash ~ '^[a-f0-9]{64}$'),
  payment_mode text NOT NULL DEFAULT 'simulation' CHECK (payment_mode = 'simulation'),
  financial_status text NOT NULL DEFAULT 'pending' CHECK (financial_status IN ('pending', 'simulated_confirmed')),
  service_status text NOT NULL DEFAULT 'awaiting_payment' CHECK (service_status IN ('awaiting_payment', 'available', 'collected')),
  total_cents integer NOT NULL CHECK (total_cents BETWEEN 0 AND 100000000),
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  simulated_paid_at timestamptz,
  FOREIGN KEY (counter_id, event_id, organization_id) REFERENCES nopique.counters(id, event_id, organization_id) ON DELETE CASCADE,
  UNIQUE (organization_id, event_id, creation_key),
  UNIQUE (id, event_id, organization_id),
  UNIQUE (id, counter_id, event_id, organization_id),
  CHECK ((financial_status = 'pending' AND simulated_paid_at IS NULL AND service_status = 'awaiting_payment') OR
         (financial_status = 'simulated_confirmed' AND simulated_paid_at IS NOT NULL AND simulated_paid_at >= created_at AND service_status IN ('available', 'collected')))
);
CREATE TABLE nopique.order_items (
  order_id uuid NOT NULL,
  product_id uuid NOT NULL,
  event_id uuid NOT NULL,
  organization_id uuid NOT NULL,
  name_snapshot text NOT NULL CHECK (length(name_snapshot) BETWEEN 1 AND 120),
  price_cents integer NOT NULL CHECK (price_cents BETWEEN 0 AND 1000000),
  quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 10),
  line_total_cents integer GENERATED ALWAYS AS (price_cents * quantity) STORED,
  PRIMARY KEY (order_id, product_id),
  FOREIGN KEY (order_id, event_id, organization_id) REFERENCES nopique.orders(id, event_id, organization_id) ON DELETE CASCADE,
  FOREIGN KEY (product_id, event_id, organization_id) REFERENCES nopique.products(id, event_id, organization_id)
);
CREATE TABLE nopique.pickups (
  order_id uuid PRIMARY KEY,
  counter_id uuid NOT NULL,
  event_id uuid NOT NULL,
  organization_id uuid NOT NULL,
  operation_key uuid NOT NULL,
  actor_id uuid NOT NULL,
  recorded_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  FOREIGN KEY (order_id, counter_id, event_id, organization_id) REFERENCES nopique.orders(id, counter_id, event_id, organization_id) ON DELETE CASCADE,
  UNIQUE (organization_id, event_id, operation_key)
);

-- Verificados no COMMIT: itens/total e retirada devem representar o mesmo pedido integral.
CREATE FUNCTION nopique.assert_order_integrity() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE target_id uuid; current_order nopique.orders%ROWTYPE; item_count bigint; item_sum bigint; pickup_count bigint;
BEGIN
  IF TG_TABLE_NAME = 'orders' THEN target_id := COALESCE(NEW.id, OLD.id);
  ELSE target_id := COALESCE(NEW.order_id, OLD.order_id); END IF;
  SELECT * INTO current_order FROM nopique.orders WHERE id = target_id;
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT count(*), COALESCE(sum(line_total_cents), 0) INTO item_count, item_sum FROM nopique.order_items WHERE order_id = target_id;
  IF item_count < 1 OR item_count > 10 OR item_sum <> current_order.total_cents THEN
    RAISE EXCEPTION USING ERRCODE = '23514', MESSAGE = 'Order items and total must match';
  END IF;
  SELECT count(*) INTO pickup_count FROM nopique.pickups WHERE order_id = target_id;
  IF (current_order.service_status = 'collected' AND pickup_count <> 1) OR
     (current_order.service_status <> 'collected' AND pickup_count <> 0) THEN
    RAISE EXCEPTION USING ERRCODE = '23514', MESSAGE = 'Integral pickup state must match one persisted pickup';
  END IF;
  RETURN NULL;
END;
$$;
CREATE CONSTRAINT TRIGGER order_integrity AFTER INSERT OR UPDATE ON nopique.orders DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION nopique.assert_order_integrity();
CREATE CONSTRAINT TRIGGER item_integrity AFTER INSERT OR UPDATE OR DELETE ON nopique.order_items DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION nopique.assert_order_integrity();
CREATE CONSTRAINT TRIGGER pickup_integrity AFTER INSERT OR UPDATE OR DELETE ON nopique.pickups DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION nopique.assert_order_integrity();

CREATE INDEX orders_context ON nopique.orders(organization_id, event_id, counter_id);

-- Serializa alterações de itens com o cabeçalho/retirada, inclusive para SQL interno.
CREATE FUNCTION nopique.lock_order_items() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE target_id uuid;
BEGIN
  IF TG_OP = 'UPDATE' AND (NEW.order_id,NEW.product_id,NEW.event_id,NEW.organization_id) IS DISTINCT FROM (OLD.order_id,OLD.product_id,OLD.event_id,OLD.organization_id) THEN
    RAISE EXCEPTION USING ERRCODE = '23514', MESSAGE = 'Order item context cannot be moved';
  END IF;
  target_id := COALESCE(NEW.order_id, OLD.order_id);
  PERFORM 1 FROM nopique.orders WHERE id=target_id FOR UPDATE;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER order_item_parent_lock BEFORE INSERT OR UPDATE OR DELETE ON nopique.order_items FOR EACH ROW EXECUTE FUNCTION nopique.lock_order_items();
