import { Request, Response, Router } from 'express';
import crypto from 'crypto';
import { WhatsAppConfig, WhatsAppWebhookPayload, WhatsAppMessage } from '../types';
import { logger } from '../index';

export type MessageHandler = (message: WhatsAppMessage, contact: { name: string; waId: string }) => Promise<void>;
export type StatusHandler = (status: { id: string; status: string; recipientId: string }) => Promise<void>;

export class WhatsAppWebhook {
  private config: WhatsAppConfig;
  private messageHandlers: MessageHandler[] = [];
  private statusHandlers: StatusHandler[] = [];

  constructor(config: WhatsAppConfig) {
    this.config = config;
  }

  onMessage(handler: MessageHandler): void {
    this.messageHandlers.push(handler);
  }

  onStatus(handler: StatusHandler): void {
    this.statusHandlers.push(handler);
  }

  createRouter(webhookPath: string): Router {
    const router = Router();

    // Verification endpoint
    router.get(webhookPath, (req: Request, res: Response) => {
      const mode = req.query['hub.mode'];
      const token = req.query['hub.verify_token'];
      const challenge = req.query['hub.challenge'];

      if (mode === 'subscribe' && token === this.config.verifyToken) {
        logger.info('Webhook verified');
        res.status(200).send(challenge);
      } else {
        logger.warn('Webhook verification failed');
        res.sendStatus(403);
      }
    });

    // Message reception endpoint
    router.post(webhookPath, (req: Request, res: Response) => {
      // Verify signature
      if (this.config.appSecret) {
        const signature = req.headers['x-hub-signature-256'] as string;
        if (!this.verifySignature(req.body, signature)) {
          logger.warn('Invalid webhook signature');
          res.sendStatus(401);
          return;
        }
      }

      const payload = req.body as WhatsAppWebhookPayload;
      res.sendStatus(200); // Acknowledge immediately

      this.processPayload(payload).catch(err => {
        logger.error('Error processing webhook payload', err);
      });
    });

    return router;
  }

  private verifySignature(body: unknown, signature: string): boolean {
    if (!signature) return false;
    const expectedSig = 'sha256=' + crypto
      .createHmac('sha256', this.config.appSecret)
      .update(JSON.stringify(body))
      .digest('hex');
    const sigBuf = Buffer.from(signature);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(sigBuf, expectedBuf);
  }

  private async processPayload(payload: WhatsAppWebhookPayload): Promise<void> {
    if (payload.object !== 'whatsapp_business_account') return;

    for (const entry of payload.entry) {
      for (const change of entry.changes) {
        if (change.field !== 'messages') continue;
        const value = change.value;

        // Process messages
        if (value.messages) {
          for (const msg of value.messages) {
            const contact = value.contacts?.[0];
            const contactInfo = { name: contact?.profile.name ?? 'Unknown', waId: contact?.wa_id ?? msg.from };
            for (const handler of this.messageHandlers) {
              await handler(msg, contactInfo);
            }
          }
        }

        // Process status updates
        if (value.statuses) {
          for (const status of value.statuses) {
            for (const handler of this.statusHandlers) {
              await handler({ id: status.id, status: status.status, recipientId: status.recipient_id });
            }
          }
        }
      }
    }
  }
}
