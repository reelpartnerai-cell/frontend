'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { LockKeyhole } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Logo } from '@/components/layout/logo';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/form-controls';
import { Alert } from '@/components/ui/misc';
import { useAuth, useLogin } from '@/hooks/use-auth';
import { loginSchema, type LoginValues } from '@/schemas/enquiry.schema';
import { ApiError } from '@/services/api-client';

export default function AdminLoginPage() {
  const router = useRouter();
  const { user } = useAuth();
  const login = useLogin();
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors } } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });

  useEffect(() => {
    if (user) router.replace('/admin/dashboard');
  }, [user, router]);

  const onSubmit = handleSubmit((v) => {
    setError(null);
    login.mutate(v, {
      onSuccess: () => router.replace('/admin/dashboard'),
      onError: (e) => setError(e instanceof ApiError ? (e.status === 429 ? 'Too many attempts. Please wait a minute and try again.' : e.message) : 'Sign-in failed.'),
    });
  });

  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex justify-center"><Logo /></div>
        <form onSubmit={onSubmit} noValidate className="form-panel space-y-5 p-6 sm:p-8" aria-label="Administrator sign in">
          <div className="flex items-center gap-2 text-sm text-muted-foreground"><LockKeyhole className="size-4" aria-hidden /> Administrator sign in</div>
          <Field label="Email" htmlFor="email" error={errors.email?.message}>
            <Input id="email" type="email" autoComplete="username" aria-invalid={!!errors.email || undefined} {...register('email')} />
          </Field>
          <Field label="Password" htmlFor="password" error={errors.password?.message}>
            <Input id="password" type="password" autoComplete="current-password" aria-invalid={!!errors.password || undefined} {...register('password')} />
          </Field>
          {error && <Alert tone="error">{error}</Alert>}
          <Button type="submit" className="w-full" loading={login.isPending}>Sign in</Button>
        </form>
      </div>
    </div>
  );
}
