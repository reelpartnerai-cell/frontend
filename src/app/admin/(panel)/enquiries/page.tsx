'use client';

import { ChevronLeft, ChevronRight, Mail, MessageCircle, Search, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { StatusBadge } from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/form-controls';
import { Alert, Skeleton, Table, TBody, TD, TH, THead, TR } from '@/components/ui/misc';
import { CREATION_MODE_LABELS, ENQUIRY_STATUSES, STATUS_LABELS } from '@/constants';
import { useAdminPackages, useEnquiries } from '@/hooks/use-admin';
import type { EnquiryFilters } from '@/services/enquiry.service';
import { formatDate, whatsappLink } from '@/utils/format';

const PAGE_SIZE = 15;

function useDebounced<T>(value: T, ms = 350): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export default function EnquiriesPage() {
  const [filters, setFilters] = useState<Omit<EnquiryFilters, 'page' | 'limit'>>({});
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const q = useDebounced(search);
  const packages = useAdminPackages();

  const query = { ...filters, q: q || undefined, page, limit: PAGE_SIZE };
  const { data, isLoading, isError, error, isFetching } = useEnquiries(query);

  const set = (patch: Partial<typeof filters>) => {
    setFilters((f) => ({ ...f, ...patch }));
    setPage(1);
  };
  const active = Object.values(filters).some(Boolean) || !!search;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Enquiries</h1>
        <p className="mt-1 text-sm text-muted-foreground">{data ? `${data.meta.total} total` : 'Loading...'}</p>
      </div>

      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input aria-label="Search enquiries" placeholder="Search reference, name, email or business" className="pl-9" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <Select aria-label="Status" value={filters.status ?? ''} onChange={(e) => set({ status: e.target.value || undefined })}>
            <option value="">All statuses</option>
            {ENQUIRY_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
          </Select>
          <Select aria-label="Creation mode" value={filters.creationMode ?? ''} onChange={(e) => set({ creationMode: e.target.value || undefined })}>
            <option value="">All creation modes</option>
            {Object.entries(CREATION_MODE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Select>
          <Select aria-label="Package" value={filters.packageId ?? ''} onChange={(e) => set({ packageId: e.target.value || undefined })}>
            <option value="">All packages</option>
            {(packages.data ?? []).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </Select>
          <Input aria-label="Country" placeholder="Country" value={filters.country ?? ''} onChange={(e) => set({ country: e.target.value })} />
          <Input aria-label="Industry" placeholder="Industry" value={filters.industry ?? ''} onChange={(e) => set({ industry: e.target.value })} />
          <div className="flex gap-2">
            <Input aria-label="From date" type="date" value={filters.dateFrom ?? ''} onChange={(e) => set({ dateFrom: e.target.value || undefined })} />
            <Input aria-label="To date" type="date" value={filters.dateTo ?? ''} onChange={(e) => set({ dateTo: e.target.value || undefined })} />
          </div>
        </div>
        {active && (
          <Button variant="ghost" size="sm" className="mt-3" onClick={() => { setFilters({}); setSearch(''); setPage(1); }}>
            <X /> Clear filters
          </Button>
        )}
      </Card>

      {isError && <Alert tone="error">{error instanceof Error ? error.message : 'Could not load enquiries.'}</Alert>}

      <Card className={isFetching && !isLoading ? 'opacity-70 transition-opacity' : 'transition-opacity'}>
        {isLoading ? (
          <div className="space-y-2 p-4">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-10" />)}</div>
        ) : data && data.items.length === 0 ? (
          <p className="p-10 text-center text-sm text-muted-foreground">{active ? 'No enquiries match these filters.' : 'No enquiries yet. They will appear here as customers submit requests.'}</p>
        ) : (
          <Table>
            <THead>
              <TR>
                <TH>Reference</TH><TH>Customer</TH><TH>Business</TH><TH>Email</TH><TH>WhatsApp</TH><TH>Country</TH><TH>Package</TH><TH>Mode</TH><TH>Status</TH><TH>Submitted</TH><TH><span className="sr-only">Actions</span></TH>
              </TR>
            </THead>
            <TBody>
              {data?.items.map((e) => (
                <TR key={e.id}>
                  <TD className="font-mono whitespace-nowrap">{e.referenceNumber}</TD>
                  <TD className="whitespace-nowrap">{e.customerName}</TD>
                  <TD className="max-w-40 truncate">{e.businessName}</TD>
                  <TD>
                    <a href={`mailto:${e.customerEmail}`} className="inline-flex items-center gap-1.5 text-violet-300 hover:underline"><Mail className="size-3.5" aria-hidden />{e.customerEmail}</a>
                  </TD>
                  <TD className="whitespace-nowrap">
                    {e.whatsappNumber ? (
                      <a href={whatsappLink(e.whatsappNumber)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-emerald-300 hover:underline"><MessageCircle className="size-3.5" aria-hidden />{e.whatsappNumber}</a>
                    ) : <span className="text-muted-foreground">-</span>}
                  </TD>
                  <TD className="whitespace-nowrap">{e.country}</TD>
                  <TD className="whitespace-nowrap">{e.package?.name ?? <span className="text-muted-foreground">Not chosen</span>}</TD>
                  <TD className="whitespace-nowrap">{CREATION_MODE_LABELS[e.creationMode]}</TD>
                  <TD><StatusBadge status={e.status} /></TD>
                  <TD className="whitespace-nowrap text-muted-foreground">{formatDate(e.createdAt)}</TD>
                  <TD><Button asChild size="sm" variant="outline"><Link href={`/admin/enquiries/${e.id}`}>View</Link></Button></TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Card>

      {data && data.meta.totalPages > 1 && (
        <nav aria-label="Pagination" className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">Page {data.meta.page} of {data.meta.totalPages}</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}><ChevronLeft /> Previous</Button>
            <Button variant="outline" size="sm" disabled={page >= data.meta.totalPages} onClick={() => setPage((p) => p + 1)}>Next <ChevronRight /></Button>
          </div>
        </nav>
      )}
    </div>
  );
}
