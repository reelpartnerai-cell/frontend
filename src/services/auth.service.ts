import type { AdminUser } from '@/types/domain';
import { api } from './api-client';

export const authService = {
  login: (email: string, password: string) => api.post<{ user: AdminUser }>('/auth/login', { email, password }),
  logout: () => api.post<void>('/auth/logout'),
  me: () => api.get<{ user: AdminUser }>('/auth/me'),
  changePassword: (currentPassword: string, newPassword: string) => api.patch<void>('/auth/change-password', { currentPassword, newPassword }),
};
