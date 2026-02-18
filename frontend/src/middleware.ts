import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const protectedPaths = ['/dashboard', '/workout', '/profile'];
const authPaths = ['/login', '/register'];

export function middleware(request: NextRequest) {
    const token = request.cookies.get('gravix_token')?.value;
    const { pathname } = request.nextUrl;

    // Redirect authenticated users away from auth pages
    if (authPaths.some((p) => pathname.startsWith(p)) && token) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    // Redirect unauthenticated users to login
    if (protectedPaths.some((p) => pathname.startsWith(p)) && !token) {
        const loginUrl = new URL('/login', request.url);
        loginUrl.searchParams.set('from', pathname);
        return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/dashboard/:path*', '/workout/:path*', '/profile/:path*', '/login', '/register'],
};
