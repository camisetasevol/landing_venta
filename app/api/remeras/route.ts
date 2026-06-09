import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const DATA_PATH = path.join(process.cwd(), 'data', 'remeras.json');

async function readRemeras() {
  const data = await fs.readFile(DATA_PATH, 'utf-8');
  return JSON.parse(data);
}

async function writeRemeras(remeras: any[]) {
  await fs.writeFile(DATA_PATH, JSON.stringify(remeras, null, 2));
}

export async function GET() {
  try {
    const remeras = await readRemeras();
    return NextResponse.json(remeras);
  } catch (error) {
    return NextResponse.json({ error: 'Error reading remeras' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const newRemera = await request.json();
    const remeras = await readRemeras();
    remeras.push(newRemera);
    await writeRemeras(remeras);
    return NextResponse.json(newRemera);
  } catch (error) {
    return NextResponse.json({ error: 'Error creating remera' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const updatedRemera = await request.json();
    const remeras = await readRemeras();
    const index = remeras.findIndex((r: any) => r.id === updatedRemera.id);
    
    if (index !== -1) {
      remeras[index] = updatedRemera;
      await writeRemeras(remeras);
      return NextResponse.json(updatedRemera);
    }
    
    return NextResponse.json({ error: 'Remera not found' }, { status: 404 });
  } catch (error) {
    return NextResponse.json({ error: 'Error updating remera' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { id } = await request.json();
    const remeras = await readRemeras();
    const filteredRemeras = remeras.filter((r: any) => r.id !== id);
    await writeRemeras(filteredRemeras);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Error deleting remera' }, { status: 500 });
  }
}
