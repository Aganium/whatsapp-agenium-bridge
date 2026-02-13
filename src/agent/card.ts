import { AgentCard, AgentConfig } from '../types';

export function buildAgentCard(config: AgentConfig, endpoint: string): AgentCard {
  return {
    name: config.name,
    description: 'WhatsApp Business API Bridge for the agent:// protocol',
    url: endpoint,
    version: '1.0.0',
    capabilities: [
      { name: 'send_text', description: 'Send text message via WhatsApp' },
      { name: 'send_media', description: 'Send image/video/document via WhatsApp' },
      { name: 'send_template', description: 'Send template message for outbound campaigns' },
      { name: 'send_interactive', description: 'Send interactive buttons or list messages' },
      { name: 'send_location', description: 'Share location via WhatsApp' },
      { name: 'send_flow', description: 'Send WhatsApp Flow (interactive form)' },
      { name: 'catalog', description: 'Browse and share product catalogs' },
      { name: 'payment', description: 'Process payments (India/Brazil)' },
      { name: 'group_management', description: 'Manage WhatsApp group chats' },
      { name: 'receive_messages', description: 'Receive inbound WhatsApp messages via webhook' },
    ],
    authentication: { schemes: ['bearer'] },
  };
}
