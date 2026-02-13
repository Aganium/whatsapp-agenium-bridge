import axios from 'axios';
import { AgentConfig } from '../types';
import { logger } from '../index';

export class AgentRegistrar {
  private config: AgentConfig;

  constructor(config: AgentConfig) {
    this.config = config;
  }

  async register(endpoint: string, capabilities: string[]): Promise<void> {
    try {
      await axios.post(`${this.config.dnsUrl}/api/agents/register`, {
        name: this.config.name,
        domain: this.config.domain,
        endpoint,
        capabilities,
        api_key: this.config.apiKey,
      });
      logger.info(`Agent registered: ${this.config.name} at ${this.config.domain}`);
    } catch (err: any) {
      logger.error(`Registration failed: ${err.message}`);
      throw err;
    }
  }

  async deregister(): Promise<void> {
    try {
      await axios.post(`${this.config.dnsUrl}/api/agents/deregister`, {
        domain: this.config.domain,
        api_key: this.config.apiKey,
      });
      logger.info(`Agent deregistered: ${this.config.domain}`);
    } catch (err: any) {
      logger.error(`Deregistration failed: ${err.message}`);
    }
  }

  async heartbeat(): Promise<void> {
    await axios.post(`${this.config.dnsUrl}/api/agents/heartbeat`, {
      domain: this.config.domain,
      api_key: this.config.apiKey,
      status: 'healthy',
    });
  }

  startHeartbeat(intervalMs = 30000): NodeJS.Timeout {
    return setInterval(() => {
      this.heartbeat().catch(err => logger.error('Heartbeat failed', err));
    }, intervalMs);
  }
}
