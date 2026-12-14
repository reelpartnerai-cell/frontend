import * as React from 'react';
import { cn } from '@/lib/utils';

export function Card({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn('rounded-xl border bg-card/70 text-card-foreground shadow-sm backdrop-blur-md', className)} {...props} />;
}
export const CardHeader = ({ className, ...props }: React.ComponentProps<'div'>) => <div className={cn('flex flex-col gap-1.5 p-5', className)} {...props} />;
export const CardTitle = ({ className, ...props }: React.ComponentProps<'h3'>) => <h3 className={cn('leading-none font-semibold', className)} {...props} />;
export const CardDescription = ({ className, ...props }: React.ComponentProps<'p'>) => <p className={cn('text-sm text-muted-foreground', className)} {...props} />;
export const CardContent = ({ className, ...props }: React.ComponentProps<'div'>) => <div className={cn('p-5 pt-0', className)} {...props} />;
