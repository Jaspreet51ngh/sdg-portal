
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function DELETE() {
    try {
        await prisma.eventSubmission.deleteMany({});
        return NextResponse.json({ message: 'Database reset successfully' });
    } catch (error) {
        console.error('Reset error:', error);
        return NextResponse.json({ error: 'Failed to reset database' }, { status: 500 });
    }
}
