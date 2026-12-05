import { clickhouse } from "../config/clickhouse.js";
import type { LogEvent } from "../types/log-event.js";
import type { LogQuery } from "../types/log.query.js";
import type { LogQueryResult } from "../types/log-query-result.js";
import type { ApplicationTelemetry } from "../types/application.js";

type LogInsertClient = Pick<typeof clickhouse, "insert">;

export interface LogSaveOptions {
  deduplicationToken?: string;
}

type LogRecord = {
  application_id: string;
  timestamp: string;
  service: string;
  level: string;
  message: string;
  stack_trace: string | null;
  trace_id: string | null;
  span_id: string | null;
  environment: string | null;
  metadata: string;
  fingerprint: string;
  row_uuid: string | null;
};

export class LogRepository {
  constructor(private readonly insertClient: LogInsertClient = clickhouse) {}

  private mapToLogEvent(row: LogRecord): ApplicationTelemetry<LogEvent> {
    const event: ApplicationTelemetry<LogEvent> = {
      applicationId: row.application_id,
      timestamp: `${row.timestamp}Z`,
      service: row.service,
      level: row.level as LogEvent["level"],
      message: row.message,
      metadata: JSON.parse(row.metadata),
    };

    if (row.stack_trace !== null) {
      event.stackTrace = row.stack_trace;
    }

    if (row.trace_id !== null) {
      event.traceId = row.trace_id;
    }

    if (row.span_id !== null) {
      event.spanId = row.span_id;
    }

    if (row.environment !== null) {
      event.environment = row.environment;
    }

    if (row.row_uuid !== null && row.row_uuid !== undefined) {
      event.row_uuid = row.row_uuid;
    }

    return event;
  }

  private buildWhereClause(query: LogQuery): string {
    const conditions: string[] = [
      "application_id = {applicationId:UUID}",
    ];

    if (query.service) {
      conditions.push("service = {service:String}");
    }

    if (query.level) {
      conditions.push("level = {level:String}");
    }

    if (query.from) {
      conditions.push("timestamp >= parseDateTime64BestEffort({from:String})");
    }

    if (query.to) {
      conditions.push("timestamp <= parseDateTime64BestEffort({to:String})");
    }

    if (query.cursor) {
      const [cursorTs, cursorUuid] = query.cursor.split("|");

      // Legacy cursor (timestamp only, no pipe separator) is invalidated
      // after migration to composite cursors. Force clients to re-fetch
      // page 1 by returning no rows.
      if (cursorUuid === undefined) {
        conditions.push("1 = 0");
      } else {
        conditions.push(
          "(timestamp, row_uuid) < (" +
            "parseDateTime64BestEffort({cursor_ts:String}), " +
            "{cursor_uuid:UUID}" +
            ")",
        );
      }
    }

    if (query.search) {
      conditions.push("positionCaseInsensitive(message, {search:String}) > 0");
    }

    if (query.traceId) {
      conditions.push("trace_id = {traceId:String}");
    }

    if (query.fingerprint) {
      conditions.push("fingerprint = {fingerprint:String}");
    }

    return conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  }

  private buildQuery(whereClause: string): string {
    return `
    SELECT *
    FROM logs
    ${whereClause}
    ORDER BY timestamp DESC, row_uuid DESC
    LIMIT {limit:UInt32}
  `;
  }

  async save(
    event: ApplicationTelemetry<LogEvent>,
    options: LogSaveOptions = {},
  ): Promise<void> {
    await this.insertClient.insert({
      table: "logs",
      values: [
        {
          application_id: event.applicationId,
          timestamp: event.timestamp,
          service: event.service,
          level: event.level,
          message: event.message,
          stack_trace: event.stackTrace ?? null,
          trace_id: event.traceId ?? null,
          span_id: event.spanId ?? null,
          environment: event.environment ?? null,
          metadata: JSON.stringify(event.metadata ?? {}),
          fingerprint: event.fingerprint ?? "",
        },
      ],
      format: "JSONEachRow",
      ...(options.deduplicationToken === undefined
        ? {}
        : {
            clickhouse_settings: {
              insert_deduplication_token: options.deduplicationToken,
            },
          }),
    });
  }

