
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// Get all pending requests
export async function GET() {
    try {
        const requests = await prisma.passwordResetRequest.findMany({
            orderBy: { createdAt: 'desc' },
            where: { status: 'Pending' }
        });
        return NextResponse.json({ requests });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch requests' }, { status: 500 });
    }
}

// Approve or Reject Request
export async function POST(req: Request) {
    try {
        const { requestId, action } = await req.json(); // action: 'approve' or 'reject'

        const request = await prisma.passwordResetRequest.findUnique({
            where: { id: requestId }
        });

        if (!request) {
            return NextResponse.json({ error: 'Request not found' }, { status: 404 });
        }

        if (action === 'approve') {
            // Hash the password before saving to User table
            const hashedPassword = await bcrypt.hash(request.newPassword, 10);

            // Update User Password
            await prisma.user.update({
                where: { username: request.username },
                data: { password: hashedPassword }
            });
        }

        // Delete the request after handling
        await prisma.passwordResetRequest.delete({
            where: { id: requestId }
        });

        return NextResponse.json({ message: `Request ${action}d successfully` });

    } catch (error) {
        console.error("Request handling error:", error);
        return NextResponse.json({ error: 'Failed to process request' }, { status: 500 });
    }
}
