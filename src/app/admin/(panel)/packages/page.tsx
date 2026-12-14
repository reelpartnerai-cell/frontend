'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil, Plus, Star } from 'lucide-react';
import { useState } from 'react';
import { useForm, type FieldPath } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Checkbox, Field, Input, Select, Textarea } from '@/components/ui/form-controls';
import { Alert, Badge, Skeleton, Table, TBody, TD, TH, THead, TR } from '@/components/ui/misc';
import { useAdminPackages, useSavePackage } from '@/hooks/use-admin';
import { useAuth } from '@/hooks/use-auth';
import { packageFormSchema, type PackageFormValues } from '@/schemas/enquiry.schema';
import { ApiError } from '@/services/api-client';
import type { AdminPackage } from '@/types/domain';
import { formatPrice } from '@/utils/format';

const blank: PackageFormValues = { name: '', description: '', price: '', packageType: 'ONE_TIME', numberOfVideos: '1', features: '', displayOrder: '0', isRecommended: false, isActive: true };

const toForm = (p: AdminPackage): PackageFormValues => ({
  name: p.name, description: p.description, price: String(p.price), packageType: p.packageType, numberOfVideos: String(p.numberOfVideos),
  features: p.features.join('\n'), displayOrder: String(p.displayOrder), isRecommended: p.isRecommended, isActive: p.isActive,
});

/** Mounted only while the dialog is open, so every open starts from fresh defaults (no reset effect needed). */
function PackageForm({ editing, onClose }: { editing: AdminPackage | null; onClose: () => void }) {
  const { register, handleSubmit, setError, formState: { errors } } = useForm<PackageFormValues>({
    resolver: zodResolver(packageFormSchema),
    defaultValues: editing ? toForm(editing) : blank,
  });
  const save = useSavePackage();
  const [error, setFormError] = useState<string | null>(null);

  const onSubmit = handleSubmit((v) => {
    setFormError(null);
    const body = {
      name: v.name, description: v.description, price: Number(v.price), packageType: v.packageType, numberOfVideos: Number(v.numberOfVideos),
      features: v.features.split('\n').map((f) => f.trim()).filter(Boolean), displayOrder: Number(v.displayOrder), isRecommended: v.isRecommended, isActive: v.isActive,
    };
    save.mutate({ id: editing?.id, body }, {
      onSuccess: onClose,
      onError: (e) => {
        if (e instanceof ApiError) for (const [f, m] of Object.entries(e.fieldErrors)) setError(f as FieldPath<PackageFormValues>, { message: m });
        setFormError(e instanceof ApiError ? e.message : 'Could not save the package.');
      },
    });
  });

  return (
        <form onSubmit={onSubmit} noValidate className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" htmlFor="pk-name" error={errors.name?.message}><Input id="pk-name" {...register('name')} /></Field>
            <Field label="Price (USD)" htmlFor="pk-price" error={errors.price?.message}><Input id="pk-price" inputMode="decimal" {...register('price')} /></Field>
            <Field label="Type" htmlFor="pk-type" error={errors.packageType?.message}>
              <Select id="pk-type" {...register('packageType')}><option value="ONE_TIME">One-time</option><option value="MONTHLY">Monthly</option><option value="CUSTOM">Custom</option></Select>
            </Field>
            <Field label="Number of videos" htmlFor="pk-videos" error={errors.numberOfVideos?.message}><Input id="pk-videos" inputMode="numeric" {...register('numberOfVideos')} /></Field>
          </div>
          <Field label="Description" htmlFor="pk-desc" error={errors.description?.message}><Input id="pk-desc" {...register('description')} /></Field>
          <Field label="Features (one per line)" htmlFor="pk-features" error={errors.features?.message}><Textarea id="pk-features" rows={5} {...register('features')} /></Field>
          <div className="grid items-end gap-4 sm:grid-cols-3">
            <Field label="Display order" htmlFor="pk-order" error={errors.displayOrder?.message}><Input id="pk-order" inputMode="numeric" {...register('displayOrder')} /></Field>
            <label className="flex items-center gap-2 pb-2 text-sm"><Checkbox {...register('isRecommended')} /> Recommended</label>
            <label className="flex items-center gap-2 pb-2 text-sm"><Checkbox {...register('isActive')} /> Active (visible)</label>
          </div>
          {error && <Alert tone="error">{error}</Alert>}
          <Button type="submit" className="w-full" loading={save.isPending}>{editing ? 'Save changes' : 'Create package'}</Button>
        </form>
  );
}

function PackageDialog({ editing, open, onClose }: { editing: AdminPackage | null; open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-xl">
        <DialogTitle className="text-lg font-semibold">{editing ? `Edit ${editing.name}` : 'New package'}</DialogTitle>
        <DialogDescription className="mt-1 text-sm text-muted-foreground">Changes appear on the public pricing section immediately.</DialogDescription>
        <PackageForm editing={editing} onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
}

export default function PackagesPage() {
  const { data, isLoading, isError, error } = useAdminPackages();
  const { user } = useAuth();
  const [dialog, setDialog] = useState<{ open: boolean; editing: AdminPackage | null }>({ open: false, editing: null });
  const save = useSavePackage();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">Packages</h1>
          <p className="mt-1 text-sm text-muted-foreground">Prices and features shown on the public website.</p>
        </div>
        {user?.role === 'SUPER_ADMIN' && <Button onClick={() => setDialog({ open: true, editing: null })}><Plus /> New package</Button>}
      </div>
      {isError && <Alert tone="error">{error instanceof Error ? error.message : 'Could not load packages.'}</Alert>}
      {isLoading && <Skeleton className="h-64" />}
      {data && (
        <Card>
          <Table>
            <THead><TR><TH>Order</TH><TH>Name</TH><TH>Type</TH><TH>Videos</TH><TH>Price</TH><TH>Status</TH><TH><span className="sr-only">Actions</span></TH></TR></THead>
            <TBody>
              {data.map((p) => (
                <TR key={p.id}>
                  <TD>{p.displayOrder}</TD>
                  <TD className="font-medium"><span className="inline-flex items-center gap-2">{p.name}{p.isRecommended && <Star className="size-3.5 fill-amber-300 text-amber-300" aria-label="Recommended" />}</span></TD>
                  <TD>{p.packageType.replace('_', '-').toLowerCase()}</TD>
                  <TD>{p.numberOfVideos}</TD>
                  <TD>{formatPrice(p.price, p.currency)}</TD>
                  <TD>
                    <button onClick={() => save.mutate({ id: p.id, body: { isActive: !p.isActive } })} aria-label={`${p.isActive ? 'Disable' : 'Enable'} ${p.name}`}>
                      <Badge variant={p.isActive ? 'success' : 'secondary'}>{p.isActive ? 'Active' : 'Disabled'}</Badge>
                    </button>
                  </TD>
                  <TD><Button size="sm" variant="outline" onClick={() => setDialog({ open: true, editing: p })}><Pencil /> Edit</Button></TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </Card>
      )}
      <PackageDialog open={dialog.open} editing={dialog.editing} onClose={() => setDialog({ open: false, editing: null })} />
    </div>
  );
}
