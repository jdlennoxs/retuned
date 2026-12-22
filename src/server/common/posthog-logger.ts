import {
  BatchLogRecordProcessor,
  LoggerProvider,
} from "@opentelemetry/sdk-logs";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { SeverityNumber, type Logger } from "@opentelemetry/api-logs";
import { resourceFromAttributes } from "@opentelemetry/resources";

/**
 * Dedicated PostHog logger. Only lines emitted through `logger` here are sent
 * to PostHog Logs; the app's existing console/other logging is not exported.
 * Server-side only (Node runtime).
 */
const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;

let loggerProvider: LoggerProvider | undefined;

if (token && host) {
  loggerProvider = new LoggerProvider({
    resource: resourceFromAttributes({ "service.name": "retuned" }),
    processors: [
      new BatchLogRecordProcessor({
        exporter: new OTLPLogExporter({
          url: `${host.replace(/\/$/, "")}/i/v1/logs`,
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }),
      }),
    ],
  });
} else if (process.env.NODE_ENV !== "production") {
  console.warn(
    `${
      token ? "NEXT_PUBLIC_POSTHOG_HOST" : "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN"
    } variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${
      token ? "NEXT_PUBLIC_POSTHOG_HOST" : "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN"
    } is configured`
  );
}

const logger: Logger | undefined = loggerProvider?.getLogger("retuned");

type Attributes = Record<string, string | number | boolean>;

function emit(
  severityNumber: SeverityNumber,
  severityText: string,
  body: string,
  attributes?: Attributes
) {
  try {
    logger?.emit({ body, severityNumber, severityText, attributes });
  } catch {
    // logging must never affect the app's own work
  }
}

export const posthogLog = {
  info: (body: string, attributes?: Attributes) =>
    emit(SeverityNumber.INFO, "INFO", body, attributes),
  error: (body: string, attributes?: Attributes) =>
    emit(SeverityNumber.ERROR, "ERROR", body, attributes),
};

/** Flush with a short, bounded wait. Never throws. */
export async function flushPosthogLogs(timeoutMs = 2000) {
  if (!loggerProvider) return;
  try {
    await Promise.race([
      loggerProvider.forceFlush(),
      new Promise((resolve) => setTimeout(resolve, timeoutMs)),
    ]);
  } catch {
    // ignore delivery errors
  }
}
