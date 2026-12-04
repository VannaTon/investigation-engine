import type { FastifyInstance } from "fastify";
import { statsService } from "../composition/stats.js";

const statsQuerySchema = {
  type: "object",
  properties: {
    applicationId: { type: "string", format: "uuid" },
    limit: { type: "integer", minimum: 1, maximum: 1000 },
  },
  additionalProperties: false,
} as const;

export async function statsRoute(app: FastifyInstance) {
  app.get<{
    Querystring: { applicationId?: string };
  }>(
    "/v1/stats/log-levels",
    { schema: { querystring: statsQuerySchema } },
    async (request) => {
      return statsService.countByLevel(request.query.applicationId);
    },
  );

  app.get<{
    Querystring: { applicationId?: string };
  }>(
    "/v1/stats/services",
    { schema: { querystring: statsQuerySchema } },
    async (request) => {
      return statsService.countByService(request.query.applicationId);
    },
  );

  app.get<{
    Querystring: { applicationId?: string };
  }>(
    "/v1/stats/errors-over-time",
    { schema: { querystring: statsQuerySchema } },
    async (request) => {
      return statsService.errorsOverTime(request.query.applicationId);
    },
  );

  app.get<{
    Querystring: {
      applicationId?: string;
      limit?: number;
    };
  }>(
    "/v1/stats/top-errors",
    { schema: { querystring: statsQuerySchema } },
    async (request) => {
      return statsService.topErrors(
        request.query.applicationId,
        request.query.limit,
      );
    },
  );
}
