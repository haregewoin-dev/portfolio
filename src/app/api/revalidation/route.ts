import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get('x-revalidate-token');
  const hasValidSecret =
    Boolean(process.env.REVALIDATE_SECRET) &&
    authHeader === process.env.REVALIDATE_SECRET;

  let isAuthenticatedAdmin = false;
  if (!hasValidSecret) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      isAuthenticatedAdmin = Boolean(user);
    } catch {
      isAuthenticatedAdmin = false;
    }
  }

  if (!hasValidSecret && !isAuthenticatedAdmin) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    revalidatePath('/', 'layout');
    revalidatePath('/projects');
    revalidatePath('/blog');
    return NextResponse.json({ revalidated: true, now: Date.now() });
  } catch {
    return NextResponse.json({ message: 'Error revalidating' }, { status: 500 });
  }
}
