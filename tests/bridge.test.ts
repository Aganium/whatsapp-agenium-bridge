import { MessageBridge } from '../src/agent/bridge';
import { WhatsAppMessage } from '../src/types';

// Mock logger
jest.mock('../src/index', () => ({ logger: { info: jest.fn(), error: jest.fn(), debug: jest.fn(), warn: jest.fn() } }));

const mockWaClient = {
  sendText: jest.fn().mockResolvedValue('wamid.test123'),
  sendImage: jest.fn().mockResolvedValue('wamid.test456'),
  sendDocument: jest.fn().mockResolvedValue('wamid.test789'),
  sendLocation: jest.fn().mockResolvedValue('wamid.testloc'),
  sendInteractive: jest.fn().mockResolvedValue('wamid.testint'),
} as any;

describe('MessageBridge', () => {
  let bridge: MessageBridge;

  beforeEach(() => {
    bridge = new MessageBridge(mockWaClient);
    jest.clearAllMocks();
  });

  describe('whatsAppToAgent', () => {
    it('converts text message', () => {
      const waMsg: WhatsAppMessage = {
        id: 'wamid.abc',
        from: '1234567890',
        timestamp: '1700000000',
        type: 'text',
        text: { body: 'Hello agent!' },
      };
      const result = bridge.whatsAppToAgent(waMsg, { name: 'Test User', waId: '1234567890' });
      expect(result.type).toBe('text');
      expect(result.content.text).toBe('Hello agent!');
      expect(result.sender).toBe('whatsapp:1234567890');
      expect(result.metadata?.senderName).toBe('Test User');
    });

    it('converts location message', () => {
      const waMsg: WhatsAppMessage = {
        id: 'wamid.loc',
        from: '1234567890',
        timestamp: '1700000000',
        type: 'location',
        location: { latitude: 37.7749, longitude: -122.4194, name: 'San Francisco' },
      };
      const result = bridge.whatsAppToAgent(waMsg, { name: 'User', waId: '1234567890' });
      expect(result.type).toBe('location');
      expect(result.content.latitude).toBe(37.7749);
    });

    it('converts image message', () => {
      const waMsg: WhatsAppMessage = {
        id: 'wamid.img',
        from: '1234567890',
        timestamp: '1700000000',
        type: 'image',
        image: { id: 'media123', mime_type: 'image/jpeg', sha256: 'abc', caption: 'Photo' },
      };
      const result = bridge.whatsAppToAgent(waMsg, { name: 'User', waId: '1234567890' });
      expect(result.type).toBe('media');
      expect(result.content.mediaId).toBe('media123');
    });

    it('preserves reply context', () => {
      const waMsg: WhatsAppMessage = {
        id: 'wamid.reply',
        from: '1234567890',
        timestamp: '1700000000',
        type: 'text',
        text: { body: 'Reply' },
        context: { from: '0987654321', id: 'wamid.original' },
      };
      const result = bridge.whatsAppToAgent(waMsg, { name: 'User', waId: '1234567890' });
      expect(result.metadata?.replyTo).toBe('wamid.original');
    });
  });

  describe('agentToWhatsApp', () => {
    it('sends text message', async () => {
      await bridge.agentToWhatsApp({
        id: 'a1',
        type: 'text',
        sender: 'agent',
        recipient: 'whatsapp:1234567890',
        timestamp: new Date().toISOString(),
        content: { text: 'Hello from agent!' },
      });
      expect(mockWaClient.sendText).toHaveBeenCalledWith('1234567890', 'Hello from agent!');
    });

    it('sends location', async () => {
      await bridge.agentToWhatsApp({
        id: 'a2',
        type: 'location',
        sender: 'agent',
        recipient: 'whatsapp:1234567890',
        timestamp: new Date().toISOString(),
        content: { latitude: 37.7749, longitude: -122.4194, name: 'SF' },
      });
      expect(mockWaClient.sendLocation).toHaveBeenCalledWith('1234567890', 37.7749, -122.4194, 'SF', undefined);
    });
  });
});
