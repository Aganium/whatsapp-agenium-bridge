import axios, { AxiosInstance } from 'axios';
import { WhatsAppConfig, WhatsAppTemplate, TemplateComponent } from '../types';

const GRAPH_API_URL = 'https://graph.facebook.com/v18.0';

export class TemplateManager {
  private api: AxiosInstance;
  private config: WhatsAppConfig;

  constructor(config: WhatsAppConfig) {
    this.config = config;
    this.api = axios.create({
      baseURL: GRAPH_API_URL,
      headers: { Authorization: `Bearer ${config.accessToken}` },
    });
  }

  async listTemplates(): Promise<WhatsAppTemplate[]> {
    const res = await this.api.get(`/${this.config.businessAccountId}/message_templates`);
    return res.data.data;
  }

  async createTemplate(name: string, language: string, category: 'UTILITY' | 'MARKETING' | 'AUTHENTICATION', components: TemplateComponent[]): Promise<Record<string, unknown>> {
    const res = await this.api.post(`/${this.config.businessAccountId}/message_templates`, {
      name,
      language,
      category,
      components,
    });
    return res.data;
  }

  async deleteTemplate(name: string): Promise<void> {
    await this.api.delete(`/${this.config.businessAccountId}/message_templates`, {
      params: { name },
    });
  }

  async getTemplateStatus(templateId: string): Promise<Record<string, unknown>> {
    const res = await this.api.get(`/${templateId}`);
    return res.data;
  }

  buildTemplate(name: string, languageCode: string, params?: { header?: TemplateComponent; body?: TemplateComponent; buttons?: TemplateComponent[] }): WhatsAppTemplate {
    const components: TemplateComponent[] = [];
    if (params?.header) components.push({ ...params.header, type: 'header' });
    if (params?.body) components.push({ ...params.body, type: 'body' });
    if (params?.buttons) {
      params.buttons.forEach((btn, i) => components.push({ ...btn, type: 'button', index: i }));
    }
    return { name, language: { code: languageCode }, components: components.length > 0 ? components : undefined };
  }
}
