import axios, { AxiosInstance } from 'axios';
import { WhatsAppConfig } from '../types';

const GRAPH_API_URL = 'https://graph.facebook.com/v18.0';

export interface CatalogProduct {
  retailer_id: string;
  name: string;
  description?: string;
  price: number;
  currency: string;
  image_url?: string;
  url?: string;
  availability: 'in stock' | 'out of stock';
}

export class CatalogManager {
  private api: AxiosInstance;
  private config: WhatsAppConfig;

  constructor(config: WhatsAppConfig) {
    this.config = config;
    this.api = axios.create({
      baseURL: GRAPH_API_URL,
      headers: { Authorization: `Bearer ${config.accessToken}` },
    });
  }

  async getCatalogs(): Promise<Record<string, unknown>[]> {
    const res = await this.api.get(`/${this.config.businessAccountId}/product_catalogs`);
    return res.data.data;
  }

  async getProducts(catalogId: string): Promise<CatalogProduct[]> {
    const res = await this.api.get(`/${catalogId}/products`);
    return res.data.data;
  }

  async sendProduct(phoneNumberId: string, to: string, catalogId: string, productId: string): Promise<string> {
    const res = await this.api.post(`/${phoneNumberId}/messages`, {
      messaging_product: 'whatsapp',
      to,
      type: 'interactive',
      interactive: {
        type: 'product',
        body: { text: 'Check out this product' },
        action: { catalog_id: catalogId, product_retailer_id: productId },
      },
    });
    return res.data.messages[0].id;
  }

  async sendProductList(phoneNumberId: string, to: string, catalogId: string, sections: { title: string; product_items: { product_retailer_id: string }[] }[], headerText: string, bodyText: string): Promise<string> {
    const res = await this.api.post(`/${phoneNumberId}/messages`, {
      messaging_product: 'whatsapp',
      to,
      type: 'interactive',
      interactive: {
        type: 'product_list',
        header: { type: 'text', text: headerText },
        body: { text: bodyText },
        action: { catalog_id: catalogId, sections },
      },
    });
    return res.data.messages[0].id;
  }
}
