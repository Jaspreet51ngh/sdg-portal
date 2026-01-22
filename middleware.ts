
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'default-secret-change-me-in-prod');

export async function middleware(request: NextRequest) {
    // 1. Check if route is protected (only /admin/*)
    if (request.nextUrl.pathname.startsWith('/admin')) {

        // 2. Get Cookie
        const token = request.cookies.get('auth-token')?.value;

        if (!token) {
            return NextResponse.redirect(new URL('/login', request.url));
        }

        try {
            // 3. Verify Token
            const { payload } = await jwtVerify(token, JWT_SECRET);

            // 4. Check Role (Must be admin)
            if (payload.role !== 'admin') {
                // If not admin, redirect to dashboard or show error???
                // For now, redirect to login or home
                return NextResponse.redirect(new URL('/login', request.url));
            }

            // Valid Admin
            return NextResponse.next();

        } catch (error) {
            // Invalid Token
            return NextResponse.redirect(new URL('/login', request.url));
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/admin/:path*'],
};
