import Link from 'next/link';

export default function AuthCodeErrorPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[var(--bg-ivory)] px-4">
      <div className="max-w-md w-full border border-[var(--border-subtle)] bg-[var(--bg-card)] p-8 text-center space-y-4">
        <h1 className="font-serif text-3xl font-medium text-[var(--text-primary)]">
          Authentication Link Expired
        </h1>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          The sign-in or password recovery link is invalid or has expired. Request a new one from the admin login page.
        </p>
        <div className="pt-2">
          <Link
            href="/admin/login"
            className="inline-block px-6 py-2.5 bg-[var(--text-primary)] text-[var(--bg-ivory)] text-xs uppercase tracking-widest font-medium hover:bg-[var(--accent-bronze)] transition-colors"
          >
            Back to Admin Login
          </Link>
        </div>
      </div>
    </main>
  );
}
