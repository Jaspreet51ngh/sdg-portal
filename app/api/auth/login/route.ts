
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { SignJWT } from 'jose';

const prisma = new PrismaClient();
const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'default-secret-change-me-in-prod');

export async function POST(req: Request) {
    try {
        const { username, password } = await req.json();

        // 1. Find user
        // Use raw query for case-insensitivity if needed, or stick to findUnique if configured
        // Consistent with previous fixes, let's use raw query for username search if SQLite case sensitivity is an issue
        // But for login, usually we want strict or handled. standard `findFirst` with insensitive mode is nice but not supported in sqlite prisma <5. 
        // Let's use the robust Raw query we learned earlier.
        const users = await prisma.$queryRaw`SELECT * FROM User WHERE LOWER(username) = LOWER(${username})`;
        const user = Array.isArray(users) && users.length > 0 ? users[0] : null;

        if (!user) {
            return NextResponse.json({ error: 'Invalid username or password' }, { status: 401 });
        }

        // 2. Verify Password (Hash)
        const isValid = await bcrypt.compare(password, user.password);

        if (!isValid) {
            return NextResponse.json({ error: 'Invalid username or password' }, { status: 401 });
        }

        // 3. Generate JWT
        const alg = 'HS256';
        const token = await new SignJWT({
            id: user.id,
            username: user.username,
            role: user.role
        })
            .setProtectedHeader({ alg })
            .setExpirationTime('24h')
            .sign(JWT_SECRET);

        // 4. Return Response with HttpOnly Cookie
        const response = NextResponse.json({
            user: {
                id: user.id,
                username: user.username,
                name: user.name,
                role: user.role
            }
        });

        response.cookies.set({
            name: 'auth-token',
            value: token,
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/', // Accessible everywhere
            maxAge: 60 * 60 * 24 // 1 day
        });

        return response;

    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
