import {FieldValue, Timestamp} from "firebase-admin/firestore";
import {getAdminFirestore} from "../services/firebaseAdmin.js";

const PROCESSED_MESSAGES_COLLECTION = "whatsapp_processed_messages";
const PROCESSING_LEASE_MS = 5 * 60 * 1000;
const MAX_DOC_ID_BYTES = 1500;
const RESERVED_DOC_ID_PATTERN = /^__.*__$/;

export type MessageProcessingStatus = "processing" | "completed" | "failed";

export type MessageClaimResult =
  | {status: "claimed"; claimed: true; messageId: string}
  | {status: "already_completed"; claimed: false; messageId: string}
  | {status: "in_progress"; claimed: false; messageId: string}
  | {status: "invalid"; claimed: false; reason: string};

export type MessageStatusUpdateResult =
  | {updated: true; status: "completed" | "failed"; messageId: string}
  | {updated: false; status: "not_found" | "already_completed"}
  | {updated: false; status: "invalid"; reason: string};

/**
 * Validates and normalizes a WhatsApp message ID for use as a Firestore
 * document ID.
 * @param {unknown} messageId Candidate WhatsApp message ID.
 * @return {string | undefined} Validated ID, or undefined if invalid.
 */
function normalizeMessageId(messageId: unknown): string | undefined {
  if (typeof messageId !== "string") {
    return undefined;
  }

  const trimmed = messageId.trim();
  if (
    trimmed.length === 0 ||
    trimmed === "." ||
    trimmed === ".." ||
    trimmed.includes("/") ||
    RESERVED_DOC_ID_PATTERN.test(trimmed) ||
    Buffer.byteLength(trimmed, "utf8") > MAX_DOC_ID_BYTES
  ) {
    return undefined;
  }

  return trimmed;
}

/**
 * Checks whether a processing lease timestamp has expired.
 * @param {unknown} leaseExpiresAt Stored Firestore Timestamp value.
 * @param {number} nowMs Current epoch milliseconds.
 * @return {boolean} True if leaseExpiresAt is a valid Timestamp in the past.
 */
function isLeaseExpired(leaseExpiresAt: unknown, nowMs: number): boolean {
  if (!(leaseExpiresAt instanceof Timestamp)) {
    return false;
  }
  return leaseExpiresAt.toMillis() <= nowMs;
}

/**
 * Atomically claims a WhatsApp message ID using a 5-minute lease.
 * Claim succeeds when the document does not exist, previously failed, or has
 * an expired processing lease. Completed or actively processing messages are
 * never re-claimed.
 * @param {unknown} messageId Candidate WhatsApp message ID.
 * @return {Promise<MessageClaimResult>} Claim outcome.
 */
export async function claimWhatsAppMessageId(
  messageId: unknown
): Promise<MessageClaimResult> {
  const normalized = normalizeMessageId(messageId);
  if (!normalized) {
    return {
      status: "invalid",
      claimed: false,
      reason: "Invalid WhatsApp message ID.",
    };
  }

  const db = getAdminFirestore();
  const docRef = db.collection(PROCESSED_MESSAGES_COLLECTION).doc(normalized);

  const outcome = await db.runTransaction(
    async (tx): Promise<"claimed" | "already_completed" | "in_progress"> => {
      const snap = await tx.get(docRef);
      const nowMs = Date.now();
      const leaseExpiresAt = Timestamp.fromMillis(nowMs + PROCESSING_LEASE_MS);

      if (!snap.exists) {
        tx.create(docRef, {
          status: "processing",
          claimedAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
          leaseExpiresAt,
        });
        return "claimed";
      }

      const data = snap.data() as
        | {status?: unknown; leaseExpiresAt?: unknown}
        | undefined;
      const currentStatus = data?.status;

      if (currentStatus === "completed") {
        return "already_completed";
      }

      const canReclaim =
        currentStatus === "failed" ||
        (currentStatus === "processing" &&
          isLeaseExpired(data?.leaseExpiresAt, nowMs));

      if (!canReclaim) {
        return "in_progress";
      }

      tx.update(docRef, {
        status: "processing",
        claimedAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
        leaseExpiresAt,
      });
      return "claimed";
    }
  );

  if (outcome === "claimed") {
    return {
      status: "claimed",
      claimed: true,
      messageId: normalized,
    };
  }

  if (outcome === "already_completed") {
    return {
      status: "already_completed",
      claimed: false,
      messageId: normalized,
    };
  }

  return {
    status: "in_progress",
    claimed: false,
    messageId: normalized,
  };
}

/**
 * Safely marks an existing claimed WhatsApp message ID as completed.
 * Never creates a document if the ID is invalid or not yet claimed.
 * @param {unknown} messageId Candidate WhatsApp message ID.
 * @return {Promise<MessageStatusUpdateResult>} Update outcome.
 */
export async function markMessageCompleted(
  messageId: unknown
): Promise<MessageStatusUpdateResult> {
  const normalized = normalizeMessageId(messageId);
  if (!normalized) {
    return {
      updated: false,
      status: "invalid",
      reason: "Invalid WhatsApp message ID.",
    };
  }

  const db = getAdminFirestore();
  const docRef = db.collection(PROCESSED_MESSAGES_COLLECTION).doc(normalized);

  const updated = await db.runTransaction(async (tx) => {
    const snap = await tx.get(docRef);
    if (!snap.exists) {
      return false;
    }

    tx.update(docRef, {
      status: "completed",
      updatedAt: FieldValue.serverTimestamp(),
    });
    return true;
  });

  if (!updated) {
    return {updated: false, status: "not_found"};
  }

  return {updated: true, status: "completed", messageId: normalized};
}

/**
 * Safely marks an existing claimed WhatsApp message ID as failed so a future
 * retry may re-claim it. Never creates a missing document and never overwrites
 * a completed message.
 * @param {unknown} messageId Candidate WhatsApp message ID.
 * @return {Promise<MessageStatusUpdateResult>} Update outcome.
 */
export async function markMessageFailed(
  messageId: unknown
): Promise<MessageStatusUpdateResult> {
  const normalized = normalizeMessageId(messageId);
  if (!normalized) {
    return {
      updated: false,
      status: "invalid",
      reason: "Invalid WhatsApp message ID.",
    };
  }

  const db = getAdminFirestore();
  const docRef = db.collection(PROCESSED_MESSAGES_COLLECTION).doc(normalized);

  const outcome = await db.runTransaction(
    async (tx): Promise<"updated" | "not_found" | "already_completed"> => {
      const snap = await tx.get(docRef);
      if (!snap.exists) {
        return "not_found";
      }

      const data = snap.data() as {status?: unknown} | undefined;
      if (data?.status === "completed") {
        return "already_completed";
      }

      tx.update(docRef, {
        status: "failed",
        updatedAt: FieldValue.serverTimestamp(),
      });
      return "updated";
    }
  );

  if (outcome !== "updated") {
    return {updated: false, status: outcome};
  }

  return {updated: true, status: "failed", messageId: normalized};
}
