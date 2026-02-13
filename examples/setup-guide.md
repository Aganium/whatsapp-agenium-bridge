# WhatsApp-Agenium Bridge Setup Guide

## Prerequisites
- Meta Business Account with WhatsApp Business API access
- Node.js 18+
- An Agenium agent:// API key (`dom_<64hex>`)

## 1. Meta Developer Setup

1. Go to [Meta for Developers](https://developers.facebook.com/)
2. Create an app → Select "Business" type
3. Add "WhatsApp" product
4. Get your **Phone Number ID**, **Business Account ID**, and **Access Token**
5. Set up a webhook URL pointing to your server's `/webhook` endpoint

## 2. Installation

```bash
git clone <repo>
cd whatsapp-agenium-bridge
npm install
cp .env.example .env
# Edit .env with your credentials
```

## 3. Configuration

```env
WHATSAPP_ACCESS_TOKEN=EAAxxxxxxx
WHATSAPP_PHONE_NUMBER_ID=123456789
WHATSAPP_BUSINESS_ACCOUNT_ID=987654321
WHATSAPP_VERIFY_TOKEN=my-secret-token
WHATSAPP_APP_SECRET=abcdef123456

AGENT_NAME=my-whatsapp-agent
AGENT_DOMAIN=whatsapp.mycompany.agenium.net
AGENT_API_KEY=dom_abc123...
AGENT_DNS_URL=http://185.204.169.26:3000
```

## 4. Run

```bash
npm run build
npm start
# Or for development:
npm run dev
```

## 5. Webhook Setup

Set your webhook URL in Meta Developer Console:
- URL: `https://yourdomain.com/webhook`
- Verify Token: same as `WHATSAPP_VERIFY_TOKEN`
- Subscribe to: `messages`, `message_deliveries`, `message_reads`

## 6. Agent Protocol

Once running, the bridge exposes:
- `GET /.well-known/agent.json` — Agent card (discovery)
- `POST /agent/message` — Send message via WhatsApp
- `POST /agent/tasks` — Create task
- `GET /agent/tasks/:id` — Get task status
- `POST /agent/receive` — Receive from agent network

## 7. Features

### Interactive Buttons
```json
POST /agent/message
{
  "type": "interactive",
  "recipient": "whatsapp:1234567890",
  "content": {
    "type": "button",
    "body": { "text": "Choose an option:" },
    "action": {
      "buttons": [
        { "type": "reply", "reply": { "id": "opt1", "title": "Option 1" } },
        { "type": "reply", "reply": { "id": "opt2", "title": "Option 2" } }
      ]
    }
  }
}
```

### Commerce Catalog
The bridge supports sending single products and product lists from your WhatsApp Commerce catalog.

### WhatsApp Flows
Create interactive forms and surveys using WhatsApp Flows for structured data collection.

### Payments (India/Brazil)
Send order details with integrated payment processing where WhatsApp Payments is available.
