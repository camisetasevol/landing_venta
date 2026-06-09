import { NextRequest, NextResponse } from 'next/server';
import { readFile, writeFile } from 'fs/promises';
import path from 'path';

const filePath = path.join(process.cwd(), 'data', 'categorias.json');

export async function GET() {
  try {
    const data = await readFile(filePath, 'utf-8');
    const categorias = JSON.parse(data);
    return NextResponse.json(categorias);
  } catch (error) {
    console.error('Error reading categorias:', error);
    return NextResponse.json({ error: 'Error reading categorias' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = await readFile(filePath, 'utf-8');
    const categorias = JSON.parse(data);
    
    const newCategoria = {
      id: Date.now(),
      nombre: body.nombre
    };
    
    categorias.push(newCategoria);
    await writeFile(filePath, JSON.stringify(categorias, null, 2));
    
    return NextResponse.json(newCategoria);
  } catch (error) {
    console.error('Error creating categoria:', error);
    return NextResponse.json({ error: 'Error creating categoria' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const data = await readFile(filePath, 'utf-8');
    const categorias = JSON.parse(data);
    
    const index = categorias.findIndex((c: any) => c.id === body.id);
    if (index !== -1) {
      categorias[index] = { ...categorias[index], nombre: body.nombre };
      await writeFile(filePath, JSON.stringify(categorias, null, 2));
      return NextResponse.json(categorias[index]);
    }
    
    return NextResponse.json({ error: 'Categoria not found' }, { status: 404 });
  } catch (error) {
    console.error('Error updating categoria:', error);
    return NextResponse.json({ error: 'Error updating categoria' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const data = await readFile(filePath, 'utf-8');
    const categorias = JSON.parse(data);
    
    const filteredCategorias = categorias.filter((c: any) => c.id !== body.id);
    await writeFile(filePath, JSON.stringify(filteredCategorias, null, 2));
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting categoria:', error);
    return NextResponse.json({ error: 'Error deleting categoria' }, { status: 500 });
  }
}
