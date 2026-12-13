/**
 * Temporary in-memory store of processed WhatsApp message IDs for local stage.
 * NOTE: This in-memory Set does NOT persist across Cloud Function restarts or
 * multiple instances; Firestore-backed deduplication will be needed later.
 */
const processedMessageIds = new Set<string>();

/**
 * Normalizes a candidate message ID to a non-empty string, or undefined.
 * @param {unknown} messageId Candidate WhatsApp message ID.
 * @return {string | undefined} Trimmed non-empty ID, or undefined if invalid.
 */
function normalizeMessageId(messageId: unknown): string | undefined {
  if (typeof messageId !== "string") {
    return undefined;
  }
  const trimmed = messageId.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

/**
 * Checks whether a WhatsApp message ID has already been marked as processed
 * in the current process memory.
 * @param {unknown} messageId Candidate WhatsApp message ID.
 * @return {boolean} True if already processed; false if unseen or invalid.
 */
export function hasProcessedMessage(messageId: unknown): boolean {
  const normalized = normalizeMessageId(messageId);
  if (!normalized) {
    return false;
  }
  return processedMessageIds.has(normalized);
}

/**
 * Marks a valid WhatsApp message ID as processed in the current process memory.
 * @param {unknown} messageId Candidate WhatsApp message ID.
 * @return {boolean} True if newly marked; false if invalid or already marked.
 */
export function markMessageProcessed(messageId: unknown): boolean {
  const normalized = normalizeMessageId(messageId);
  if (!normalized || processedMessageIds.has(normalized)) {
    return false;
  }
  processedMessageIds.add(normalized);
  return true;
}
