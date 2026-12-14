'use client';

import { Boxes, Film, Inbox, KeyRound, LayoutDashboard, LogOut, Mail, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { Logo } from '@/components/layout/logo';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/misc';
import { useAuth, useLogout } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';
import { AUTH_EXPIRED_EVENT } from '@/services/api-client';
import { ChangePasswordDialog } from './change-password-dialog';

const NAV = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/enquiries', label: 'Enquiries', icon: Inbox },
  { href: '/admin/messages', label: 'Messages', icon: Mail },
  { href: '/admin/portfolio', label: 'Portfolio', icon: Film },
  { href: '/admin/packages', label: 'Packages', icon: Boxes },
];

/**
 * Client-side route guard + chrome. This is UX only: every admin API call is independently
 * authenticated and authorised by the backend, so hiding this page protects nothing by itself.
 */
export function AdminShell({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const logout = useLogout();
  const [open, setOpen] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) router.replace('/admin/login');
  }, [isLoading, user, router]);

  useEffect(() => {
    const onExpired = () => router.replace('/admin/login');
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, [router]);

  if (isLoading || !user) {
    return (
      <div className="grid min-h-screen place-items-center">
        <Skeleton className="h-10 w-48" />
      </div>
    );
  }

  const nav = (
    <nav aria-label="Admin" className="flex flex-col gap-1">
      {NAV.map((n) => {
        const active = pathname.startsWith(n.href);
        return (
          <Link key={n.href} href={n.href} onClick={() => setOpen(false)} aria-current={active ? 'page' : undefined} className={cn('flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors', active ? 'bg-violet-500/15 text-violet-200' : 'text-muted-foreground hover:bg-accent hover:text-foreground')}>
            <n.icon className="size-4" aria-hidden /> {n.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="hidden border-r bg-card/40 p-4 lg:flex lg:flex-col lg:justify-between">
        <div className="space-y-6">
          <Logo className="px-2" />
          {nav}
        </div>
        <Account user={user} onPassword={() => setPwOpen(true)} onLogout={() => logout.mutate()} />
      </aside>

      <div className="min-w-0">
        <div className="flex h-14 items-center justify-between border-b px-4 lg:hidden">
          <Logo />
          <Button variant="ghost" size="icon" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {open ? <X /> : <Menu />}
          </Button>
        </div>
        {open && (
          <div className="space-y-4 border-b bg-card/60 p-4 lg:hidden">
            {nav}
            <Account user={user} onPassword={() => setPwOpen(true)} onLogout={() => logout.mutate()} />
          </div>
        )}
        <main className="mx-auto w-full max-w-7xl p-4 sm:p-8">{children}</main>
      </div>
      <ChangePasswordDialog open={pwOpen} onOpenChange={setPwOpen} />
    </div>
  );
}

function Account({ user, onPassword, onLogout }: { user: { fullName: string; email: string; role: string }; onPassword: () => void; onLogout: () => void }) {
  return (
    <div className="space-y-2 border-t pt-4">
      <div className="px-2">
        <p className="truncate text-sm font-medium">{user.fullName}</p>
        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        <p className="mt-0.5 text-[11px] tracking-wide text-violet-300 uppercase">{user.role.replace('_', ' ')}</p>
      </div>
      <Button variant="ghost" size="sm" className="w-full justify-start" onClick={onPassword}>
        <KeyRound /> Change password
      </Button>
      <Button variant="ghost" size="sm" className="w-full justify-start" onClick={onLogout}>
        <LogOut /> Sign out
      </Button>
    </div>
  );
}
