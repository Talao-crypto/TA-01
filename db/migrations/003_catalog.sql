ALTER TABLE nopique.products
  ADD COLUMN description text NOT NULL DEFAULT '' CHECK (length(description) <= 300),
  ADD COLUMN alcoholic boolean NOT NULL DEFAULT false,
  ADD COLUMN version integer NOT NULL DEFAULT 1 CHECK (version > 0);
ALTER TABLE nopique.events ADD COLUMN version integer NOT NULL DEFAULT 1 CHECK (version > 0);
ALTER TABLE nopique.counters ADD COLUMN location text NOT NULL DEFAULT '' CHECK (length(location) <= 200);
CREATE TABLE nopique.product_inventory (
  product_id uuid PRIMARY KEY,
  event_id uuid NOT NULL,
  organization_id uuid NOT NULL,
  total integer NOT NULL DEFAULT 0 CHECK (total BETWEEN 0 AND 1000000),
  reserved integer NOT NULL DEFAULT 0 CHECK (reserved >= 0),
  sold integer NOT NULL DEFAULT 0 CHECK (sold >= 0),
  FOREIGN KEY (product_id,event_id,organization_id) REFERENCES nopique.products(id,event_id,organization_id) ON DELETE CASCADE,
  CHECK (reserved::bigint + sold::bigint <= total)
);
-- Não inventar estoque físico para os produtos existentes.
INSERT INTO nopique.product_inventory(product_id,event_id,organization_id) SELECT id,event_id,organization_id FROM nopique.products;
