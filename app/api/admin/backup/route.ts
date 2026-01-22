
import { NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import path from 'path';

export async function GET() {
  try {
    const dbPath = path.join(process.cwd(), 'prisma', 'dev.db');
    const buffer = await readFile(dbPath);
    
    // Create filename with current date
    const date = new Date().toISOString().split('T')[0];
    const filename = `database_backup_${date}.db`;

    const headers = new Headers();
    headers.append('Content-Disposition', `attachment; filename="${filename}"`);
    headers.append('Content-Type', 'application/x-sqlite3');

    return new NextResponse(buffer, {
      headers,
    });
  } catch (error) {
    console.error('Backup error:', error);
    return NextResponse.json({ error: 'Failed to create backup' }, { status: 500 });
  }
}
