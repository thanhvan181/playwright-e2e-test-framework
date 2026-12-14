import type { APIRequestContext } from '@playwright/test';
import { ProductClient } from './product.client';
import { UserClient } from './user.client';

/** Single entry point to every API client, built around one request context. */
export class ApiClient {
  readonly products: ProductClient;
  readonly users: UserClient;

  constructor(request: APIRequestContext) {
    this.products = new ProductClient(request);
    this.users = new UserClient(request);
  }
}
