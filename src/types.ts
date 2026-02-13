// ── WhatsApp Types ──

export interface WhatsAppConfig {
  accessToken: string;
  phoneNumberId: string;
  businessAccountId: string;
  verifyToken: string;
  appSecret: string;
}

export interface WhatsAppMessage {
  id: string;
  from: string;
  timestamp: string;
  type: 'text' | 'image' | 'video' | 'audio' | 'document' | 'location' | 'contacts' | 'interactive' | 'button' | 'order' | 'system';
  text?: { body: string };
  image?: WhatsAppMedia;
  video?: WhatsAppMedia;
  audio?: WhatsAppMedia;
  document?: WhatsAppMedia & { filename: string };
  location?: { latitude: number; longitude: number; name?: string; address?: string };
  contacts?: WhatsAppContact[];
  interactive?: WhatsAppInteractiveResponse;
  button?: { text: string; payload: string };
  order?: WhatsAppOrder;
  context?: { from: string; id: string };
}

export interface WhatsAppMedia {
  id: string;
  mime_type: string;
  sha256: string;
  caption?: string;
}

export interface WhatsAppContact {
  name: { formatted_name: string; first_name?: string; last_name?: string };
  phones?: { phone: string; type: string }[];
  emails?: { email: string; type: string }[];
}

export interface WhatsAppInteractiveResponse {
  type: 'button_reply' | 'list_reply';
  button_reply?: { id: string; title: string };
  list_reply?: { id: string; title: string; description?: string };
}

export interface WhatsAppOrder {
  catalog_id: string;
  product_items: { product_retailer_id: string; quantity: number; item_price: number; currency: string }[];
}

export interface WhatsAppWebhookPayload {
  object: string;
  entry: {
    id: string;
    changes: {
      value: {
        messaging_product: string;
        metadata: { display_phone_number: string; phone_number_id: string };
        contacts?: { profile: { name: string }; wa_id: string }[];
        messages?: WhatsAppMessage[];
        statuses?: WhatsAppStatus[];
      };
      field: string;
    }[];
  }[];
}

export interface WhatsAppStatus {
  id: string;
  status: 'sent' | 'delivered' | 'read' | 'failed';
  timestamp: string;
  recipient_id: string;
  errors?: { code: number; title: string }[];
}

export interface WhatsAppTemplate {
  name: string;
  language: { code: string };
  components?: TemplateComponent[];
}

export interface TemplateComponent {
  type: 'header' | 'body' | 'button';
  parameters?: { type: string; text?: string; image?: { link: string }; document?: { link: string } }[];
  sub_type?: 'quick_reply' | 'url';
  index?: number;
}

// ── WhatsApp Interactive Messages ──

export interface InteractiveButton {
  type: 'reply';
  reply: { id: string; title: string };
}

export interface InteractiveListSection {
  title: string;
  rows: { id: string; title: string; description?: string }[];
}

export interface InteractiveMessage {
  type: 'button' | 'list' | 'product' | 'product_list';
  header?: { type: 'text' | 'image' | 'video' | 'document'; text?: string };
  body: { text: string };
  footer?: { text: string };
  action: {
    buttons?: InteractiveButton[];
    button?: string;
    sections?: InteractiveListSection[];
    catalog_id?: string;
    product_retailer_id?: string;
  };
}

// ── WhatsApp Flows ──

export interface WhatsAppFlow {
  id: string;
  name: string;
  status: 'DRAFT' | 'PUBLISHED' | 'DEPRECATED';
  categories: string[];
}

export interface FlowMessage {
  type: 'flow';
  header?: { type: 'text'; text: string };
  body: { text: string };
  footer?: { text: string };
  action: {
    name: 'flow';
    parameters: {
      flow_message_version: '3';
      flow_token: string;
      flow_id: string;
      flow_cta: string;
      flow_action: 'navigate' | 'data_exchange';
      flow_action_payload?: { screen: string; data?: Record<string, unknown> };
    };
  };
}

// ── WhatsApp Payments ──

export interface PaymentConfig {
  catalogId: string;
  currency: string;
  paymentGateway?: string;
}

export interface PaymentOrder {
  referenceId: string;
  items: { retailerId: string; name: string; amount: number; quantity: number }[];
  tax?: { value: number; description: string };
  shipping?: { value: number; description: string };
  discount?: { value: number; description: string; programName?: string };
}

// ── Agent Protocol Types ──

export interface AgentConfig {
  name: string;
  domain: string;
  apiKey: string;
  dnsUrl: string;
}

export interface AgentCard {
  name: string;
  description: string;
  url: string;
  version: string;
  capabilities: AgentCapability[];
  authentication?: { schemes: string[] };
}

export interface AgentCapability {
  name: string;
  description: string;
  inputSchema?: Record<string, unknown>;
  outputSchema?: Record<string, unknown>;
}

export interface AgentMessage {
  id: string;
  type: 'text' | 'media' | 'interactive' | 'location' | 'contact' | 'order' | 'flow_response';
  sender: string;
  recipient: string;
  timestamp: string;
  content: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

export interface AgentTask {
  id: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  messages: AgentMessage[];
  artifacts?: AgentArtifact[];
}

export interface AgentArtifact {
  id: string;
  type: string;
  uri: string;
  metadata?: Record<string, unknown>;
}

// ── Group Types ──

export interface GroupInfo {
  id: string;
  subject: string;
  owner: string;
  participants: { id: string; admin?: boolean }[];
  description?: string;
}
