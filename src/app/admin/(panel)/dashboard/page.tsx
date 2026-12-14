'use client';

import { CheckCircle2, Clapperboard, Inbox, PackageCheck, PhoneCall, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { StatusBadge } from '@/components/admin/status-badge';
import { Card } from '@/components/ui/card';
import { Alert, Skeleton, Table, TBody, TD, TH, THead, TR } from '@/components/ui/misc';
import { useDashboard } from '@/hooks/use-admin';
import { formatDate } from '@/utils/format';

export default function DashboardPage() {
  const { data, isLoading, isError, error } = useDashboard();

  const tiles = data && [
    { label: 'Total enquiries', value: data.totalEnquiries, icon: Inbox },
    { label: 'New enquiries', value: data.newEnquiries, icon: Sparkles },
    { label: 'Contacted', value: data.contacted, icon: PhoneCall },
    { label: 'Confirmed', value: data.confirmed, icon: CheckCircle2 },
    { label: 'In production', value: data.inProduction, icon: Clapperboard },
    { label: 'Delivered', value: data.delivered, icon: PackageCheck },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">Live counts from your database.</p>
      </div>

      {isError && <Alert tone="error">{error instanceof Error ? error.message : 'Could not load the dashboard.'}</Alert>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading && Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-28" />)}
        {tiles?.map((t) => (
          <Card key={t.label} className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{t.label}</p>
              <t.icon className="size-4 text-violet-300" aria-hidden />
            </div>
            <p className="mt-3 font-display text-4xl font-semibold" data-testid={`stat-${t.label.toLowerCase().replace(/\s+/g, '-')}`}>{t.value}</p>
          </Card>
        ))}
      </div>

      {data && data.unreadContactMessages > 0 && (
        <Alert tone="info">
          You have {data.unreadContactMessages} unread contact {data.unreadContactMessages === 1 ? 'message' : 'messages'}. <Link href="/admin/messages" className="underline">Open messages</Link>
        </Alert>
      )}

      <Card>
        <div className="flex items-center justify-between p-5 pb-2">
          <h2 className="font-semibold">Latest enquiries</h2>
          <Link href="/admin/enquiries" className="text-sm text-violet-300 hover:underline">View all</Link>
        </div>
        {data && data.recentEnquiries.length === 0 && <p className="p-5 pt-2 text-sm text-muted-foreground">No enquiries yet.</p>}
        {data && data.recentEnquiries.length > 0 && (
          <Table>
            <THead><TR><TH>Reference</TH><TH>Customer</TH><TH>Business</TH><TH>Status</TH><TH>Submitted</TH></TR></THead>
            <TBody>
              {data.recentEnquiries.map((e) => (
                <TR key={e.id}>
                  <TD><Link href={`/admin/enquiries/${e.id}`} className="font-mono text-violet-300 hover:underline">{e.referenceNumber}</Link></TD>
                  <TD>{e.customerName}</TD>
                  <TD>{e.businessName}</TD>
                  <TD><StatusBadge status={e.status} /></TD>
                  <TD className="whitespace-nowrap text-muted-foreground">{formatDate(e.createdAt, true)}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Card>
    </div>
  );
}
