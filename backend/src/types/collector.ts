export type CollectorStatus = "unknown" | "healthy" | "unhealthy" | "inactive";

export interface Collector {
  id: string;
  name: string;
  version: string;
  endpoint: string;
  status: CollectorStatus;
  lastHeartbeat: string | null;
  configHash: string | null;
  ingestKeyHash: string | null;
  registeredAt: string;
}

export interface CreatedCollector extends Collector {
  ingestKey: string;
}

export interface CollectorRegistrationInput {
  name: string;
  version: string;
  endpoint: string;
  configHash?: string;
}

export interface CollectorHealth {
  collectorId: string;
  status: CollectorStatus;
  uptime: number | null;
  memory: number | null;
  receivers: string[] | null;
  exporters: string[] | null;
  lastCheck: string;
}

export interface CollectorListQuery {
  page?: string;
  limit?: string;
  status?: CollectorStatus;
}

export interface PaginatedCollectors {
  collectors: Collector[];
  page: number;
  limit: number;
  total: number;
}
