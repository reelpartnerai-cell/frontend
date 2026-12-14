'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { CheckCircle2, Send } from 'lucide-react';
import { useState } from 'react';
import { useForm, type FieldPath } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/form-controls';
import { Alert } from '@/components/ui/misc';
import { contactFormSchema, type ContactFormValues } from '@/schemas/enquiry.schema';
import { ApiError } from '@/services/api-client';
import { contactService } from '@/services/contact.service';

const empty: ContactFormValues = { fullName: '', email: '', phone: '', companyName: '', subject: '', message: '' };

export function ContactForm() {
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema), defaultValues: empty, mode: 'onTouched',
  });
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: contactService.submit,
    onSuccess: () => {
      setSent(true);
      reset(empty);
    },
    onError: (err) => {
      if (err instanceof ApiError && err.errors.length) {
        for (const [f, message] of Object.entries(err.fieldErrors)) setError(f as FieldPath<ContactFormValues>, { message });
      }
      setFormError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
    },
  });

  if (sent) {
    return (
      <div role="status" className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-8 text-center" data-testid="contact-success">
        <CheckCircle2 className="mx-auto size-10 text-emerald-400" aria-hidden />
        <h2 className="mt-3 font-display text-2xl font-semibold">Message received</h2>
        <p className="mt-2 text-sm text-muted-foreground">Thanks for getting in touch. We will reply to you soon.</p>
        <Button variant="outline" className="mt-6" onClick={() => setSent(false)}>Send another message</Button>
      </div>
    );
  }

  const a11y = (n: keyof ContactFormValues) => ({ id: n, 'aria-invalid': !!errors[n] || undefined, 'aria-describedby': errors[n] ? `${n}-error` : undefined });

  return (
    <form onSubmit={handleSubmit((v) => { setFormError(null); mutation.mutate(v); })} noValidate className="form-panel space-y-5 p-6 sm:p-8" aria-label="Contact form">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" htmlFor="fullName" error={errors.fullName?.message} required><Input autoComplete="name" {...register('fullName')} {...a11y('fullName')} /></Field>
        <Field label="Email" htmlFor="email" error={errors.email?.message} required><Input type="email" autoComplete="email" {...register('email')} {...a11y('email')} /></Field>
        <Field label="Phone" htmlFor="phone" error={errors.phone?.message}><Input type="tel" autoComplete="tel" {...register('phone')} {...a11y('phone')} /></Field>
        <Field label="Company" htmlFor="companyName" error={errors.companyName?.message}><Input autoComplete="organization" {...register('companyName')} {...a11y('companyName')} /></Field>
      </div>
      <Field label="Subject" htmlFor="subject" error={errors.subject?.message} required><Input {...register('subject')} {...a11y('subject')} /></Field>
      <Field label="Message" htmlFor="message" error={errors.message?.message} required><Textarea rows={5} {...register('message')} {...a11y('message')} /></Field>
      {formError && <Alert tone="error">{formError}</Alert>}
      <Button type="submit" size="lg" className="w-full" loading={mutation.isPending}><Send /> Send message</Button>
    </form>
  );
}
