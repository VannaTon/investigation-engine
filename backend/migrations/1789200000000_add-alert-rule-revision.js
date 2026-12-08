/** @type {import('node-pg-migrate').ColumnDefinitions | undefined} */
export const shorthands = undefined;

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const up = (pgm) => {
  // Add a dedicated monotonic revision column for optimistic locking.
  // This decouples revision tracking from timestamps, which can jump on
  // NTP adjustments (clock_timestamp() defeats monotonicity guarantees).
  pgm.addColumn("alert_rules", {
    revision: {
      type: "bigint",
      notNull: true,
      default: 1,
    },
  });

  // Backfill existing rows with revision = 1 (default already covers this,
  // but being explicit makes the intent clear).
  pgm.sql("UPDATE alert_rules SET revision = 1 WHERE revision IS NULL;");
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const down = (pgm) => {
  pgm.dropColumn("alert_rules", "revision");
};
