'use client';

import { ArrowLeft, Download, FileText, Mail, MessageCircle, Send } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { StatusBadge } from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Select, Textarea } from '@/components/ui/form-controls';
import { Alert, Badge, Skeleton } from '@/components/ui/misc';
import { ASSET_TYPE_LABELS, CREATION_MODE_LABELS, ENQUIRY_STATUSES, STATUS_LABELS } from '@/constants';
import { useAddNote, useAdminUsers, useAssign, useEnquiry, useEnquiryHistory, useEnquiryNotes, useUpdateStatus } from '@/hooks/use-admin';
import { ApiError } from '@/services/api-client';
import { uploadService } from '@/services/upload.service';
import type { EnquiryStatus } from '@/types/domain';
import { formatBytes, formatDate, formatPrice, whatsappLink } from '@/utils/format';

function Row({ label, children }: { label: string; children: ReactNode }) {
  if (children === null || children === undefined || children === '') return null;
  return (
    <div className="grid gap-1 py-2 sm:grid-cols-[11rem_1fr] sm:gap-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-sm break-words whitespace-pre-wrap">{children}</dd>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <h2 className="p-5 pb-2 font-semibold">{title}</h2>
      <div className="p-5 pt-1">{children}</div>
    </Card>
  );
}

export default function EnquiryDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: e, isLoading, isError, error } = useEnquiry(id);
  const notes = useEnquiryNotes(id);
  const history = useEnquiryHistory(id);
  const admins = useAdminUsers();
  const updateStatus = useUpdateStatus(id);
  const assign = useAssign(id);
  const addNote = useAddNote(id);
  const [note, setNote] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  const fail = (err: unknown) => setActionError(err instanceof ApiError ? err.message : 'Action failed. Please try again.');

  async function openAsset(assetId: string) {
    try {
      setActionError(null);
      const { url } = await uploadService.accessUrl(assetId);
      window.open(url, '_blank', 'noopener,noreferrer'); // temporary signed URL (expires in minutes)
    } catch (err) {
      fail(err);
    }
  }

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-10 w-72" /><Skeleton className="h-64" /></div>;
  if (isError || !e) return <Alert tone="error">{error instanceof Error ? error.message : 'Enquiry not found.'}</Alert>;

  return (
    <div className="space-y-6">
      <Link href="/admin/enquiries" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> All enquiries</Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-mono text-3xl font-semibold" data-testid="enquiry-reference">{e.referenceNumber}</h1>
          <p className="mt-1 text-muted-foreground">{e.businessName} · submitted {formatDate(e.createdAt, true)}</p>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor="status" className="mb-1 block text-xs text-muted-foreground">Status</label>
            <Select id="status" value={e.status} disabled={updateStatus.isPending} onChange={(ev) => { setActionError(null); updateStatus.mutate(ev.target.value as EnquiryStatus, { onError: fail }); }}>
              {ENQUIRY_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
            </Select>
          </div>
          <div>
            <label htmlFor="assignee" className="mb-1 block text-xs text-muted-foreground">Assigned to</label>
            <Select id="assignee" value={e.assignedTo?.id ?? ''} disabled={assign.isPending} onChange={(ev) => { setActionError(null); assign.mutate(ev.target.value || null, { onError: fail }); }}>
              <option value="">Unassigned</option>
              {(admins.data ?? []).filter((a) => a.isActive).map((a) => <option key={a.id} value={a.id}>{a.fullName}</option>)}
            </Select>
          </div>
        </div>
      </div>

      {actionError && <Alert tone="error">{actionError}</Alert>}

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <Section title="Customer">
            <dl className="divide-y">
              <Row label="Name">{e.customerName}</Row>
              <Row label="Email"><a href={`mailto:${e.customerEmail}`} className="inline-flex items-center gap-1.5 text-violet-300 hover:underline"><Mail className="size-3.5" />{e.customerEmail}</a></Row>
              <Row label="WhatsApp">{e.whatsappNumber && <a href={whatsappLink(e.whatsappNumber, `Hi ${e.customerName}, this is ReelPartner.ai about your request ${e.referenceNumber}.`)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-emerald-300 hover:underline"><MessageCircle className="size-3.5" />{e.whatsappNumber}</a>}</Row>
              <Row label="Country">{e.country}</Row>
              <Row label="Preferred contact">{e.preferredContactMethod}</Row>
              <Row label="Consent">{e.consentGiven ? 'Given' : 'Not given'}</Row>
            </dl>
          </Section>

          <Section title="Brief">
            <dl className="divide-y">
              <Row label="Creation mode">{CREATION_MODE_LABELS[e.creationMode]}</Row>
              <Row label="Business">{e.businessName}</Row>
              <Row label="Website">{e.businessWebsite && <a href={e.businessWebsite} target="_blank" rel="noopener noreferrer" className="text-violet-300 hover:underline">{e.businessWebsite}</a>}</Row>
              <Row label="Description">{e.businessDescription}</Row>
              <Row label="Reference reel">{e.referenceUrl && <a href={e.referenceUrl} target="_blank" rel="noopener noreferrer" className="text-violet-300 hover:underline">{e.referenceUrl}</a>}</Row>
              <Row label="Reference notes">{e.referenceDescription}</Row>
              <Row label="Industry">{e.industry}</Row>
              <Row label="Product">{e.productName}</Row>
              <Row label="Goal">{e.marketingObjective}</Row>
              <Row label="Audience">{e.targetAudience}</Row>
              <Row label="Target country">{e.targetCountry}</Row>
              <Row label="Language">{e.preferredLanguage}</Row>
              <Row label="Video length">{e.videoDuration ? `${e.videoDuration} seconds` : null}</Row>
              <Row label="Other requirements">{e.additionalRequirements}</Row>
              <Row label="Package">{e.package ? `${e.package.name} (${formatPrice(e.package.price, e.package.currency)})` : 'Not chosen'}</Row>
              <Row label="Campaign">{[e.utmSource, e.utmMedium, e.utmCampaign].filter(Boolean).join(' / ')}</Row>
            </dl>
          </Section>

          <Section title={`Uploaded files (${e.assets.length})`}>
            {e.assets.length === 0 ? <p className="text-sm text-muted-foreground">No files were uploaded.</p> : (
              <>
                {!e.assetPermissionConfirmed && <Alert tone="info" className="mb-3">The customer did not confirm file permissions.</Alert>}
                <ul className="divide-y">
                  {e.assets.map((a) => (
                    <li key={a.id} className="flex items-center gap-3 py-2.5">
                      <FileText className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm">{a.fileName}</p>
                        <p className="text-xs text-muted-foreground">{ASSET_TYPE_LABELS[a.assetType]} · {formatBytes(a.fileSize)} · {a.mimeType}</p>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => openAsset(a.id)}><Download /> Open</Button>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-muted-foreground">Files are private. &quot;Open&quot; creates a temporary link that expires in a few minutes.</p>
              </>
            )}
          </Section>
        </div>

        <div className="space-y-6">
          <Section title="Internal notes">
            <form className="space-y-2" onSubmit={(ev) => { ev.preventDefault(); const c = note.trim(); if (c) addNote.mutate(c, { onSuccess: () => setNote(''), onError: fail }); }}>
              <Textarea aria-label="New note" rows={3} placeholder="Add a note (only visible to admins)" value={note} onChange={(ev) => setNote(ev.target.value)} />
              <Button type="submit" size="sm" loading={addNote.isPending} disabled={!note.trim()}><Send /> Add note</Button>
            </form>
            <ul className="mt-4 space-y-3">
              {(notes.data ?? []).map((n) => (
                <li key={n.id} className="rounded-lg border bg-background/40 p-3 text-sm">
                  <p className="whitespace-pre-wrap">{n.content}</p>
                  <p className="mt-1.5 text-xs text-muted-foreground">{n.admin?.fullName ?? 'Former admin'} · {formatDate(n.createdAt, true)}</p>
                </li>
              ))}
              {notes.data?.length === 0 && <li className="text-sm text-muted-foreground">No notes yet.</li>}
            </ul>
          </Section>

          <Section title="Status history">
            <ol className="space-y-3">
              {(history.data ?? []).map((h) => (
                <li key={h.id} className="text-sm">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {h.previousStatus ? <><StatusBadge status={h.previousStatus} /><span className="text-muted-foreground">→</span></> : <span className="text-muted-foreground">Created as</span>}
                    <StatusBadge status={h.newStatus} />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{h.changedBy?.fullName ?? 'System'} · {formatDate(h.createdAt, true)}</p>
                </li>
              ))}
            </ol>
          </Section>

          <Section title="Email notifications">
            <ul className="space-y-2 text-sm">
              {e.notifications.map((n) => (
                <li key={n.id} className="flex items-center justify-between gap-2">
                  <span className="min-w-0 truncate" title={n.recipient}>{n.notificationType.replace(/_/g, ' ').toLowerCase()}</span>
                  <Badge variant={n.deliveryStatus === 'SENT' ? 'success' : n.deliveryStatus === 'FAILED' ? 'danger' : n.deliveryStatus === 'SKIPPED' ? 'warning' : 'secondary'} title={n.lastError ?? undefined}>{n.deliveryStatus.toLowerCase()}</Badge>
                </li>
              ))}
            </ul>
            {e.notifications.some((n) => n.deliveryStatus === 'SKIPPED') && <p className="mt-3 text-xs text-muted-foreground">&quot;Skipped&quot; means no email provider is configured, so nothing was delivered.</p>}
          </Section>
        </div>
      </div>
    </div>
  );
}
