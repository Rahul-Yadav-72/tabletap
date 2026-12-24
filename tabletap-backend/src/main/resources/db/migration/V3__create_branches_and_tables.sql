-- V1 created restaurants.created_at/updated_at as TIMESTAMP (no time zone).
-- Our Java entities use Instant, which Hibernate maps to TIMESTAMPTZ, so we align the columns.
ALTER TABLE restaurants ALTER COLUMN created_at DROP DEFAULT;
ALTER TABLE restaurants ALTER COLUMN created_at TYPE TIMESTAMPTZ USING created_at AT TIME ZONE 'UTC';
ALTER TABLE restaurants ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE restaurants ALTER COLUMN updated_at DROP DEFAULT;
ALTER TABLE restaurants ALTER COLUMN updated_at TYPE TIMESTAMPTZ USING updated_at AT TIME ZONE 'UTC';
ALTER TABLE restaurants ALTER COLUMN updated_at SET DEFAULT CURRENT_TIMESTAMP;

CREATE TABLE branches (
    id            BIGSERIAL PRIMARY KEY,
    restaurant_id BIGINT       NOT NULL REFERENCES restaurants(id),
    name          VARCHAR(120) NOT NULL,
    address       VARCHAR(255),
    phone         VARCHAR(20),
    active        BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_branch_name UNIQUE (restaurant_id, name)
);

CREATE INDEX idx_branches_restaurant ON branches(restaurant_id);

CREATE TABLE restaurant_tables (
    id            BIGSERIAL PRIMARY KEY,
    restaurant_id BIGINT      NOT NULL REFERENCES restaurants(id),
    branch_id     BIGINT      NOT NULL REFERENCES branches(id),
    table_number  VARCHAR(20) NOT NULL,
    capacity      INTEGER     NOT NULL DEFAULT 4,
    qr_token      VARCHAR(40) NOT NULL UNIQUE,
    active        BOOLEAN     NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_table_number UNIQUE (branch_id, table_number)
);

CREATE INDEX idx_tables_restaurant ON restaurant_tables(restaurant_id);