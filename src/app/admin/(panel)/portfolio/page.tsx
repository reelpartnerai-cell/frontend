'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Film, ImageIcon, Pencil, Plus, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { useForm, type FieldPath } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Checkbox, Field, Input, Textarea } from '@/components/ui/form-controls';
import { Alert, Badge, Skeleton, Table, TBody, TD, TH, THead, TR } from '@/components/ui/misc';
import { RemoteImage } from '@/components/ui/remote-image';
import { useAdminPortfolio, useDeletePortfolio, useSavePortfolio } from '@/hooks/use-admin';
import { useAuth } from '@/hooks/use-auth';
import { portfolioFormSchema, type PortfolioFormValues } from '@/schemas/enquiry.schema';
import { ApiError } from '@/services/api-client';
import { uploadService } from '@/services/upload.service';
import type { AdminPortfolioItem } from '@/types/domain';

const blank: PortfolioFormValues = { title: '', description: '', industry: '', category: '', thumbnailUrl: '', videoUrl: '', duration: '', displayOrder: '0', isConcept: false, isFeatured: false, isPublished: false };

function MediaUpload({ kind, onDone }: { kind: 'thumbnail' | 'video'; onDone: (url: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [pct, setPct] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const Icon = kind === 'video' ? Film : ImageIcon;
  return (
    <div className="space-y-1">
      <input ref={ref} type="file" hidden accept={kind === 'video' ? 'video/mp4,video/quicktime,video/webm' : 'image/png,image/jpeg,image/webp'} data-testid={`portfolio-${kind}-input`}
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file) return;
          setErr(null);
          setPct(0);
          try {
            onDone(await uploadService.uploadPortfolioFile(file, kind, setPct));
          } catch (ex) {
            setErr(ex instanceof ApiError ? ex.message : 'Upload failed');
          } finally {
            setPct(null);
          }
        }} />
      <Button type="button" variant="outline" size="sm" disabled={pct !== null} onClick={() => ref.current?.click()}>
        <Icon /> {pct !== null ? `Uploading ${pct}%` : `Upload ${kind}`}
      </Button>
      {err && <p role="alert" className="text-xs text-destructive">{err}</p>}
    </div>
  );
}

const toForm = (e: AdminPortfolioItem): PortfolioFormValues => ({
  title: e.title, description: e.description, industry: e.industry, category: e.category, thumbnailUrl: e.thumbnailUrl, videoUrl: e.videoUrl,
  duration: e.duration ? String(e.duration) : '', displayOrder: String(e.displayOrder), isConcept: e.isConcept, isFeatured: e.isFeatured, isPublished: e.isPublished,
});

/** Mounted only while the dialog is open, so every open starts from fresh defaults. */
function ItemForm({ editing, onClose }: { editing: AdminPortfolioItem | null; onClose: () => void }) {
  const { register, handleSubmit, setValue, setError, formState: { errors } } = useForm<PortfolioFormValues>({
    resolver: zodResolver(portfolioFormSchema),
    defaultValues: editing ? toForm(editing) : blank,
  });
  const save = useSavePortfolio();
  const [formError, setFormError] = useState<string | null>(null);

  const onSubmit = handleSubmit((v) => {
    setFormError(null);
    const body: Record<string, unknown> = {
      title: v.title, description: v.description, industry: v.industry, category: v.category, thumbnailUrl: v.thumbnailUrl, videoUrl: v.videoUrl,
      displayOrder: Number(v.displayOrder || 0), isConcept: v.isConcept, isFeatured: v.isFeatured, isPublished: v.isPublished,
    };
    if (v.duration) body.duration = Number(v.duration);
    save.mutate({ id: editing?.id, body }, {
      onSuccess: onClose,
      onError: (e) => {
        if (e instanceof ApiError) for (const [f, m] of Object.entries(e.fieldErrors)) setError(f as FieldPath<PortfolioFormValues>, { message: m });
        setFormError(e instanceof ApiError ? e.message : 'Could not save.');
      },
    });
  });

  return (
        <form onSubmit={onSubmit} noValidate className="mt-5 space-y-4">
          <Field label="Title" htmlFor="pf-title" error={errors.title?.message}><Input id="pf-title" {...register('title')} /></Field>
          <Field label="Description" htmlFor="pf-desc" error={errors.description?.message}><Textarea id="pf-desc" rows={3} {...register('description')} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Industry" htmlFor="pf-industry" error={errors.industry?.message}><Input id="pf-industry" {...register('industry')} /></Field>
            <Field label="Category" htmlFor="pf-category" error={errors.category?.message}><Input id="pf-category" {...register('category')} /></Field>
          </div>
          <Field label="Thumbnail URL" htmlFor="pf-thumb" error={errors.thumbnailUrl?.message}>
            <div className="space-y-2"><Input id="pf-thumb" {...register('thumbnailUrl')} /><MediaUpload kind="thumbnail" onDone={(u) => setValue('thumbnailUrl', u, { shouldValidate: true })} /></div>
          </Field>
          <Field label="Video URL" htmlFor="pf-video" error={errors.videoUrl?.message}>
            <div className="space-y-2"><Input id="pf-video" {...register('videoUrl')} /><MediaUpload kind="video" onDone={(u) => setValue('videoUrl', u, { shouldValidate: true })} /></div>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Duration (seconds)" htmlFor="pf-duration" error={errors.duration?.message}><Input id="pf-duration" inputMode="numeric" {...register('duration')} /></Field>
            <Field label="Display order" htmlFor="pf-order" error={errors.displayOrder?.message}><Input id="pf-order" inputMode="numeric" {...register('displayOrder')} /></Field>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <label className="flex items-center gap-2"><Checkbox {...register('isPublished')} /> Published</label>
            <label className="flex items-center gap-2"><Checkbox {...register('isConcept')} /> Concept (not client work)</label>
            <label className="flex items-center gap-2"><Checkbox {...register('isFeatured')} /> Featured</label>
          </div>
          {formError && <Alert tone="error">{formError}</Alert>}
          <Button type="submit" className="w-full" loading={save.isPending}>{editing ? 'Save changes' : 'Add item'}</Button>
        </form>
  );
}

