import type { ApiEnvelope, UserDetailResponse } from '@app-types/api';
import type { Credentials, User } from '@app-types/user';
import { BaseClient } from './base.client';

export class UserClient extends BaseClient {
  create(user: User): Promise<ApiEnvelope> {
    return this.post('createAccount', { ...user });
  }

  update(user: User): Promise<ApiEnvelope> {
    return this.put('updateAccount', { ...user });
  }

  remove({ email, password }: Credentials): Promise<ApiEnvelope> {
    return this.delete('deleteAccount', { email, password });
  }

  verifyLogin({ email, password }: Credentials): Promise<ApiEnvelope> {
    return this.post('verifyLogin', { email, password });
  }

  getByEmail(email: string): Promise<UserDetailResponse> {
    return this.get('getUserDetailByEmail', { email });
  }
}
