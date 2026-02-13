import express from 'express';
import dotenv from 'dotenv';
import winston from 'winston';
import { reportBug } from './lib/bug-reporter';
import { WhatsAppConfig, AgentConfig } from './types';
import { WhatsAppClient } from './whatsapp/client';
import { WhatsAppWebhook } from './whatsapp/webhook';
import { TemplateManager } from './whatsapp/templates';
import { MediaManager } from './whatsapp/media';
import { AgentServer } from './agent/server';
import { AgentRegistrar } from './agent/registrar';
import { MessageBridge } from './agent/bridge';
import { CatalogManager } from './integrations/catalog';
import { FlowManager } from './integrations/flows';
import { PaymentManager } from './integrations/payments';
import { GroupManager } from './integrations/groups';

dotenv.config();

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
  transports: [new winston.transports.Console()],
});

async function main() {
  const waConfig: WhatsAppConfig = {
    accessToken: process.env.WHATSAPP_ACCESS_TOKEN!,
    phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID!,
    businessAccountId: process.env.WHATSAPP_BUSINESS_ACCOUNT_ID!,
    verifyToken: process.env.WHATSAPP_VERIFY_TOKEN!,
    appSecret: process.env.WHATSAPP_APP_SECRET!,
  };

  const agentConfig: AgentConfig = {
    name: process.env.AGENT_NAME || 'whatsapp-bridge',
    domain: process.env.AGENT_DOMAIN || 'whatsapp.agenium.net',
    apiKey: process.env.AGENT_API_KEY!,
    dnsUrl: process.env.AGENT_DNS_URL || 'https://dns.agenium.net',
  };

  const port = parseInt(process.env.PORT || '3000');
  const webhookPath = process.env.WEBHOOK_PATH || '/webhook';

  // Initialize components
  const waClient = new WhatsAppClient(waConfig);
  const bridge = new MessageBridge(waClient);
  const webhook = new WhatsAppWebhook(waConfig);
  const agentServer = new AgentServer(agentConfig, bridge);
  const registrar = new AgentRegistrar(agentConfig);

  // Optional integrations
  const templates = new TemplateManager(waConfig);
  const media = new MediaManager(waConfig);
  const catalog = new CatalogManager(waConfig);
  const flows = new FlowManager(waConfig);
  const groups = new GroupManager(waConfig);

  // Handle inbound WhatsApp messages → agent://
  webhook.onMessage(async (msg, contact) => {
    logger.info(`WhatsApp message from ${contact.name} (${contact.waId}): ${msg.type}`);
    const agentMsg = bridge.whatsAppToAgent(msg, contact);
    await agentServer.handleInboundMessage(agentMsg);
    await waClient.markAsRead(msg.id);
  });

  webhook.onStatus(async (status) => {
    logger.debug(`Message ${status.id} status: ${status.status}`);
  });

  // Express app
  const app = express();
  app.use(express.json());
  app.use(webhook.createRouter(webhookPath));
  app.use(agentServer.createRouter(`http://localhost:${port}`));

  // Health check
  app.get('/health', (_req, res) => res.json({ status: 'ok', agent: agentConfig.name }));

  app.listen(port, async () => {
    logger.info(`WhatsApp-Agenium bridge running on port ${port}`);
    try {
      await registrar.register(`http://localhost:${port}`, [
        'send_text', 'send_media', 'send_template', 'send_interactive',
        'send_location', 'send_flow', 'catalog', 'payment', 'group_management',
      ]);
      registrar.startHeartbeat();
    } catch (err: any) {
      logger.warn('Agent registration failed — running in standalone mode');
      reportBug({ severity: 'high', errorType: 'dns', errorCode: 'DNS_REGISTER_FAIL', message: err.message, stackTrace: err.stack }, 'whatsapp-agenium-bridge');
    }
  });

  // Graceful shutdown
  process.on('SIGTERM', async () => {
    logger.info('Shutting down...');
    await registrar.deregister();
    process.exit(0);
  });
}

main().catch(err => {
  logger.error('Fatal error', err);
  reportBug({ severity: 'critical', errorType: 'internal', errorCode: 'FATAL_ERROR', message: err.message, stackTrace: err.stack }, 'whatsapp-agenium-bridge');
  process.exit(1);
});

export { WhatsAppClient, WhatsAppWebhook, TemplateManager, MediaManager, AgentServer, AgentRegistrar, MessageBridge, CatalogManager, FlowManager, PaymentManager, GroupManager };
