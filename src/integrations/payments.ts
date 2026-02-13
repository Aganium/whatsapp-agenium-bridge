import axios, { AxiosInstance } from 'axios';
import { WhatsAppConfig, PaymentConfig, PaymentOrder } from '../types';

const GRAPH_API_URL = 'https://graph.facebook.com/v18.0';

export class PaymentManager {
  private api: AxiosInstance;
  private config: WhatsAppConfig;
  private paymentConfig: PaymentConfig;

  constructor(waConfig: WhatsAppConfig, paymentConfig: PaymentConfig) {
    this.config = waConfig;
    this.paymentConfig = paymentConfig;
    this.api = axios.create({
      baseURL: GRAPH_API_URL,
      headers: { Authorization: `Bearer ${waConfig.accessToken}` },
    });
  }

  async sendOrderMessage(to: string, order: PaymentOrder): Promise<string> {
    const orderPayload: Record<string, unknown> = {
      messaging_product: 'whatsapp',
      to,
      type: 'interactive',
      interactive: {
        type: 'order_details',
        header: { type: 'text', text: 'Your Order' },
        body: { text: `Order #${order.referenceId}` },
        action: {
          name: 'review_and_pay',
          parameters: {
            reference_id: order.referenceId,
            type: 'digital-goods',
            payment_type: 'upi',
            payment_configuration: this.paymentConfig.paymentGateway,
            currency: this.paymentConfig.currency,
            total_amount: {
              value: order.items.reduce((sum, i) => sum + i.amount * i.quantity, 0) * 1000,
              offset: 1000,
            },
            order: {
              items: order.items.map(i => ({
                retailer_id: i.retailerId,
                name: i.name,
                amount: { value: i.amount * 1000, offset: 1000 },
                quantity: i.quantity,
              })),
              tax: order.tax ? { value: order.tax.value * 1000, offset: 1000, description: order.tax.description } : undefined,
              shipping: order.shipping ? { value: order.shipping.value * 1000, offset: 1000, description: order.shipping.description } : undefined,
              discount: order.discount ? { value: order.discount.value * 1000, offset: 1000, description: order.discount.description, discount_program_name: order.discount.programName } : undefined,
            },
          },
        },
      },
    };

    const res = await this.api.post(`/${this.config.phoneNumberId}/messages`, orderPayload);
    return res.data.messages[0].id;
  }

  async getPaymentStatus(referenceId: string): Promise<Record<string, unknown>> {
    const res = await this.api.get(`/${this.config.businessAccountId}/payment_transactions`, {
      params: { reference_id: referenceId },
    });
    return res.data;
  }
}
