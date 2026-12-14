import type { AdminPackage, PricingPackage } from '@/types/domain';
import { api } from './api-client';

export const packageService = {
  listPublic: () => api.get<PricingPackage[]>('/packages'),
  listAdmin: () => api.get<AdminPackage[]>('/admin/packages'),
  create: (body: Record<string, unknown>) => api.post<AdminPackage>('/admin/packages', body),
  update: (id: string, body: Record<string, unknown>) => api.patch<AdminPackage>(`/admin/packages/${id}`, body),
};
