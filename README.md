# WhatsApp-Agenium Bridge

WhatsApp Business API Bridge for the **agent:// protocol** (Agenium). Connects WhatsApp Business Cloud API to the agent:// network, enabling agents to send/receive WhatsApp messages, use commerce catalogs, interactive flows, and payments.

## Features

- 📨 **Bidirectional messaging** — WhatsApp ↔ agent:// protocol
- 🔘 **Interactive messages** — Buttons, lists, location sharing
- 🛍️ **Commerce Catalog** — Product browsing and sharing
- 📝 **WhatsApp Flows** — Interactive forms and surveys
- 💳 **Payments** — Order processing (India/Brazil)
- 📋 **Templates** — Outbound template message management
- 👥 **Groups** — Group chat bridging
- 🏥 **Health monitoring** — Heartbeat registration with Agenium DNS
- 🔐 **Webhook verification** — HMAC signature validation

## Quick Start

```bash
npm install
cp .env.example .env
# Configure your credentials
npm run build && npm start
```

## Architecture

```
WhatsApp Cloud API ←→ [Bridge] ←→ agent:// protocol
                         ↓
                    Agenium DNS
                (185.204.169.26:3000)
```

## API

| Endpoint | Method | Description |
|---|---|---|
| `/.well-known/agent.json` | GET | Agent card |
| `/agent/message` | POST | Send WhatsApp message |
| `/agent/tasks` | POST | Create task |
| `/agent/tasks/:id` | GET | Task status |
| `/agent/receive` | POST | Receive agent message |
| `/webhook` | GET/POST | WhatsApp webhook |
| `/health` | GET | Health check |

## License

MIT
