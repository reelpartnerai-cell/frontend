'use client';

import { useQuery } from '@tanstack/react-query';
import { packageService } from '@/services/package.service';
import { portfolioService } from '@/services/portfolio.service';

export function usePackages() {
  return useQuery({ queryKey: ['packages'], queryFn: packageService.listPublic, staleTime: 5 * 60_000 });
}

export function usePortfolio() {
  return useQuery({ queryKey: ['portfolio'], queryFn: () => portfolioService.listPublic({ limit: 12 }), staleTime: 5 * 60_000 });
}
