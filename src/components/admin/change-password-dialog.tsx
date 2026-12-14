'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Field, Input } from '@/components/ui/form-controls';
import { Alert } from '@/components/ui/misc';
import { changePasswordSchema, type ChangePasswordValues } from '@/schemas/enquiry.schema';
import { ApiError } from '@/services/api-client';
import { authService } from '@/services/auth.service';

export function ChangePasswordDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ChangePasswordValues>({ resolver: zodResolver(changePasswordSchema) });
  const [error, setError] = useState<string | null>(null);
  const qc = useQueryClient();
  const router = useRouter();

  const mutation = useMutation({
    mutationFn: (v: ChangePasswordValues) => authService.changePassword(v.currentPassword, v.newPassword),
    onSuccess: () => {
      // The server signs the user out everywhere after a password change.
      reset();
      qc.clear();
      router.replace('/admin/login');
    },
    onError: (e) => setError(e instanceof ApiError ? e.message : 'Could not change the password.'),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle className="text-lg font-semibold">Change password</DialogTitle>
        <DialogDescription className="mt-1 text-sm text-muted-foreground">You will be signed out on all devices afterwards.</DialogDescription>
        <form className="mt-5 space-y-4" noValidate onSubmit={handleSubmit((v) => { setError(null); mutation.mutate(v); })}>
          <Field label="Current password" htmlFor="currentPassword" error={errors.currentPassword?.message}>
            <Input id="currentPassword" type="password" autoComplete="current-password" {...register('currentPassword')} />
          </Field>
          <Field label="New password" htmlFor="newPassword" error={errors.newPassword?.message} hint="12+ characters with upper-case, lower-case and a number">
            <Input id="newPassword" type="password" autoComplete="new-password" {...register('newPassword')} />
          </Field>
          <Field label="Confirm new password" htmlFor="confirm" error={errors.confirm?.message}>
            <Input id="confirm" type="password" autoComplete="new-password" {...register('confirm')} />
          </Field>
          {error && <Alert tone="error">{error}</Alert>}
          <Button type="submit" className="w-full" loading={mutation.isPending}>Update password</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
