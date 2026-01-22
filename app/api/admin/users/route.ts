
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// List all users
export async function GET() {
    try {
        const users = await prisma.user.findMany({
            orderBy: { name: 'asc' },
            select: {
                id: true,
                username: true,
                name: true,
                role: true,
                createdAt: true
            }
        });
        return NextResponse.json({ users });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
    }
}

// Add new user
export async function POST(req: Request) {
    try {
        const { username, password, name, email, role } = await req.json();

        // Validation
        if (!username || !password || !name) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Check if username exists
        const existing = await prisma.user.findUnique({
            where: { username }
        });

        if (existing) {
            return NextResponse.json({ error: 'Username already exists' }, { status: 400 });
        }

        // Hash Password before saving
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: {
                username,
                password: hashedPassword,
                name,
                email,
                role: role || 'faculty'
            }
        });

        // Mock Email Notification (don't send real pass, just logic)
        if (email) {
            console.log("\n---------------- MOCK EMAIL ----------------");
            console.log(`To: ${email}`);
            console.log(`Subject: Welcome to Activity Management Portal`);
            console.log(`Body:`);
            console.log(`Hello ${name},`);
            console.log(`Your account has been created.`);
            console.log(`Username: ${username}`);
            // Don't log password in production logs usually, but for mock email it's fine to show "Your password is set"
            console.log(`Password: (Hidden for security)`);
            console.log(`Login here: http://localhost:3000/login`);
            console.log("--------------------------------------------\n");
        }

        return NextResponse.json({ user });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
    }
}

// Delete user
export async function DELETE(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json({ error: 'User ID required' }, { status: 400 });
        }

        await prisma.user.delete({
            where: { id }
        });

        return NextResponse.json({ message: 'User deleted successfully' });

    } catch (error) {
        return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 });
    }
}

// Update user (Password Reset / Name change)
export async function PUT(req: Request) {
    try {
        const { id, name, password } = await req.json();

        if (!id) {
            return NextResponse.json({ error: 'User ID required' }, { status: 400 });
        }

        const dataToUpdate: any = {};
        if (name) dataToUpdate.name = name;
        if (password) {
            // Hash new password
            dataToUpdate.password = await bcrypt.hash(password, 10);
        }

        const user = await prisma.user.update({
            where: { id },
            data: dataToUpdate
        });

        return NextResponse.json({ user, message: 'User updated successfully' });

    } catch (error) {
        console.error("Update error:", error);
        return NextResponse.json({ error: 'Failed to update user' }, { status: 500 });
    }
}
