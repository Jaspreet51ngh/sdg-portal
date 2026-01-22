import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import * as XLSX from 'xlsx';

const prisma = new PrismaClient();

// GET: Fetch faculty's previous work
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const username = searchParams.get('username');
    
    if (!username) {
      return NextResponse.json({ error: 'Username is required' }, { status: 400 });
    }

    const events = await prisma.eventSubmission.findMany({
      where: { username },
      orderBy: { submittedAt: 'desc' },
    });

    return NextResponse.json({ events });
  } catch (error) {
    console.error('Faculty API GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch faculty events' }, { status: 500 });
  }
}

// POST: Import Excel file for faculty
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    const username = formData.get('username') as string;

    if (!file || !username) {
      return NextResponse.json({ error: 'File and username are required' }, { status: 400 });
    }

    // Read the Excel file
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(worksheet);

    const importedEvents = [];

    for (const row of data) {
      const eventData = row as any;
      
      // Validate required fields
      if (!eventData['Activity Title'] || !eventData['SDG Goal'] || !eventData['Date']) {
        continue; // Skip invalid rows
      }

      try {
        const event = await prisma.eventSubmission.create({
          data: {
            username: username,
            submittedBy: eventData['Submitted By'] || username,
            sdgGoal: eventData['SDG Goal'],
            facultyCoordinator: eventData['Faculty Coordinator'] || '',
            activityTitle: eventData['Activity Title'],
            venue: eventData['Venue'] || '',
            date: new Date(eventData['Date']),
            beneficiaries: Number(eventData['Beneficiaries']) || 0,
            resourcePerson: eventData['Resource Person'] || null,
            photosLink: eventData['Photos Link'] || null,
            reportLink: eventData['Report Link'] || null,
            status: 'Pending',
          },
        });
        importedEvents.push(event);
      } catch (error) {
        console.error('Error importing row:', error);
      }
    }

    return NextResponse.json({ 
      message: `Successfully imported ${importedEvents.length} events`,
      importedEvents 
    });
  } catch (error) {
    console.error('Faculty API POST error:', error);
    return NextResponse.json({ error: 'Failed to import Excel file' }, { status: 500 });
  }
}

// PUT: Update faculty's previous work
export async function PUT(req: NextRequest) {
  try {
    const data = await req.json();
    const { id, ...updateData } = data;

    if (!id) {
      return NextResponse.json({ error: 'Event ID is required' }, { status: 400 });
    }

    const event = await prisma.eventSubmission.update({
      where: { id: id },
      data: {
        ...updateData,
        date: updateData.date ? new Date(updateData.date) : undefined,
        beneficiaries: updateData.beneficiaries ? Number(updateData.beneficiaries) : undefined,
      },
    });

    return NextResponse.json({ event });
  } catch (error) {
    console.error('Faculty API PUT error:', error);
    return NextResponse.json({ error: 'Failed to update event' }, { status: 500 });
  }
} 