function ItemDialog({ editing, open, onClose }: { editing: AdminPortfolioItem | null; open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-xl">
        <DialogTitle className="text-lg font-semibold">{editing ? 'Edit portfolio item' : 'Add portfolio item'}</DialogTitle>
        <DialogDescription className="mt-1 text-sm text-muted-foreground">Only published items appear on the website.</DialogDescription>
        <ItemForm editing={editing} onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
}

export default function PortfolioAdminPage() {
  const { data, isLoading, isError, error } = useAdminPortfolio();
  const { user } = useAuth();
  const save = useSavePortfolio();
  const del = useDeletePortfolio();
  const [dialog, setDialog] = useState<{ open: boolean; editing: AdminPortfolioItem | null }>({ open: false, editing: null });
  const [confirm, setConfirm] = useState<AdminPortfolioItem | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">Portfolio</h1>
          <p className="mt-1 text-sm text-muted-foreground">Reels shown in the public portfolio.</p>
        </div>
        <Button onClick={() => setDialog({ open: true, editing: null })}><Plus /> Add item</Button>
      </div>
      {isError && <Alert tone="error">{error instanceof Error ? error.message : 'Could not load portfolio.'}</Alert>}
      {(save.isError || del.isError) && <Alert tone="error">That change could not be saved.</Alert>}
      {isLoading && <Skeleton className="h-48" />}
      {data && data.items.length === 0 && <Card className="p-10 text-center text-sm text-muted-foreground">No portfolio items yet. Add your first reel.</Card>}
      {data && data.items.length > 0 && (
        <Card>
          <Table>
            <THead><TR><TH>Preview</TH><TH>Title</TH><TH>Industry</TH><TH>Order</TH><TH>Flags</TH><TH>Published</TH><TH><span className="sr-only">Actions</span></TH></TR></THead>
            <TBody>
              {data.items.map((p) => (
                <TR key={p.id}>
                  <TD><div className="relative h-14 w-8 overflow-hidden rounded bg-muted"><RemoteImage src={p.thumbnailUrl} alt="" fill sizes="32px" className="object-cover" /></div></TD>
                  <TD className="font-medium">{p.title}</TD>
                  <TD>{p.industry}</TD>
                  <TD>{p.displayOrder}</TD>
                  <TD className="space-x-1">{p.isConcept && <Badge variant="warning">Concept</Badge>}{p.isFeatured && <Badge>Featured</Badge>}</TD>
                  <TD>
                    <button onClick={() => save.mutate({ id: p.id, body: { isPublished: !p.isPublished } })} aria-label={`${p.isPublished ? 'Unpublish' : 'Publish'} ${p.title}`}>
                      <Badge variant={p.isPublished ? 'success' : 'secondary'}>{p.isPublished ? 'Published' : 'Draft'}</Badge>
                    </button>
                  </TD>
                  <TD className="space-x-2 whitespace-nowrap">
                    <Button size="sm" variant="outline" onClick={() => setDialog({ open: true, editing: p })}><Pencil /> Edit</Button>
                    {user?.role === 'SUPER_ADMIN' && <Button size="sm" variant="ghost" aria-label={`Delete ${p.title}`} onClick={() => setConfirm(p)}><Trash2 /></Button>}
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </Card>
      )}

      <ItemDialog open={dialog.open} editing={dialog.editing} onClose={() => setDialog({ open: false, editing: null })} />

      <Dialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}>
        <DialogContent className="max-w-sm">
          <DialogTitle className="text-lg font-semibold">Delete this item?</DialogTitle>
          <DialogDescription className="mt-2 text-sm text-muted-foreground">&quot;{confirm?.title}&quot; will be permanently removed. To hide it temporarily, unpublish it instead.</DialogDescription>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setConfirm(null)}>Cancel</Button>
            <Button variant="destructive" loading={del.isPending} onClick={() => confirm && del.mutate(confirm.id, { onSuccess: () => setConfirm(null) })}>Delete</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
