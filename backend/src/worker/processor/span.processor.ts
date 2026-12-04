import { SpanRepository } from "../../repository/span.repository.js";
import type { Span } from "../../types/span.js";
import type { Processor, StreamProcessingContext } from "./processor.js";
import type { ApplicationTelemetry } from "../../types/application.js";

export function spanInsertDeduplicationToken(messageId: string): string {
  return "spans:span-workers:" + messageId;
}

export class SpanProcessor implements Processor<ApplicationTelemetry<Span>> {
  constructor(private readonly repository: SpanRepository) {}

  async process(
    span: ApplicationTelemetry<Span>,
    context: StreamProcessingContext,
  ): Promise<void> {
    console.log("Processing span:");

    console.log(span);

    await this.repository.save(span, {
      deduplicationToken: spanInsertDeduplicationToken(context.messageId),
    });

    console.log("Span stored.");
  }
}
