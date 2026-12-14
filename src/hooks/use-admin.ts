'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { contactService } from '@/services/contact.service';
import { enquiryService, type EnquiryFilters } from '@/services/enquiry.service';
import { packageService } from '@/services/package.service';
import { portfolioService } from '@/services/portfolio.service';
import type { ContactMessageStatus, EnquiryStatus } from '@/types/domain';

export const useDashboard = () => useQuery({ queryKey: ['admin', 'dashboard'], queryFn: enquiryService.dashboard, refetchInterval: 60_000 });

export const useEnquiries = (filters: EnquiryFilters) =>
  useQuery({ queryKey: ['admin', 'enquiries', filters], queryFn: () => enquiryService.list(filters), placeholderData: keepPreviousData });

export const useEnquiry = (id: string) => useQuery({ queryKey: ['admin', 'enquiry', id], queryFn: () => enquiryService.get(id) });
export const useEnquiryNotes = (id: string) => useQuery({ queryKey: ['admin', 'enquiry', id, 'notes'], queryFn: () => enquiryService.notes(id) });
export const useEnquiryHistory = (id: string) => useQuery({ queryKey: ['admin', 'enquiry', id, 'history'], queryFn: () => enquiryService.history(id) });
export const useAdminUsers = () => useQuery({ queryKey: ['admin', 'users'], queryFn: enquiryService.admins, staleTime: 5 * 60_000 });
export const useAdminPackages = () => useQuery({ queryKey: ['admin', 'packages'], queryFn: packageService.listAdmin });
export const useAdminPortfolio = () => useQuery({ queryKey: ['admin', 'portfolio'], queryFn: portfolioService.listAdmin });
export const useContactMessages = () => useQuery({ queryKey: ['admin', 'messages'], queryFn: () => contactService.listAdmin() });

export function useUpdateStatus(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (status: EnquiryStatus) => enquiryService.updateStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin'] }),
  });
}

export function useAssign(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (adminId: string | null) => enquiryService.assign(id, adminId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin'] }),
  });
}

export function useAddNote(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (content: string) => enquiryService.addNote(id, content),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'enquiry', id, 'notes'] }),
  });
}

export function useUpdateMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: ContactMessageStatus }) => contactService.updateStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin'] }),
  });
}

export function useSavePackage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id?: string; body: Record<string, unknown> }) => (id ? packageService.update(id, body) : packageService.create(body)),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'packages'] });
      void qc.invalidateQueries({ queryKey: ['packages'] });
    },
  });
}

export function useSavePortfolio() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id?: string; body: Record<string, unknown> }) => (id ? portfolioService.update(id, body) : portfolioService.create(body)),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'portfolio'] });
      void qc.invalidateQueries({ queryKey: ['portfolio'] });
    },
  });
}

export function useDeletePortfolio() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: portfolioService.remove,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'portfolio'] });
      void qc.invalidateQueries({ queryKey: ['portfolio'] });
    },
  });
}
