export const shorthands = undefined;

export const up = (pgm) => {
  pgm.createTable("collectors", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },
    name: {
      type: "varchar(100)",
      notNull: true,
    },
    version: {
      type: "varchar(50)",
      notNull: true,
    },
    endpoint: {
      type: "varchar(500)",
      notNull: true,
    },
    status: {
      type: "varchar(20)",
      notNull: true,
      default: "unknown",
    },
    last_heartbeat: {
      type: "timestamptz",
    },
    config_hash: {
      type: "varchar(128)",
    },
    ingest_key_hash: {
      type: "char(64)",
      notNull: true,
    },
    registered_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("CURRENT_TIMESTAMP"),
    },
  });
  pgm.addConstraint(
    "collectors",
    "collectors_status_check",
    { check: "status IN ('unknown', 'healthy', 'unhealthy', 'inactive')" },
  );
  pgm.createIndex("collectors", "status", {
    name: "idx_collectors_status",
  });
};

export const down = (pgm) => {
  pgm.dropIndex("collectors", "status", {
    name: "idx_collectors_status",
  });
  pgm.dropConstraint("collectors", "collectors_status_check");
  pgm.dropTable("collectors");
};
