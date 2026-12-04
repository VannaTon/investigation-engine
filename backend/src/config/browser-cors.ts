import type { FastifyCorsOptions } from "@fastify/cors";

const DEFAULT_ORIGINS = [
  "http://localhost:4173",
  "http://localhost:5173",
  "http://127.0.0.1:4173",
  "http://127.0.0.1:5173",
];

function parseAllowedOrigins(
  environment: NodeJS.ProcessEnv = process.env,
): string[] {
  const raw = environment.CORS_ALLOWED_ORIGINS;

  if (raw === undefined || raw.trim() === "") {
    return [...DEFAULT_ORIGINS];
  }

  const additional = raw
    .split(",")
    .map((origin) => origin.trim())
    .filter((origin) => origin !== "");

  return [...DEFAULT_ORIGINS, ...additional];
}

export const browserCorsOptions: FastifyCorsOptions = {
  origin: parseAllowedOrigins(),
  methods: ["GET", "HEAD", "POST", "PATCH", "DELETE"],
};

export { parseAllowedOrigins, DEFAULT_ORIGINS };
