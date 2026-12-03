import type { MetricEvent } from "../types/metric-event.js";
import { MetricsPublisher } from "../worker/publisher/metric.publisher.js";
import type { ApplicationTelemetry } from "../types/application.js";

export class MetricService {
  constructor(private readonly publisher: MetricsPublisher) {}

  async ingest(event: ApplicationTelemetry<MetricEvent>) {
    const eventId = await this.publisher.publish(event);
    return {
      accepted: true,
      eventId,
    };
  }
}
