CREATE TABLE menu_categories (
    id            BIGSERIAL PRIMARY KEY,
    restaurant_id BIGINT      NOT NULL REFERENCES restaurants(id),
    name          VARCHAR(80) NOT NULL,
    sort_order    INTEGER     NOT NULL DEFAULT 0,
    active        BOOLEAN     NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX uq_menu_category_name ON menu_categories (restaurant_id, lower(name));

CREATE TABLE menu_items (
    id            BIGSERIAL PRIMARY KEY,
    restaurant_id BIGINT        NOT NULL REFERENCES restaurants(id),
    category_id   BIGINT        NOT NULL REFERENCES menu_categories(id),
    name          VARCHAR(120)  NOT NULL,
    description   VARCHAR(500),
    price         NUMERIC(10,2) NOT NULL CHECK (price >= 0),
    veg           BOOLEAN       NOT NULL DEFAULT TRUE,
    available     BOOLEAN       NOT NULL DEFAULT TRUE,
    image_url     VARCHAR(500),
    active        BOOLEAN       NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMPTZ   NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_menu_items_restaurant ON menu_items(restaurant_id);
CREATE INDEX idx_menu_items_category ON menu_items(category_id);

-- A name must be unique inside a category, but only among items that are not archived
CREATE UNIQUE INDEX uq_menu_item_name ON menu_items (category_id, lower(name)) WHERE active;