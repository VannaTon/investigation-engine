import { clickhouse } from "../config/clickhouse.js";

export class StatsRepository {
  private async groupBy<T>(
    column: string,
    applicationId?: string,
  ): Promise<T[]> {
    const query_params: Record<string, unknown> = {};

    let whereClause = "";
    if (applicationId !== undefined) {
      query_params.applicationId = applicationId;
      whereClause = "WHERE application_id = {applicationId:UUID}";
    }

    const result = await clickhouse.query({
      query: `
            SELECT
                ${column},
                COUNT(*) AS total
            FROM logs
            ${whereClause}
            GROUP BY ${column}
            ORDER BY total DESC
        `,
      query_params,
      format: "JSONEachRow",
    });

    const rows = await result.json<{ column: string; total: string }>();
    return rows.map((row) => ({
      [column]: row.column,
      total: Number(row.total),
    })) as unknown as T[];
  }

  async countByLevel(applicationId?: string) {
    const rows = await this.groupBy<{ level: string; total: number }>(
      "level",
      applicationId,
    );

    return rows.map((row) => ({
      level: row.level,
      total: row.total,
    }));
  }

  async countByService(applicationId?: string) {
    const rows = await this.groupBy<{
      service: string;
      total: number;
    }>("service", applicationId);

    return rows.map((row) => ({
      service: row.service,
      total: row.total,
    }));
  }

  async errorsOverTime(applicationId?: string) {
    const query_params: Record<string, unknown> = {};

    let whereClause = "";
    if (applicationId !== undefined) {
      query_params.applicationId = applicationId;
      whereClause = "AND application_id = {applicationId:UUID}";
    }

    const result = await clickhouse.query({
      query: `
      SELECT
        toStartOfMinute(timestamp) AS time,
        COUNT(*) AS total
      FROM logs
      WHERE level = 'error'${whereClause}
      GROUP BY time
      ORDER BY time ASC
    `,
      query_params,
      format: "JSONEachRow",
    });

    const rows = await result.json<{
      time: string;
      total: string;
    }>();
    return rows.map((row) => ({
      time: row.time,
      total: Number(row.total),
    }));
  }

  async topErrors(applicationId?: string, limit = 10) {
    const query_params: Record<string, unknown> = { limit };

    let whereClause = "";
    if (applicationId !== undefined) {
      query_params.applicationId = applicationId;
      whereClause = "AND application_id = {applicationId:UUID}";
    }

    const result = await clickhouse.query({
      query: `
      SELECT
        message,
        COUNT(*) AS total
      FROM logs
      WHERE level = 'error'${whereClause}
      GROUP BY message
      ORDER BY total DESC
      LIMIT {limit:UInt32}
    `,
      query_params,
      format: "JSONEachRow",
    });

    const rows = await result.json<{
      message: string;
      total: string;
    }>();
    return rows.map((row) => ({
      message: row.message,
      total: Number(row.total),
    }));
  }
}
