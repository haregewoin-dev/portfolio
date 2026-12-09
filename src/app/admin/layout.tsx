'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { AdminProviders } from '@/components/admin/providers/AdminProviders';
import { AdminShell } from '@/components/admin/layout/AdminShell';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthRoute = pathname === '/admin/login' || pathname === '/admin/reset-password';

  return (
    <AdminProviders>
      {isAuthRoute ? children : <AdminShell>{children}</AdminShell>}
    </AdminProviders>
  );
}
