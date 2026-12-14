import type { ContactFormValues } from '@/schemas/enquiry.schema';
import type { ContactMessage, ContactMessageStatus } from '@/types/domain';
import { compact } from '@/utils/format';
import { api } from './api-client';

export const contactService = {
  submit: (values: ContactFormValues) => api.post<{ received: boolean }>('/contact', compact(values)),
  listAdmin: (params?: { status?: ContactMessageStatus; page?: number }) => api.page<ContactMessage>('/admin/contact-messages', { limit: 50, ...params }),
  updateStatus: (id: string, status: ContactMessageStatus) => api.patch<ContactMessage>(`/admin/contact-messages/${id}`, { status }),
};
