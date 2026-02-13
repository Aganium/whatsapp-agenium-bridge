import axios, { AxiosInstance } from 'axios';
import { WhatsAppConfig, GroupInfo } from '../types';

const GRAPH_API_URL = 'https://graph.facebook.com/v18.0';

export class GroupManager {
  private api: AxiosInstance;
  private config: WhatsAppConfig;
  private groups: Map<string, GroupInfo> = new Map();

  constructor(config: WhatsAppConfig) {
    this.config = config;
    this.api = axios.create({
      baseURL: GRAPH_API_URL,
      headers: { Authorization: `Bearer ${config.accessToken}` },
    });
  }

  trackGroup(groupId: string, info: GroupInfo): void {
    this.groups.set(groupId, info);
  }

  getGroup(groupId: string): GroupInfo | undefined {
    return this.groups.get(groupId);
  }

  listGroups(): GroupInfo[] {
    return Array.from(this.groups.values());
  }

  async sendToGroup(groupId: string, text: string): Promise<string> {
    const res = await this.api.post(`/${this.config.phoneNumberId}/messages`, {
      messaging_product: 'whatsapp',
      to: groupId,
      type: 'text',
      text: { body: text },
    });
    return res.data.messages[0].id;
  }

  /** Bridge group message to all registered agent:// listeners */
  async bridgeGroupMessage(groupId: string, senderId: string, text: string, listeners: string[]): Promise<void> {
    const group = this.groups.get(groupId);
    const payload = {
      type: 'group_message',
      groupId,
      groupName: group?.subject,
      sender: senderId,
      text,
      timestamp: new Date().toISOString(),
    };

    await Promise.allSettled(
      listeners.map(url => axios.post(url, payload).catch(() => {}))
    );
  }
}
