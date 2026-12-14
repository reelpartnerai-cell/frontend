'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, FileText, Globe, Send, Video } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useForm, useWatch, type FieldPath } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Checkbox, Field, Input, Select, Textarea } from '@/components/ui/form-controls';
import { Alert } from '@/components/ui/misc';
import { SectionHeading } from '@/components/ui/reveal';
import { trackEvent } from '@/components/layout/analytics';
import { DURATIONS, INDUSTRIES, LANGUAGES, OBJECTIVES } from '@/constants';
import { useFileUploads } from '@/hooks/use-file-uploads';
import { usePackages } from '@/hooks/use-public-data';
import { useUtm } from '@/hooks/use-utm';
import { PACKAGE_SELECT_EVENT } from '@/lib/package-select';
import { cn } from '@/lib/utils';
import { enquiryFormSchema, type EnquiryFormValues } from '@/schemas/enquiry.schema';
import { ApiError } from '@/services/api-client';
import { enquiryService } from '@/services/enquiry.service';
import type { AssetType, CreationMode } from '@/types/domain';
import { formatPrice, randomKey } from '@/utils/format';
import { FileUploader } from './file-uploader';

const MODES: { id: CreationMode; icon: typeof Video; title: string; body: string }[] = [
  { id: 'REFERENCE_REEL', icon: Video, title: 'Copy a reel I like', body: 'Share a link or video' },
  { id: 'BUSINESS_WEBSITE', icon: Globe, title: 'Use my website', body: 'We learn from your site' },
  { id: 'BUSINESS_DESCRIPTION', icon: FileText, title: 'Describe my business', body: 'A few lines is enough' },
];

const FILE_TYPES: Record<CreationMode, AssetType[]> = {
  REFERENCE_REEL: ['REFERENCE_VIDEO', 'BUSINESS_LOGO', 'PRODUCT_IMAGE', 'PRODUCT_VIDEO', 'BRAND_GUIDELINE'],
  BUSINESS_WEBSITE: ['BUSINESS_LOGO', 'PRODUCT_IMAGE', 'PRODUCT_VIDEO', 'BRAND_GUIDELINE'],
  BUSINESS_DESCRIPTION: ['BUSINESS_LOGO', 'PRODUCT_IMAGE', 'PRODUCT_VIDEO', 'BRAND_GUIDELINE'],
};

const defaults: EnquiryFormValues = {
  creationMode: 'BUSINESS_DESCRIPTION', businessName: '', businessWebsite: '', businessDescription: '', industry: '', productName: '',
  referenceUrl: '', referenceDescription: '', targetAudience: '', targetCountry: '', preferredLanguage: 'English', videoDuration: '30',
  marketingObjective: '', additionalRequirements: '', customerName: '', customerEmail: '', whatsappNumber: '', country: '',
  preferredContactMethod: 'EMAIL', packageSlug: '', assetPermissionConfirmed: false, consentGiven: false,
};

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-5 border-0 p-0">
      <legend className="mb-2 flex items-center gap-3 font-display text-lg font-bold tracking-tight">
        <span className="grid size-8 place-items-center rounded-xl bg-brand-gradient text-sm font-bold text-white shadow-lg shadow-primary/40">{n}</span>
        {title}
      </legend>
      {children}
    </fieldset>
  );
}

