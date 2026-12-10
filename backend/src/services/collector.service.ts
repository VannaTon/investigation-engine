import {
  createHash,
  randomBytes,
} from "node:crypto";
import type { CollectorRepository } from "../repository/collector.repository.js";
import type {
  Collector,
  CollectorHealth,
  CollectorRegistrationInput,
  CollectorStatus,
  CreatedCollector,
} from "../types/collector.js";

const COLLECTOR_NAME_MAX_LENGTH = 100;
const COLLECTOR_VERSION_MAX_LENGTH = 50;
const COLLECTOR_ENDPOINT_MAX_LENGTH = 500;
const INGEST_KEY_PREFIX = "op_collector_v1_";

export class CollectorInputError extends Error {
  constructor(readonly statusCode: 400 | 404, message: string) {
    super(message);
    this.name = "CollectorInputError";
  }
}

function requiredString(
  value: unknown,
  label: string,
  maxLength: number,
): string {
  if (typeof value !== "string") {
    throw new CollectorInputError(400, label + " is required.");
  }

  const trimmed = value.trim();

  if (trimmed.length === 0 || trimmed.length > maxLength) {
    throw new CollectorInputError(
      400,
      label + " must contain 1 through " + String(maxLength) + " characters.",
    );
  }

  return trimmed;
}

function hashIngestionKey(key: string): string {
  return createHash("sha256").update(key, "utf8").digest("hex");
}

function generateIngestKey(): string {
  const prefix = randomBytes(8).toString("hex");
  const secret = randomBytes(32).toString("base64url");
  return INGEST_KEY_PREFIX + prefix + "_" + secret;
}

type CollectorRepositoryLike = Pick<
  CollectorRepository,
  | "create"
  | "findAll"
  | "findById"
  | "findByIngestKeyHash"
  | "updateHeartbeat"
  | "updateStatus"
  | "findCollectorHealth"
>;

export class CollectorService {
  constructor(
    private readonly repository: CollectorRepositoryLike,
    private readonly secureRandomBytes: (size: number) => Buffer = randomBytes,
  ) {}

  async register(input: unknown): Promise<CreatedCollector> {
    const body =
      typeof input === "object" && input !== null
        ? (input as Record<string, unknown>)
        : {};

    const name = requiredString(
      body.name,
      "Collector name",
      COLLECTOR_NAME_MAX_LENGTH,
    );
    const version = requiredString(
      body.version,
      "Collector version",
      COLLECTOR_VERSION_MAX_LENGTH,
    );
    const endpoint = requiredString(
      body.endpoint,
      "Collector endpoint",
      COLLECTOR_ENDPOINT_MAX_LENGTH,
    );
    const configHash =
      body.configHash !== undefined && body.configHash !== null
        ? requiredString(body.configHash, "Config hash", 128)
        : null;

    const ingestKey = generateIngestKey();
    const ingestKeyHash = hashIngestionKey(ingestKey);

    const created = await this.repository.create({
      name,
      version,
      endpoint,
      configHash,
      ingestKeyHash,
    });

    return { ...created, ingestKey };
  }

  async findAll(): Promise<Collector[]> {
    return this.repository.findAll();
  }

  async findById(id: string): Promise<Collector> {
    const collector = await this.repository.findById(id);

    if (collector === null) {
      throw new CollectorInputError(404, "Collector not found.");
    }

    return collector;
  }

  async heartbeat(id: string): Promise<Collector> {
    const collector = await this.repository.findById(id);

    if (collector === null) {
      throw new CollectorInputError(404, "Collector not found.");
    }

    const updated = await this.repository.updateHeartbeat(id);

    if (updated === null) {
      throw new CollectorInputError(404, "Collector not found.");
    }

    return updated;
  }

  async health(id: string): Promise<CollectorHealth> {
    const health = await this.repository.findCollectorHealth(id);

    if (health === null) {
      throw new CollectorInputError(404, "Collector not found.");
    }

    return health;
  }
}
