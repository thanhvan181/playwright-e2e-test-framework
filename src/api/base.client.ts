import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';
import type { ApiEnvelope } from '@app-types/api';

type Form = Record<string, string>;

/**
 * Thin wrapper over APIRequestContext.
 * - Paths are relative to API_BASE_URL (no leading slash).
 * - The backend returns JSON with a text/html content type, so the body is
 *   parsed from text instead of `response.json()`.
 */
export abstract class BaseClient {
  constructor(protected readonly request: APIRequestContext) {}

  protected async get<T extends ApiEnvelope>(path: string, params?: Form): Promise<T> {
    return this.parse<T>(await this.request.get(path, { params }));
  }

  protected async post<T extends ApiEnvelope>(path: string, form?: Form): Promise<T> {
    return this.parse<T>(await this.request.post(path, { form }));
  }

  protected async put<T extends ApiEnvelope>(path: string, form?: Form): Promise<T> {
    return this.parse<T>(await this.request.put(path, { form }));
  }

  protected async delete<T extends ApiEnvelope>(path: string, form?: Form): Promise<T> {
    return this.parse<T>(await this.request.delete(path, { form }));
  }

  private async parse<T>(response: APIResponse): Promise<T> {
    await expect(response, `HTTP ${response.status()} for ${response.url()}`).toBeOK();
    const text = await response.text();
    try {
      return JSON.parse(text) as T;
    } catch {
      throw new Error(`Non-JSON response from ${response.url()}: ${text.slice(0, 200)}`);
    }
  }
}
