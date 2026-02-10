import { apiRequest } from './client';
import type { User } from '../types/users';
import type { CreateUserInput } from '../types/users';

export async function getUsers(): Promise<User[]> {
  return apiRequest<User[]>('/users');
}

export async function createUser(data: CreateUserInput): Promise<User> {
  return apiRequest<User>('/users', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}
