import type {
  FastifyInstance,
  FastifyReply,
  FastifyRequest,
} from "fastify";
import {
  CollectorInputError,
  type CollectorService,
} from "../services/collector.service.js";

const uuidParams = {
  type: "object",
  required: ["id"],
  additionalProperties: false,
  properties: {
    id: { type: "string", format: "uuid" },
  },
} as const;

const registerBody = {
  type: "object",
  required: ["name", "version", "endpoint"],
  additionalProperties: false,
  properties: {
    name: { type: "string" },
    version: { type: "string" },
    endpoint: { type: "string" },
    configHash: { type: "string" },
  },
} as const;

export async function collectorRoutes(
  app: FastifyInstance,
  options: { collectorService: CollectorService },
): Promise<void> {
  const service = options.collectorService;

  async function execute(
    request: FastifyRequest,
    reply: FastifyReply,
    work: () => Promise<unknown>,
  ): Promise<unknown> {
    try {
      return await work();
    } catch (error) {
      if (error instanceof CollectorInputError) {
        return reply.code(error.statusCode).send({
          statusCode: error.statusCode,
          error:
            error.statusCode === 404 ? "Not Found" : "Bad Request",
          message: error.message,
        });
      }

      request.log.error(error, "Collector management request failed");
      return reply.code(500).send({
        statusCode: 500,
        error: "Internal Server Error",
        message: "Unable to complete the collector request.",
      });
    }
  }

  app.post(
    "/v1/collectors/register",
    { schema: { body: registerBody } },
    async (request, reply) => {
      const body = request.body as {
        name: string;
        version: string;
        endpoint: string;
        configHash?: string;
      };
      return execute(request, reply, async () =>
        reply.code(201).send(await service.register(body)),
      );
    },
  );

  app.get("/v1/collectors", async (request, reply) =>
    execute(request, reply, () => service.findAll()),
  );

  app.get(
    "/v1/collectors/:id",
    { schema: { params: uuidParams } },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      return execute(request, reply, () => service.findById(id));
    },
  );

  app.get(
    "/v1/collectors/:id/health",
    { schema: { params: uuidParams } },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      return execute(request, reply, () => service.health(id));
    },
  );

  app.post(
    "/v1/collectors/:id/heartbeat",
    { schema: { params: uuidParams } },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      return execute(request, reply, async () =>
        reply.code(200).send(await service.heartbeat(id)),
      );
    },
  );
}
