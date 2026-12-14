import { ChevronDown } from 'lucide-react';
import * as React from 'react';
import { cn } from '@/lib/utils';

const field =
  'w-full rounded-xl border border-input/80 bg-background/50 px-4 py-2.5 text-[15px] text-foreground shadow-[inset_0_1px_0_0_rgb(255_255_255/0.04)] backdrop-blur-sm transition-all duration-200 placeholder:text-muted-foreground/60 hover:border-primary/50 hover:bg-background/70 focus-visible:border-primary focus-visible:bg-background/80 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15 focus-visible:shadow-[0_0_0_1px_rgb(133_69_255/0.5),0_8px_24px_-8px_rgb(133_69_255/0.45)] disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-4 aria-invalid:ring-destructive/15';

export const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<'input'>>(function Input({ className, type, ...props }, ref) {
  return <input ref={ref} type={type} className={cn(field, 'h-12', className)} {...props} />;
});

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<'textarea'>>(function Textarea({ className, ...props }, ref) {
  return <textarea ref={ref} className={cn(field, 'min-h-28 resize-y leading-relaxed', className)} {...props} />;
});

/** Native <select> styled like shadcn's Select: accessible, mobile-friendly, works with react-hook-form's register(). */
export const Select = React.forwardRef<HTMLSelectElement, React.ComponentProps<'select'>>(function Select({ className, children, ...props }, ref) {
  return (
    <div className="relative">
      <select ref={ref} className={cn(field, 'h-12 appearance-none pr-10', className)} {...props}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-primary" aria-hidden />
    </div>
  );
});

export function Label({ className, ...props }: React.ComponentProps<'label'>) {
  return <label className={cn('text-[13px] leading-none font-semibold tracking-wide text-foreground/90', className)} {...props} />;
}

export const Checkbox = React.forwardRef<HTMLInputElement, Omit<React.ComponentProps<'input'>, 'type'>>(function Checkbox({ className, ...props }, ref) {
  return <input ref={ref} type="checkbox" className={cn('rp-checkbox', className)} {...props} />;
});

/** Label + control + error message with the right ARIA wiring. */
export function Field({
  label, htmlFor, error, hint, required, children, className,
}: { label: string; htmlFor: string; error?: string; hint?: string; required?: boolean; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('group space-y-2', className)}>
      <Label htmlFor={htmlFor}>
        {label}
        {required && <span className="ml-0.5 text-destructive" aria-hidden> *</span>}
      </Label>
      {children}
      {hint && !error && <p className="text-xs leading-relaxed text-muted-foreground">{hint}</p>}
      {error && (
        <p id={`${htmlFor}-error`} role="alert" className="flex items-center gap-1.5 text-xs font-medium text-destructive">
          <span aria-hidden className="inline-block size-1.5 rounded-full bg-destructive" />
          {error}
        </p>
      )}
    </div>
  );
}
