import type { Pool } from "pg";
import { postgres } from "../config/postgres.js";
import type {
  Collector,
  CollectorStatus,
  CollectorHealth,
} from "../types/collector.js";

type CollectorDatabase = Pick<Pool, "query">;

type CollectorRow = {
  id: string;
  name: string;
  version: string;
  endpoint: string;
  status: CollectorStatus;
  last_heartbeat: string | null;
  config_hash: string | null;
  ingest_key_hash: string | null;
  registered_at: string;
};

const COLLECTOR_COLUMNS =
  "id, name, version, endpoint, status, last_heartbeat, config_hash, " +
  "ingest_key_hash, registered_at";

function mapCollector(row: CollectorRow): Collector {
  return {
    id: row.id,
    name: row.name,
    version: row.version,
    endpoint: row.endpoint,
    status: row.status,
    lastHeartbeat: row.last_heartbeat,
    configHash: row.config_hash,
    ingestKeyHash: row.ingest_key_hash,
    registeredAt: row.registered_at,
  };
}

export class CollectorRepository {
  constructor(private readonly database: CollectorDatabase = postgres) {}

  async assertStorageReady(): Promise<void> {
    await this.database.query(
      "SELECT id FROM collectors ORDER BY registered_at ASC LIMIT 1;",
    );
  }

  async create(input: {
    name: string;
    version: string;
    endpoint: string;
    configHash: string | null;
    ingestKeyHash: string;
  }): Promise<Collector> {
    const result = await this.database.query<CollectorRow>(
      "INSERT INTO collectors (name, version, endpoint, config_hash, ingest_key_hash) " +
        "VALUES ($1, $2, $3, $4, $5) RETURNING " +
        COLLECTOR_COLUMNS +
        ";",
      [
        input.name,
        input.version,
        input.endpoint,
        input.configHash,
        input.ingestKeyHash,
      ],
    );
    const row = result.rows[0];

    if (row === undefined) {
      throw new Error("Failed to create collector.");
    }

    return mapCollector(row);
  }

  async findAll(): Promise<Collector[]> {
    const result = await this.database.query<CollectorRow>(
      "SELECT " +
        COLLECTOR_COLUMNS +
        " FROM collectors ORDER BY registered_at ASC, id ASC;",
    );
    return result.rows.map(mapCollector);
  }

  async findById(id: string): Promise<Collector | null> {
    const result = await this.database.query<CollectorRow>(
      "SELECT " +
        COLLECTOR_COLUMNS +
        " FROM collectors WHERE id = $1;",
      [id],
    );
    const row = result.rows[0];

    return row === undefined ? null : mapCollector(row);
  }

  async findByIngestKeyHash(ingestKeyHash: string): Promise<Collector | null> {
    const result = await this.database.query<CollectorRow>(
      "SELECT " +
        COLLECTOR_COLUMNS +
        " FROM collectors WHERE ingest_key_hash = $1;",
      [ingestKeyHash],
    );
    const row = result.rows[0];

    return row === undefined ? null : mapCollector(row);
  }

  async updateHeartbeat(id: string): Promise<Collector | null> {
    const result = await this.database.query<CollectorRow>(
      "UPDATE collectors SET last_heartbeat = CURRENT_TIMESTAMP " +
        "WHERE id = $1 RETURNING " +
        COLLECTOR_COLUMNS +
        ";",
      [id],
    );
    const row = result.rows[0];

    return row === undefined ? null : mapCollector(row);
  }

  async updateStatus(id: string, status: CollectorStatus): Promise<void> {
    await this.database.query(
      "UPDATE collectors SET status = $2, last_heartbeat = CURRENT_TIMESTAMP " +
        "WHERE id = $1;",
      [id, status],
    );
  }

  async findForHealth(id: string): Promise<{ id: string; last_heartbeat: string | null } | null> {
    const result = await this.database.query<{
      id: string;
      last_heartbeat: string | null;
    }>(
      "SELECT id, last_heartbeat FROM collectors WHERE id = $1;",
      [id],
    );
    const row = result.rows[0];

    return row === undefined ? null : row;
  }

  async findCollectorHealth(id: string): Promise<CollectorHealth | null> {
    const result = await this.database.query<{
      id: string;
      last_heartbeat: string | null;
      registered_at: string;
    }>(
      "SELECT id, last_heartbeat, registered_at FROM collectors WHERE id = $1;",
      [id],
    );
    const row = result.rows[0];

    if (row === undefined) {
      return null;
    }

    const lastHeartbeat = row.last_heartbeat;
    const now = new Date();
    const registeredAt = new Date(row.registered_at);
    const uptimeSeconds = lastHeartbeat
      ? Math.floor((new Date(lastHeartbeat).getTime() - registeredAt.getTime()) / 1000)
      : Math.floor((now.getTime() - registeredAt.getTime()) / 1000);

    const heartbeatAgeSeconds = lastHeartbeat
      ? Math.floor((now.getTime() - new Date(lastHeartbeat).getTime()) / 1000)
      : null;

    const status: CollectorStatus =
      lastHeartbeat !== null && heartbeatAgeSeconds !== null && heartbeatAgeSeconds <= 300
        ? "healthy"
        : "inactive";

    return {
      collectorId: row.id,
      status,
      uptime: uptimeSeconds,
      memory: null,
      receivers: null,
      exporters: null,
      lastCheck: lastHeartbeat ?? new Date().toISOString(),
    };
  }
}
