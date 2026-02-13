import axios, { AxiosInstance } from 'axios';
import { WhatsAppConfig, WhatsAppFlow } from '../types';

const GRAPH_API_URL = 'https://graph.facebook.com/v18.0';

export interface FlowScreen {
  id: string;
  title: string;
  data?: Record<string, unknown>;
  layout: { type: string; children: unknown[] };
}

export class FlowManager {
  private api: AxiosInstance;
  private config: WhatsAppConfig;

  constructor(config: WhatsAppConfig) {
    this.config = config;
    this.api = axios.create({
      baseURL: GRAPH_API_URL,
      headers: { Authorization: `Bearer ${config.accessToken}` },
    });
  }

  async listFlows(): Promise<WhatsAppFlow[]> {
    const res = await this.api.get(`/${this.config.businessAccountId}/flows`);
    return res.data.data;
  }

  async createFlow(name: string, categories: string[]): Promise<string> {
    const res = await this.api.post(`/${this.config.businessAccountId}/flows`, { name, categories });
    return res.data.id;
  }

  async updateFlowJson(flowId: string, flowJson: { version: string; screens: FlowScreen[] }): Promise<void> {
    await this.api.post(`/${flowId}/assets`, { name: 'flow.json', asset_type: 'FLOW_JSON', file: JSON.stringify(flowJson) });
  }

  async publishFlow(flowId: string): Promise<void> {
    await this.api.post(`/${flowId}/publish`);
  }

  async deprecateFlow(flowId: string): Promise<void> {
    await this.api.post(`/${flowId}/deprecate`);
  }

  async deleteFlow(flowId: string): Promise<void> {
    await this.api.delete(`/${flowId}`);
  }

  buildFlowMessage(flowId: string, cta: string, bodyText: string, flowToken: string, screen?: string) {
    return {
      type: 'flow' as const,
      body: { text: bodyText },
      action: {
        name: 'flow' as const,
        parameters: {
          flow_message_version: '3' as const,
          flow_token: flowToken,
          flow_id: flowId,
          flow_cta: cta,
          flow_action: 'navigate' as const,
          flow_action_payload: screen ? { screen } : undefined,
        },
      },
    };
  }
}
