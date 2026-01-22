import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const username = searchParams.get('username');
    const latest = searchParams.get('latest');
    let where = {};
    if (username) {
      where = { ...where, username };
    }
    const events = await prisma.eventSubmission.findMany({
      where,
      orderBy: { submittedAt: 'desc' },
      take: latest ? 1 : undefined,
    });
    return NextResponse.json({ events });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch events' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    console.log('Received data:', data);
    const event = await prisma.eventSubmission.create({
      data: {
        username: data.username,
        submittedBy: data.submittedBy,
        sdgGoal: data.sdgGoal,
        facultyCoordinator: data.facultyCoordinator,
        activityTitle: data.activityTitle,
        venue: data.venue,
        date: new Date(data.date),
        beneficiaries: Number(data.beneficiaries),
        resourcePerson: data.resourcePerson || null,
        photosLink: data.photosLink || null,
        reportLink: data.reportLink || null,
        status: data.status || 'Pending',
      },
    });
    return NextResponse.json({ event });
  } catch (error) {
    console.error('Event API error:', error);
    return NextResponse.json({ error: 'Failed to create event', details: error?.message || error }, { status: 500 });
  }
} 