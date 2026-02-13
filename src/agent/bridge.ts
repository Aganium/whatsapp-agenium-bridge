import { v4 as uuid } from 'uuid';
import { WhatsAppMessage, AgentMessage, InteractiveMessage } from '../types';
import { WhatsAppClient } from '../whatsapp/client';
import { logger } from '../index';

export class MessageBridge {
  private waClient: WhatsAppClient;

  constructor(waClient: WhatsAppClient) {
    this.waClient = waClient;
  }

  /** Convert incoming WhatsApp message → agent:// message */
  whatsAppToAgent(msg: WhatsAppMessage, contact: { name: string; waId: string }): AgentMessage {
    const base: AgentMessage = {
      id: uuid(),
      type: 'text',
      sender: `whatsapp:${contact.waId}`,
      recipient: 'agent',
      timestamp: new Date(parseInt(msg.timestamp) * 1000).toISOString(),
      content: {},
      metadata: { whatsappMessageId: msg.id, senderName: contact.name, originalType: msg.type },
    };

    switch (msg.type) {
      case 'text':
        base.type = 'text';
        base.content = { text: msg.text!.body };
        break;
      case 'image':
      case 'video':
      case 'audio':
      case 'document':
        base.type = 'media';
        const media = msg[msg.type]!;
        base.content = { mediaId: media.id, mimeType: media.mime_type, caption: (media as any).caption, type: msg.type };
        if (msg.type === 'document') base.content.filename = (media as any).filename;
        break;
      case 'location':
        base.type = 'location';
        base.content = msg.location!;
        break;
      case 'interactive':
        base.type = 'interactive';
        base.content = msg.interactive! as unknown as Record<string, unknown>;
        break;
      case 'button':
        base.type = 'interactive';
        base.content = { buttonReply: msg.button };
        break;
      case 'order':
        base.type = 'order';
        base.content = msg.order! as unknown as Record<string, unknown>;
        break;
      case 'contacts':
        base.type = 'contact';
        base.content = { contacts: msg.contacts };
        break;
      default:
        base.content = { raw: msg };
    }

    if (msg.context) {
      base.metadata!.replyTo = msg.context.id;
    }

    return base;
  }

  /** Convert agent:// response → WhatsApp send */
  async agentToWhatsApp(agentMsg: AgentMessage): Promise<string> {
    const to = agentMsg.recipient.replace('whatsapp:', '');

    switch (agentMsg.type) {
      case 'text':
        return this.waClient.sendText(to, agentMsg.content.text as string);

      case 'media': {
        const c = agentMsg.content;
        if (c.type === 'image') return this.waClient.sendImage(to, c.url as string, c.caption as string);
        if (c.type === 'document') return this.waClient.sendDocument(to, c.url as string, c.filename as string, c.caption as string);
        return this.waClient.sendText(to, '[Unsupported media type]');
      }

      case 'interactive':
        return this.waClient.sendInteractive(to, agentMsg.content as unknown as InteractiveMessage);

      case 'location':
        return this.waClient.sendLocation(
          to,
          agentMsg.content.latitude as number,
          agentMsg.content.longitude as number,
          agentMsg.content.name as string,
          agentMsg.content.address as string,
        );

      default:
        return this.waClient.sendText(to, JSON.stringify(agentMsg.content));
    }
  }
}
