import type { RedisClientType } from "redis";
import { StreamMessageHandler } from "../../worker/handler/stream-message.handler.js";
import {
  boundedErrorMessage,
  streamProcessingDiagnostics,
  streamProcessingStage,
} from "../stream-processing.error.js";

export class StreamConsumer {
  private stopping = false;
  private readonly readCount: number;

  constructor(
    private readonly redis: RedisClientType,
    private readonly consumerName: string,
    private readonly streamName: string,
    private readonly groupName: string,
    private readonly handler: StreamMessageHandler<any>,
  ) {
    this.readCount = Number(process.env.STREAM_READ_COUNT ?? "10");
  }

  async initialize(): Promise<void> {
    try {
      await this.redis.xGroupCreate(this.streamName, this.groupName, "0", {
        MKSTREAM: true,
      });

      console.log(
        `Consumer group '${this.groupName}' created on stream '${this.streamName}' starting from beginning (ID: 0).`,
      );
    } catch (error) {
      if (error instanceof Error && error.message.includes("BUSYGROUP")) {
        console.log(
          `Consumer group '${this.groupName}' already exists on stream '${this.streamName}'.`,
        );
        return;
      }

      throw error;
    }
  }

  stop(): void {
    this.stopping = true;
  }

  async start(): Promise<void> {
    console.log(
      `Waiting for events on stream '${this.streamName}' (group '${this.groupName}', consumer '${this.consumerName}', read_count=${this.readCount})...`,
    );

    let retryDelayMs = 100;
    const maxRetryDelayMs = 10_000;

    while (!this.stopping) {
      let response: unknown = null;

      try {
        response = await this.redis.xReadGroup(
          this.groupName,
          this.consumerName,
          [
            {
              key: this.streamName,
              id: ">",
            },
          ],
          {
            COUNT: this.readCount,
            BLOCK: 5000,
          },
        );
        retryDelayMs = 100;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);

        if (this.stopping) {
          return;
        }

        if (message.includes("NOGROUP")) {
          console.error(
            JSON.stringify({
              event: "stream_consumer_group_missing",
              stream: this.streamName,
              group: this.groupName,
              consumer: this.consumerName,
              error: boundedErrorMessage(error),
            }),
          );
          try {
            await this.initialize();
          } catch (initError) {
            console.error(
              JSON.stringify({
                event: "stream_consumer_reinitialize_failed",
                stream: this.streamName,
                group: this.groupName,
                consumer: this.consumerName,
                error: boundedErrorMessage(initError),
              }),
            );
            await this.delayWithBackoff(retryDelayMs, maxRetryDelayMs);
            retryDelayMs = Math.min(retryDelayMs * 2, maxRetryDelayMs);
            continue;
          }
          continue;
        }

        console.error(
          JSON.stringify({
            event: "stream_consumer_read_failed",
            stream: this.streamName,
            group: this.groupName,
            consumer: this.consumerName,
            error: boundedErrorMessage(error),
          }),
        );
        await this.delayWithBackoff(retryDelayMs, maxRetryDelayMs);
        retryDelayMs = Math.min(retryDelayMs * 2, maxRetryDelayMs);
        continue;
      }

      if (this.stopping) {
        return;
      }

      if (response === null) {
        continue;
      }

      const streams = response as Array<{ messages: { id: string; message: Record<string, string> }[] }>;

      if (streams.length === 0) {
        continue;
      }

      const messages = streams[0]?.messages;

      if (!messages || messages.length === 0) {
        continue;
      }

      const message = messages[0];

      if (!message) {
        continue;
      }

      try {
        await this.handler.handle(message);

        console.log("Message acknowledged:", message.id);
      } catch (error) {
        console.error(
          JSON.stringify({
            event: "stream_message_processing_failed",
            stream: this.streamName,
            group: this.groupName,
            consumer: this.consumerName,
            messageId: message.id,
            failureStage: streamProcessingStage(error),
            error: boundedErrorMessage(error),
            diagnostics: streamProcessingDiagnostics(error),
          }),
        );
      }
    }
  }

  private delayWithBackoff(currentMs: number, maxMs: number): Promise<void> {
    const jitter = Math.floor(Math.random() * 50);
    return new Promise((resolve) =>
      setTimeout(resolve, Math.min(currentMs + jitter, maxMs)),
    );
  }
}
