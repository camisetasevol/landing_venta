import { NextRequest, NextResponse } from 'next/server';
import { readFile, writeFile } from 'fs/promises';
import path from 'path';

const filePath = path.join(process.cwd(), 'data', 'talles.json');

export async function GET() {
  try {
    const data = await readFile(filePath, 'utf-8');
    const talles = JSON.parse(data);
    return NextResponse.json(talles);
  } catch (error) {
    console.error('Error reading talles:', error);
    return NextResponse.json({ error: 'Error reading talles' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = await readFile(filePath, 'utf-8');
    const talles = JSON.parse(data);
    
    const newTalle = {
      id: Date.now(),
      nombre: body.nombre
    };
    
    talles.push(newTalle);
    await writeFile(filePath, JSON.stringify(talles, null, 2));
    
    return NextResponse.json(newTalle);
  } catch (error) {
    console.error('Error creating talle:', error);
    return NextResponse.json({ error: 'Error creating talle' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const data = await readFile(filePath, 'utf-8');
    const talles = JSON.parse(data);
    
    const index = talles.findIndex((t: any) => t.id === body.id);
    if (index !== -1) {
      talles[index] = { ...talles[index], nombre: body.nombre };
      await writeFile(filePath, JSON.stringify(talles, null, 2));
      return NextResponse.json(talles[index]);
    }
    
    return NextResponse.json({ error: 'Talle not found' }, { status: 404 });
  } catch (error) {
    console.error('Error updating talle:', error);
    return NextResponse.json({ error: 'Error updating talle' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const data = await readFile(filePath, 'utf-8');
    const talles = JSON.parse(data);
    
    const filteredTalles = talles.filter((t: any) => t.id !== body.id);
    await writeFile(filePath, JSON.stringify(filteredTalles, null, 2));
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting talle:', error);
    return NextResponse.json({ error: 'Error deleting talle' }, { status: 500 });
  }
}
