import type {
  ParsedWhatsAppStatusUpdate,
  ParsedWhatsAppTextMessage,
  ParsedWhatsAppWebhookResult,
} from "../types/whatsapp.js";

/**
 * Checks whether an unknown value is a non-null plain object record.
 * @param {unknown} value Value to inspect.
 * @return {boolean} True when value is a plain object.
 */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Safely returns a non-empty string, or undefined otherwise.
 * @param {unknown} value Value to inspect.
 * @return {string | undefined} The string if non-empty.
 */
function asNonEmptyString(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

/**
 * Safely parses a verified Meta WhatsApp Cloud API webhook POST payload.
 * Recognizes incoming text messages and status-update notifications while
 * gracefully counting unsupported or malformed events without throwing.
 * @param {unknown} payload Parsed JSON body from the verified POST request.
 * @return {ParsedWhatsAppWebhookResult} Structured extraction result.
 */
export function parseWhatsAppWebhookPayload(
  payload: unknown
): ParsedWhatsAppWebhookResult {
  const textMessages: ParsedWhatsAppTextMessage[] = [];
  const statusUpdates: ParsedWhatsAppStatusUpdate[] = [];
  let unsupportedEventCount = 0;

  if (
    !isRecord(payload) ||
    payload.object !== "whatsapp_business_account" ||
    !Array.isArray(payload.entry)
  ) {
    return {
      isWhatsAppBusinessAccount: false,
      textMessages,
      statusUpdates,
      unsupportedEventCount: 1,
    };
  }

  for (const entry of payload.entry) {
    if (!isRecord(entry) || !Array.isArray(entry.changes)) {
      unsupportedEventCount += 1;
      continue;
    }

    for (const change of entry.changes) {
      if (
        !isRecord(change) ||
        change.field !== "messages" ||
        !isRecord(change.value)
      ) {
        unsupportedEventCount += 1;
        continue;
      }

      const value = change.value;
      const hasMessages = Array.isArray(value.messages);
      const hasStatuses = Array.isArray(value.statuses);

      if (!hasMessages && !hasStatuses) {
        unsupportedEventCount += 1;
        continue;
      }

      if (hasMessages) {
        for (const msg of value.messages as unknown[]) {
          if (!isRecord(msg)) {
            unsupportedEventCount += 1;
            continue;
          }

          if (msg.type === "text") {
            const messageId = asNonEmptyString(msg.id);
            const fromWaId = asNonEmptyString(msg.from);
            const textObj = isRecord(msg.text) ? msg.text : undefined;
            const text = textObj ? asNonEmptyString(textObj.body) : undefined;
            const timestamp = asNonEmptyString(msg.timestamp);

            if (messageId && fromWaId && text) {
              textMessages.push({
                messageId,
                fromWaId,
                text,
                ...(timestamp ? {timestamp} : {}),
              });
            } else {
              unsupportedEventCount += 1;
            }
          } else {
            unsupportedEventCount += 1;
          }
        }
      }

      if (hasStatuses) {
        for (const statusItem of value.statuses as unknown[]) {
          if (!isRecord(statusItem)) {
            unsupportedEventCount += 1;
            continue;
          }

          const messageId = asNonEmptyString(statusItem.id);
          const status = asNonEmptyString(statusItem.status);
          const timestamp = asNonEmptyString(statusItem.timestamp);

          if (messageId && status) {
            statusUpdates.push({
              messageId,
              status,
              ...(timestamp ? {timestamp} : {}),
            });
          } else {
            unsupportedEventCount += 1;
          }
        }
      }
    }
  }

  return {
    isWhatsAppBusinessAccount: true,
    textMessages,
    statusUpdates,
    unsupportedEventCount,
  };
}
