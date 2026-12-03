import { createHash } from "node:crypto";

export function generateFingerprint(normalized: string): string {
  return createHash("sha256").update(normalized).digest("hex");
}
