import axios, { AxiosInstance } from 'axios';
import { WhatsAppConfig, WhatsAppTemplate, InteractiveMessage, FlowMessage } from '../types';
import { logger } from '../index';

const GRAPH_API_URL = 'https://graph.facebook.com/v18.0';

export class WhatsAppClient {
  private api: AxiosInstance;
  private config: WhatsAppConfig;

  constructor(config: WhatsAppConfig) {
    this.config = config;
    this.api = axios.create({
      baseURL: GRAPH_API_URL,
      headers: { Authorization: `Bearer ${config.accessToken}`, 'Content-Type': 'application/json' },
    });
  }

  async sendText(to: string, text: string, previewUrl = false): Promise<string> {
    const res = await this.api.post(`/${this.config.phoneNumberId}/messages`, {
      messaging_product: 'whatsapp',
      to,
      type: 'text',
      text: { body: text, preview_url: previewUrl },
    });
    return res.data.messages[0].id;
  }

  async sendImage(to: string, imageUrl: string, caption?: string): Promise<string> {
    const res = await this.api.post(`/${this.config.phoneNumberId}/messages`, {
      messaging_product: 'whatsapp',
      to,
      type: 'image',
      image: { link: imageUrl, caption },
    });
    return res.data.messages[0].id;
  }

  async sendDocument(to: string, docUrl: string, filename: string, caption?: string): Promise<string> {
    const res = await this.api.post(`/${this.config.phoneNumberId}/messages`, {
      messaging_product: 'whatsapp',
      to,
      type: 'document',
      document: { link: docUrl, filename, caption },
    });
    return res.data.messages[0].id;
  }

  async sendLocation(to: string, lat: number, lng: number, name?: string, address?: string): Promise<string> {
    const res = await this.api.post(`/${this.config.phoneNumberId}/messages`, {
      messaging_product: 'whatsapp',
      to,
      type: 'location',
      location: { latitude: lat, longitude: lng, name, address },
    });
    return res.data.messages[0].id;
  }

  async sendTemplate(to: string, template: WhatsAppTemplate): Promise<string> {
    const res = await this.api.post(`/${this.config.phoneNumberId}/messages`, {
      messaging_product: 'whatsapp',
      to,
      type: 'template',
      template,
    });
    return res.data.messages[0].id;
  }

  async sendInteractive(to: string, interactive: InteractiveMessage): Promise<string> {
    const res = await this.api.post(`/${this.config.phoneNumberId}/messages`, {
      messaging_product: 'whatsapp',
      to,
      type: 'interactive',
      interactive,
    });
    return res.data.messages[0].id;
  }

  async sendFlow(to: string, flow: FlowMessage): Promise<string> {
    const res = await this.api.post(`/${this.config.phoneNumberId}/messages`, {
      messaging_product: 'whatsapp',
      to,
      type: 'interactive',
      interactive: flow,
    });
    return res.data.messages[0].id;
  }

  async sendReaction(to: string, messageId: string, emoji: string): Promise<string> {
    const res = await this.api.post(`/${this.config.phoneNumberId}/messages`, {
      messaging_product: 'whatsapp',
      to,
      type: 'reaction',
      reaction: { message_id: messageId, emoji },
    });
    return res.data.messages[0].id;
  }

  async markAsRead(messageId: string): Promise<void> {
    await this.api.post(`/${this.config.phoneNumberId}/messages`, {
      messaging_product: 'whatsapp',
      status: 'read',
      message_id: messageId,
    });
  }

  async getMediaUrl(mediaId: string): Promise<string> {
    const res = await this.api.get(`/${mediaId}`);
    return res.data.url;
  }

  async downloadMedia(url: string): Promise<Buffer> {
    const res = await axios.get(url, {
      headers: { Authorization: `Bearer ${this.config.accessToken}` },
      responseType: 'arraybuffer',
    });
    return Buffer.from(res.data);
  }

  async getBusinessProfile(): Promise<Record<string, unknown>> {
    const res = await this.api.get(`/${this.config.phoneNumberId}/whatsapp_business_profile`, {
      params: { fields: 'about,address,description,email,profile_picture_url,websites,vertical' },
    });
    return res.data.data[0];
  }

  getConfig(): WhatsAppConfig {
    return this.config;
  }
}
