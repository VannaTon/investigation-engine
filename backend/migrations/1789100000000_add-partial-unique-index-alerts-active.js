/** @type {import('node-pg-migrate').ColumnDefinitions | undefined} */
export const shorthands = undefined;

/** @param pgm {import('node-pg-migrate').MigrationBuilder} @param run {() => void | undefined} @returns {Promise<void> | void} */
export const up = (pgm) => {
  pgm.createIndex(
    "alerts",
    "rule_id",
    {
      name: "idx_alerts_rule_id_active",
      where: "status IN ('firing', 'acknowledged')",
      unique: true,
    },
  );
};

/** @param pgm {import('node-pg-migrate').MigrationBuilder} @param run {() => void | undefined} @returns {Promise<void> | void} */
export const down = (pgm) => {
  pgm.dropIndex("alerts", "idx_alerts_rule_id_active");
};
