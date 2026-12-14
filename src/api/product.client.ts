import type { ApiEnvelope, BrandsResponse, ProductsResponse } from '@app-types/api';
import { BaseClient } from './base.client';

export class ProductClient extends BaseClient {
  getAll(): Promise<ProductsResponse> {
    return this.get('productsList');
  }

  /** Negative case: the endpoint only supports GET. */
  postToProductsList(): Promise<ApiEnvelope> {
    return this.post('productsList');
  }

  getBrands(): Promise<BrandsResponse> {
    return this.get('brandsList');
  }

  search(term: string): Promise<ProductsResponse> {
    return this.post('searchProduct', { search_product: term });
  }

  /** Negative case: the required `search_product` parameter is omitted. */
  searchWithoutTerm(): Promise<ApiEnvelope> {
    return this.post('searchProduct');
  }
}
