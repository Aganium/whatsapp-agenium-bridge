import axios, { AxiosInstance } from 'axios';
import FormData from 'form-data';
import { WhatsAppConfig } from '../types';

const GRAPH_API_URL = 'https://graph.facebook.com/v18.0';

export class MediaManager {
  private api: AxiosInstance;
  private config: WhatsAppConfig;

  constructor(config: WhatsAppConfig) {
    this.config = config;
    this.api = axios.create({
      baseURL: GRAPH_API_URL,
      headers: { Authorization: `Bearer ${config.accessToken}` },
    });
  }

  async upload(buffer: Buffer, mimeType: string, filename: string): Promise<string> {
    const form = new FormData();
    form.append('file', buffer, { filename, contentType: mimeType });
    form.append('messaging_product', 'whatsapp');
    form.append('type', mimeType);

    const res = await this.api.post(`/${this.config.phoneNumberId}/media`, form, {
      headers: form.getHeaders(),
    });
    return res.data.id;
  }

  async getUrl(mediaId: string): Promise<{ url: string; mimeType: string; fileSize: number }> {
    const res = await this.api.get(`/${mediaId}`);
    return { url: res.data.url, mimeType: res.data.mime_type, fileSize: res.data.file_size };
  }

  async download(mediaId: string): Promise<{ buffer: Buffer; mimeType: string }> {
    const { url, mimeType } = await this.getUrl(mediaId);
    const res = await axios.get(url, {
      headers: { Authorization: `Bearer ${this.config.accessToken}` },
      responseType: 'arraybuffer',
    });
    return { buffer: Buffer.from(res.data), mimeType };
  }

  async delete(mediaId: string): Promise<void> {
    await this.api.delete(`/${mediaId}`);
  }
}
