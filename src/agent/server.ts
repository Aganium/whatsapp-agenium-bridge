import { Request, Response, Router } from 'express';
import { v4 as uuid } from 'uuid';
import { AgentConfig, AgentMessage, AgentTask } from '../types';
import { MessageBridge } from './bridge';
import { buildAgentCard } from './card';
import { logger } from '../index';

export class AgentServer {
  private config: AgentConfig;
  private bridge: MessageBridge;
  private tasks: Map<string, AgentTask> = new Map();
  private messageHandler?: (msg: AgentMessage) => Promise<AgentMessage | null>;

  constructor(config: AgentConfig, bridge: MessageBridge) {
    this.config = config;
    this.bridge = bridge;
  }

  onAgentMessage(handler: (msg: AgentMessage) => Promise<AgentMessage | null>): void {
    this.messageHandler = handler;
  }

  createRouter(endpoint: string): Router {
    const router = Router();

    // Agent card (discovery)
    router.get('/.well-known/agent.json', (_req: Request, res: Response) => {
      res.json(buildAgentCard(this.config, endpoint));
    });

    // Send message to WhatsApp via agent://
    router.post('/agent/message', async (req: Request, res: Response) => {
      try {
        const agentMsg: AgentMessage = { id: uuid(), timestamp: new Date().toISOString(), ...req.body };
        const waMessageId = await this.bridge.agentToWhatsApp(agentMsg);
        res.json({ ok: true, whatsappMessageId: waMessageId, agentMessageId: agentMsg.id });
      } catch (err: any) {
        logger.error('Failed to bridge agent→WhatsApp', err);
        res.status(500).json({ ok: false, error: err.message });
      }
    });

    // Create a task
    router.post('/agent/tasks', async (req: Request, res: Response) => {
      const task: AgentTask = { id: uuid(), status: 'pending', messages: [], ...req.body };
      this.tasks.set(task.id, task);
      res.json(task);
    });

    // Get task status
    router.get('/agent/tasks/:taskId', (req: Request, res: Response) => {
      const task = this.tasks.get(req.params.taskId);
      if (!task) return res.status(404).json({ error: 'Task not found' });
      res.json(task);
    });

    // Receive inbound message from agent network
    router.post('/agent/receive', async (req: Request, res: Response) => {
      try {
        const msg: AgentMessage = req.body;
        if (this.messageHandler) {
          const response = await this.messageHandler(msg);
          res.json({ ok: true, response });
        } else {
          res.json({ ok: true, queued: true });
        }
      } catch (err: any) {
        res.status(500).json({ ok: false, error: err.message });
      }
    });

    return router;
  }

  /** Called by webhook handler to push inbound WhatsApp messages into agent task system */
  async handleInboundMessage(agentMsg: AgentMessage): Promise<void> {
    if (this.messageHandler) {
      const response = await this.messageHandler(agentMsg);
      if (response) {
        await this.bridge.agentToWhatsApp(response);
      }
    }
  }
}