  async find(query: LogQuery): Promise<LogQueryResult> {
    const whereClause = this.buildWhereClause(query);
    const limit = query.limit ?? 100;
    const query_params: Record<string, unknown> = {
      applicationId: query.applicationId,
      service: query.service,
      level: query.level,
      from: query.from,
      to: query.to,
      limit: limit + 1,
      traceId: query.traceId,
      search: query.search,
      fingerprint: query.fingerprint,
    };

    if (query.cursor) {
      const [cursorTs, cursorUuid] = query.cursor.split("|");
      query_params.cursor_ts = cursorTs;
      query_params.cursor_uuid = cursorUuid;
    }

    const sql = this.buildQuery(whereClause);
    const result = await clickhouse.query({
      query: sql,
      query_params,
      format: "JSONEachRow",
    });

    const rows = await result.json<LogRecord>();

    const logs = rows.map((row) => this.mapToLogEvent(row));
    const hasMore = logs.length > limit;
    if (hasMore) {
      logs.pop();
    }
    const lastLog = logs.at(-1);

    const data: LogQueryResult = {
      data: logs,
      hasMore,
    };

    if (lastLog && lastLog.row_uuid) {
      data.nextCursor = `${lastLog.timestamp}|${lastLog.row_uuid}`;
    } else if (lastLog) {
      data.nextCursor = lastLog.timestamp;
    }

    return data;
  }

  async findForInvestigation(
    applicationId: string,
    service: string,
    from: string,
    to: string,
  ): Promise<{ data: LogEvent[]; hasMore: boolean }> {
    const limit = 500;
    const result = await clickhouse.query({
      query: `
      SELECT *
      FROM logs
      WHERE application_id = {applicationId:UUID}
        AND service = {service:String}
        AND timestamp >= parseDateTime64BestEffort({from:String})
        AND timestamp <= parseDateTime64BestEffort({to:String})
      ORDER BY timestamp ASC
      LIMIT {limit:UInt32};
    `,
      query_params: {
        applicationId,
        service,
        from,
        to,
        limit: limit + 1,
      },
      format: "JSONEachRow",
    });

    const rows = await result.json<LogRecord>();
    const events = rows.map((row) => this.mapToLogEvent(row));
    const hasMore = events.length > limit;
    if (hasMore) {
      events.pop();
    }

    return { data: events, hasMore };
  }

  async findRelevantForInvestigation(
    applicationId: string,
    alertService: string,
    incidentTraceIds: string[],
    from: string,
    to: string,
  ): Promise<{ data: LogEvent[]; hasMore: boolean }> {
    const limit = 500;
    const result = await clickhouse.query({
      query: `
      SELECT *
      FROM logs
      WHERE application_id = {applicationId:UUID}
        AND (
          service = {alertService:String}
          OR trace_id IN {incidentTraceIds:Array(String)}
        )
        AND timestamp >= parseDateTime64BestEffort({from:String})
        AND timestamp <= parseDateTime64BestEffort({to:String})
      ORDER BY timestamp ASC
      LIMIT {limit:UInt32};
    `,
      query_params: {
        applicationId,
        alertService,
        incidentTraceIds,
        from,
        to,
        limit: limit + 1,
      },
      format: "JSONEachRow",
    });

    const rows = await result.json<LogRecord>();
    const events = rows.map((row) => this.mapToLogEvent(row));
    const hasMore = events.length > limit;
    if (hasMore) {
      events.pop();
    }

    return { data: events, hasMore };
  }

  async findByFingerprint(
    applicationId: string,
    fingerprint: string,
  ): Promise<LogQueryResult> {
    const result = await clickhouse.query({
      query: `SELECT *
FROM logs
WHERE application_id = {applicationId:UUID}
  AND fingerprint = {fingerprint:String}
ORDER BY timestamp DESC
LIMIT 100;`,
      query_params: { applicationId, fingerprint },
      format: "JSONEachRow",
    });
    const rows = await result.json<LogRecord>();
    return {
      data: rows.map((row) => this.mapToLogEvent(row)),
      hasMore: false,
    };
  }
}
