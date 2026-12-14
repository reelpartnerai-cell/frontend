import type { EnquiryFormValues } from '@/schemas/enquiry.schema';
import type { Page } from '@/types/api';
import type { DashboardStats, EnquiryDetail, EnquiryListItem, EnquiryNote, EnquiryStatus, AdminUserRow, StatusHistoryEntry, EnquiryAsset } from '@/types/domain';
import { compact } from '@/utils/format';
import { api } from './api-client';
import type { UploadedAsset } from './upload.service';

export interface EnquiryFilters {
  page?: number;
  limit?: number;
  q?: string;
  status?: string;
  industry?: string;
  country?: string;
  creationMode?: string;
  packageId?: string;
  dateFrom?: string;
  dateTo?: string;
  customerName?: string;
  customerEmail?: string;
  referenceNumber?: string;
}

export interface SubmitContext {
  idempotencyKey: string;
  uploadSessionToken?: string;
  assets: UploadedAsset[];
  utm: Record<string, string>;
}

export const enquiryService = {
  /** Public submission. The Idempotency-Key makes retries (double click, flaky network) safe. */
  submit(values: EnquiryFormValues, ctx: SubmitContext) {
    const { videoDuration, ...rest } = values;
    const body = compact({
      ...rest,
      videoDuration: videoDuration ? Number(videoDuration) : undefined,
      ...ctx.utm,
      uploadSessionToken: ctx.assets.length ? ctx.uploadSessionToken : undefined,
      assets: ctx.assets.length ? ctx.assets : undefined,
    });
    return api.post<{ referenceNumber: string }>('/enquiries', body, { headers: { 'Idempotency-Key': ctx.idempotencyKey } });
  },

  // ── admin ──
  dashboard: () => api.get<DashboardStats>('/admin/dashboard'),
  list: (filters: EnquiryFilters) => api.page<EnquiryListItem>('/admin/enquiries', compact(filters as Record<string, unknown>)) as Promise<Page<EnquiryListItem>>,
  get: (id: string) => api.get<EnquiryDetail>(`/admin/enquiries/${id}`),
  updateStatus: (id: string, status: EnquiryStatus) => api.patch<{ id: string; status: EnquiryStatus }>(`/admin/enquiries/${id}/status`, { status }),
  assign: (id: string, assignedToId: string | null) => api.patch(`/admin/enquiries/${id}/assign`, { assignedToId }),
  notes: (id: string) => api.get<EnquiryNote[]>(`/admin/enquiries/${id}/notes`),
  addNote: (id: string, content: string) => api.post<EnquiryNote>(`/admin/enquiries/${id}/notes`, { content }),
  history: (id: string) => api.get<StatusHistoryEntry[]>(`/admin/enquiries/${id}/history`),
  assets: (id: string) => api.get<EnquiryAsset[]>(`/admin/enquiries/${id}/assets`),
  admins: () => api.get<AdminUserRow[]>('/admin/users'),
};
