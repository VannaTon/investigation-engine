import { clickhouse } from "../config/clickhouse.js";

export const SPAN_REQUIRED_DEDUPLICATION_WINDOW = 10_000;

type SpanStorageQueryClient = Pick<typeof clickhouse, "query">;

interface SpanTableRow {
  engine: string;
  engine_full: string;
}

export interface SpanStorageReadiness {
  engine: string;
  configuredWindow: number;
  requiredWindow: number;
}

export function parseSpanNonReplicatedDeduplicationWindow(
  engineFull: string,
): number | undefined {
  const match =
    /\bnon_replicated_deduplication_window\s*=\s*(\d+)\b/.exec(engineFull);
  if (match?.[1] === undefined) {
    return undefined;
  }
  const value = Number(match[1]);
  return Number.isSafeInteger(value) ? value : undefined;
}

export class SpanStorageReadinessService {
  constructor(
    private readonly queryClient: SpanStorageQueryClient = clickhouse,
    private readonly requiredWindow = SPAN_REQUIRED_DEDUPLICATION_WINDOW,
  ) {}

  async inspect(): Promise<SpanStorageReadiness> {
    const result = await this.queryClient.query({
      query:
        "SELECT engine, engine_full FROM system.tables " +
        "WHERE database = currentDatabase() AND name = 'spans'",
      format: "JSONEachRow",
    });
    const rows = await result.json<SpanTableRow>();
    const table = rows[0];

    if (table === undefined) {
      throw new Error(
        "Span recovery requires the observability.spans table.",
      );
    }

    if (table.engine !== "MergeTree") {
      throw new Error(
        "Span recovery requires the non-replicated MergeTree spans table; found " +
          table.engine +
          ".",
      );
    }

    const configuredWindow = parseSpanNonReplicatedDeduplicationWindow(
      table.engine_full,
    );

    if (configuredWindow === undefined) {
      throw new Error(
        "Span recovery could not verify non_replicated_deduplication_window.",
      );
    }

    return {
      engine: table.engine,
      configuredWindow,
      requiredWindow: this.requiredWindow,
    };
  }

  async assertReady(): Promise<SpanStorageReadiness> {
    const readiness = await this.inspect();

    if (readiness.configuredWindow < readiness.requiredWindow) {
      throw new Error(
        "Span recovery requires non_replicated_deduplication_window >= " +
          String(readiness.requiredWindow) +
          "; found " +
          String(readiness.configuredWindow) +
          ".",
      );
    }

    return readiness;
  }
}
