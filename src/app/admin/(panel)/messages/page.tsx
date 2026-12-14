'use client';

import { Mail, Phone } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Select } from '@/components/ui/form-controls';
import { Alert, Badge, Skeleton } from '@/components/ui/misc';
import { useContactMessages, useUpdateMessage } from '@/hooks/use-admin';
import type { ContactMessageStatus } from '@/types/domain';
import { formatDate } from '@/utils/format';

const STATUSES: ContactMessageStatus[] = ['NEW', 'READ', 'REPLIED', 'ARCHIVED'];

export default function MessagesPage() {
  const { data, isLoading, isError, error } = useContactMessages();
  const update = useUpdateMessage();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Contact messages</h1>
        <p className="mt-1 text-sm text-muted-foreground">Messages and meeting requests from the contact form.</p>
      </div>
      {isError && <Alert tone="error">{error instanceof Error ? error.message : 'Could not load messages.'}</Alert>}
      {update.isError && <Alert tone="error">Could not update the message.</Alert>}
      {isLoading && <Skeleton className="h-40" />}
      {data && data.items.length === 0 && <Card className="p-10 text-center text-sm text-muted-foreground">No messages yet.</Card>}
      <div className="space-y-4">
        {data?.items.map((m) => (
          <Card key={m.id} className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-semibold">{m.subject}</h2>
                  {m.status === 'NEW' && <Badge>New</Badge>}
                </div>
                <p className="mt-0.5 text-sm text-muted-foreground">{m.fullName}{m.companyName ? ` · ${m.companyName}` : ''} · {formatDate(m.createdAt, true)}</p>
              </div>
              <Select aria-label={`Status for ${m.subject}`} className="w-36" value={m.status} onChange={(e) => update.mutate({ id: m.id, status: e.target.value as ContactMessageStatus })}>
                {STATUSES.map((s) => <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>)}
              </Select>
            </div>
            <p className="mt-3 text-sm whitespace-pre-wrap">{m.message}</p>
            <div className="mt-3 flex flex-wrap gap-4 text-sm">
              <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`} className="inline-flex items-center gap-1.5 text-violet-300 hover:underline"><Mail className="size-3.5" />{m.email}</a>
              {m.phone && <a href={`tel:${m.phone}`} className="inline-flex items-center gap-1.5 text-violet-300 hover:underline"><Phone className="size-3.5" />{m.phone}</a>}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