export function EnquiryForm() {
  const form = useForm<EnquiryFormValues>({ resolver: zodResolver(enquiryFormSchema), defaultValues: defaults, mode: 'onTouched' });
  const { register, handleSubmit, control, setValue, setError, reset, formState: { errors } } = form;
  const uploads = useFileUploads();
  const utm = useUtm();
  const { data: packages } = usePackages();
  const idempotencyKey = useRef(randomKey());
  const [done, setDone] = useState<{ referenceNumber: string; method: string } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const mode = useWatch({ control, name: 'creationMode' });
  const contactMethod = useWatch({ control, name: 'preferredContactMethod' });
  const selectedPackage = useWatch({ control, name: 'packageSlug' });
  const attached = uploads.assets.length > 0;

  // Package chosen from the pricing cards (event) or a shared link (?package=slug).
  useEffect(() => {
    const onSelect = (e: Event) => setValue('packageSlug', (e as CustomEvent<string>).detail, { shouldDirty: true });
    window.addEventListener(PACKAGE_SELECT_EVENT, onSelect);
    const fromUrl = new URLSearchParams(window.location.search).get('package');
    if (fromUrl) setValue('packageSlug', fromUrl);
    return () => window.removeEventListener(PACKAGE_SELECT_EVENT, onSelect);
  }, [setValue]);

  const submit = useMutation({
    mutationFn: (values: EnquiryFormValues) =>
      enquiryService.submit(values, {
        idempotencyKey: idempotencyKey.current,
        uploadSessionToken: uploads.sessionToken(),
        assets: uploads.assets,
        utm: utm.current,
      }),
    onSuccess: (data, values) => {
      trackEvent('generate_lead', { creation_mode: values.creationMode, package: values.packageSlug || 'none' });
      setDone({ referenceNumber: data.referenceNumber, method: values.preferredContactMethod });
      idempotencyKey.current = randomKey(); // a new request after success is a new enquiry
      reset(defaults);
      uploads.reset();
      document.getElementById('start')?.scrollIntoView({ behavior: 'smooth' });
    },
    onError: (err) => {
      if (err instanceof ApiError && err.errors.length) {
        for (const [field, message] of Object.entries(err.fieldErrors)) setError(field as FieldPath<EnquiryFormValues>, { message });
        setFormError('Please check the highlighted fields and try again.');
      } else {
        setFormError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
      }
    },
  });

  const onSubmit = handleSubmit((values) => {
    setFormError(null);
    if (uploads.isUploading) return setFormError('Please wait for your files to finish uploading.');
    if (attached && !values.assetPermissionConfirmed) {
      setError('assetPermissionConfirmed', { message: 'Please confirm you have the right to use the files you uploaded' });
      return;
    }
    if (mode === 'REFERENCE_REEL' && !values.referenceUrl && !uploads.assets.some((a) => a.assetType === 'REFERENCE_VIDEO')) {
      setError('referenceUrl', { message: 'Add a link to the reel, or upload a reference video' });
      return;
    }
    submit.mutate(values);
  });

  const e = (name: keyof EnquiryFormValues) => errors[name]?.message as string | undefined;
  const a11y = (name: keyof EnquiryFormValues) => ({ id: name, 'aria-invalid': !!errors[name] || undefined, 'aria-describedby': errors[name] ? `${name}-error` : undefined });

  if (done) {
    return (
      <section id="start" className="py-20">
        <div className="container-page max-w-2xl">
          <div role="status" className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-8 text-center sm:p-12" data-testid="enquiry-success">
            <CheckCircle2 className="mx-auto size-12 text-emerald-400" aria-hidden />
            <h2 className="mt-4 font-display text-3xl font-semibold">Request received</h2>
            <p className="mt-3 text-muted-foreground">
              Thank you! We will contact you {done.method === 'WHATSAPP' ? 'on WhatsApp' : done.method === 'EMAIL' ? 'by email' : 'by email or WhatsApp'} to discuss your reel.
            </p>
            <p className="mt-6 text-sm text-muted-foreground">Your reference number</p>
            <p className="mt-1 font-mono text-2xl font-semibold tracking-wider text-violet-200" data-testid="reference-number">{done.referenceNumber}</p>
            <p className="mt-2 text-xs text-muted-foreground">Please keep it - quote it if you contact us about this request.</p>
            <Button variant="outline" className="mt-8" onClick={() => setDone(null)}>
              Submit another request
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="start" className="py-20">
      <div className="container-page max-w-3xl">
        <SectionHeading eyebrow="Get started" title="Tell us about your reel" description="Takes about three minutes. No account needed, and you will not be charged on this website." />

        <form onSubmit={onSubmit} noValidate className="form-panel mt-10 space-y-12 p-6 sm:p-10" aria-label="Reel request form">
          <Step n={1} title="How should we start?">
            <div role="radiogroup" aria-label="Creation mode" className="grid gap-3 sm:grid-cols-3">
              {MODES.map((m) => (
                <label key={m.id} className={cn('relative flex cursor-pointer flex-col gap-1.5 rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/60 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring', mode === m.id ? 'border-primary bg-primary/10 shadow-[0_10px_30px_-12px_rgb(133_69_255/0.6)]' : 'bg-background/40')}>
                  <input type="radio" value={m.id} {...register('creationMode')} className="sr-only" />
                  <m.icon className={cn('size-5', mode === m.id ? 'text-violet-300' : 'text-muted-foreground')} aria-hidden />
                  <span className="text-sm font-semibold">{m.title}</span>
                  <span className="text-xs text-muted-foreground">{m.body}</span>
                </label>
              ))}
            </div>

            {mode === 'REFERENCE_REEL' && (
              <div className="space-y-4">
                <Field label="Link to the reel you like" htmlFor="referenceUrl" error={e('referenceUrl')} hint="Instagram, TikTok, YouTube Shorts or Facebook link - or upload a video below.">
                  <Input type="url" inputMode="url" placeholder="https://www.instagram.com/reel/..." {...register('referenceUrl')} {...a11y('referenceUrl')} />
                </Field>
                <Field label="What do you like about it?" htmlFor="referenceDescription" error={e('referenceDescription')}>
                  <Textarea rows={3} placeholder="The pacing, the music, the transitions, the humour..." {...register('referenceDescription')} {...a11y('referenceDescription')} />
                </Field>
              </div>
            )}
            {mode === 'BUSINESS_WEBSITE' && (
              <Field label="Your website" htmlFor="businessWebsite" error={e('businessWebsite')} required>
                <Input type="url" inputMode="url" placeholder="https://yourbusiness.com" {...register('businessWebsite')} {...a11y('businessWebsite')} />
              </Field>
            )}
            {mode === 'BUSINESS_DESCRIPTION' && (
              <Field label="Describe your business" htmlFor="businessDescription" error={e('businessDescription')} required hint="What do you sell, and who is it for?">
                <Textarea rows={4} placeholder="We roast single-origin coffee and sell it online to home brewers..." {...register('businessDescription')} {...a11y('businessDescription')} />
              </Field>
            )}
          </Step>

          <Step n={2} title="About your business">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Business name" htmlFor="businessName" error={e('businessName')} required>
                <Input autoComplete="organization" {...register('businessName')} {...a11y('businessName')} />
              </Field>
              <Field label="Industry" htmlFor="industry" error={e('industry')} required>
                <Select {...register('industry')} {...a11y('industry')}>
                  <option value="">Choose...</option>
                  {INDUSTRIES.map((i) => (
                    <option key={i}>{i}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Product or service to promote" htmlFor="productName" error={e('productName')}>
                <Input {...register('productName')} {...a11y('productName')} />
              </Field>
              <Field label="Marketing goal" htmlFor="marketingObjective" error={e('marketingObjective')}>
                <Select {...register('marketingObjective')} {...a11y('marketingObjective')}>
                  <option value="">Choose...</option>
                  {OBJECTIVES.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Target audience" htmlFor="targetAudience" error={e('targetAudience')}>
                <Input placeholder="e.g. women 25-40 who love skincare" {...register('targetAudience')} {...a11y('targetAudience')} />
              </Field>
              <Field label="Target country" htmlFor="targetCountry" error={e('targetCountry')}>
                <Input {...register('targetCountry')} {...a11y('targetCountry')} />
              </Field>
              <Field label="Language" htmlFor="preferredLanguage" error={e('preferredLanguage')}>
                <Select {...register('preferredLanguage')} {...a11y('preferredLanguage')}>
                  {LANGUAGES.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Video length" htmlFor="videoDuration" error={e('videoDuration')}>
                <Select {...register('videoDuration')} {...a11y('videoDuration')}>
                  {DURATIONS.map((d) => (
                    <option key={d.value} value={d.value}>
                      {d.label}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <Field label="Anything else we should know?" htmlFor="additionalRequirements" error={e('additionalRequirements')}>
              <Textarea rows={3} {...register('additionalRequirements')} {...a11y('additionalRequirements')} />
            </Field>
          </Step>

          <Step n={3} title="Files (optional)">
            <p className="-mt-2 text-sm text-muted-foreground">Logos, product photos or footage help us match your brand. Files are stored privately.</p>
            <FileUploader types={FILE_TYPES[mode]} items={uploads.items} onAdd={uploads.add} onRemove={uploads.remove} />
          </Step>

          <Step n={4} title="Choose a package">
            <div role="radiogroup" aria-label="Package" className="grid gap-3 sm:grid-cols-2">
              <label className={cn('flex cursor-pointer items-center justify-between rounded-2xl border p-4 transition-all hover:border-primary/60', !selectedPackage ? 'border-violet-500 bg-violet-500/10' : 'bg-background/40 hover:border-violet-400/60')}>
                <input type="radio" value="" {...register('packageSlug')} className="sr-only" />
                <span className="text-sm font-semibold">Not sure yet</span>
                <span className="text-xs text-muted-foreground">Recommend one</span>
              </label>
              {(packages ?? []).map((p) => (
                <label key={p.slug} className={cn('flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-4 transition-all hover:border-primary/60', selectedPackage === p.slug ? 'border-violet-500 bg-violet-500/10' : 'bg-background/40 hover:border-violet-400/60')}>
                  <input type="radio" value={p.slug} {...register('packageSlug')} className="sr-only" />
                  <span>
                    <span className="block text-sm font-semibold">{p.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {p.numberOfVideos} {p.numberOfVideos === 1 ? 'reel' : 'reels'}
                      {p.packageType === 'MONTHLY' ? ' / month' : ''}
                    </span>
                  </span>
                  <span className="text-sm font-semibold">{formatPrice(p.price, p.currency)}</span>
                </label>
              ))}
            </div>
          </Step>

          <Step n={5} title="How can we reach you?">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Your name" htmlFor="customerName" error={e('customerName')} required>
                <Input autoComplete="name" {...register('customerName')} {...a11y('customerName')} />
              </Field>
              <Field label="Email" htmlFor="customerEmail" error={e('customerEmail')} required>
                <Input type="email" autoComplete="email" {...register('customerEmail')} {...a11y('customerEmail')} />
              </Field>
              <Field label="WhatsApp number" htmlFor="whatsappNumber" error={e('whatsappNumber')} required={contactMethod === 'WHATSAPP'} hint="Include the country code, e.g. +92 300 1234567">
                <Input type="tel" autoComplete="tel" {...register('whatsappNumber')} {...a11y('whatsappNumber')} />
              </Field>
              <Field label="Country" htmlFor="country" error={e('country')} required>
                <Input autoComplete="country-name" {...register('country')} {...a11y('country')} />
              </Field>
              <Field label="Preferred contact method" htmlFor="preferredContactMethod" error={e('preferredContactMethod')} className="sm:col-span-2">
                <Select {...register('preferredContactMethod')} {...a11y('preferredContactMethod')}>
                  <option value="EMAIL">Email</option>
                  <option value="WHATSAPP">WhatsApp</option>
                  <option value="EITHER">Either is fine</option>
                </Select>
              </Field>
            </div>
          </Step>

          <div className="space-y-3">
            {attached && (
              <div>
                <label className="flex items-start gap-3 text-sm">
                  <Checkbox {...register('assetPermissionConfirmed')} />
                  <span>I confirm I own, or have permission to use, the files I uploaded.</span>
                </label>
                {e('assetPermissionConfirmed') && <p role="alert" className="mt-1 text-xs text-destructive">{e('assetPermissionConfirmed')}</p>}
              </div>
            )}
            <div>
              <label className="flex items-start gap-3 text-sm">
                <Checkbox {...register('consentGiven')} aria-invalid={!!errors.consentGiven || undefined} />
                <span>I agree that ReelPartner.ai may contact me about this request, as described in the privacy policy.</span>
              </label>
              {e('consentGiven') && <p role="alert" className="mt-1 text-xs text-destructive">{e('consentGiven')}</p>}
            </div>
          </div>

          {formError && <Alert tone="error">{formError}</Alert>}

          <Button type="submit" size="lg" className="w-full" loading={submit.isPending} disabled={uploads.isUploading}>
            <Send /> {uploads.isUploading ? 'Uploading files...' : 'Send my request'}
          </Button>
        </form>
      </div>
    </section>
  );
}
