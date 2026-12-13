import {createHmac, timingSafeEqual} from "node:crypto";
import {onRequest} from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";
import {defineSecret} from "firebase-functions/params";
import {parseWhatsAppWebhookPayload} from "./parser.js";

const whatsappVerifyToken = defineSecret("WHATSAPP_VERIFY_TOKEN");
const whatsappAppSecret = defineSecret("WHATSAPP_APP_SECRET");

/**
 * Compares two strings in constant time to prevent timing attacks.
 * @param {string} provided The value provided in the request.
 * @param {string} expected The expected secret or signature.
 * @return {boolean} True if both strings match.
 */
function safeTokenMatch(provided: string, expected: string): boolean {
  const providedBuf = Buffer.from(provided, "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");
  if (providedBuf.length !== expectedBuf.length) {
    return false;
  }
  return timingSafeEqual(providedBuf, expectedBuf);
}

/**
 * Verifies the Meta X-Hub-Signature-256 header against raw request bytes.
 * @param {Buffer | undefined} rawBody The original raw request body buffer.
 * @param {string | undefined} signatureHeader The X-Hub-Signature-256 header.
 * @param {string} appSecret The Meta App Secret from Secret Manager.
 * @return {boolean} True when the HMAC SHA-256 signature is valid.
 */
function verifyWebhookSignature(
  rawBody: Buffer | undefined,
  signatureHeader: string | undefined,
  appSecret: string
): boolean {
  if (
    !Buffer.isBuffer(rawBody) ||
    typeof signatureHeader !== "string" ||
    !signatureHeader.startsWith("sha256=") ||
    appSecret.length === 0
  ) {
    return false;
  }

  const expectedDigest = createHmac("sha256", appSecret)
    .update(rawBody)
    .digest("hex");
  const expectedSignature = `sha256=${expectedDigest}`;

  return safeTokenMatch(signatureHeader, expectedSignature);
}

/**
 * Meta WhatsApp Cloud API webhook endpoint:
 * - GET: Verification handshake
 * - POST: HMAC SHA-256 signature verification (no message processing yet)
 */
export const whatsappWebhook = onRequest(
  {
    region: "asia-south1",
    secrets: [whatsappVerifyToken, whatsappAppSecret],
  },
  (req, res) => {
    if (req.method === "GET") {
      const mode = req.query["hub.mode"];
      const token = req.query["hub.verify_token"];
      const challenge = req.query["hub.challenge"];

      const expectedToken = whatsappVerifyToken.value();

      if (
        typeof mode === "string" &&
        typeof token === "string" &&
        typeof challenge === "string" &&
        challenge.length > 0 &&
        expectedToken.length > 0 &&
        mode === "subscribe" &&
        safeTokenMatch(token, expectedToken)
      ) {
        logger.info("WhatsApp webhook verified successfully.");
        res.status(200).type("text/plain").send(challenge);
        return;
      }

      logger.warn("WhatsApp webhook verification failed.");
      res.status(403).send("Forbidden");
      return;
    }

    if (req.method === "POST") {
      const signatureHeader = req.get("x-hub-signature-256");
      const appSecret = whatsappAppSecret.value();

      if (!verifyWebhookSignature(req.rawBody, signatureHeader, appSecret)) {
        logger.warn("WhatsApp webhook POST signature verification failed.");
        res.status(401).send("Unauthorized");
        return;
      }

      const parsed = parseWhatsAppWebhookPayload(req.body);

      logger.info("WhatsApp webhook POST payload parsed.", {
        isWhatsAppBusinessAccount: parsed.isWhatsAppBusinessAccount,
        textMessageCount: parsed.textMessages.length,
        statusUpdateCount: parsed.statusUpdates.length,
        unsupportedEventCount: parsed.unsupportedEventCount,
      });

      res.status(200).send("EVENT_RECEIVED");
      return;
    }

    res.status(405).send("Method Not Allowed");
  }
);
