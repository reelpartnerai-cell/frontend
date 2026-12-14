import type { AdminPortfolioItem, PortfolioItem } from '@/types/domain';
import { api } from './api-client';

export const portfolioService = {
  listPublic: (params?: { industry?: string; featured?: boolean; limit?: number }) => api.page<PortfolioItem>('/portfolio', params),
  listAdmin: () => api.page<AdminPortfolioItem>('/admin/portfolio', { limit: 100 }),
  create: (body: Record<string, unknown>) => api.post<AdminPortfolioItem>('/admin/portfolio', body),
  update: (id: string, body: Record<string, unknown>) => api.patch<AdminPortfolioItem>(`/admin/portfolio/${id}`, body),
  remove: (id: string) => api.delete(`/admin/portfolio/${id}`),
};
