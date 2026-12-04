import type { RedisClientType } from "redis";
import { STREAMS } from "../../constants/stream.js";
import type { HistogramMetricEvent } from "../../types/histogram-metric-event.js";
import type { ApplicationTelemetry } from "../../types/application.js";

export class HistogramMetricPublisher {
  constructor(private readonly redis: RedisClientType) {}

  async publish(
    event: ApplicationTelemetry<HistogramMetricEvent>,
  ): Promise<string> {
    const maxLen = Number(process.env.REDIS_STREAM_MAXLEN ?? "10000");
    return this.redis.xAdd(STREAMS.METRIC_HISTOGRAMS, "*", {
      event: JSON.stringify(event),
    }, { TRIM: { strategy: "MAXLEN", threshold: maxLen, strategyModifier: "~" } });
  }
}
