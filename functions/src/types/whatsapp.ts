export interface ParsedWhatsAppTextMessage {
  messageId: string;
  fromWaId: string;
  text: string;
  timestamp?: string;
}

export interface ParsedWhatsAppStatusUpdate {
  messageId: string;
  status: string;
  timestamp?: string;
}

export interface ParsedWhatsAppWebhookResult {
  isWhatsAppBusinessAccount: boolean;
  textMessages: ParsedWhatsAppTextMessage[];
  statusUpdates: ParsedWhatsAppStatusUpdate[];
  unsupportedEventCount: number;
}
