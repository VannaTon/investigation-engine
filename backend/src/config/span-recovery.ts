import "dotenv/config";

export function isSpanRecoveryEnabled(
  environment: NodeJS.ProcessEnv = process.env,
): boolean {
  return environment.SPAN_RECOVERY_ENABLED === "true";
}
