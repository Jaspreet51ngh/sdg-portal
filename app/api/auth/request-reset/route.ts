
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(req: Request) {
    try {
        const { username, newPassword } = await req.json();

        if (!username || !newPassword) {
            return NextResponse.json({ error: 'Username and new password are required' }, { status: 400 });
        }

        // 1. Check if user exists (Case Insensitive)
        // SQLite in Prisma doesn't support mode: 'insensitive' easily, so we use raw query
        const users = await prisma.$queryRaw`SELECT * FROM User WHERE LOWER(username) = LOWER(${username})`;
        const user = Array.isArray(users) && users.length > 0 ? users[0] : null;

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // 2. Create Password Reset Request
        await prisma.passwordResetRequest.create({
            data: {
                username: user.username, // Use the correct casing from DB
                newPassword: newPassword,
                status: 'Pending'
            }
        });

        return NextResponse.json({ message: 'Request submitted for Admin approval.' });

    } catch (error) {
        console.error('Request Reset Error:', error);
        return NextResponse.json({ error: 'Failed to submit request' }, { status: 500 });
    }
}
