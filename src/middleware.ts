import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '@/lib/supabase/config';

const DEMO_SESSION_COOKIE = 'abel_demo_admin';

/**
 * Gate for /admin. It keeps the Supabase session cookie fresh and bounces
 * anonymous visitors to the login screen before any admin page renders. The
 * page layout re-checks the allow-list, so this is defence in depth rather than
 * the only guard.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isLoginRoute = pathname === '/admin/login';

  const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

  if (!supabaseConfigured) {
    const demoPassword = (process.env.DEMO_ADMIN_PASSWORD ?? '').trim() || 'abel-demo';
    const signedIn = request.cookies.get(DEMO_SESSION_COOKIE)?.value === demoPassword;
    if (!signedIn && !isLoginRoute) return redirectToLogin(request);
    if (signedIn && isLoginRoute) return NextResponse.redirect(new URL('/admin', request.url));
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet: Array<{ name: string; value: string; options?: CookieOptions }>) => {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && !isLoginRoute) return redirectToLogin(request);
  if (user && isLoginRoute) return NextResponse.redirect(new URL('/admin', request.url));

  return response;
}

function redirectToLogin(request: NextRequest) {
  const url = new URL('/admin/login', request.url);
  const target = request.nextUrl.pathname + request.nextUrl.search;
  if (target !== '/admin') url.searchParams.set('next', target);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/admin/:path*'],
};
