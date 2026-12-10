import { NextResponse, type NextRequest } from 'next/server';
import { checkSession } from '@/lib/api/serverApi';

const privateRoutes = ['/profile', '/notes'];
const publicRoutes = ['/sign-in', '/sign-up'];

function matchesRoute(pathname: string, routes: string[]) {
  return routes.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPrivateRoute = matchesRoute(pathname, privateRoutes);
  const isPublicRoute = matchesRoute(pathname, publicRoutes);

  if (!isPrivateRoute && !isPublicRoute) {
    return NextResponse.next();
  }

  const session = await checkSession(request.cookies.toString());
  let response = NextResponse.next();

  if (isPrivateRoute && !session.success) {
    response = NextResponse.redirect(new URL('/sign-in', request.url));
  } else if (isPublicRoute && session.success) {
    response = NextResponse.redirect(new URL('/profile', request.url));
  }

  for (const cookie of session.setCookies) {
    response.headers.append('Set-Cookie', cookie);
  }

  return response;
}

export const config = {
  matcher: ['/profile/:path*', '/notes/:path*', '/sign-in', '/sign-up'],
};
